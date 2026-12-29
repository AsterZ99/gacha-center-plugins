// P9 官方插件包：崩坏3（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "bh3",
  "contractVersion": 1,
  "games": [
    {
      "id": "bh3",
      "title": "崩坏3"
    }
  ],
  "servers": [
    {
      "id": "bh3",
      "gameId": "bh3",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "bh3:gacha",
      "serverId": "bh3",
      "kind": "gacha",
      "trust": "official",
      "label": "官网公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://bbs-api.miyoushe.com/painter/wapi/getNewsList?gids=1&type=1&page_size=20"
    },
    {
      "id": "bh3:event",
      "serverId": "bh3",
      "kind": "official",
      "trust": "official",
      "label": "官网公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://bbs-api.miyoushe.com/painter/wapi/getNewsList?gids=1&type=2&page_size=20"
    }
  ],
  "config": [
    {
      "id": "source:bh3:gacha",
      "label": "采集 官网公告（bh3:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:bh3:event",
      "label": "采集 官网公告（bh3:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/bh3/game-icons/bh3.png",
    "backgroundUrl": "/api/v1/plugin-assets/bh3/game-themes/bh3.jpg",
    "brandColor": "#3A8A5C"
  }
};

export const pluginModule = definePluginModule({ plugin });
