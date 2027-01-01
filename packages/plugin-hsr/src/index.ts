// 官方插件包：崩坏：星穹铁道（gacha core；event 用 BWiki 活动一览）。
// P10：BWiki 当前活动一览改成筛选式表格，core 旧解析器返回 nomatch；这里解析 text API 的行结构。
import {
  definePluginModule,
  defineSideCollector,
  type CollectorContext,
  type CollectorItem,
  type GamePlugin,
} from '@gacha-center/plugin-sdk';

const WIKI_URL = 'https://wiki.biligame.com/sr/api.php?action=parse&page=%E6%B4%BB%E5%8A%A8%E4%B8%80%E8%A7%88&prop=text&format=json&formatversion=2';
// 官方公告列表：用于把 BWiki 的「X.Y版本更新后」锚定到官方维护开始 + 预计时长。
const OFFICIAL_LIST_URL = 'https://api-takumi-static.mihoyo.com/content_v2_user/app/1963de8dc19e461c/getContentList?iPage=1&iPageSize=200&sLangKey=zh-cn&isPreview=0&iChanId=257';
const TZ = 'Asia/Shanghai';
const EVENT_TYPE_RE = /^(?:版本活动|常规活动|常驻活动|网页活动|特殊活动|额外活动|永久活动|周年活动|联动活动)$/;

function htmlText(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<\/?(?:p|div|br|li|tr|h[1-6]|section|article|blockquote|figure|figcaption|table|thead|tbody|ul|ol|dl|dt|dd)\b[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/\r/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n')
    .trim();
}

function hashTitle(title: string): string {
  let h = 5381;
  for (const ch of title) h = ((h << 5) + h + ch.codePointAt(0)!) >>> 0;
  return h.toString(16);
}

function parseDate(text: string): number | null {
  const m = /^(\d{4})\/(\d{1,2})\/(\d{1,2})\s+(\d{1,2}):(\d{2})$/.exec(text.trim());
  if (!m) return null;
  return Date.parse(`${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}T${m[4].padStart(2, '0')}:${m[5]}:00+08:00`);
}

function cmsText(value: unknown): string {
  return String(value ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function validYmd(year: number, month: number, day: number): boolean {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return false;
  if (year < 2000 || month < 1 || month > 12 || day < 1 || day > 31) return false;
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day;
}

export interface HsrVersionAnchor {
  ts: number;
  note: string;
}

function hsrInstant(year: number, month: number, day: number, hour: number, minute: number): number | null {
  if (!validYmd(year, month, day)) return null;
  if (!Number.isInteger(hour) || hour < 0 || hour > 23 || !Number.isInteger(minute) || minute < 0 || minute > 59) return null;
  return Date.parse(`${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00+08:00`);
}

function updateAnchorOf(text: string): HsrVersionAnchor | null {
  const notice = /(?:更新时间|更新开始时间)\s*[：:]?\s*(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})\s+(\d{1,2})\s*[:：]\s*(\d{1,2})/.exec(text);
  if (notice) {
    const [year, month, day, hour, minute] = [Number(notice[1]), Number(notice[2]), Number(notice[3]), Number(notice[4]), Number(notice[5])];
    const start = hsrInstant(year, month, day, hour, minute);
    if (start != null) {
      const tail = text.slice(notice.index, notice.index + notice[0].length + 80);
      const dur = /预计(?:需要)?\s*(\d+(?:\.\d+)?)\s*个?小时/.exec(tail);
      // 缺少维护时长时不做固定钟点猜测；无锚点会让整侧 down，避免写入待核对重复行。
      if (!dur) return null;
      const hours = Number(dur[1]);
      if (!Number.isFinite(hours) || hours <= 0) return null;
      const date = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const hhmm = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
      return {
        ts: start + hours * 3_600_000,
        note: `官方维护 ${date} ${hhmm} 开始 + 预计${hours}小时`,
      };
    }
  }
  return null;
}

/** 从官方公告提取「X.Y 版本更新后」的起点：优先更新说明/维护预告，其次版本活动跃迁。 */
export function parseHsrVersionStarts(list: readonly unknown[]): Record<string, HsrVersionAnchor> {
  const items = list
    .filter((item): item is { sTitle?: unknown; sIntro?: unknown; sContent?: unknown } => !!item && typeof item === 'object')
    .map((item) => {
      const title = cmsText(item.sTitle);
      const text = `${cmsText(item.sIntro)} ${cmsText(item.sContent)}`;
      const rank = /版本更新说明|更新维护预告/.test(title) ? 0 : /版本活动跃迁/.test(title) ? 1 : 2;
      return { title, text, rank };
    })
    .sort((a, b) => a.rank - b.rank);
  const starts: Record<string, HsrVersionAnchor> = {};
  for (const item of items) {
    const vm = /^(\d+\.\d+)\s*版本/.exec(item.title);
    if (!vm || starts[vm[1]] != null) continue;
    const anchor = updateAnchorOf(item.text);
    if (anchor != null) starts[vm[1]] = anchor;
  }
  return starts;
}

export async function fetchHsrVersionStarts(fetchImpl: typeof fetch = fetch): Promise<Record<string, HsrVersionAnchor>> {
  const response = await fetchImpl(OFFICIAL_LIST_URL, {
    headers: { 'user-agent': 'Mozilla/5.0 (compatible; GachaCenter/0.1)', referer: 'https://sr.mihoyo.com/' },
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`hsr-official-http-${response.status}`);
  const body = await response.json() as { retcode?: unknown; message?: unknown; data?: unknown };
  // HTTP 200 也可能是业务失败/结构异常：必须校验 retcode 与 data.list，不能当成空锚点继续。
  if (!body || typeof body !== 'object') throw new Error('hsr-official-invalid-response');
  if (body.retcode !== 0) {
    throw new Error(`hsr-official-api-${String(body.retcode ?? 'missing')}:${String(body.message ?? '')}`);
  }
  const data = body.data as { list?: unknown } | null | undefined;
  if (!data || typeof data !== 'object' || !Array.isArray(data.list)) {
    throw new Error('hsr-official-invalid-data');
  }
  return parseHsrVersionStarts(data.list);
}

/** BWiki 活动行：起始行（可能是“4.8版本更新后~”）、结束行、标题行、类型行… */
export function parseHsrWikiEvents(html: string, now = Date.now(), versionStarts: Record<string, HsrVersionAnchor> = {}): CollectorItem[] {
  const lines = htmlText(html).split('\n').map((line) => line.trim()).filter(Boolean);
  const startRe = /^(?:\d+(?:\.\d+)?版本更新后|\d{4}\/\d{1,2}\/\d{1,2}\s+\d{1,2}:\d{2})\s*[~～]$/;
  const endRe = /^\d{4}\/\d{1,2}\/\d{1,2}\s+\d{1,2}:\d{2}$/;
  const items: CollectorItem[] = [];
  let versionItemCount = 0;
  let anchoredVersionCount = 0;
  const missingVersions = new Set<string>();
  for (let i = 0; i + 3 < lines.length; i++) {
    const startLine = lines[i];
    const endLine = lines[i + 1];
    const title = lines[i + 2];
    if (!startRe.test(startLine) || !endRe.test(endLine) || !title.startsWith('「')) continue;
    const endTs = parseDate(endLine);
    if (endTs == null || endTs < now - 30 * 86_400_000) continue;
    const versionMatch = /^(\d+(?:\.\d+)?)版本更新后/.exec(startLine);
    let startTs: number | null = null;
    let startsConfidence: 'exact' | 'inferred' | 'unknown' = 'unknown';
    let raw = `${startLine} / ${endLine}`;
    if (versionMatch) {
      versionItemCount++;
      const anchor = versionStarts[versionMatch[1]];
      if (anchor == null || !Number.isFinite(anchor.ts)) {
        // 单个版本缺锚点（例如 BWiki 提前录入下一版本）只跳过该版本条目，不拖累当前版本；
        // 若页面上的版本活动全部缺锚点，则说明官方锚点整体不可用 → 抛错让整侧 down。
        missingVersions.add(versionMatch[1]);
        continue;
      }
      anchoredVersionCount++;
      startTs = anchor.ts;
      startsConfidence = 'inferred';
      raw = `${raw}（${versionMatch[1]}版本更新后按官方更新公告推算：${anchor.note}）`;
    } else {
      startTs = parseDate(startLine.replace(/[~～]$/, ''));
      startsConfidence = startTs == null ? 'unknown' : 'exact';
    }
    // BWiki 行里的「类型」列决定 kind（版本活动 → version），保持与旧 core 行一致，避免同名重复。
    let category = '活动';
    for (let j = i + 3; j < Math.min(lines.length, i + 14); j++) {
      if (startRe.test(lines[j]) || endRe.test(lines[j])) break;
      if (EVENT_TYPE_RE.test(lines[j])) { category = lines[j]; break; }
    }
    items.push({
      // BWiki 活动行没有真实公告 ID：不伪造稳定 ID，交给核心按标题+窗口严格匹配/待核对。
      sourceNamespace: 'bwiki-sr-activity',
      noticeId: null,
      itemId: null,
      title,
      startTs,
      endTs,
      startsConfidence,
      endsConfidence: 'exact',
      tz: TZ,
      raw,
      category,
    });
  }
  if (versionItemCount > 0 && anchoredVersionCount === 0 && missingVersions.size > 0) {
    throw new Error(`hsr-version-anchor-unavailable:${[...missingVersions].sort().join(',')}`);
  }
  return items;
}

export async function fetchHsrEventItems(fetchImpl: typeof fetch = fetch, now = Date.now()): Promise<CollectorItem[]> {
  const wikiPromise = (async () => {
    const response = await fetchImpl(WIKI_URL, {
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; GachaCenter/0.1)', referer: 'https://wiki.biligame.com/sr/' },
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) throw new Error(`hsr-wiki-http-${response.status}`);
    const body = await response.json() as { parse?: { text?: string } };
    if (!body.parse?.text) throw new Error('hsr-wiki-empty');
    return body.parse.text;
  })();
  // 版本锚点与 BWiki 同等必需：官方锚点失败或缺版本时整侧 down，避免先写待核对再在恢复后残留重复行。
  const [html, versionStarts] = await Promise.all([wikiPromise, fetchHsrVersionStarts(fetchImpl)]);
  return parseHsrWikiEvents(html, now, versionStarts);
}

export const plugin: GamePlugin = {
  "id": "hsr",
  "contractVersion": 1,
  "games": [
    {
      "id": "hsr",
      "title": "崩坏：星穹铁道"
    }
  ],
  "servers": [
    {
      "id": "hsr",
      "gameId": "hsr",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "hsr:gacha",
      "serverId": "hsr",
      "kind": "gacha",
      "trust": "official",
      "label": "官方公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://api-takumi-static.mihoyo.com/content_v2_user/app/a1b1d8f9d1f6a2b1/getContentList?iChanId=257"
    },
    {
      "id": "hsr:event",
      "serverId": "hsr",
      "kind": "wiki",
      "trust": "community",
      "label": "Bwiki 活动一览",
      "collector": {
        "kind": "custom",
        "ref": "hsr-bwiki-event"
      },
      "url": "https://wiki.biligame.com/sr/api.php?action=parse&page=%E6%B4%BB%E5%8A%A8%E4%B8%80%E8%A7%88&prop=text&format=json&formatversion=2"
    }
  ],
  "config": [
    {
      "id": "source:hsr:gacha",
      "label": "采集 官方公告（hsr:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:hsr:event",
      "label": "采集 Bwiki 活动一览（hsr:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "recurringTasks": [
    {
      "id": "hsr-echo-of-war",
      "gameServerId": "hsr",
      "label": "历战余响",
      "subtitle": "每周奖励",
      "cadence": "weekly",
      "rule": {
        "kind": "weekly",
        "weekday": 1
      },
      "trust": "community",
      "note": "每周一 04:00 重置。"
    },
    {
      "id": "hsr-simulated-universe",
      "gameServerId": "hsr",
      "label": "模拟宇宙 / 差分宇宙",
      "subtitle": "每周积分",
      "cadence": "weekly",
      "rule": {
        "kind": "weekly",
        "weekday": 1
      },
      "trust": "community",
      "note": "每周一 04:00 重置周积分与奖励。"
    },
    {
      "id": "hsr-golden-rotation",
      "gameServerId": "hsr",
      "label": "逐光捡金轮换",
      "subtitle": "末日幻影 / 虚构叙事 / 混沌回忆",
      "cadence": "custom",
      "rule": {
        "kind": "interval",
        "days": 14,
        "anchor": "2026-11-16T04:00:00+08:00"
      },
      "trust": "community",
      "note": "三种高难玩法每两周轮换；以 2026-11-16 末日幻影档期为锚点。"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/hsr/game-icons/hsr.png",
    "backgroundUrl": "/api/v1/plugin-assets/hsr/game-themes/hsr.jpg",
    "brandColor": "#7A4A5A"
  }
};

export const hsrEventCollector = defineSideCollector({
  id: 'hsr-bwiki-event',
  gameServerId: 'hsr',
  side: 'event',
  async collect(context: CollectorContext) {
    const items = await fetchHsrEventItems(context.fetch, context.now());
    return items.length > 0 ? { items } : { items, fail: { kind: 'nomatch', reason: 'BWiki 活动一览暂无当前活动' } };
  },
});

export const pluginModule = definePluginModule({ plugin, collectors: [hsrEventCollector] });
