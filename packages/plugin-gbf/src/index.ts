// P9 官方插件包：碧蓝幻想（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "gbf",
  "contractVersion": 1,
  "games": [
    {
      "id": "gbf",
      "title": "碧蓝幻想"
    }
  ],
  "servers": [
    {
      "id": "gbf",
      "gameId": "gbf",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "gbf:event",
      "serverId": "gbf",
      "kind": "wiki",
      "trust": "community",
      "label": "wiki 活动一览（gbf-wiki）",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    }
  ],
  "config": [
    {
      "id": "source:gbf:event",
      "label": "采集 wiki 活动一览（gbf-wiki）（gbf:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/gbf/game-icons/gbf.png",
    "backgroundUrl": "/api/v1/plugin-assets/gbf/game-themes/gbf.jpg",
    "brandColor": "#5C6E2E"
  }
};

export const pluginModule = definePluginModule({ plugin });
