// P8 样板：鸣潮 —— 独立采集器（仅替换 event 侧；gacha 仍复用通用 core 采集器）。
//
// 本文件只 import @gacha-center/plugin-sdk；不 import calendar-adapter / plugin-registry / server。
// `wuwa-event-override` 的解析逻辑完全在插件里实现，核心只提供 `{{ fetch, now }}` 上下文与
// 统一 transport；返回纯 CollectorItem[]，不接触数据库/存储/匹配/提醒。
import {
  definePluginModule,
  defineSideCollector,
  type CollectorContext,
  type CollectorItem,
  type GamePlugin,
} from '@gacha-center/plugin-sdk';

export const wuwaPlugin: GamePlugin = {
  "id": "wuwa",
  "contractVersion": 1,
  "games": [
    {
      "id": "wuwa",
      "title": "鸣潮"
    }
  ],
  "servers": [
    {
      "id": "wuwa",
      "gameId": "wuwa",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "wuwa:gacha",
      "serverId": "wuwa",
      "kind": "gacha",
      "trust": "official",
      "label": "官方公告",
      "url": "https://aki-gm-resources-back.aki-game.com/gamenotice/G152/entrypoint.json",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "wuwa:event",
      "serverId": "wuwa",
      "kind": "official",
      "trust": "official",
      "label": "官方公告",
      "url": "https://aki-gm-resources-back.aki-game.com/gamenotice/G152/entrypoint.json",
      "collector": {
        "kind": "custom",
        "ref": "wuwa-event-override"
      }
    }
  ],
  "collector": {
    "kind": "custom",
    "ref": "wuwa-event-override"
  },
  "recurringTasks": [
    {
      "id": "wuwa-daily-activity",
      "label": "每日活跃",
      "cadence": "daily",
      "rule": {
        "kind": "daily"
      },
      "gameServerId": "wuwa",
      "subtitle": "每日 04:00 重置",
      "trust": "community",
      "schedule": "0 4 * * *",
      "reminderOffsetsMinutes": [
        30
      ],
      "description": "每日重置（默认时刻由平台按游戏本地时区解释，可由用户覆盖）"
    },
    {
      "id": "wuwa-weekly-challenge",
      "label": "每周挑战",
      "cadence": "weekly",
      "rule": {
        "kind": "weekly",
        "weekday": 1
      },
      "gameServerId": "wuwa",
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
      "id": "wuwa-tower",
      "label": "逆境深塔",
      "cadence": "custom",
      "rule": {
        "kind": "interval",
        "days": 14,
        "anchor": "2026-04-27T04:00:00+08:00"
      },
      "gameServerId": "wuwa",
      "subtitle": "深境区奖励",
      "trust": "community",
      "note": "每两周周一 04:00 更新；以 2026-04-27 档期为锚点。"
    }
  ],
  "config": [
    {
      "id": "source:wuwa:event",
      "label": "采集官方活动公告（wuwa:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "保存到服务端偏好并参与采集过滤：关闭后不再调用自定义活动接口（wuwa-event-override 发请求前跳过），该侧保持 skipped，旧活动保留"
    },
    {
      "id": "source:wuwa:gacha",
      "label": "采集官方卡池公告（wuwa:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "保存到服务端偏好并参与采集过滤：wuwa:gacha 的 core 侧仍整区服抓取，开关只影响入库（旧卡池保留）"
    },
    {
      "id": "recurring-preset",
      "label": "周期任务预设",
      "type": "select",
      "defaultValue": "wuwa-default",
      "options": [
        {
          "value": "wuwa-default",
          "label": "默认（每日活跃 / 每周挑战）"
        },
        {
          "value": "wuwa-minimal",
          "label": "仅每日活跃"
        }
      ],
      "description": "仅展示预设；实际完成记录由平台保存"
    },
    {
      "id": "monthly-card",
      "label": "月卡预设",
      "type": "select",
      "defaultValue": "wuwa-monthly-card",
      "options": [
        {
          "value": "wuwa-monthly-card",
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
  "monthlyCards": [
    {
      "id": "wuwa-monthly-card",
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
    "brandColor": "#4B7F8F",
    "iconUrl": "/api/v1/plugin-assets/wuwa/game-icons/wuwa.png",
    "backgroundUrl": "/api/v1/plugin-assets/wuwa/game-themes/wuwa.jpg",
    "crop": {
      "x": 0,
      "y": 0.1,
      "width": 1,
      "height": 0.8
    }
  }
};


const ENTRY_URL = 'https://aki-gm-resources-back.aki-game.com/gamenotice/G152/76402e5b20be2c39f095a152090afddc/entrypoint.json';
const DEFAULT_TZ = 'Asia/Shanghai';

type Json = Record<string, unknown>;

async function fetchJson(fetchImpl: typeof fetch, url: string): Promise<Json> {
  const res = await fetchImpl(url, { signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`wuwa-event-http-${res.status}`);
  return await res.json() as Json;
}

function textOf(value: unknown): string {
  return String(value ?? '')
    .replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&')
    .replace(/&hellip;/gi, '…').replace(/&mdash;/gi, '—').replace(/&ndash;/gi, '–')
    .replace(/&ldquo;/gi, '“').replace(/&rdquo;/gi, '”').replace(/&lsquo;/gi, '‘').replace(/&rsquo;/gi, '’')
    .replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/&quot;/gi, '"')
    .replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
}

function titleOf(item: Json): string | null {
  const tabTitle = item.tabTitle;
  if (typeof tabTitle === 'string') {
    const value = textOf(tabTitle).replace(/\n+/g, ' ').trim();
    if (value) return value;
  }
  if (tabTitle && typeof tabTitle === 'object') {
    const titles = tabTitle as Record<string, unknown>;
    for (const key of ['zh-Hans', 'zh-Hant', 'en', 'ja']) {
      const value = textOf(titles[key]).replace(/\n+/g, ' ').trim();
      if (value) return value;
    }
  }
  const content = textOf(item.content).split('\n').map((s) => s.trim()).find(Boolean);
  return content ? content.slice(0, 120) : null;
}

function timestampOf(value: unknown): number | null {
  let n: number;
  if (typeof value === 'number') n = value;
  else if (typeof value === 'string' && /^\d+$/.test(value.trim())) n = Number(value.trim());
  else return null;
  if (!Number.isFinite(n) || n <= 0 || n < Date.UTC(1000, 0, 1) || n > Date.UTC(9999, 11, 31, 23, 59, 59, 999)) return null;
  return n;
}

/** 纯解析函数（SDK 样板）：旧 recommend/tag5 + 新 game/tag5+3 都可解析。 */
export function parseWuwaEventPayload(payload: Json, now = Date.now()): CollectorItem[] {
  const seen = new Set<string>();
  const out: CollectorItem[] = [];
  const groups = [payload.game, payload.recommend].filter(Array.isArray) as Json[][];
  for (const group of groups) {
    for (const raw of group) {
      if (!raw || typeof raw !== 'object') continue;
      const item = raw as Json;
      const tag = Number(item.tag);
      if (tag !== 3 && tag !== 5) continue;
      const id = item.id == null ? null : String(item.id);
      if (id && seen.has(id)) continue;
      if (id) seen.add(id);
      const title = titleOf(item);
      if (!title) continue;
      const start = timestampOf(item.startTimeMs);
      const end = timestampOf(item.endTimeMs);
      if (start != null && end != null && start > end) continue;
      if (end != null && end <= now) continue;
      const rawText = start != null && end != null
        ? `${new Date(start).toISOString()} ~ ${new Date(end).toISOString()}`
        : textOf(item.content).split('\n').slice(0, 2).join('\n') || null;
      out.push({
        key: id ? `wuwa:event:${id}` : undefined,
        title,
        startTs: start,
        endTs: end,
        tz: DEFAULT_TZ,
        raw: rawText ?? undefined,
        category: tag === 5 ? '限时活动' : '活动',
      });
    }
  }
  return out;
}

async function fetchWuwaEventItems(fetchImpl: typeof fetch, now: number): Promise<CollectorItem[]> {
  const entry = await fetchJson(fetchImpl, ENTRY_URL);
  const contentUrl = Array.isArray(entry.contentUrl) ? String(entry.contentUrl[0] ?? '') : '';
  const dir = contentUrl ? contentUrl.replace(/[^/]*$/, '') : ENTRY_URL.replace(/[^/]*$/, '');
  let payload: Json;
  try {
    payload = await fetchJson(fetchImpl, `${dir}zh-Hans.json`);
  } catch {
    payload = await fetchJson(fetchImpl, `${dir}notice.json`);
  }
  return parseWuwaEventPayload(payload, now);
}

/** SDK 采集器声明：ref 与 wuwa 插件的 source `wuwa:event` 的 collector.ref 一致。 */
export const wuwaEventCollector = defineSideCollector({
  id: 'wuwa-event-override',
  gameServerId: 'wuwa',
  side: 'event',
  async collect(context: CollectorContext) {
    const items = await fetchWuwaEventItems(context.fetch, context.now());
    return items.length > 0
      ? { items }
      : { items, fail: { kind: 'nomatch', reason: '官方公告暂无活动' } };
  },
});

export const wuwaPluginModule = definePluginModule({
  plugin: wuwaPlugin,
  collectors: [wuwaEventCollector],
});

export const pluginModule = wuwaPluginModule;
