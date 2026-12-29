// P9 官方插件包：少女前线2：追放（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "gf2",
  "contractVersion": 1,
  "games": [
    {
      "id": "gf2",
      "title": "少女前线2：追放"
    }
  ],
  "servers": [
    {
      "id": "gf2",
      "gameId": "gf2",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "gf2:gacha",
      "serverId": "gf2",
      "kind": "gacha",
      "trust": "official",
      "label": "官方公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "gf2:event",
      "serverId": "gf2",
      "kind": "official",
      "trust": "official",
      "label": "官方公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    }
  ],
  "config": [
    {
      "id": "source:gf2:gacha",
      "label": "采集 官方公告（gf2:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:gf2:event",
      "label": "采集 官方公告（gf2:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/gf2/game-icons/gf2.png",
    "backgroundUrl": "/api/v1/plugin-assets/gf2/game-themes/gf2.jpg",
    "brandColor": "#3F7F4A"
  }
};

export const pluginModule = definePluginModule({ plugin });
