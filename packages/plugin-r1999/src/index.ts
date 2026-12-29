// P9 官方插件包：重返未来：1999（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "r1999",
  "contractVersion": 1,
  "games": [
    {
      "id": "r1999",
      "title": "重返未来：1999"
    }
  ],
  "servers": [
    {
      "id": "r1999",
      "gameId": "r1999",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "r1999:gacha",
      "serverId": "r1999",
      "kind": "gacha",
      "trust": "official",
      "label": "官方公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://re.bluepoch.com/activity/official/websites/information/query"
    },
    {
      "id": "r1999:event",
      "serverId": "r1999",
      "kind": "official",
      "trust": "official",
      "label": "官方公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://re.bluepoch.com/activity/official/websites/information/query"
    }
  ],
  "config": [
    {
      "id": "source:r1999:gacha",
      "label": "采集 官方公告（r1999:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:r1999:event",
      "label": "采集 官方公告（r1999:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/r1999/game-icons/r1999.png",
    "backgroundUrl": "/api/v1/plugin-assets/r1999/game-themes/r1999.jpg",
    "brandColor": "#6D4FA8"
  }
};

export const pluginModule = definePluginModule({ plugin });
