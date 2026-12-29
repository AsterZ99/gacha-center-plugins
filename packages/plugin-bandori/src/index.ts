// P9 官方插件包：BanG Dream！少女乐团派对（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "bandori",
  "contractVersion": 1,
  "games": [
    {
      "id": "bandori",
      "title": "BanG Dream！少女乐团派对"
    }
  ],
  "servers": [
    {
      "id": "bandori",
      "gameId": "bandori",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "bandori:gacha",
      "serverId": "bandori",
      "kind": "gacha",
      "trust": "official",
      "label": "官方公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://bestdori.com/api/gacha/all.5.json"
    },
    {
      "id": "bandori:event",
      "serverId": "bandori",
      "kind": "official",
      "trust": "official",
      "label": "官方公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://bestdori.com/api/events/all.5.json"
    }
  ],
  "config": [
    {
      "id": "source:bandori:gacha",
      "label": "采集 官方公告（bandori:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:bandori:event",
      "label": "采集 官方公告（bandori:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/bandori/game-icons/bandori.png",
    "backgroundUrl": "/api/v1/plugin-assets/bandori/game-themes/bandori.jpg",
    "brandColor": "#3F7F4A"
  }
};

export const pluginModule = definePluginModule({ plugin });
