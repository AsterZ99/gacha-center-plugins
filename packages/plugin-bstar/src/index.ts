// P9 官方插件包：蓝色星原（整区服 EntryCollector，核心未收录整区服源）。
import { createHash } from 'node:crypto';
import { defineEntryCollector, definePluginModule, type CollectorContext, type CollectorItem, type EntryCollectorResult, type GamePlugin } from '@gacha-center/plugin-sdk';

const API_BASE = 'https://api-grp.manjuu.com';
const LIST_URL = `${API_BASE}/announce/web/announcement/pagelatestlist?page=1&pageSize=10`;
const DETAIL_URL = `${API_BASE}/announce/web/announcement/getdetail`;
const DEFAULT_TZ = 'Asia/Shanghai';

export const plugin: GamePlugin = {
  "id": "bstar",
  "contractVersion": 1,
  "games": [
    {
      "id": "bstar",
      "title": "蓝色星原：旅谣"
    }
  ],
  "servers": [
    {
      "id": "bstar-cn",
      "gameId": "bstar",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "bstar-cn:gacha",
      "serverId": "bstar-cn",
      "kind": "gacha",
      "trust": "official",
      "label": "官方公告",
      "url": "https://api-grp.manjuu.com/announce/web/announcement/pagelatestlist?page=1&pageSize=10",
      "collector": {
        "kind": "custom",
        "ref": "custom-bstar"
      }
    },
    {
      "id": "bstar-cn:event",
      "serverId": "bstar-cn",
      "kind": "community",
      "trust": "community",
      "label": "GAGETHER 活动补充（社区）",
      "url": "https://gagether.wiki/zh/games/azur-promilia/browse?region=cn&kind=event",
      "collector": {
        "kind": "custom",
        "ref": "custom-bstar"
      }
    }
  ],
  "collector": {
    "kind": "custom",
    "ref": "custom-bstar"
  },
  "config": [
    {
      "id": "source:bstar-cn:event",
      "label": "采集 GAGETHER 活动补充（bstar-cn:event，社区）",
      "type": "boolean",
      "defaultValue": true,
      "description": "保存到服务端偏好并参与采集过滤：关闭后该来源不再入库，旧排期保留；整区服采集器仍会整区服请求一次"
    },
    {
      "id": "source:bstar-cn:gacha",
      "label": "采集官方卡池公告（bstar-cn:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "官方公告来源（非日期级，可用于具体时刻提醒）；关闭只影响入库，不减少整区服请求"
    },
    {
      "id": "recurring-preset",
      "label": "周期任务预设",
      "type": "select",
      "defaultValue": "bstar-default",
      "options": [
        {
          "value": "bstar-default",
          "label": "默认（每日委托 / 每周任务）"
        },
        {
          "value": "bstar-minimal",
          "label": "仅每日委托"
        }
      ],
      "description": "仅展示预设；实际完成记录由平台保存"
    },
    {
      "id": "monthly-card",
      "label": "月卡预设",
      "type": "select",
      "defaultValue": "bstar-monthly-card",
      "options": [
        {
          "value": "bstar-monthly-card",
          "label": "30 天月卡（到期前 3 天提醒）"
        },
        {
          "value": "none",
          "label": "不启用月卡预设"
        }
      ],
      "description": "订阅与续费记录由平台保存，插件只给默认值"
    }
  ],
  "recurringTasks": [
    {
      "id": "bstar-daily-commission",
      "label": "每日委托",
      "cadence": "daily",
      "rule": {
        "kind": "daily"
      },
      "gameServerId": "bstar-cn",
      "subtitle": "每日 04:00 重置",
      "trust": "community",
      "schedule": "0 4 * * *",
      "reminderOffsetsMinutes": [
        30
      ],
      "description": "每日重置（默认时刻由平台按游戏本地时区解释，可由用户覆盖）"
    },
    {
      "id": "bstar-weekly-commission",
      "label": "每周任务",
      "cadence": "weekly",
      "rule": {
        "kind": "weekly",
        "weekday": 1
      },
      "gameServerId": "bstar-cn",
      "subtitle": "每周一 04:00 重置",
      "trust": "community",
      "schedule": "0 4 * * 1",
      "reminderOffsetsMinutes": [
        60,
        1440
      ],
      "description": "每周重置（默认周一 04:00，可由用户覆盖）"
    }
  ],
  "monthlyCards": [
    {
      "id": "bstar-monthly-card",
      "label": "月卡（30 天）",
      "durationDays": 30,
      "renewBeforeDays": 3,
      "defaultStackRule": "extend_from_expiry",
      "defaultRemindDaysBefore": [
        7,
        3,
        1
      ],
      "description": "到期前 3 天提醒续费；订阅记录由平台保存"
    }
  ],
  "theme": {
    "brandColor": "#3B82F6",
    "iconUrl": "/api/v1/plugin-assets/bstar/game-icons/bstar.png",
    "backgroundUrl": "/api/v1/plugin-assets/bstar/game-themes/bstar.jpg",
    "crop": {
      "x": 0,
      "y": 0.1,
      "width": 1,
      "height": 0.8
    }
  }
};

export function manjuuSign(url: string, timestamp: number): string {
  const parsed = new URL(url);
  const params = [...parsed.searchParams.entries()].sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`).join('&');
  return createHash('md5').update(`${timestamp}${params}`).digest('hex');
}

function signedHeaders(url: string, now: number): Record<string, string> {
  return {
    'content-type': 'application/json',
    lang: 'zh',
    timestamp: String(now),
    sign: manjuuSign(url, now),
    'device-id': 'gacha-center-sync',
    'sdk-version': '2.4.1',
    'user-agent': 'Mozilla/5.0 GachaCenter/0.1',
    referer: 'https://azurpromilia.manjuu.com/',
  };
}

interface BstarListRow { id: string; title: string; type: string; startTime: number }
interface BstarListData { rows?: BstarListRow[]; total?: number }

/** 公告列表分页（API 单页最多 10）。 */
async function fetchList(fetchImpl: typeof fetch, page: number, now: number): Promise<BstarListRow[]> {
  const url = `${API_BASE}/announce/web/announcement/pagelatestlist?page=${page}&pageSize=10`;
  const res = await fetchImpl(url, { headers: signedHeaders(url, now), signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`bstar-list-http-${res.status}`);
  const body = await res.json() as { code?: number; data?: BstarListData; msg?: string };
  if (body.code !== 0) throw new Error(`bstar-list-api-${body.code ?? 'unknown'}:${body.msg ?? ''}`);
  return body.data?.rows ?? [];
}

async function fetchDetail(fetchImpl: typeof fetch, id: string, now: number): Promise<string> {
  const url = `${DETAIL_URL}?id=${encodeURIComponent(id)}`;
  const res = await fetchImpl(url, { headers: signedHeaders(url, now), signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`bstar-detail-http-${res.status}`);
  const body = await res.json() as { code?: number; data?: { contentUrl?: string }; msg?: string };
  if (body.code !== 0 || !body.data?.contentUrl) throw new Error(`bstar-detail-api-${body.code ?? 'unknown'}:${body.msg ?? ''}`);
  const html = await fetchImpl(body.data.contentUrl, { signal: AbortSignal.timeout(20_000) });
  if (!html.ok) throw new Error(`bstar-content-http-${html.status}`);
  return html.text();
}

/** 去标签并保留段落边界；不引入 DOM 依赖。 */
export function htmlText(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    // 块级标签保留段落边界；strong/span 等行内标签不能把同一句话切成多行。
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

export interface ParsedWindow { startTs: number | null; endTs: number; raw: string }
/** 解析公告正文中的 `YYYY年M月D日[时间][开服后] - YYYY年M月D日 HH:MM`。 */
export function parseWindowFromText(text: string): ParsedWindow | null {
  const re = /(\d{4})年(\d{1,2})月(\d{1,2})日(?:\s*(\d{1,2}):(\d{2}))?(?:\s*(?:开服后|维护后|更新后))?\s*[-~～—至]\s*(\d{4})年(\d{1,2})月(\d{1,2})日\s*(\d{1,2}):(\d{2})/;
  for (const line of text.split('\n').map((s) => s.trim()).filter(Boolean)) {
    const m = re.exec(line);
    if (!m) continue;
    const [, sy, sm, sd, sh, smin, ey, em, ed, eh, emin] = m;
    const endTs = Date.parse(`${ey}-${em.padStart(2, '0')}-${ed.padStart(2, '0')}T${eh.padStart(2, '0')}:${emin}:00+08:00`);
    const startTs = sh && smin
      ? Date.parse(`${sy}-${sm.padStart(2, '0')}-${sd.padStart(2, '0')}T${sh.padStart(2, '0')}:${smin}:00+08:00`)
      : null;
    if (!Number.isFinite(endTs)) continue;
    if (startTs != null && (!Number.isFinite(startTs) || endTs <= startTs)) continue;
    return { startTs: startTs != null && Number.isFinite(startTs) ? startTs : null, endTs, raw: line };
  }
  return null;
}

function isIgnored(title: string): boolean {
  return /概率公示|说明|常见问题|定档|预下载|版本更新|测试|福利|激励计划|企业微信|充值返还|云·|配置需求/i.test(title);
}
function isGacha(title: string): boolean {
  return /观测|卡池|祈愿|扭蛋/i.test(title);
}

const GAGETHER_BROWSE = 'https://gagether.wiki/zh/games/azur-promilia/browse?region=cn&kind=event';

function stripTags(html: string): string {
  return html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
}

/** GAGETHER 社区活动源（CN）：官方公告 API 没有游戏内活动窗口时作为 event fallback。 */
export async function fetchGagetherEvents(fetchImpl: typeof fetch = fetch): Promise<CollectorItem[]> {
  const browse = await fetchImpl(GAGETHER_BROWSE, { signal: AbortSignal.timeout(20_000) });
  if (!browse.ok) throw new Error(`bstar-gagether-http-${browse.status}`);
  const html = await browse.text();
  const links = [...html.matchAll(/<h2><a href="([^"]+)"[^>]*>([\s\S]*?)<\/a><\/h2><p>([\s\S]*?)<\/p>/g)]
    .map((m) => ({ href: m[1], title: stripTags(m[2]) }))
    .filter((entry) => entry.href.includes('/items/'))
    .slice(0, 20);
  const items: CollectorItem[] = [];
  let detailErrors = 0;
  for (const entry of links) {
    const url = new URL(entry.href, 'https://gagether.wiki').toString();
    const page = await fetchImpl(url, { signal: AbortSignal.timeout(20_000) });
    if (!page.ok) {
      detailErrors++;
      continue;
    }
    const body = await page.text();
    // 只取 document-dates 内的活动窗口；页面头部第一个 <time> 是“发布日期”，不能当开始时间。
    const documentDates = /<dl class="document-dates">([\s\S]*?)<\/dl>/.exec(body)?.[1] ?? '';
    const times = [...documentDates.matchAll(/<time dateTime="([^"]+)"/g)].map((m) => m[1]);
    if (times.length < 2) continue;
    const isDateOnly = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value);
    const startTs = Date.parse(isDateOnly(times[0]) ? `${times[0]}T00:00:00+08:00` : times[0]);
    const endTs = Date.parse(isDateOnly(times[1]) ? `${times[1]}T23:59:59+08:00` : times[1]);
    if (!Number.isFinite(startTs) || !Number.isFinite(endTs) || endTs <= startTs) continue;
    let hash = 5381;
    for (const ch of entry.title) hash = ((hash << 5) + hash + ch.codePointAt(0)!) >>> 0;
    const noticeId = entry.href.split('/').pop() ?? entry.title;
    items.push({
      key: `bstar:gagether:${noticeId}`,
      sourceNamespace: 'gagether-azur-promilia',
      noticeId,
      itemId: `window:${hash.toString(16)}`,
      title: entry.title,
      startTs,
      endTs,
      startsConfidence: isDateOnly(times[0]) ? 'unknown' : 'exact',
      endsConfidence: isDateOnly(times[1]) ? 'unknown' : 'exact',
      tz: DEFAULT_TZ,
      raw: `${times[0]} ~ ${times[1]}`,
      category: '活动',
    });
  }
  if (links.length > 0 && items.length === 0 && detailErrors > 0) {
    throw new Error(`bstar-gagether-detail-unavailable (${detailErrors}/${links.length})`);
  }
  return items;
}

export async function fetchBstarRecord(fetchImpl: typeof fetch = fetch, now = Date.now()): Promise<EntryCollectorResult> {
  const rows: BstarListRow[] = [];
  for (const page of [1, 2]) rows.push(...await fetchList(fetchImpl, page, now));
  const gacha: CollectorItem[] = [];
  const events: CollectorItem[] = [];
  for (const row of rows) {
    if (!row.id || !row.title || isIgnored(row.title)) continue;
    const html = await fetchDetail(fetchImpl, row.id, now);
    const parsed = parseWindowFromText(htmlText(html));
    if (!parsed) continue;
    const item: CollectorItem = {
      key: `bstar:${row.id}`,
      sourceNamespace: 'manjuu-bstar-announcement',
      noticeId: row.id,
      itemId: 'window',
      title: row.title,
      startTs: parsed.startTs,
      endTs: parsed.endTs,
      tz: DEFAULT_TZ,
      raw: parsed.raw,
      category: row.type,
    };
    (isGacha(row.title) ? gacha : events).push(item);
  }
  // 官方公告没有游戏内活动窗口时，补 GAGETHER 社区活动源（不外泄为官方）。
  let communityError: string | null = null;
  if (events.length === 0) {
    try {
      for (const item of await fetchGagetherEvents(fetchImpl)) {
        if (!events.some((existing) => existing.title === item.title)) events.push(item);
      }
    } catch (error) {
      // 社区源故障是 down，不能伪装成 nomatch；官方卡池仍继续。
      communityError = (error as Error)?.message ?? String(error);
    }
  }
  return {
    gacha,
    events,
    gachaFail: gacha.length ? null : { kind: 'nomatch', reason: '官方公告暂无卡池窗口' },
    eventFail: events.length
      ? null
      : communityError
        ? { kind: 'down', reason: `社区活动源失败：${communityError}` }
        : { kind: 'nomatch', reason: '官方公告与社区活动源暂无活动窗口' },
  };
}


export const bstarEntryCollector = defineEntryCollector({
  id: 'custom-bstar',
  gameServerId: 'bstar-cn',
  async collect(context: CollectorContext): Promise<EntryCollectorResult> {
    return fetchBstarRecord(context.fetch, context.now());
  },
});

export const pluginModule = definePluginModule({ plugin, entryCollectors: [bstarEntryCollector] });
