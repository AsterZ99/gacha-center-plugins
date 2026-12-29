// P9 官方插件包：战双帕弥什（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "zspms",
  "contractVersion": 1,
  "games": [
    {
      "id": "zspms",
      "title": "战双帕弥什"
    }
  ],
  "servers": [
    {
      "id": "zspms",
      "gameId": "zspms",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "zspms:gacha",
      "serverId": "zspms",
      "kind": "gacha",
      "trust": "community",
      "label": "Bwiki 活动旗帜",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://wiki.biligame.com/zspms/api.php?action=ask&query=%5B%5B%E5%88%86%E7%B1%BB%3A%E6%B8%B8%E6%88%8F%E6%9B%B4%E6%96%B0%E5%85%AC%E5%91%8A%5D%5D%5B%5B%E7%B1%BB%E5%88%AB%3A%3A%E7%89%88%E6%9C%AC%5D%5D%7C%3F%E6%A0%87%E9%A2%98%7C%3F%E6%97%B6%E9%97%B4%7Csort%3D%E6%97%B6%E9%97%B4%7Corder%3Ddesc%7Climit%3D40&format=json"
    },
    {
      "id": "zspms:event",
      "serverId": "zspms",
      "kind": "official",
      "trust": "official",
      "label": "官方公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://wiki.biligame.com/zspms/api.php?action=parse&page=Test4%2F%E6%B4%BB%E5%8A%A8%E6%97%A5%E5%8E%86&prop=wikitext&format=json&formatversion=2"
    }
  ],
  "config": [
    {
      "id": "source:zspms:gacha",
      "label": "采集 Bwiki 活动旗帜（zspms:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:zspms:event",
      "label": "采集 官方公告（zspms:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/zspms/game-icons/zspms.png",
    "backgroundUrl": "/api/v1/plugin-assets/zspms/game-themes/zspms.jpg",
    "brandColor": "#5C6E2E"
  }
};

export const pluginModule = definePluginModule({ plugin });
