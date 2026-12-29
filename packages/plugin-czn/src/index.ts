// P9 官方插件包：卡厄斯梦境（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "czn",
  "contractVersion": 1,
  "games": [
    {
      "id": "czn",
      "title": "卡厄斯梦境"
    }
  ],
  "servers": [
    {
      "id": "czn",
      "gameId": "czn",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "czn:gacha",
      "serverId": "czn",
      "kind": "gacha",
      "trust": "third_party",
      "label": "TapTap",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://wiki.biligame.com/czn/api.php?action=parse&page=Module%3AGacha%2Fdata&prop=wikitext&format=json"
    },
    {
      "id": "czn:event",
      "serverId": "czn",
      "kind": "community",
      "trust": "third_party",
      "label": "TapTap",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    }
  ],
  "config": [
    {
      "id": "source:czn:gacha",
      "label": "采集 TapTap（czn:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:czn:event",
      "label": "采集 TapTap（czn:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/czn/game-icons/czn.png",
    "backgroundUrl": "/api/v1/plugin-assets/czn/game-themes/czn.jpg",
    "brandColor": "#A84A7C"
  }
};

export const pluginModule = definePluginModule({ plugin });
