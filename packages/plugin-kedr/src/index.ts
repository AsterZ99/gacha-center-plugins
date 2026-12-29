// P9 官方插件包：雪松（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "kedr",
  "contractVersion": 1,
  "games": [
    {
      "id": "kedr",
      "title": "雪松"
    }
  ],
  "servers": [
    {
      "id": "kedr",
      "gameId": "kedr",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "kedr:gacha",
      "serverId": "kedr",
      "kind": "gacha",
      "trust": "community",
      "label": "Bwiki",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "kedr:event",
      "serverId": "kedr",
      "kind": "wiki",
      "trust": "community",
      "label": "Bwiki",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    }
  ],
  "config": [
    {
      "id": "source:kedr:gacha",
      "label": "采集 Bwiki（kedr:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:kedr:event",
      "label": "采集 Bwiki（kedr:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/kedr/game-icons/kedr.png",
    "backgroundUrl": "/api/v1/plugin-assets/kedr/game-themes/kedr.jpg",
    "brandColor": "#4A5A6A"
  }
};

export const pluginModule = definePluginModule({ plugin });
