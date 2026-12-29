// P9 官方插件包：闪耀暖暖（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "nikki4",
  "contractVersion": 1,
  "games": [
    {
      "id": "nikki4",
      "title": "闪耀暖暖"
    }
  ],
  "servers": [
    {
      "id": "nikki4",
      "gameId": "nikki4",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "nikki4:gacha",
      "serverId": "nikki4",
      "kind": "gacha",
      "trust": "official",
      "label": "官网公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "nikki4:event",
      "serverId": "nikki4",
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
      "id": "source:nikki4:gacha",
      "label": "采集 官网公告（nikki4:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:nikki4:event",
      "label": "采集 官网公告（nikki4:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/nikki4/game-icons/nikki4.png",
    "backgroundUrl": "/api/v1/plugin-assets/nikki4/game-themes/nikki4.jpg",
    "brandColor": "#4A5A6A"
  }
};

export const pluginModule = definePluginModule({ plugin });
