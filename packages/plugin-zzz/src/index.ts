// P9 官方插件包：绝区零（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "zzz",
  "contractVersion": 1,
  "games": [
    {
      "id": "zzz",
      "title": "绝区零"
    }
  ],
  "servers": [
    {
      "id": "zzz",
      "gameId": "zzz",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "zzz:gacha",
      "serverId": "zzz",
      "kind": "gacha",
      "trust": "official",
      "label": "官方公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://api-takumi-static.mihoyo.com/content_v2_user/app/getContentList?iChanId=279"
    },
    {
      "id": "zzz:event",
      "serverId": "zzz",
      "kind": "official",
      "trust": "official",
      "label": "官方公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://api-takumi-static.mihoyo.com/content_v2_user/app/getContentList?iChanId=279"
    }
  ],
  "config": [
    {
      "id": "source:zzz:gacha",
      "label": "采集 官方公告（zzz:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:zzz:event",
      "label": "采集 官方公告（zzz:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "recurringTasks": [
    {
      "id": "zzz-hollow-zero",
      "gameServerId": "zzz",
      "label": "零号空洞周常",
      "subtitle": "每周任务",
      "cadence": "weekly",
      "rule": {
        "kind": "weekly",
        "weekday": 1
      },
      "trust": "community",
      "note": "每周一 04:00 重置。"
    },
    {
      "id": "zzz-defense-rotation",
      "gameServerId": "zzz",
      "label": "式舆防卫战 / 危局强袭战",
      "subtitle": "两周轮换",
      "cadence": "custom",
      "rule": {
        "kind": "interval",
        "days": 14,
        "anchor": "2026-02-06T04:00:00+08:00"
      },
      "trust": "community",
      "note": "两周交替刷新，通常周五 04:00；以 2026-02-06 档期为锚点。"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/zzz/game-icons/zzz.png",
    "backgroundUrl": "/api/v1/plugin-assets/zzz/game-themes/zzz.jpg",
    "brandColor": "#8A5640"
  }
};

export const pluginModule = definePluginModule({ plugin });
