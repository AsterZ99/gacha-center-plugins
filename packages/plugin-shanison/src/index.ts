// P9 官方插件包：偶像大师 闪耀色彩 Song for Prism（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "shanison",
  "contractVersion": 1,
  "games": [
    {
      "id": "shanison",
      "title": "偶像大师 闪耀色彩 Song for Prism"
    }
  ],
  "servers": [
    {
      "id": "shanison",
      "gameId": "shanison",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "shanison:gacha",
      "serverId": "shanison",
      "kind": "gacha",
      "trust": "third_party",
      "label": "melonpapapapa（日文）",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "shanison:event",
      "serverId": "shanison",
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
      "id": "source:shanison:gacha",
      "label": "采集 melonpapapapa（日文）（shanison:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:shanison:event",
      "label": "采集 melonpapapapa（日文）（shanison:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/shanison/game-icons/shanison.png",
    "backgroundUrl": "/api/v1/plugin-assets/shanison/game-themes/shanison.jpg",
    "brandColor": "#A86A32"
  }
};

export const pluginModule = definePluginModule({ plugin });
