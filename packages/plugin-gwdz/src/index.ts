// P9 官方插件包：怪物弹珠（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "gwdz",
  "contractVersion": 1,
  "games": [
    {
      "id": "gwdz",
      "title": "怪物弹珠"
    }
  ],
  "servers": [
    {
      "id": "gwdz",
      "gameId": "gwdz",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "gwdz:gacha",
      "serverId": "gwdz",
      "kind": "gacha",
      "trust": "community",
      "label": "Bwiki 卡池配置",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "gwdz:event",
      "serverId": "gwdz",
      "kind": "wiki",
      "trust": "community",
      "label": "Bwiki 活动日历",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    }
  ],
  "config": [
    {
      "id": "source:gwdz:gacha",
      "label": "采集 Bwiki 卡池配置（gwdz:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:gwdz:event",
      "label": "采集 Bwiki 活动日历（gwdz:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/gwdz/game-icons/gwdz.png",
    "backgroundUrl": "/api/v1/plugin-assets/gwdz/game-themes/gwdz.jpg",
    "brandColor": "#8A5640"
  }
};

export const pluginModule = definePluginModule({ plugin });
