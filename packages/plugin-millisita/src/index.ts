// P9 官方插件包：偶像大师 百万现场 剧场时光（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "millisita",
  "contractVersion": 1,
  "games": [
    {
      "id": "millisita",
      "title": "偶像大师 百万现场 剧场时光"
    }
  ],
  "servers": [
    {
      "id": "millisita",
      "gameId": "millisita",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "millisita:gacha",
      "serverId": "millisita",
      "kind": "gacha",
      "trust": "third_party",
      "label": "melonpapapapa（日文）",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "millisita:event",
      "serverId": "millisita",
      "kind": "community",
      "trust": "third_party",
      "label": "melonpapapapa（日文）",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    }
  ],
  "config": [
    {
      "id": "source:millisita:gacha",
      "label": "采集 melonpapapapa（日文）（millisita:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:millisita:event",
      "label": "采集 melonpapapapa（日文）（millisita:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/millisita/game-icons/millisita.png",
    "backgroundUrl": "/api/v1/plugin-assets/millisita/game-themes/millisita.jpg",
    "brandColor": "#6D4FA8"
  }
};

export const pluginModule = definePluginModule({ plugin });
