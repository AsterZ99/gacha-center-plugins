// P9 官方插件包：明日方舟（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "arknights",
  "contractVersion": 1,
  "games": [
    {
      "id": "arknights",
      "title": "明日方舟"
    }
  ],
  "servers": [
    {
      "id": "arknights",
      "gameId": "arknights",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "arknights:gacha",
      "serverId": "arknights",
      "kind": "gacha",
      "trust": "official",
      "label": "官方公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://prts.wiki/api.php?action=parse&page=%E5%8D%A1%E6%B1%A0%E4%B8%80%E8%A7%88&prop=text&format=json&formatversion=2"
    },
    {
      "id": "arknights:event",
      "serverId": "arknights",
      "kind": "wiki",
      "trust": "community",
      "label": "PRTS 活动解析",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://prts.wiki/api.php?action=parse&page=%E6%B4%BB%E5%8A%A8%E4%B8%80%E8%A7%88&prop=text&format=json&formatversion=2"
    }
  ],
  "config": [
    {
      "id": "source:arknights:gacha",
      "label": "采集 官方公告（arknights:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:arknights:event",
      "label": "采集 PRTS 活动解析（arknights:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "recurringTasks": [
    {
      "id": "arknights-annihilation",
      "gameServerId": "arknights",
      "label": "剿灭作战",
      "subtitle": "每周报酬",
      "cadence": "weekly",
      "rule": {
        "kind": "weekly",
        "weekday": 1
      },
      "trust": "community",
      "note": "每周一 04:00 重置每周报酬。"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/arknights/game-icons/arknights.png",
    "backgroundUrl": "/api/v1/plugin-assets/arknights/game-themes/arknights.jpg",
    "brandColor": "#2F6F8F"
  }
};

export const pluginModule = definePluginModule({ plugin });
