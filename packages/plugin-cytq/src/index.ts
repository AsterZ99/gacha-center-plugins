// P9 官方插件包：炽焰天穹（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "cytq",
  "contractVersion": 1,
  "games": [
    {
      "id": "cytq",
      "title": "炽焰天穹"
    }
  ],
  "servers": [
    {
      "id": "cytq",
      "gameId": "cytq",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "cytq:gacha",
      "serverId": "cytq",
      "kind": "gacha",
      "trust": "official",
      "label": "官网公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "cytq:event",
      "serverId": "cytq",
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
      "id": "source:cytq:gacha",
      "label": "采集 官网公告（cytq:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:cytq:event",
      "label": "采集 官网公告（cytq:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/cytq/game-icons/cytq.png",
    "backgroundUrl": "/api/v1/plugin-assets/cytq/game-themes/cytq.jpg",
    "brandColor": "#7A4A5A"
  }
};

export const pluginModule = definePluginModule({ plugin });
