// P9 官方插件包：Fate/Grand Order（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "fgo",
  "contractVersion": 1,
  "games": [
    {
      "id": "fgo",
      "title": "Fate/Grand Order"
    }
  ],
  "servers": [
    {
      "id": "fgo",
      "gameId": "fgo",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    },
    {
      "id": "fgo-jp",
      "gameId": "fgo",
      "regionLabel": "日服",
      "timezone": "Asia/Tokyo"
    }
  ],
  "sources": [
    {
      "id": "fgo:gacha",
      "serverId": "fgo",
      "kind": "gacha",
      "trust": "community",
      "label": "Bwiki",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "fgo:event",
      "serverId": "fgo",
      "kind": "wiki",
      "trust": "community",
      "label": "Bwiki",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "fgo-jp:gacha",
      "serverId": "fgo-jp",
      "kind": "gacha",
      "trust": "third_party",
      "label": "Atlas Academy（日文）",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "fgo-jp:event",
      "serverId": "fgo-jp",
      "kind": "community",
      "trust": "third_party",
      "label": "Atlas Academy（日文）",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    }
  ],
  "config": [
    {
      "id": "source:fgo:gacha",
      "label": "采集 Bwiki（fgo:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:fgo:event",
      "label": "采集 Bwiki（fgo:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:fgo-jp:gacha",
      "label": "采集 Atlas Academy（日文）（fgo-jp:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:fgo-jp:event",
      "label": "采集 Atlas Academy（日文）（fgo-jp:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/fgo/game-icons/fgo.png",
    "backgroundUrl": "/api/v1/plugin-assets/fgo/game-themes/fgo.jpg",
    "brandColor": "#7A3F7A"
  }
};

export const pluginModule = definePluginModule({ plugin });
