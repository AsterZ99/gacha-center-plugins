// P9 官方插件包：舰队Collection（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "kancolle",
  "contractVersion": 1,
  "games": [
    {
      "id": "kancolle",
      "title": "舰队Collection"
    }
  ],
  "servers": [
    {
      "id": "kancolle",
      "gameId": "kancolle",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "kancolle:event",
      "serverId": "kancolle",
      "kind": "wiki",
      "trust": "community",
      "label": "wiki 活动一览（wikiwiki）",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    }
  ],
  "config": [
    {
      "id": "source:kancolle:event",
      "label": "采集 wiki 活动一览（wikiwiki）（kancolle:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/kancolle/game-icons/kancolle.png",
    "backgroundUrl": "/api/v1/plugin-assets/kancolle/game-themes/kancolle.jpg",
    "brandColor": "#5C6E2E"
  }
};

export const pluginModule = definePluginModule({ plugin });
