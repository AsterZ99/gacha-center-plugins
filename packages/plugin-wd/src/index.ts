// P9 官方插件包：未定事件簿（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "wd",
  "contractVersion": 1,
  "games": [
    {
      "id": "wd",
      "title": "未定事件簿"
    }
  ],
  "servers": [
    {
      "id": "wd",
      "gameId": "wd",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "wd:gacha",
      "serverId": "wd",
      "kind": "gacha",
      "trust": "community",
      "label": "米游社公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "wd:event",
      "serverId": "wd",
      "kind": "wiki",
      "trust": "community",
      "label": "米游社公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    }
  ],
  "config": [
    {
      "id": "source:wd:gacha",
      "label": "采集 米游社公告（wd:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:wd:event",
      "label": "采集 米游社公告（wd:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/wd/game-icons/wd.png",
    "backgroundUrl": "/api/v1/plugin-assets/wd/game-themes/wd.jpg",
    "brandColor": "#3F7F4A"
  }
};

export const pluginModule = definePluginModule({ plugin });
