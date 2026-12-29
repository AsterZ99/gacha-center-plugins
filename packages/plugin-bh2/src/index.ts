// P9 官方插件包：崩坏学园2（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "bh2",
  "contractVersion": 1,
  "games": [
    {
      "id": "bh2",
      "title": "崩坏学园2"
    }
  ],
  "servers": [
    {
      "id": "bh2",
      "gameId": "bh2",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "bh2:gacha",
      "serverId": "bh2",
      "kind": "gacha",
      "trust": "official",
      "label": "官网公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "bh2:event",
      "serverId": "bh2",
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
      "id": "source:bh2:gacha",
      "label": "采集 官网公告（bh2:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:bh2:event",
      "label": "采集 官网公告（bh2:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/bh2/game-icons/bh2.png",
    "backgroundUrl": "/api/v1/plugin-assets/bh2/game-themes/bh2.jpg",
    "brandColor": "#7A3F7A"
  }
};

export const pluginModule = definePluginModule({ plugin });
