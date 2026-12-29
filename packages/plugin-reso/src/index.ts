// P9 官方插件包：雷索纳斯（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "reso",
  "contractVersion": 1,
  "games": [
    {
      "id": "reso",
      "title": "雷索纳斯"
    }
  ],
  "servers": [
    {
      "id": "reso",
      "gameId": "reso",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "reso:gacha",
      "serverId": "reso",
      "kind": "gacha",
      "trust": "community",
      "label": "Bwiki 活动日历",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://soli-reso.com/"
    }
  ],
  "config": [
    {
      "id": "source:reso:gacha",
      "label": "采集 Bwiki 活动日历（reso:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/reso/game-icons/reso.png",
    "backgroundUrl": "/api/v1/plugin-assets/reso/game-themes/reso.jpg",
    "brandColor": "#A84A7C"
  }
};

export const pluginModule = definePluginModule({ plugin });
