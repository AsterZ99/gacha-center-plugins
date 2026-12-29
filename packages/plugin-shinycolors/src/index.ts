// P9 官方插件包：偶像大师 闪耀色彩（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "shinycolors",
  "contractVersion": 1,
  "games": [
    {
      "id": "shinycolors",
      "title": "偶像大师 闪耀色彩"
    }
  ],
  "servers": [
    {
      "id": "shinycolors",
      "gameId": "shinycolors",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "shinycolors:gacha",
      "serverId": "shinycolors",
      "kind": "gacha",
      "trust": "third_party",
      "label": "melonpapapapa（日文）",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "shinycolors:event",
      "serverId": "shinycolors",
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
      "id": "source:shinycolors:gacha",
      "label": "采集 melonpapapapa（日文）（shinycolors:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:shinycolors:event",
      "label": "采集 melonpapapapa（日文）（shinycolors:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/shinycolors/game-icons/shinycolors.png",
    "backgroundUrl": "/api/v1/plugin-assets/shinycolors/game-themes/shinycolors.jpg",
    "brandColor": "#A86A32"
  }
};

export const pluginModule = definePluginModule({ plugin });
