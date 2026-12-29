// P9 官方插件包：幻塔（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "tof",
  "contractVersion": 1,
  "games": [
    {
      "id": "tof",
      "title": "幻塔"
    }
  ],
  "servers": [
    {
      "id": "tof",
      "gameId": "tof",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "tof:gacha",
      "serverId": "tof",
      "kind": "gacha",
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
      "id": "source:tof:gacha",
      "label": "采集 官网公告（tof:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/tof/game-icons/tof.png",
    "backgroundUrl": "/api/v1/plugin-assets/tof/game-themes/tof.jpg",
    "brandColor": "#3F7F4A"
  }
};

export const pluginModule = definePluginModule({ plugin });
