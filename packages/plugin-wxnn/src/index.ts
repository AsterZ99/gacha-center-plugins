// P9 官方插件包：无限暖暖（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "wxnn",
  "contractVersion": 1,
  "games": [
    {
      "id": "wxnn",
      "title": "无限暖暖"
    }
  ],
  "servers": [
    {
      "id": "wxnn",
      "gameId": "wxnn",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "wxnn:gacha",
      "serverId": "wxnn",
      "kind": "gacha",
      "trust": "official",
      "label": "官网公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "wxnn:event",
      "serverId": "wxnn",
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
      "id": "source:wxnn:gacha",
      "label": "采集 官网公告（wxnn:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:wxnn:event",
      "label": "采集 官网公告（wxnn:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/wxnn/game-icons/wxnn.png",
    "backgroundUrl": "/api/v1/plugin-assets/wxnn/game-themes/wxnn.jpg",
    "brandColor": "#3F7F4A"
  }
};

export const pluginModule = definePluginModule({ plugin });
