// P9 官方插件包：BanG Dream！OurNotes（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "ournotes",
  "contractVersion": 1,
  "games": [
    {
      "id": "ournotes",
      "title": "BanG Dream！OurNotes"
    }
  ],
  "servers": [
    {
      "id": "ournotes",
      "gameId": "ournotes",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    },
    {
      "id": "ournotes-global",
      "gameId": "ournotes",
      "regionLabel": "国际服",
      "timezone": "UTC"
    }
  ],
  "sources": [
    {
      "id": "ournotes:gacha",
      "serverId": "ournotes",
      "kind": "gacha",
      "trust": "third_party",
      "label": "SPICA",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "ournotes:event",
      "serverId": "ournotes",
      "kind": "official",
      "trust": "official",
      "label": "官方公告（日文）",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "ournotes-global:gacha",
      "serverId": "ournotes-global",
      "kind": "gacha",
      "trust": "third_party",
      "label": "SPICA",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://l11-web-api.biligames.com/game/news/page?game_base_id=118241&show_position=1&lang=en"
    },
    {
      "id": "ournotes-global:event",
      "serverId": "ournotes-global",
      "kind": "community",
      "trust": "third_party",
      "label": "SPICA",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://l11-web-api.biligames.com/game/news/page?game_base_id=118241&show_position=1&lang=en"
    }
  ],
  "config": [
    {
      "id": "source:ournotes:gacha",
      "label": "采集 SPICA（ournotes:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:ournotes:event",
      "label": "采集 官方公告（日文）（ournotes:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:ournotes-global:gacha",
      "label": "采集 SPICA（ournotes-global:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:ournotes-global:event",
      "label": "采集 SPICA（ournotes-global:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/ournotes/game-icons/ournotes.png",
    "backgroundUrl": "/api/v1/plugin-assets/ournotes/game-themes/ournotes.jpg",
    "brandColor": "#3F7F4A"
  }
};

export const pluginModule = definePluginModule({ plugin });
