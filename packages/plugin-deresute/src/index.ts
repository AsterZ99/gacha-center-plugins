// P9 官方插件包：偶像大师 灰姑娘女孩 星光舞台（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "deresute",
  "contractVersion": 1,
  "games": [
    {
      "id": "deresute",
      "title": "偶像大师 灰姑娘女孩 星光舞台"
    }
  ],
  "servers": [
    {
      "id": "deresute",
      "gameId": "deresute",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "deresute:gacha",
      "serverId": "deresute",
      "kind": "gacha",
      "trust": "third_party",
      "label": "melonpapapapa（日文）",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "deresute:event",
      "serverId": "deresute",
      "kind": "community",
      "trust": "third_party",
      "label": "melonpapapapa（日文）",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    }
  ],
  "config": [
    {
      "id": "source:deresute:gacha",
      "label": "采集 melonpapapapa（日文）（deresute:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:deresute:event",
      "label": "采集 melonpapapapa（日文）（deresute:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/deresute/game-icons/deresute.png",
    "backgroundUrl": "/api/v1/plugin-assets/deresute/game-themes/deresute.jpg",
    "brandColor": "#3E6FB0"
  }
};

export const pluginModule = definePluginModule({ plugin });
