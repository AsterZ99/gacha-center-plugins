// P9 官方插件包：白荆回廊（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "bjhl",
  "contractVersion": 1,
  "games": [
    {
      "id": "bjhl",
      "title": "白荆回廊"
    }
  ],
  "servers": [
    {
      "id": "bjhl",
      "gameId": "bjhl",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "bjhl:gacha",
      "serverId": "bjhl",
      "kind": "gacha",
      "trust": "community",
      "label": "Bwiki 历史卡池",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "bjhl:event",
      "serverId": "bjhl",
      "kind": "wiki",
      "trust": "community",
      "label": "Bwiki 活动一览",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    }
  ],
  "config": [
    {
      "id": "source:bjhl:gacha",
      "label": "采集 Bwiki 历史卡池（bjhl:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:bjhl:event",
      "label": "采集 Bwiki 活动一览（bjhl:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/bjhl/game-icons/bjhl.png",
    "backgroundUrl": "/api/v1/plugin-assets/bjhl/game-themes/bjhl.jpg",
    "brandColor": "#5A5FA8"
  }
};

export const pluginModule = definePluginModule({ plugin });
