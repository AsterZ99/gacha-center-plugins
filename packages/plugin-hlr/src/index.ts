// P9 官方插件包：时空中的绘旅人（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "hlr",
  "contractVersion": 1,
  "games": [
    {
      "id": "hlr",
      "title": "时空中的绘旅人"
    }
  ],
  "servers": [
    {
      "id": "hlr",
      "gameId": "hlr",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "hlr:gacha",
      "serverId": "hlr",
      "kind": "gacha",
      "trust": "official",
      "label": "官网新闻",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "hlr:event",
      "serverId": "hlr",
      "kind": "official",
      "trust": "official",
      "label": "官网新闻 + 学院公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    }
  ],
  "config": [
    {
      "id": "source:hlr:gacha",
      "label": "采集 官网新闻（hlr:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:hlr:event",
      "label": "采集 官网新闻 + 学院公告（hlr:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/hlr/game-icons/hlr.png",
    "backgroundUrl": "/api/v1/plugin-assets/hlr/game-themes/hlr.jpg",
    "brandColor": "#5A5FA8"
  }
};

export const pluginModule = definePluginModule({ plugin });
