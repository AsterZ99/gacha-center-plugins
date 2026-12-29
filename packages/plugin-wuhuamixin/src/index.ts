// P9 官方插件包：物华弥新（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "wuhuamixin",
  "contractVersion": 1,
  "games": [
    {
      "id": "wuhuamixin",
      "title": "物华弥新"
    }
  ],
  "servers": [
    {
      "id": "wuhuamixin",
      "gameId": "wuhuamixin",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "wuhuamixin:gacha",
      "serverId": "wuhuamixin",
      "kind": "gacha",
      "trust": "community",
      "label": "Bwiki",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "wuhuamixin:event",
      "serverId": "wuhuamixin",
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
      "id": "source:wuhuamixin:gacha",
      "label": "采集 Bwiki（wuhuamixin:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:wuhuamixin:event",
      "label": "采集 官方公告（wuhuamixin:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/wuhuamixin/game-icons/wuhuamixin.png",
    "backgroundUrl": "/api/v1/plugin-assets/wuhuamixin/game-themes/wuhuamixin.jpg",
    "brandColor": "#5C6E2E"
  }
};

export const pluginModule = definePluginModule({ plugin });
