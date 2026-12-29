// P9 官方插件包：棕色尘埃2（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "browndust2",
  "contractVersion": 1,
  "games": [
    {
      "id": "browndust2",
      "title": "棕色尘埃2"
    }
  ],
  "servers": [
    {
      "id": "browndust2",
      "gameId": "browndust2",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "browndust2:gacha",
      "serverId": "browndust2",
      "kind": "gacha",
      "trust": "third_party",
      "label": "bannerhistory.app（英文）",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    }
  ],
  "config": [
    {
      "id": "source:browndust2:gacha",
      "label": "采集 bannerhistory.app（英文）（browndust2:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/browndust2/game-icons/browndust2.png",
    "backgroundUrl": "/api/v1/plugin-assets/browndust2/game-themes/browndust2.jpg",
    "brandColor": "#4A5A6A"
  }
};

export const pluginModule = definePluginModule({ plugin });
