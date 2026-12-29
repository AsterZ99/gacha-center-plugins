// P9 官方插件包：粉碎狂热（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "crashfever",
  "contractVersion": 1,
  "games": [
    {
      "id": "crashfever",
      "title": "粉碎狂热"
    }
  ],
  "servers": [
    {
      "id": "crashfever",
      "gameId": "crashfever",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "crashfever:gacha",
      "serverId": "crashfever",
      "kind": "gacha",
      "trust": "community",
      "label": "Bwiki 卡池一览",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    }
  ],
  "config": [
    {
      "id": "source:crashfever:gacha",
      "label": "采集 Bwiki 卡池一览（crashfever:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/crashfever/game-icons/crashfever.png",
    "backgroundUrl": "/api/v1/plugin-assets/crashfever/game-themes/crashfever.jpg",
    "brandColor": "#7A4A5A"
  }
};

export const pluginModule = definePluginModule({ plugin });
