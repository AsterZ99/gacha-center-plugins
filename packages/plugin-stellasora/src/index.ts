// P9 官方插件包：星塔旅人（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "stellasora",
  "contractVersion": 1,
  "games": [
    {
      "id": "stellasora",
      "title": "星塔旅人"
    }
  ],
  "servers": [
    {
      "id": "stellasora",
      "gameId": "stellasora",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "stellasora:gacha",
      "serverId": "stellasora",
      "kind": "gacha",
      "trust": "official",
      "label": "官方公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "stellasora:event",
      "serverId": "stellasora",
      "kind": "official",
      "trust": "official",
      "label": "官方公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://wiki.biligame.com/stellasora/api.php?action=parse&page=首页&prop=text&format=json&formatversion=2"
    }
  ],
  "config": [
    {
      "id": "source:stellasora:gacha",
      "label": "采集 官方公告（stellasora:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:stellasora:event",
      "label": "采集 官方公告（stellasora:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/stellasora/game-icons/stellasora.png",
    "backgroundUrl": "/api/v1/plugin-assets/stellasora/game-themes/stellasora.jpg",
    "brandColor": "#2E7F76"
  }
};

export const pluginModule = definePluginModule({ plugin });
