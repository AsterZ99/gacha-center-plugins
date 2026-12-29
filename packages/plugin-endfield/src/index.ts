// P9 官方插件包：明日方舟：终末地（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "endfield",
  "contractVersion": 1,
  "games": [
    {
      "id": "endfield",
      "title": "明日方舟：终末地"
    }
  ],
  "servers": [
    {
      "id": "endfield",
      "gameId": "endfield",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "endfield:gacha",
      "serverId": "endfield",
      "kind": "gacha",
      "trust": "third_party",
      "label": "Canmoe",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://gachatracker.app/games/endfield/banners/"
    },
    {
      "id": "endfield:event",
      "serverId": "endfield",
      "kind": "wiki",
      "trust": "community",
      "label": "FZ Wiki",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://game8.co/games/Arknights-Endfield/archives/535443"
    }
  ],
  "config": [
    {
      "id": "source:endfield:gacha",
      "label": "采集 Canmoe（endfield:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:endfield:event",
      "label": "采集 FZ Wiki（endfield:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/endfield/game-icons/endfield.png",
    "backgroundUrl": "/api/v1/plugin-assets/endfield/game-themes/endfield.jpg",
    "brandColor": "#5C6E2E"
  }
};

export const pluginModule = definePluginModule({ plugin });
