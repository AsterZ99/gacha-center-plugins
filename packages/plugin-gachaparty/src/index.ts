// P9 官方插件包：盲盒派对（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "gachaparty",
  "contractVersion": 1,
  "games": [
    {
      "id": "gachaparty",
      "title": "盲盒派对"
    }
  ],
  "servers": [
    {
      "id": "gachaparty",
      "gameId": "gachaparty",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "gachaparty:gacha",
      "serverId": "gachaparty",
      "kind": "gacha",
      "trust": "community",
      "label": "Bwiki 近期盲盒扭蛋",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "gachaparty:event",
      "serverId": "gachaparty",
      "kind": "wiki",
      "trust": "community",
      "label": "Bwiki 近期活动",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    }
  ],
  "config": [
    {
      "id": "source:gachaparty:gacha",
      "label": "采集 Bwiki 近期盲盒扭蛋（gachaparty:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:gachaparty:event",
      "label": "采集 Bwiki 近期活动（gachaparty:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/gachaparty/game-icons/gachaparty.png",
    "backgroundUrl": "/api/v1/plugin-assets/gachaparty/game-themes/gachaparty.jpg",
    "brandColor": "#7A3F7A"
  }
};

export const pluginModule = definePluginModule({ plugin });
