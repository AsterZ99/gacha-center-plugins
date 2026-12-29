// P9 官方插件包：女神异闻录：夜幕魅影（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "p5x",
  "contractVersion": 1,
  "games": [
    {
      "id": "p5x",
      "title": "女神异闻录：夜幕魅影"
    }
  ],
  "servers": [
    {
      "id": "p5x",
      "gameId": "p5x",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "p5x:gacha",
      "serverId": "p5x",
      "kind": "gacha",
      "trust": "official",
      "label": "官网公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "p5x:event",
      "serverId": "p5x",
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
      "id": "source:p5x:gacha",
      "label": "采集 官网公告（p5x:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:p5x:event",
      "label": "采集 官网公告（p5x:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/p5x/game-icons/p5x.png",
    "backgroundUrl": "/api/v1/plugin-assets/p5x/game-themes/p5x.jpg",
    "brandColor": "#A84A7C"
  }
};

export const pluginModule = definePluginModule({ plugin });
