// P9 官方插件包：以闪亮之名（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "yslz",
  "contractVersion": 1,
  "games": [
    {
      "id": "yslz",
      "title": "以闪亮之名"
    }
  ],
  "servers": [
    {
      "id": "yslz",
      "gameId": "yslz",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "yslz:gacha",
      "serverId": "yslz",
      "kind": "gacha",
      "trust": "community",
      "label": "Bwiki 限时追光",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "yslz:event",
      "serverId": "yslz",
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
      "id": "source:yslz:gacha",
      "label": "采集 Bwiki 限时追光（yslz:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:yslz:event",
      "label": "采集 Bwiki 活动一览（yslz:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/yslz/game-icons/yslz.png",
    "backgroundUrl": "/api/v1/plugin-assets/yslz/game-themes/yslz.jpg",
    "brandColor": "#A84646"
  }
};

export const pluginModule = definePluginModule({ plugin });
