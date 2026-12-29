// 官方插件包：白银之城（Silver Palace，Elementa）
//
// 数据源：官方站点 `/server/index.php/home/news_list` + `/home/news_detail`（zh-cn）。
// 该游戏 core 未收录，因此使用 SDK 的整区服 EntryCollector：一次拉取 events 列表与详情，
// 按标题把「限时剧目 / 限时独白 / 破幕」归 gacha，其余归 event。
import {
  defineEntryCollector,
  definePluginModule,
  type CollectorContext,
  type CollectorItem,
  type EntryCollectorResult,
  type GamePlugin,
} from '@gacha-center/plugin-sdk';

const API_BASE = 'https://silverpalace.elementagames.com/server/index.php';
const LIST_URL = `${API_BASE}/home/news_list`;
const DETAIL_URL = `${API_BASE}/home/news_detail`;
const DEFAULT_TZ = 'Asia/Shanghai';
const GACHA_TITLE_RE = /限时剧目|限时独白|破幕|卡池|概率提升/;
const IGNORE_TITLE_RE = /违规账号|处罚公示|公平运营|常见问题|修复与优化|版本更新说明|已知问题|打击公告/;

interface SilverListRow {
  id?: string;
  title?: string;
  category?: string;
  publish_date?: string;
}

interface SilverDetail {
  id?: string;
  title?: string;
  category?: string;
  content?: string;
  publish_date?: string;
}

export interface SilverWindow {
  startTs: number | null;
  endTs: number | null;
  /** 端点精度：date=只到日（不应作为精确时刻提醒）；datetime=含时分。 */
  startsPrecision: 'date' | 'datetime' | null;
  endsPrecision: 'date' | 'datetime' | null;
  raw: string;
}

/** 去除 HTML 标签，保留段落换行；官方正文含大量 <p>/<br>。 */
export function htmlText(html: string): string {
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

function toTs(
  year: string | undefined, month: string | undefined, day: string | undefined,
  hour: string | undefined, minute: string | undefined, second: string | undefined,
  endOfDay = false,
): number {
  if (!year || !month || !day) return NaN;
  const y = Number(year); const m = Number(month); const d = Number(day);
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return NaN;
  const hasTime = hour !== undefined;
  const hh = hasTime ? hour : endOfDay ? '23' : '00';
  const mm = hasTime ? (minute ?? '0') : endOfDay ? '59' : '00';
  const ss = hasTime ? (second ?? '0') : endOfDay ? '59' : '00';
  return Date.parse(`${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}T${hh.padStart(2, '0')}:${mm.padStart(2, '0')}:${ss.padStart(2, '0')}+08:00`);
}

const DATE_RE = /(\d{4})\s*[年\/-]\s*(\d{1,2})\s*[月\/-]\s*(\d{1,2})\s*日?(?:\s*(\d{1,2})\s*[:：]\s*(\d{2})(?:\s*[:：]\s*(\d{2}))?)?/g;
const RANGE_SPECIAL_RE = /[~～—–]|至|到/;
const RANGE_HYPHEN_RE = /\s+-\s+/;

function findRangeSeparator(line: string): { index: number; length: number } | null {
  const candidates: Array<{ index: number; length: number }> = [];
  const special = RANGE_SPECIAL_RE.exec(line);
  if (special) candidates.push({ index: special.index, length: special[0].length });
  const hyphen = RANGE_HYPHEN_RE.exec(line);
  if (hyphen) {
    const index = hyphen.index + hyphen[0].indexOf('-');
    candidates.push({ index, length: 1 });
  }
  candidates.sort((a, b) => a.index - b.index);
  return candidates[0] ?? null;
}

/** 从公告正文中解析「开始 ~ 结束」窗口；日期级端点保留 timestamps，但 confidence 由调用方标 unknown。 */
export function parseSilverWindow(text: string): SilverWindow | null {
  for (const rawLine of text.split('\n')) {
    const line = rawLine.trim();
    if (!line) continue;
    const separator = findRangeSeparator(line);
    if (!separator) continue;
    const matches = [...line.matchAll(DATE_RE)].map((match) => ({
      ts: toTs(match[1], match[2], match[3], match[4], match[5], match[6], false),
      endTs: toTs(match[1], match[2], match[3], match[4], match[5], match[6], true),
      precision: match[4] === undefined ? 'date' as const : 'datetime' as const,
      index: match.index ?? 0,
    })).filter((match) => Number.isFinite(match.ts) && Number.isFinite(match.endTs));
    if (matches.length >= 2) {
      const first = matches[0];
      const last = matches[matches.length - 1];
      if (last.endTs > first.ts) {
        return {
          startTs: first.ts,
          endTs: last.endTs,
          startsPrecision: first.precision,
          endsPrecision: last.precision,
          raw: line,
        };
      }
      continue;
    }
    if (matches.length === 1) {
      const match = matches[0];
      if (match.index > separator.index) {
        return {
          startTs: null,
          endTs: match.endTs,
          startsPrecision: null,
          endsPrecision: match.precision,
          raw: line,
        };
      }
      const after = line.slice(separator.index + separator.length);
      if (/版本更新维护前|维护前|结束时间待定/.test(after)) continue;
      return {
        startTs: match.ts,
        endTs: null,
        startsPrecision: match.precision,
        endsPrecision: null,
        raw: line,
      };
    }
  }
  return null;
}

async function fetchList(fetchImpl: typeof fetch, page: number): Promise<{ rows: SilverListRow[]; totalPage: number }> {
  const url = `${LIST_URL}?lang=zh-cn&type=events&page=${page}&size=50`;
  const response = await fetchImpl(url, { signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`silver-palace-list-http-${response.status}`);
  const body = await response.json() as { code?: number; data?: { list?: SilverListRow[]; total_page?: number } };
  if (body.code !== 0) throw new Error(`silver-palace-list-api-${body.code ?? 'unknown'}`);
  return { rows: body.data?.list ?? [], totalPage: Math.max(1, Number(body.data?.total_page ?? 1)) };
}

async function fetchDetail(fetchImpl: typeof fetch, id: string): Promise<SilverDetail> {
  const url = `${DETAIL_URL}?id=${encodeURIComponent(id)}`;
  const response = await fetchImpl(url, { signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`silver-palace-detail-http-${response.status}`);
  const body = await response.json() as { code?: number; data?: SilverDetail };
  if (body.code !== 0 || !body.data) throw new Error(`silver-palace-detail-api-${body.code ?? 'unknown'}`);
  return body.data;
}

export async function fetchSilverPalaceRecord(fetchImpl: typeof fetch): Promise<EntryCollectorResult> {
  const first = await fetchList(fetchImpl, 1);
  const rows = [...first.rows];
  for (let page = 2; page <= first.totalPage; page++) rows.push(...(await fetchList(fetchImpl, page)).rows);
  const gacha: CollectorItem[] = [];
  const events: CollectorItem[] = [];
  for (const row of rows) {
    if (!row.id || !row.title || IGNORE_TITLE_RE.test(row.title)) continue;
    const detail = await fetchDetail(fetchImpl, row.id);
    const parsed = parseSilverWindow(htmlText(detail.content ?? ''));
    if (!parsed || (parsed.startTs === null && parsed.endTs === null)) continue;
    const item: CollectorItem = {
      key: `silver-palace:${row.id}`,
      sourceNamespace: 'elementa-silver-palace-news',
      noticeId: row.id,
      itemId: 'window',
      title: row.title,
      startTs: parsed.startTs,
      endTs: parsed.endTs,
      // 日期级端点保留 timestamps 供日历使用，但用 unknown 语义让 UI 只显示日期且不触发提醒。
      startsConfidence: parsed.startTs === null || parsed.startsPrecision === 'date' ? 'unknown' : 'exact',
      endsConfidence: parsed.endTs === null || parsed.endsPrecision === 'date' ? 'unknown' : 'exact',
      tz: DEFAULT_TZ,
      raw: parsed.raw,
      category: row.category ?? 'events',
    };
    (GACHA_TITLE_RE.test(row.title) ? gacha : events).push(item);
  }
  return {
    gacha,
    events,
    gachaFail: gacha.length > 0 ? null : { kind: 'nomatch', reason: '官方 events 暂无卡池窗口' },
    eventFail: events.length > 0 ? null : { kind: 'nomatch', reason: '官方 events 暂无活动窗口' },
  };
}

export const plugin: GamePlugin = {
  id: 'silver-palace',
  contractVersion: 1,
  games: [{ id: 'silver-palace', title: '白银之城', aliases: ['Silver Palace', '白銀之城'] }],
  servers: [{ id: 'silver-palace-cn', gameId: 'silver-palace', regionLabel: '国服', timezone: 'Asia/Shanghai' }],
  sources: [
    {
      id: 'silver-palace-cn:gacha',
      serverId: 'silver-palace-cn',
      kind: 'gacha',
      trust: 'official',
      label: '官方公告·卡池',
      url: `${LIST_URL}?lang=zh-cn&type=events`,
      collector: { kind: 'custom', ref: 'silver-palace-entry' },
    },
    {
      id: 'silver-palace-cn:event',
      serverId: 'silver-palace-cn',
      kind: 'official',
      trust: 'official',
      label: '官方公告·活动',
      url: `${LIST_URL}?lang=zh-cn&type=events`,
      collector: { kind: 'custom', ref: 'silver-palace-entry' },
    },
  ],
  config: [
    {
      id: 'source:silver-palace-cn:gacha',
      label: '采集 官方公告·卡池（silver-palace-cn:gacha）',
      type: 'boolean',
      defaultValue: true,
      description: '来源开关（服务端偏好）；关闭只影响入库',
    },
    {
      id: 'source:silver-palace-cn:event',
      label: '采集 官方公告·活动（silver-palace-cn:event）',
      type: 'boolean',
      defaultValue: true,
      description: '来源开关（服务端偏好）；关闭只影响入库',
    },
  ],
  theme: {
    iconUrl: '/api/v1/plugin-assets/silver-palace/game-icons/silver-palace.png',
    backgroundUrl: '/api/v1/plugin-assets/silver-palace/game-themes/silver-palace.jpg',
    brandColor: '#B89B5E',
  },
};

export const silverPalaceEntryCollector = defineEntryCollector({
  id: 'silver-palace-entry',
  gameServerId: 'silver-palace-cn',
  async collect(context: CollectorContext): Promise<EntryCollectorResult> {
    return fetchSilverPalaceRecord(context.fetch);
  },
});

export const pluginModule = definePluginModule({ plugin, entryCollectors: [silverPalaceEntryCollector] });
