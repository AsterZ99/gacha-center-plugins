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
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "hl:gacha",
      "serverId": "hl",
      "kind": "gacha",
      "trust": "community",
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

async function fetchJson(fetchImpl: typeof fetch, url: string): Promise<Json> {
  const res = await fetchImpl(url, { signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`hl-gacha-http-${res.status}`);
  return await res.json() as Json;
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
const RECENT_CHANGES = `${WIKI_API}?action=query&list=recentchanges&rcnamespace=0&rclimit=100&rctype=edit|new&format=json&formatversion=2`;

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
  if (startTs == null || endTs == null || endTs <= startTs || endTs < now - 30 * 86_400_000) return [];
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
    startsConfidence: 'exact',
    endsConfidence: 'exact',
    tz: TZ,
    raw: `${timer[1]} ~ ${timer[2]}`,
    category: '限时建造',
  }];
}

export async function fetchHlGachaFromLatestEvent(fetchImpl: typeof fetch = fetch, now = Date.now()): Promise<CollectorItem[]> {
  const rc = await fetchJson(fetchImpl, RECENT_CHANGES);
  const query = rc.query as { recentchanges?: Array<{ title?: string }> } | undefined;
  const page = query?.recentchanges?.find((entry) => typeof entry.title === 'string'
    && entry.title.includes('活动专题')
    && !entry.title.includes('已击毁')
    && !entry.title.includes('往期'));
  if (!page?.title) return [];
  const parsed = await fetchJson(fetchImpl, `${WIKI_API}?action=parse&page=${encodeURIComponent(page.title)}&prop=wikitext&format=json&formatversion=2`);
  const wikitext = (parsed.parse as { wikitext?: unknown } | undefined)?.wikitext;
  if (typeof wikitext !== 'string') return [];
  return parseHlEventPage(wikitext, page.title, now);
}

export async function fetchHlGachaItems(fetchImpl: typeof fetch = fetch, now = Date.now()): Promise<CollectorItem[]> {
  const body = await fetchJson(fetchImpl, WIKI_URL);
  const parse = body.parse as { wikitext?: unknown } | undefined;
  const wikitext = typeof parse?.wikitext === 'string' ? parse.wikitext : '';
  if (!wikitext) throw new Error('hl-gacha-empty');
  const result = parseHlGachaWikitextDetailed(wikitext, now);
  if (result.invalid || result.items.length === 0) {
    const fallback = await fetchHlGachaFromLatestEvent(fetchImpl, now).catch(() => []);
    if (fallback.length > 0) return fallback;
  }
  if (result.invalid || result.windows === 0) throw new Error('hl-gacha-unparsed');
  return result.items;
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

export const pluginModule = definePluginModule({ plugin, collectors: [hlGachaCollector] });
