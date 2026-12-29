// P9 官方插件包：学园偶像大师（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "gakumas",
  "contractVersion": 1,
  "games": [
    {
      "id": "gakumas",
      "title": "学园偶像大师"
    }
  ],
  "servers": [
    {
      "id": "gakumas",
      "gameId": "gakumas",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "gakumas:gacha",
      "serverId": "gakumas",
      "kind": "gacha",
      "trust": "third_party",
      "label": "melonpapapapa（日文）",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "gakumas:event",
      "serverId": "gakumas",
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
      "id": "source:gakumas:gacha",
      "label": "采集 melonpapapapa（日文）（gakumas:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:gakumas:event",
      "label": "采集 melonpapapapa（日文）（gakumas:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/gakumas/game-icons/gakumas.png",
    "backgroundUrl": "/api/v1/plugin-assets/gakumas/game-themes/gakumas.jpg",
    "brandColor": "#3E6FB0"
  }
};

export const pluginModule = definePluginModule({ plugin });
