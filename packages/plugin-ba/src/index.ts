// P9 官方插件包：蔚蓝档案（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "ba",
  "contractVersion": 1,
  "games": [
    {
      "id": "ba",
      "title": "蔚蓝档案"
    }
  ],
  "servers": [
    {
      "id": "ba-cn",
      "gameId": "ba",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    },
    {
      "id": "ba-global",
      "gameId": "ba",
      "regionLabel": "国际服",
      "timezone": "UTC"
    },
    {
      "id": "ba-jp",
      "gameId": "ba",
      "regionLabel": "日服",
      "timezone": "Asia/Tokyo"
    }
  ],
  "sources": [
    {
      "id": "ba-cn:gacha",
      "serverId": "ba-cn",
      "kind": "gacha",
      "trust": "official",
      "label": "官网公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://bluearchive-cn.com/api/news/list?pageIndex=1&pageNum=30"
    },
    {
      "id": "ba-cn:event",
      "serverId": "ba-cn",
      "kind": "official",
      "trust": "official",
      "label": "官网公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://bluearchive-cn.com/api/news/list?pageIndex=1&pageNum=30"
    },
    {
      "id": "ba-global:gacha",
      "serverId": "ba-global",
      "kind": "gacha",
      "trust": "community",
      "label": "GameKee 当期卡池",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://www.gamekee.com/ba/huodong/15"
    },
    {
      "id": "ba-global:event",
      "serverId": "ba-global",
      "kind": "wiki",
      "trust": "community",
      "label": "GameKee 当期活动",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://www.gamekee.com/ba/huodong/15"
    },
    {
      "id": "ba-jp:gacha",
      "serverId": "ba-jp",
      "kind": "gacha",
      "trust": "official",
      "label": "官方公告（日文）",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://api-web.bluearchive.jp/api/news/list"
    },
    {
      "id": "ba-jp:event",
      "serverId": "ba-jp",
      "kind": "wiki",
      "trust": "community",
      "label": "GameKee 当期活动",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://www.gamekee.com/ba/huodong/15"
    }
  ],
  "config": [
    {
      "id": "source:ba-cn:gacha",
      "label": "采集 官网公告（ba-cn:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:ba-cn:event",
      "label": "采集 官网公告（ba-cn:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:ba-global:gacha",
      "label": "采集 GameKee 当期卡池（ba-global:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:ba-global:event",
      "label": "采集 GameKee 当期活动（ba-global:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:ba-jp:gacha",
      "label": "采集 官方公告（日文）（ba-jp:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:ba-jp:event",
      "label": "采集 GameKee 当期活动（ba-jp:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/ba/game-icons/ba.png",
    "backgroundUrl": "/api/v1/plugin-assets/ba/game-themes/ba.jpg",
    "brandColor": "#3A8A5C"
  }
};

export const pluginModule = definePluginModule({ plugin });
