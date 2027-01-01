// P9 官方插件包：碧蓝航线（hl + hl-jp；独立 gacha 采集器，event 走 core）。
import { definePluginModule, defineSideCollector, type CollectorContext, type CollectorItem, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "azur-lane",
  "contractVersion": 1,
  "games": [
    {
      "id": "hl",
      "title": "碧蓝航线"
    }
  ],
  "servers": [
    {
      "id": "hl",
      "gameId": "hl",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    },
    {
      "id": "hl-jp",
      "gameId": "hl",
      "regionLabel": "日服",
      "timezone": "Asia/Tokyo"
    }
  ],
  "sources": [
    {
      "id": "hl:event",
      "serverId": "hl",
      "kind": "official",
      "trust": "official",
      "label": "官网公告",
      "url": "https://api.biligame.com/news/list?gameExtensionId=103&positionId=2&typeId=1",
      "collector": {
        "kind": "custom",
        "ref": "hl-event-override"
      }
    },
    {
      "id": "hl:gacha",
      "serverId": "hl",
      "kind": "gacha",
      "trust": "community",
      "dateOnly": true,
      "label": "BWiki 限时建造存档",
      "url": "https://wiki.biligame.com/blhx/api.php?action=parse&prop=wikitext&page=%E5%BB%BA%E9%80%A0%E6%A8%A1%E6%8B%9F%E5%99%A8%2F%E9%99%90%E6%97%B6%E5%BB%BA%E9%80%A0%2F%E5%AD%98%E6%A1%A3%E5%8C%BA&format=json&formatversion=2",
      "collector": {
        "kind": "custom",
        "ref": "hl-gacha-override"
      }
    },
    {
      "id": "hl-jp:gacha",
      "serverId": "hl-jp",
      "kind": "gacha",
      "trust": "official",
      "label": "官网公告（日服）",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://www.azurlane.jp/api/news/list?index=1&size=10"
    },
    {
      "id": "hl-jp:event",
      "serverId": "hl-jp",
      "kind": "official",
      "trust": "official",
      "label": "官网公告（日服）",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://www.azurlane.jp/api/news/list?index=1&size=10"
    }
  ],
  "collector": {
    "kind": "custom",
    "ref": "hl-gacha-override"
  },
  "config": [
    {
      "id": "source:hl:event",
      "label": "采集官网公告（hl:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "保存到服务端偏好并参与采集过滤：关闭后该来源不再入库，旧排期保留（core 仍会整区服抓取该区服的基础数据）"
    },
    {
      "id": "source:hl:gacha",
      "label": "采集 BWiki 卡池（hl:gacha，仅日期）",
      "type": "boolean",
      "defaultValue": true,
      "description": "独立单侧来源：关闭后本轮不再请求 BWiki，该侧保持 skipped（旧卡池保留）；仅给日期区间，不进入具体时刻提醒"
    },
    {
      "id": "recurring-preset",
      "label": "周期任务预设",
      "type": "select",
      "defaultValue": "hl-default",
      "options": [
        {
          "value": "hl-default",
          "label": "默认（每日任务 / 每周任务 / 演习）"
        },
        {
          "value": "hl-minimal",
          "label": "仅每日任务"
        }
      ],
      "description": "仅展示预设；实际完成记录由平台保存"
    },
    {
      "id": "monthly-card",
      "label": "月卡预设",
      "type": "select",
      "defaultValue": "hl-monthly-card",
      "options": [
        {
          "value": "hl-monthly-card",
          "label": "30 天月卡（到期前 3 天提醒）"
        },
        {
          "value": "none",
          "label": "不启用月卡预设"
        }
      ],
      "description": "订阅与续费记录由平台保存，插件只给默认值"
    },
    {
      "id": "source:hl-jp:gacha",
      "label": "采集 官网公告（日服）（hl-jp:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:hl-jp:event",
      "label": "采集 官网公告（日服）（hl-jp:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "recurringTasks": [
    {
      "id": "hl-daily-mission",
      "label": "每日任务",
      "cadence": "daily",
      "rule": {
        "kind": "daily"
      },
      "gameServerId": "hl",
      "subtitle": "每日 04:00 重置",
      "trust": "community",
      "schedule": "0 4 * * *",
      "reminderOffsetsMinutes": [
        30
      ],
      "description": "每日重置（默认时刻由平台按游戏本地时区解释，可由用户覆盖）"
    },
    {
      "id": "hl-weekly-mission",
      "label": "每周任务",
      "cadence": "weekly",
      "rule": {
        "kind": "weekly",
        "weekday": 1
      },
      "gameServerId": "hl",
      "subtitle": "每周一 04:00 重置",
      "trust": "community",
      "schedule": "0 4 * * 1",
      "reminderOffsetsMinutes": [
        60,
        1440
      ],
      "description": "每周重置（默认周一 04:00，可由用户覆盖）"
    },
    {
      "id": "hl-exercise",
      "label": "演习",
      "cadence": "daily",
      "rule": {
        "kind": "daily"
      },
      "gameServerId": "hl",
      "subtitle": "每日演习次数重置",
      "trust": "community",
      "schedule": "0 4 * * *",
      "reminderOffsetsMinutes": [
        30
      ],
      "description": "每日演习次数重置"
    }
  ],
  "monthlyCards": [
    {
      "id": "hl-monthly-card",
      "label": "月卡（30 天）",
      "durationDays": 30,
      "renewBeforeDays": 3,
      "defaultStackRule": "extend_from_expiry",
      "defaultRemindDaysBefore": [
        7,
        3,
        1
      ],
      "description": "到期前 3 天提醒续费；订阅记录由平台保存，插件只给默认值"
    }
  ],
  "theme": {
    "brandColor": "#0E7FC0",
    "iconUrl": "/api/v1/plugin-assets/azur-lane/game-icons/hl.png",
    "backgroundUrl": "/api/v1/plugin-assets/azur-lane/game-themes/hl.jpg",
    "crop": {
      "x": 0,
      "y": 0.1,
      "width": 1,
      "height": 0.8
    }
  }
};

const WIKI_URL = 'https://wiki.biligame.com/blhx/api.php?action=parse&prop=wikitext&page=%E5%BB%BA%E9%80%A0%E6%A8%A1%E6%8B%9F%E5%99%A8%2F%E9%99%90%E6%97%B6%E5%BB%BA%E9%80%A0%2F%E5%AD%98%E6%A1%A3%E5%8C%BA&format=json&formatversion=2';
const TZ = 'Asia/Shanghai';
type Json = Record<string, unknown>;

async function fetchJson(
  fetchImpl: typeof fetch,
  url: string,
  referer = 'https://wiki.biligame.com/blhx/',
): Promise<Json> {
  // BWiki / biligame 对无 Referer 的请求会返回 567；线上 transport 只补 UA，这里显式带上站点 Referer。
  const res = await fetchImpl(url, {
    headers: { 'user-agent': 'Mozilla/5.0 (compatible; GachaCenter/0.1)', referer },
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) {
    const error = new Error(`hl-gacha-http-${res.status}`) as Error & { status?: number; code?: string };
    error.status = res.status;
    error.code = `http_${res.status}`;
    throw error;
  }
  return await res.json() as Json;
}

/** 统一读取 HTTP 状态：兼容直接 Response 抛出的 status/code 与生产 transport 的结构化错误码/文案。 */
function hlHttpStatusOf(error: unknown): number | null {
  const e = error as { status?: unknown; code?: unknown; message?: unknown };
  if (typeof e?.status === 'number' && Number.isFinite(e.status)) return e.status;
  const code = typeof e?.code === 'string' ? e.code : '';
  const cm = /^http_(\d{3})$/.exec(code);
  if (cm) return Number(cm[1]);
  const mm = /\bHTTP\s+(\d{3})\b/i.exec(String(e?.message ?? ''));
  return mm ? Number(mm[1]) : null;
}

function localMs(date: string, time = '00:00:00'): number | null {
  const m = /^(\d{4})\.(\d{2})\.(\d{2})$/.exec(date);
  if (!m) return null;
  const ts = Date.parse(`${m[1]}-${m[2]}-${m[3]}T${time}+08:00`);
  return Number.isFinite(ts) ? ts : null;
}

export interface HlGachaParse { items: CollectorItem[]; windows: number; invalid: boolean }

/** 解析 wikitext 的「日期区间 → 角色名称/概率」存档；返回当前及未来卡池。 */
export function parseHlGachaWikitextDetailed(wikitext: string, now = Date.now()): HlGachaParse {
  const lineRe = /^\{\{建造模拟器\/限时建造\/存档区\|(.+?)\}\}$/;
  const windows: Array<{ start: number; end: number; names: string[]; raw: string }> = [];
  let current: { start: number; end: number; names: string[]; raw: string } | null = null;
  let invalid = false;
  const flush = () => { if (current) windows.push(current); current = null; };
  for (const line of wikitext.split(/\r?\n/)) {
    const m = lineRe.exec(line.trim());
    if (!m) continue;
    const args = m[1].split('|').map((x) => x.trim());
    const first = args[0] ?? '';
    const range = /^(\d{4}\.\d{2}\.\d{2})-(\d{4}\.\d{2}\.\d{2})$/.exec(first);
    // 日期行格式变化（如长横线）时不能当角色名追加到上一期；整轮标记解析失败。
    const dateLike = /\d{4}\s*\.\s*\d{2}\s*\.\s*\d{2}/.test(first);
    if (range) {
      flush();
      // BWiki 只给日期；保留日期用于展示，但两端具体时刻未知（不可触发精确提醒）。
      const start = localMs(range[1], '00:00:00');
      const end = localMs(range[2], '23:59:59');
      if (start != null && end != null && end > start) current = { start, end, names: [], raw: `${range[1]}-${range[2]}` };
    } else if (dateLike) {
      invalid = true;
      break;
    } else if (current && first) {
      current.names.push(first);
    }
  }
  flush();
  const items = invalid ? [] : windows
    .filter((w) => w.end > now)
    .map((w) => ({
      key: `hl:gacha:${w.start}`,
      title: `限时建造：${w.names.join('、') || '存档区'}`,
      show: w.names.join('、'),
      startTs: w.start,
      endTs: w.end,
      startsConfidence: 'unknown' as const,
      endsConfidence: 'unknown' as const,
      tz: TZ,
      raw: w.raw,
      category: '限时建造',
    }));
  return { items, windows: windows.length, invalid };
}

export function parseHlGachaWikitext(wikitext: string, now = Date.now()): CollectorItem[] {
  return parseHlGachaWikitextDetailed(wikitext, now).items;
}

const WIKI_API = 'https://wiki.biligame.com/blhx/api.php';
// 最近变更只看 100 条会被存档区批量编辑挤掉当期活动专题；放宽到 500（MediaWiki 上限）再按标题筛。
const RECENT_CHANGES = `${WIKI_API}?action=query&list=recentchanges&rcnamespace=0&rclimit=500&rctype=edit|new&format=json&formatversion=2`;
const MAX_EVENT_PAGES_TO_TRY = 10;

function parseSlashDate(text: string): number | null {
  const m = /^(\d{4})\/(\d{1,2})\/(\d{1,2})\s+(\d{1,2}):(\d{2})$/.exec(text.trim());
  if (!m) return null;
  return Date.parse(`${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}T${m[4].padStart(2, '0')}:${m[5]}:00+08:00`);
}

/** 从 BWiki 最新「活动专题」页解析限时建造：活动计时 + 获取方式=限时建造的角色。 */
export function parseHlEventPage(wikitext: string, pageTitle: string, now = Date.now()): CollectorItem[] {
  const timer = /活动计时\|海域活动\|([^|}]+)\|([^|}]+)/.exec(wikitext);
  if (!timer) return [];
  const startTs = parseSlashDate(timer[1]);
  const endTs = parseSlashDate(timer[2]);
  // 只接受仍在有效期内的卡池：已结束的历史活动专题不能作为当前卡池回退结果。
  if (startTs == null || endTs == null || endTs <= startTs || endTs <= now) return [];
  const names: string[] = [];
  for (const block of wikitext.split(/\{\| class="shipinfo"/).slice(1)) {
    const name = /'''名称'''：\{\{#invoke: 舰娘图标\|仅文字\|([^|}\n]+)/.exec(block)?.[1]?.trim();
    const method = /'''获取方式'''：([^\n]+)/.exec(block)?.[1] ?? '';
    if (name && method.includes('限时建造') && !names.includes(name)) names.push(name);
  }
  if (names.length === 0) return [];
  const eventName = pageTitle.replace(/^碧蓝海事局/, '').replace(/活动专题$/, '');
  return [{
    key: `hl:gacha:${pageTitle}`,
    title: `限时建造：${eventName}`,
    show: names.join('、'),
    startTs,
    endTs,
    // 来源声明 dateOnly=true（BWiki 存档/专题只作为日期级卡池）：回退路径也不得标 exact 触发精确提醒。
    startsConfidence: 'unknown',
    endsConfidence: 'unknown',
    tz: TZ,
    raw: `${timer[1]} ~ ${timer[2]}`,
    category: '限时建造',
  }];
}

export async function fetchHlGachaFromLatestEvent(fetchImpl: typeof fetch = fetch, now = Date.now()): Promise<CollectorItem[]> {
  const rc = await fetchJson(fetchImpl, RECENT_CHANGES);
  const query = rc.query as { recentchanges?: Array<{ title?: string }> } | undefined;
  const candidates = [...new Set((query?.recentchanges ?? [])
    .map((entry) => entry.title)
    .filter((title): title is string => typeof title === 'string'
      && title.includes('活动专题')
      && !title.includes('已击毁')
      && !title.includes('往期')))].slice(0, MAX_EVENT_PAGES_TO_TRY);
  for (const title of candidates) {
    const parsed = await fetchJson(fetchImpl, `${WIKI_API}?action=parse&page=${encodeURIComponent(title)}&prop=wikitext&format=json&formatversion=2`);
    const wikitext = (parsed.parse as { wikitext?: unknown } | undefined)?.wikitext;
    if (typeof wikitext !== 'string') continue;
    const items = parseHlEventPage(wikitext, title, now);
    if (items.length > 0) return items;
  }
  return [];
}

export async function fetchHlGachaItems(fetchImpl: typeof fetch = fetch, now = Date.now()): Promise<CollectorItem[]> {
  const body = await fetchJson(fetchImpl, WIKI_URL);
  const parse = body.parse as { wikitext?: unknown } | undefined;
  const wikitext = typeof parse?.wikitext === 'string' ? parse.wikitext : '';
  if (!wikitext) throw new Error('hl-gacha-empty');
  const result = parseHlGachaWikitextDetailed(wikitext, now);
  if (result.invalid || result.items.length === 0) {
    // 回退查询失败必须向上抛（该侧 down），不能伪装成 nomatch 洗掉来源健康度。
    const fallback = await fetchHlGachaFromLatestEvent(fetchImpl, now);
    if (fallback.length > 0) return fallback;
  }
  if (result.invalid || result.windows === 0) throw new Error('hl-gacha-unparsed');
  return result.items;
}

// ───────────────────────────── 官网公告活动（hl:event）─────────────────────────────
// core 的活动侧只取「最新一篇包含当期活动的维护公告」，跨多篇维护公告的长档活动（如
// 持续 3 周～2 个月的大型活动/世界巡游）在新库或重装后会缺失；同时 core 的日期锚点末尾会
// 把下一句的「每日00:00」误读成结束时刻。这里按官方多篇维护公告聚合当前/未来活动，并只从
// 端点日期后紧邻的文本读取时间/「维护」语义。

const HL_NEWS_LIST_BASE = 'https://api.biligame.com/news/list?gameExtensionId=103&positionId=2&typeId=1&pageSize=50';
const HL_NEWS_DETAIL_BASE = 'https://api.biligame.com/news/';
const HL_NEWS_REFERER = 'https://game.bilibili.com/blhx/';
const HL_EVENT_LOOKBACK_MS = 120 * 86_400_000;
const HL_EVENT_MAX_POSTS = 30;
const HL_EVENT_MAX_LIST_PAGES = 2;
const HL_EVENT_CACHE_TTL_MS = 24 * 3_600_000;
const HL_MAINTENANCE_START = { hour: 10, minute: 0 };

interface HlNewsRow { id?: string | number; title?: string; displayTime?: string; ctime?: string }
interface HlMaintenance { month: number; day: number; endHour: number; endMinute: number }
interface HlPostDay { year: number; month: number; day: number }

const HL_ENTITY_MAP: Record<string, string> = {
  nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'",
  middot: '·', times: '×', hellip: '…', mdash: '—', ndash: '–',
  lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', copy: '©', reg: '®', trade: '™',
};

function decodeHlEntities(value: string): string {
  return value.replace(/&(#\d+|#x[0-9a-f]+|[a-z][a-z0-9]{1,8});/gi, (match, key: string) => {
    const k = key.toLowerCase();
    if (k.startsWith('#x')) {
      const n = Number.parseInt(k.slice(2), 16);
      return Number.isFinite(n) ? String.fromCodePoint(n) : match;
    }
    if (k.startsWith('#')) {
      const n = Number.parseInt(k.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : match;
    }
    return HL_ENTITY_MAP[k] ?? match;
  });
}

function hlPlainText(html: string): string {
  return decodeHlEntities(String(html ?? '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/\r/g, '')
    .replace(/\s+/g, ' ')
  ).trim();
}

function hlPad2(n: number): string {
  return String(n).padStart(2, '0');
}

function hlTs(year: number, month: number, day: number, hour: number, minute: number): number | null {
  if (!Number.isInteger(year) || year < 2000 || month < 1 || month > 12 || day < 1 || day > 31) return null;
  if (!Number.isInteger(hour) || hour < 0 || hour > 23 || !Number.isInteger(minute) || minute < 0 || minute > 59) return null;
  const d = new Date(Date.UTC(year, month - 1, day));
  if (d.getUTCFullYear() !== year || d.getUTCMonth() !== month - 1 || d.getUTCDate() !== day) return null;
  return Date.parse(`${year}-${hlPad2(month)}-${hlPad2(day)}T${hlPad2(hour)}:${hlPad2(minute)}:00+08:00`);
}

function parseHlMaintenance(text: string): HlMaintenance | null {
  const m = /司令部将于\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日\s*(\d{1,2})\s*[:：]\s*(\d{2})\s*[~～]\s*(\d{1,2})\s*[:：]\s*(\d{2})/.exec(text);
  if (!m) return null;
  const month = Number(m[1]);
  const day = Number(m[2]);
  const endHour = Number(m[5]);
  const endMinute = Number(m[6]);
  if (hlTs(2026, month, day, endHour, endMinute) == null) return null;
  return { month, day, endHour, endMinute };
}

/** 公告发布日：标题里的 `（YYYY年M月D日…）` 优先，其次 CMS 的 displayTime/ctime，最后退回 now（UTC+8）。 */
function hlPostDayOf(post: { title?: unknown; displayTime?: unknown; ctime?: unknown }, now: number): HlPostDay {
  const title = String(post.title ?? '');
  const tm = /（\s*(\d{4})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日/.exec(title);
  if (tm) {
    const [year, month, day] = [Number(tm[1]), Number(tm[2]), Number(tm[3])];
    if (hlTs(year, month, day, 0, 0) != null) return { year, month, day };
  }
  const raw = String(post.displayTime || post.ctime || '');
  const dm = /^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})/.exec(raw);
  if (dm) {
    const [year, month, day] = [Number(dm[1]), Number(dm[2]), Number(dm[3])];
    if (hlTs(year, month, day, 0, 0) != null) return { year, month, day };
  }
  const local = new Date(now + 8 * 3_600_000);
  return { year: local.getUTCFullYear(), month: local.getUTCMonth() + 1, day: local.getUTCDate() };
}

function hlNewsTimestamp(row: HlNewsRow): number {
  const raw = String(row.displayTime || row.ctime || '');
  const m = /^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})(?:[ T](\d{1,2}):(\d{2}))?/.exec(raw);
  if (!m) return NaN;
  const ts = hlTs(Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4] ?? 0), Number(m[5] ?? 0));
  return ts ?? NaN;
}

interface HlDateAnchor {
  explicitYear: number | null;
  month: number;
  day: number;
  rest: string;
  dateText: string;
}

function hlDateAnchor(text: string): HlDateAnchor | null {
  const m = /(?:(\d{4})\s*年\s*)?(\d{1,2})\s*月\s*(\d{1,2})\s*日/.exec(text);
  if (!m) return null;
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (hlTs(2026, month, day, 0, 0) == null) return null;
  return {
    explicitYear: m[1] == null ? null : Number(m[1]),
    month,
    day,
    rest: text.slice(m.index + m[0].length),
    dateText: m[0].trim(),
  };
}

/** 12 月公告里的「1月1日」应按公告发布日就近落到次年，而不是一律当年。 */
function hlChooseStartYear(anchor: HlDateAnchor, postYear: number | null, postDay: HlPostDay | null): number | null {
  if (anchor.explicitYear != null) return anchor.explicitYear;
  if (postYear == null && postDay == null) return null;
  if (postDay == null) return postYear;
  const postAt = hlTs(postDay.year, postDay.month, postDay.day, 0, 0);
  if (postAt == null) return postYear;
  let bestYear = postDay.year;
  let bestDiff = Infinity;
  for (const year of [postDay.year, postDay.year + 1, postDay.year - 1]) {
    const ts = hlTs(year, anchor.month, anchor.day, 0, 0);
    if (ts == null) continue;
    const diff = Math.abs(ts - postAt);
    if (diff < bestDiff) { bestDiff = diff; bestYear = year; }
  }
  return bestYear;
}

const HL_RELATIVE_START_RE = /^\s*(?:[（(][^）)]*[）)])?\s*(维护后|更新后|开服后|维护结束后|版本更新后)/;

function hlStartOf(anchor: HlDateAnchor, year: number, maint: HlMaintenance | null): { ts: number | null; confidence: 'exact' | 'inferred' | 'unknown'; suffix: string } {
  const relative = HL_RELATIVE_START_RE.exec(anchor.rest);
  if (relative) {
    if (maint && maint.month === anchor.month && maint.day === anchor.day) {
      const ts = hlTs(year, anchor.month, anchor.day, maint.endHour, maint.endMinute);
      if (ts != null) return { ts, confidence: 'inferred', suffix: relative[1] };
    }
    // 维护窗口缺失但日期明确：保留日期（00:00）并标 unknown，不丢弃整条排期；开始提醒会因非 exact 自动关闭。
    return { ts: hlTs(year, anchor.month, anchor.day, 0, 0), confidence: 'unknown', suffix: relative[1] };
  }
  const tm = /^\s*(?:[（(][^）)]*[）)])?\s*(\d{1,2})\s*[:：]\s*(\d{1,2})/.exec(anchor.rest);
  if (tm) {
    const ts = hlTs(year, anchor.month, anchor.day, Number(tm[1]), Number(tm[2]));
    return ts == null
      ? { ts: null, confidence: 'unknown', suffix: '' }
      : { ts, confidence: 'exact', suffix: tm[0].trim() };
  }
  // 只给了开始日期、没有时刻：保留日期并标 unknown（不触发开始提醒），仍可保存排期与结束提醒。
  return { ts: hlTs(year, anchor.month, anchor.day, 0, 0), confidence: 'unknown', suffix: '' };
}

function hlEndYear(anchor: HlDateAnchor, startAnchor: HlDateAnchor, startYear: number): number {
  if (anchor.explicitYear != null) return anchor.explicitYear;
  const beforeStart = anchor.month < startAnchor.month
    || (anchor.month === startAnchor.month && anchor.day < startAnchor.day);
  return beforeStart ? startYear + 1 : startYear;
}

function hlEndOf(anchor: HlDateAnchor, year: number): { ts: number | null; confidence: 'exact' | 'inferred' | 'unknown'; suffix: string } {
  const tm = /^\s*(?:[（(][^）)]*[）)])?\s*(\d{1,2})\s*[:：]\s*(\d{1,2})/.exec(anchor.rest);
  if (tm) {
    const ts = hlTs(year, anchor.month, anchor.day, Number(tm[1]), Number(tm[2]));
    return { ts, confidence: 'exact', suffix: tm[0].trim() };
  }
  const maint = /^\s*(?:[（(][^）)]*[）)])?\s*(?:版本)?维护/.exec(anchor.rest);
  if (maint) {
    // 「~ M月D日维护」= 当日维护开始时活动即结束；国服港区维护固定 10:00 开始（历次维护公告均如此）。
    const ts = hlTs(year, anchor.month, anchor.day, HL_MAINTENANCE_START.hour, HL_MAINTENANCE_START.minute);
    return { ts, confidence: 'inferred', suffix: maint[0].trim() };
  }
  // 只给了日期、未给任何时刻/维护说明：保留 23:59 供展示与状态判断，但不得标 exact 触发精确结束提醒。
  return { ts: hlTs(year, anchor.month, anchor.day, 23, 59), confidence: 'unknown', suffix: '' };
}

export interface HlEventWindow {
  startTs: number;
  endTs: number;
  startsConfidence: 'exact' | 'inferred' | 'unknown';
  endsConfidence: 'exact' | 'inferred' | 'unknown';
  raw: string;
}

export function parseHlWindowText(
  text: string,
  postYear: number | null,
  maint: HlMaintenance | null,
  postDay?: HlPostDay | null,
): HlEventWindow | null {
  const sep = /[~～]/.exec(text);
  if (!sep) return null;
  const startAnchor = hlDateAnchor(text.slice(0, sep.index));
  const endAnchor = hlDateAnchor(text.slice(sep.index + 1));
  if (!startAnchor || !endAnchor) return null;
  const startYear = hlChooseStartYear(startAnchor, postYear, postDay ?? null);
  if (startYear == null) return null;
  const start = hlStartOf(startAnchor, startYear, maint);
  if (start.ts == null) return null;
  const endYear = hlEndYear(endAnchor, startAnchor, startYear);
  const end = hlEndOf(endAnchor, endYear);
  if (end.ts == null || end.ts <= start.ts) return null;
  const join = (dateText: string, suffix: string) => {
    if (!suffix) return dateText;
    return /^[维护更开版]/.test(suffix) ? `${dateText}${suffix}` : `${dateText} ${suffix}`;
  };
  return {
    startTs: start.ts,
    endTs: end.ts,
    startsConfidence: start.confidence,
    endsConfidence: end.confidence,
    raw: `${join(startAnchor.dateText, start.suffix)} ~ ${join(endAnchor.dateText, end.suffix)}`,
  };
}

/** 取当前条目片段里最后一个平衡的 `「…」`，支持嵌套引号（`「A「B」C」` 不被截断）。 */
function lastBalancedQuoted(text: string): string | null {
  let depth = 0;
  let start = -1;
  let last: { start: number; end: number } | null = null;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '「') {
      if (depth === 0) start = i;
      depth++;
    } else if (ch === '」' && depth > 0) {
      depth--;
      if (depth === 0 && start >= 0) last = { start, end: i + 1 };
    }
  }
  return last ? text.slice(last.start + 1, last.end - 1) : null;
}

/** 从当前活动条目前缀提取标题：先按句末/分号/编号截取当前条，再取平衡引号；无引号时做保守清洗。 */
function hlEventName(text: string, at: number, prevAnchorEnd = 0): string {
  const rawHead = text.slice(Math.max(0, at - 180, prevAnchorEnd), at);
  let cut = -1;
  for (const re of [/[。；;\n]/g, /(?:^|\s)\d{1,2}[.、．]\s*/g]) {
    re.lastIndex = 0;
    let hit: RegExpExecArray | null;
    while ((hit = re.exec(rawHead)) !== null) {
      const end = hit.index + hit[0].length;
      if (end > cut) cut = end;
      if (hit[0].length === 0) re.lastIndex++;
    }
  }
  let segment = cut >= 0 ? rawHead.slice(cut) : rawHead;
  segment = segment.replace(/^[\s\d一二三四五六七八九十.、]+/, '');
  // 条目内出现多个「…」（如「信标·META」限时开放「可怖·META」挑战）时保留整句，避免只取最后一个引号名。
  let quoteCount = 0;
  let quoteDepth = 0;
  for (const ch of segment) {
    if (ch === '「') {
      if (quoteDepth === 0) quoteCount++;
      quoteDepth++;
    } else if (ch === '」' && quoteDepth > 0) {
      quoteDepth--;
    }
  }
  if (quoteCount >= 2) {
    const full = segment
      .replace(/^[◆◇■●※\s]+/, '')
      .replace(/[◆◇■●※（(【[\s]+$/, '')
      .replace(/[，,：:]\s*$/, '')
      .replace(/「\s+/g, '「')
      .replace(/\s+」/g, '」')
      .replace(/\s+/g, ' ')
      .trim();
    if (full) return full.slice(0, 60);
  }
  const quoted = lastBalancedQuoted(segment);
  if (quoted) {
    const name = quoted.replace(/\s+/g, ' ').trim();
    if (name) return name.slice(0, 60);
  }
  let name = segment
    .replace(/^[◆◇■●※\s]+/, '')
    .replace(/[◆◇■●※（(【[\s]+$/, '')
    .replace(/[，,：:]\s*$/, '')
    .replace(/[「」『』]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const m = /(?:开启|新增|开放|上架|复刻|举办)(?:限时|大型|特别|复刻)?(?:活动|作战|玩法)?\s*(?:[：:]\s*)?(.+)$/.exec(name);
  if (m && m[1].trim()) name = m[1].trim();
  name = name.replace(/^[，,：:\s]+/, '').replace(/[，,：:\s]+$/, '').trim();
  return name.slice(0, 60) || '活动';
}

export function parseHlEventDetail(
  detail: { content?: unknown; title?: unknown; displayTime?: unknown; ctime?: unknown },
  now = Date.now(),
): CollectorItem[] {
  const content = typeof detail.content === 'string' ? detail.content : '';
  if (!content.trim()) throw new Error('hl-event-detail-empty');
  const text = hlPlainText(content);
  const postDay = hlPostDayOf(detail, now);
  const maint = parseHlMaintenance(text);
  const out: CollectorItem[] = [];
  const seen = new Set<string>();
  // 「活动时间」为主；「开放时间」只在明确的「限时开放/限时开启」活动语境下采用，
  // 避免把奖励领取、兑换商店、补给商店等开放窗口误当普通活动。
  const re = /活动时间|开放时间/g;
  let m: RegExpExecArray | null;
  let prevAnchorEnd = 0;
  while ((m = re.exec(text)) !== null) {
    const titleBoundary = prevAnchorEnd;
    prevAnchorEnd = m.index + m[0].length;
    if (m[0] === '开放时间') {
      const prefix = text.slice(Math.max(0, m.index - 100), m.index);
      const boundary = Math.max(prefix.lastIndexOf('。'), prefix.lastIndexOf('；'), prefix.lastIndexOf(';'), prefix.lastIndexOf('\n'));
      const head = prefix.slice(boundary + 1);
      if (!/限时开放|限时开启/.test(head)) continue;
      if (/奖励|领取|兑换|商店|补给|购买|上架|售卖|礼包|换装|皮肤/.test(head)) continue;
    }
    const tail = text.slice(m.index + m[0].length, m.index + m[0].length + 180).replace(/^[:：\s]+/, '');
    const cut = tail.search(/[；;。\n]/);
    const body = (cut >= 0 ? tail.slice(0, cut) : tail).trim();
    const win = parseHlWindowText(body, postDay.year, maint, postDay);
    if (!win) continue;
    const title = hlEventName(text, m.index, titleBoundary);
    const key = `${title}|${win.startTs}|${win.endTs}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      key: `hl:event:${hashString(key)}`,
      title,
      startTs: win.startTs,
      endTs: win.endTs,
      startsConfidence: win.startsConfidence,
      endsConfidence: win.endsConfidence,
      tz: TZ,
      raw: win.raw,
      category: '',
    });
  }
  return out;
}

function hashString(value: string): string {
  let h = 5381;
  for (const ch of value) h = ((h << 5) + h + ch.codePointAt(0)!) >>> 0;
  return h.toString(16);
}

interface HlEventCacheEntry { at: number; items: CollectorItem[] }
const hlEventCaches = new WeakMap<typeof fetch, Map<string, HlEventCacheEntry>>();

function hlEventCacheFor(fetchImpl: typeof fetch): Map<string, HlEventCacheEntry> {
  let cache = hlEventCaches.get(fetchImpl);
  if (!cache) {
    cache = new Map();
    hlEventCaches.set(fetchImpl, cache);
  }
  return cache;
}

/**
 * 聚合多篇维护公告里的当前/未来活动。
 * · 列表/详情任一请求失败 → 整侧抛错（down），保留旧记录并正确反映来源健康度；
 * · 按公告发布日回溯 120 天（覆盖跨月/跨年的长档活动），详情按 fetch 实现缓存 24h；
 * · 同名活动只在窗口重叠时视为同一期并由新公告覆盖；窗口不重叠则保留为不同期。
 */
export async function fetchHlEventItems(fetchImpl: typeof fetch = fetch, now = Date.now()): Promise<CollectorItem[]> {
  const rows: HlNewsRow[] = [];
  const seenIds = new Set<string>();
  for (let page = 1; page <= HL_EVENT_MAX_LIST_PAGES; page++) {
    const body = await fetchJson(fetchImpl, `${HL_NEWS_LIST_BASE}&pageNum=${page}`, HL_NEWS_REFERER);
    if (body.code !== 0 || !Array.isArray(body.data)) throw new Error(`hl-event-list-changed:${String(body.code ?? 'unknown')}`);
    const pageRows = body.data as HlNewsRow[];
    for (const row of pageRows) {
      if (!row || row.id == null) continue;
      const id = String(row.id);
      if (seenIds.has(id)) continue;
      seenIds.add(id);
      rows.push(row);
    }
    if (pageRows.length < 50) break;
    const maintenanceDates = pageRows
      .filter((row) => row && typeof row.title === 'string' && /维护公告|更新公告/.test(row.title))
      .map((row) => hlNewsTimestamp(row))
      .filter((ts) => Number.isFinite(ts));
    if (maintenanceDates.length > 0 && Math.min(...maintenanceDates) < now - HL_EVENT_LOOKBACK_MS) break;
  }
  const posts = rows
    .filter((row) => row && row.id != null && typeof row.title === 'string' && /维护公告|更新公告/.test(row.title))
    .map((row) => ({
      id: String(row.id),
      title: row.title ?? '',
      displayTime: row.displayTime ?? '',
      ctime: row.ctime ?? '',
      sortKey: row.displayTime || row.ctime || '',
      at: hlNewsTimestamp(row),
    }))
    .sort((a, b) => (a.sortKey < b.sortKey ? 1 : a.sortKey > b.sortKey ? -1 : 0))
    .filter((post) => !Number.isFinite(post.at) || post.at >= now - HL_EVENT_LOOKBACK_MS)
    .slice(0, HL_EVENT_MAX_POSTS);
  if (posts.length === 0) return [];

  const cache = hlEventCacheFor(fetchImpl);
  // 选中维护公告的失败语义：最新公告/5xx/网络失败 → 整侧 down；
  // 仅非最新历史公告的 404/410（确认下架）可跳过，避免长期 404 让当前活动永久 stale。
  const parsedByPost = await Promise.all(posts.map(async (post, index) => {
    const cacheKey = `${post.id}|${post.sortKey}`;
    const cached = cache.get(cacheKey);
    if (cached && now >= cached.at && now - cached.at < HL_EVENT_CACHE_TTL_MS) {
      return { post, items: cached.items };
    }
    let detail: Json;
    try {
      detail = await fetchJson(fetchImpl, `${HL_NEWS_DETAIL_BASE}${post.id}`, HL_NEWS_REFERER);
    } catch (error) {
      const message = (error as Error)?.message ?? String(error);
      const status = hlHttpStatusOf(error);
      if (index > 0 && (status === 404 || status === 410)) {
        return { post, items: [] };
      }
      throw new Error(`hl-event-detail-fetch-failed:${post.id}:${message}`);
    }
    const data = detail.data as Record<string, unknown> | undefined;
    if (!data || typeof data.content !== 'string') throw new Error(`hl-event-detail-changed:${post.id}`);
    const items = parseHlEventDetail({
      ...data,
      title: data.title ?? post.title,
      displayTime: data.displayTime ?? post.displayTime,
      ctime: data.ctime ?? post.ctime,
    }, now);
    cache.set(cacheKey, { at: now, items });
    return { post, items };
  }));

  const byTitle = new Map<string, CollectorItem[]>();
  const items: CollectorItem[] = [];
  for (const { items: parsed } of parsedByPost) {
    for (const item of parsed) {
      if (item.startTs == null || item.endTs == null || item.endTs < now) continue;
      const titleNorm = (item.title ?? '').replace(/\s+/g, '');
      if (!titleNorm) continue;
      const existing = byTitle.get(titleNorm) ?? [];
      // 只有起止完全相同才是同一份窗口的重复（保留新公告）；同起点不同终点也可能是不同期，
      // 两份都保留，由核心按同批重叠歧义进入身份核对。
      if (existing.some((previous) => previous.startTs === item.startTs && previous.endTs === item.endTs)) continue;
      existing.push(item);
      byTitle.set(titleNorm, existing);
      items.push(item);
    }
  }
  items.sort((a, b) => ((a.startTs ?? Infinity) - (b.startTs ?? Infinity)) || String(a.title).localeCompare(String(b.title)));
  return items;
}

export const hlGachaCollector = defineSideCollector({
  id: 'hl-gacha-override',
  gameServerId: 'hl',
  side: 'gacha',
  async collect(context: CollectorContext) {
    const gacha = await fetchHlGachaItems(context.fetch, context.now());
    return gacha.length > 0
      ? { items: gacha }
      : { items: gacha, fail: { kind: 'nomatch', reason: 'BWiki 存档暂无当前卡池' } };
  },
});

export const hlEventCollector = defineSideCollector({
  id: 'hl-event-override',
  gameServerId: 'hl',
  side: 'event',
  async collect(context: CollectorContext) {
    const events = await fetchHlEventItems(context.fetch, context.now());
    return events.length > 0
      ? { items: events }
      : { items: events, fail: { kind: 'nomatch', reason: '官网公告暂无当前或未来活动' } };
  },
});

export const pluginModule = definePluginModule({ plugin, collectors: [hlGachaCollector, hlEventCollector] });
