// P9 官方插件包：公主连结Re:Dive（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "pcr",
  "contractVersion": 1,
  "games": [
    {
      "id": "pcr",
      "title": "公主连结Re:Dive"
    }
  ],
  "servers": [
    {
      "id": "pcr-jp",
      "gameId": "pcr",
      "regionLabel": "日服",
      "timezone": "Asia/Tokyo"
    },
    {
      "id": "pcr-tw",
      "gameId": "pcr",
      "regionLabel": "台服",
      "timezone": "Asia/Taipei"
    }
  ],
  "sources": [
    {
      "id": "pcr-jp:gacha",
      "serverId": "pcr-jp",
      "kind": "gacha",
      "trust": "official",
      "label": "官网公告（日文）",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "pcr-jp:event",
      "serverId": "pcr-jp",
      "kind": "official",
      "trust": "official",
      "label": "官网公告（日文）",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "pcr-tw:gacha",
      "serverId": "pcr-tw",
      "kind": "gacha",
      "trust": "official",
      "label": "官网公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "pcr-tw:event",
      "serverId": "pcr-tw",
      "kind": "official",
      "trust": "official",
      "label": "官网公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    }
  ],
  "config": [
    {
      "id": "source:pcr-jp:gacha",
      "label": "采集 官网公告（日文）（pcr-jp:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:pcr-jp:event",
      "label": "采集 官网公告（日文）（pcr-jp:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:pcr-tw:gacha",
      "label": "采集 官网公告（pcr-tw:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:pcr-tw:event",
      "label": "采集 官网公告（pcr-tw:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/pcr/game-icons/pcr.png",
    "backgroundUrl": "/api/v1/plugin-assets/pcr/game-themes/pcr.jpg",
    "brandColor": "#A84A7C"
  }
};

export const pluginModule = definePluginModule({ plugin });
