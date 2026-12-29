// 官方插件包：异环（NTE / 完美世界）
//
// 核心内置的 NTE collector 目前对官网新版 HTML 返回 nomatch；这里用官方
// `news/gamebroad` 列表 + 版本更新公告正文做整区服 EntryCollector，不引入登录/Cookie。
// gacha/event 由条目标题分侧：角色/弧盘/棋盘/研募/盲盒/卡池 → gacha，其余活动 → event。
import {
  defineEntryCollector,
  definePluginModule,
  type CollectorContext,
  type CollectorItem,
  type EntryCollectorResult,
  type GamePlugin,
} from '@gacha-center/plugin-sdk';

const LIST_URL = 'https://yh.wanmei.com/m/news/gamebroad/';
const DEFAULT_TZ = 'Asia/Shanghai';
const GACHA_TITLE_RE = /角色|弧盘|棋盘|研募|盲盒|卡池|返场/;

interface NewsRow { id: string; url: string; title: string; publishDate: string }

function stripHtml(html: string): string {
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

function tsOf(year: number, month: number, day: number, hour = 0, minute = 0, second = 0, endOfDay = false): number {
  const hh = endOfDay ? 23 : hour;
  const mm = endOfDay ? 59 : minute;
  const ss = endOfDay ? 59 : second;
  const ts = Date.parse(`${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}+08:00`);
  if (!Number.isFinite(ts)) return NaN;
  // 回读本地日期，禁止 2月30日/13月1日等被 Date 自动溢出。
  const local = new Date(ts + 8 * 3_600_000);
  if (local.getUTCFullYear() !== year || local.getUTCMonth() + 1 !== month || local.getUTCDate() !== day
    || local.getUTCHours() !== hh || local.getUTCMinutes() !== mm || local.getUTCSeconds() !== ss) return NaN;
  return ts;
}

interface ParsedDate { year?: number; month: number; day: number; hour?: number; minute?: number; second?: number }
const DATE_TIME_RE = /(?:(\d{4})\s*[年\/]\s*)?(\d{1,2})\s*[月\/]\s*(\d{1,2})\s*日?(?:\s*(\d{1,2})[:：](\d{2})(?:\s*[:：](\d{2}))?)?/;
function parseDateToken(text: string): ParsedDate | null {
  const m = DATE_TIME_RE.exec(text);
  if (!m) return null;
  const year = m[1] === undefined ? undefined : Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const hour = m[4] === undefined ? undefined : Number(m[4]);
  const minute = m[5] === undefined ? undefined : Number(m[5]);
  const second = m[6] === undefined ? undefined : Number(m[6]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  if (hour !== undefined && (hour > 23 || minute == null || minute > 59 || (second != null && second > 59))) return null;
  return { ...(year === undefined ? {} : { year }), month, day, ...(hour === undefined ? {} : { hour, minute, ...(second === undefined ? {} : { second }) }) };
}

function parseMaintenanceEnd(text: string): number | null {
  const m = /更新维护时间[：:]\s*(\d{4})年(\d{1,2})月(\d{1,2})日\s*(\d{1,2})[:：](\d{2})(?::(\d{2}))?\s*[-~至]\s*(\d{1,2})[:：](\d{2})(?::(\d{2}))?/.exec(text);
  if (!m) return null;
  const ts = tsOf(Number(m[1]), Number(m[2]), Number(m[3]), Number(m[7]), Number(m[8]), m[9] === undefined ? 0 : Number(m[9]));
  return Number.isFinite(ts) ? ts : null;
}

interface ParsedWindow { startTs: number | null; endTs: number; startsConfidence: 'exact' | 'inferred' | 'unknown'; endsConfidence: 'exact' | 'unknown'; raw: string }

function endpointTs(parts: ParsedDate, year: number, endOfDay: boolean): number {
  return tsOf(year, parts.month, parts.day, parts.hour, parts.minute, parts.second, endOfDay);
}

/**
 * 年份推断：枚举候选年份，选取开始/结束两端整体最接近「维护结束或公告发布时间」且 end > start 的组合。
 * - 显式年份固定不参与候选；
 * - 近期历史活动（如 12/27 公告里的 11/26~12/31）与跨年未来活动（1/1~1/10）都由距离自然选出；
 * - 无法形成合法窗口时返回 null。
 */
function parseActivityValue(value: string, publishDate: string, maintenanceEnd: number | null): ParsedWindow | null {
  const parts = value.trim().split(/\s*[-~～—–至到]\s*/);
  if (parts.length < 2) return null;
  const left = parts[0].trim();
  const right = parts.slice(1).join('-').trim();
  const end = parseDateToken(right);
  if (!end) return null;
  const leftDate = parseDateToken(left);
  const isRelative = /版本更新后|更新后|开服后|维护后/.test(left);
  if (!isRelative && !leftDate) return null;

  const publishTs = Date.parse(`${publishDate}T12:00:00+08:00`);
  const fallbackRef = Number.isFinite(publishTs) ? publishTs : Date.now();
  const referenceTs = maintenanceEnd ?? fallbackRef;
  const referenceLocal = new Date(referenceTs + 8 * 3_600_000);
  const referenceYear = referenceLocal.getUTCFullYear();
  const yearCandidates = new Set<number>();
  for (const center of [referenceYear, leftDate?.year, end.year]) {
    if (center == null) continue;
    for (let delta = -2; delta <= 2; delta++) yearCandidates.add(center + delta);
  }
  const years = [...yearCandidates].sort((a, b) => a - b);
  const endOfDay = end.hour === undefined;
  const rawEnds = end.year != null
    ? [{ ts: endpointTs(end, end.year, endOfDay), confidence: endOfDay ? 'unknown' as const : 'exact' as const }]
    : years.map((year) => ({ ts: endpointTs(end, year, endOfDay), confidence: endOfDay ? 'unknown' as const : 'exact' as const }));
  const ends = rawEnds.filter((entry) => Number.isFinite(entry.ts));
  if (ends.length === 0) return null;

  const starts: Array<{ ts: number | null; confidence: 'exact' | 'inferred' | 'unknown' }> = [];
  if (isRelative) {
    if (maintenanceEnd != null) starts.push({ ts: maintenanceEnd, confidence: 'inferred' });
    else if (leftDate) starts.push({ ts: endpointTs(leftDate, leftDate.year ?? referenceYear, false), confidence: 'unknown' });
    else starts.push({ ts: null, confidence: 'unknown' });
  } else if (leftDate) {
    if (leftDate.year != null) starts.push({ ts: endpointTs(leftDate, leftDate.year, false), confidence: leftDate.hour === undefined ? 'unknown' : 'exact' });
    else for (const year of years) starts.push({ ts: endpointTs(leftDate, year, false), confidence: leftDate.hour === undefined ? 'unknown' : 'exact' });
  }
  const finiteStarts = starts.filter((entry) => entry.ts == null || Number.isFinite(entry.ts));
  if (finiteStarts.length === 0) return null;

  let best: { startTs: number | null; endTs: number; startsConfidence: 'exact' | 'inferred' | 'unknown'; endsConfidence: 'exact' | 'unknown'; score: number; startDistance: number } | null = null;
  for (const start of finiteStarts) {
    for (const finish of ends) {
      if (start.ts != null && finish.ts <= start.ts) continue;
      const endDistance = Math.abs(finish.ts - referenceTs);
      const score = start.ts == null ? endDistance : endDistance + Math.abs(start.ts - referenceTs);
      const startDistance = start.ts == null ? 0 : Math.abs(start.ts - referenceTs);
      if (best == null || score < best.score || (score === best.score && startDistance < best.startDistance)) {
        best = { startTs: start.ts, endTs: finish.ts, startsConfidence: start.confidence, endsConfidence: finish.confidence, score, startDistance };
      }
    }
  }
  if (!best) return null;
  return { startTs: best.startTs, endTs: best.endTs, startsConfidence: best.startsConfidence, endsConfidence: best.endsConfidence, raw: value.trim() };
}

function hashTitle(title: string): string {
  let h = 5381;
  for (const ch of title) h = ((h << 5) + h + ch.codePointAt(0)!) >>> 0;
  return h.toString(16);
}

async function fetchList(fetchImpl: typeof fetch): Promise<NewsRow[]> {
  const response = await fetchImpl(LIST_URL, { signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`nte-list-http-${response.status}`);
  const html = await response.text();
  const rows: NewsRow[] = [];
  const re = /<a[^>]+href="([^"]*\/m\/news\/gamebroad\/(\d{8})\/(\d+)\.html)"[^>]*>([\s\S]*?)<\/a>/g;
  for (const match of html.matchAll(re)) {
    const title = stripHtml(match[4]).replace(/\s+/g, ' ').trim();
    if (!title) continue;
    rows.push({ id: match[3], url: `https://yh.wanmei.com${match[1]}`, title, publishDate: `${match[2].slice(0, 4)}-${match[2].slice(4, 6)}-${match[2].slice(6, 8)}` });
  }
  return rows.slice(0, 12);
}

async function fetchDetail(fetchImpl: typeof fetch, row: NewsRow): Promise<string> {
  const response = await fetchImpl(row.url, { signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`nte-detail-http-${response.status}`);
  return response.text();
}

export async function fetchNteRecord(fetchImpl: typeof fetch): Promise<EntryCollectorResult> {
  const rows = await fetchList(fetchImpl);
  const gacha: CollectorItem[] = [];
  const events: CollectorItem[] = [];
  for (const row of rows) {
    if (!/版本更新公告|更新公告|活动说明|活动公告/.test(row.title)) continue;
    const html = await fetchDetail(fetchImpl, row);
    const text = stripHtml(html);
    const maintenanceEnd = parseMaintenanceEnd(text);
    let lastTitle = '';
    for (const rawLine of text.split('\n')) {
      const line = rawLine.trim();
      if (!line) continue;
      if (line.startsWith('●')) {
        lastTitle = line.replace(/^●\s*/, '').trim();
        continue;
      }
      const activity = /^(活动时间|开放时间|开启时间)[：:]\s*(.+)$/.exec(line);
      if (!activity || !lastTitle) continue;
      if (/折扣|时装|补偿/.test(lastTitle)) continue;
      const parsed = parseActivityValue(activity[2], row.publishDate, maintenanceEnd);
      if (!parsed) continue;
      const side = GACHA_TITLE_RE.test(lastTitle) ? 'gacha' : 'event';
      const item: CollectorItem = {
        key: `nte:${row.id}:${hashTitle(lastTitle)}`,
        sourceNamespace: 'wanmei-nte-gamebroad',
        noticeId: row.id,
        itemId: `window:${hashTitle(lastTitle)}`,
        title: lastTitle,
        startTs: parsed.startTs,
        endTs: parsed.endTs,
        startsConfidence: parsed.startsConfidence,
        endsConfidence: parsed.endsConfidence,
        tz: DEFAULT_TZ,
        raw: parsed.raw,
        category: side,
      };
      (side === 'gacha' ? gacha : events).push(item);
    }
  }
  return {
    gacha,
    events,
    gachaFail: gacha.length > 0 ? null : { kind: 'nomatch', reason: '官网公告暂无卡池窗口' },
    eventFail: events.length > 0 ? null : { kind: 'nomatch', reason: '官网公告暂无活动窗口' },
  };
}

export const plugin: GamePlugin = {
  "id": "nte",
  "contractVersion": 1,
  "games": [
    {
      "id": "nte",
      "title": "异环"
    }
  ],
  "servers": [
    {
      "id": "nte",
      "gameId": "nte",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "nte:gacha",
      "serverId": "nte",
      "kind": "gacha",
      "trust": "official",
      "label": "官网公告",
      "collector": {
        "kind": "custom",
        "ref": "nte-official"
      },
      "url": "https://yh.wanmei.com/m/news/gamebroad/"
    },
    {
      "id": "nte:event",
      "serverId": "nte",
      "kind": "official",
      "trust": "official",
      "label": "官网公告",
      "collector": {
        "kind": "custom",
        "ref": "nte-official"
      },
      "url": "https://yh.wanmei.com/m/news/gamebroad/"
    }
  ],
  "config": [
    {
      "id": "source:nte:gacha",
      "label": "采集 官网公告（nte:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:nte:event",
      "label": "采集 官网公告（nte:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "recurringTasks": [
    {
      "id": "nte-outer-realm",
      "gameServerId": "nte",
      "label": "轨外之境·特别路线",
      "subtitle": "限时环线",
      "cadence": "custom",
      "rule": {
        "kind": "interval",
        "days": 14,
        "anchor": "2026-06-18T04:00:00+08:00"
      },
      "trust": "community",
      "note": "轨外之境特别路线约 14 天轮换；全日路线常驻不重置。"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/nte/game-icons/nte.png",
    "backgroundUrl": "/api/v1/plugin-assets/nte/game-themes/nte.jpg",
    "brandColor": "#5C6E2E"
  }
};

export const nteOfficialCollector = defineEntryCollector({
  id: 'nte-official',
  gameServerId: 'nte',
  async collect(context: CollectorContext): Promise<EntryCollectorResult> {
    return fetchNteRecord(context.fetch);
  },
});

export const pluginModule = definePluginModule({ plugin, entryCollectors: [nteOfficialCollector] });
