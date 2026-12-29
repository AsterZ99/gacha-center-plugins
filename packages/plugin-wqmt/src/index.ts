// P9 官方插件包：无期迷途（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "wqmt",
  "contractVersion": 1,
  "games": [
    {
      "id": "wqmt",
      "title": "无期迷途"
    }
  ],
  "servers": [
    {
      "id": "wqmt",
      "gameId": "wqmt",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "wqmt:gacha",
      "serverId": "wqmt",
      "kind": "gacha",
      "trust": "community",
      "label": "Bwiki",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "wqmt:event",
      "serverId": "wqmt",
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
      "id": "source:wqmt:gacha",
      "label": "采集 Bwiki（wqmt:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:wqmt:event",
      "label": "采集 官方公告（wqmt:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/wqmt/game-icons/wqmt.png",
    "backgroundUrl": "/api/v1/plugin-assets/wqmt/game-themes/wqmt.jpg",
    "brandColor": "#A86A32"
  }
};

export const pluginModule = definePluginModule({ plugin });
