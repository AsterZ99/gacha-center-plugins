// P8 样板：原神 —— 复用通用 core 采集器（不写任何采集代码）。
//
// 本文件只 import @gacha-center/plugin-sdk；不 import calendar-adapter / plugin-registry / server。
// 所有 source 的 collector 都是 { kind: 'core', ref: 'gacha-calendar-core' }：声明完即可接入
// 核心已有的统一 transport 采集器，无需理解 core 内部结构。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const genshinPlugin: GamePlugin = {
  "id": "genshin",
  "contractVersion": 1,
  "games": [
    {
      "id": "genshin",
      "title": "原神"
    }
  ],
  "servers": [
    {
      "id": "genshin",
      "gameId": "genshin",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "genshin:gacha",
      "serverId": "genshin",
      "kind": "gacha",
      "trust": "community",
      "label": "Bwiki 往期祈愿",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://wiki.biligame.com/ys/api.php?action=parse&page=%E5%BE%80%E6%9C%9F%E7%A5%88%E6%84%BF&prop=text&format=json&formatversion=2"
    },
    {
      "id": "genshin:event",
      "serverId": "genshin",
      "kind": "wiki",
      "trust": "community",
      "label": "Bwiki 活动一览",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://wiki.biligame.com/ys/api.php?action=ask&query=%E5%88%86%E7%B1%BB%3A%E6%B4%BB%E5%8A%A8"
    }
  ],
  "config": [
    {
      "id": "source:genshin:gacha",
      "label": "采集 Bwiki 往期祈愿（genshin:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:genshin:event",
      "label": "采集 Bwiki 活动一览（genshin:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "recurringTasks": [
    {
      "id": "genshin-abyss",
      "gameServerId": "genshin",
      "label": "深境螺旋",
      "subtitle": "9–12 层",
      "cadence": "monthly",
      "rule": {
        "kind": "semimonthly",
        "days": [
          1,
          16
        ]
      },
      "trust": "community",
      "note": "每月 1 日和 16 日 04:00 重置；1–8 层不重置。"
    },
    {
      "id": "genshin-weekly-boss",
      "gameServerId": "genshin",
      "label": "周本·征讨领域",
      "subtitle": "每周奖励",
      "cadence": "weekly",
      "rule": {
        "kind": "weekly",
        "weekday": 1
      },
      "trust": "community",
      "note": "每周一 04:00 重置。"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/genshin/game-icons/genshin.png",
    "backgroundUrl": "/api/v1/plugin-assets/genshin/game-themes/genshin.jpg",
    "brandColor": "#6D4FA8"
  }
};

export const genshinPluginModule = definePluginModule({ plugin: genshinPlugin });

export const pluginModule = genshinPluginModule;
