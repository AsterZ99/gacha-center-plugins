// P9 官方插件包：阴阳师（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "yys",
  "contractVersion": 1,
  "games": [
    {
      "id": "yys",
      "title": "阴阳师"
    }
  ],
  "servers": [
    {
      "id": "yys",
      "gameId": "yys",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "yys:gacha",
      "serverId": "yys",
      "kind": "gacha",
      "trust": "official",
      "label": "官网公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "yys:event",
      "serverId": "yys",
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
      "id": "source:yys:gacha",
      "label": "采集 官网公告（yys:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:yys:event",
      "label": "采集 官网公告（yys:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/yys/game-icons/yys.png",
    "backgroundUrl": "/api/v1/plugin-assets/yys/game-themes/yys.jpg",
    "brandColor": "#3A8A5C"
  }
};

export const pluginModule = definePluginModule({ plugin });
