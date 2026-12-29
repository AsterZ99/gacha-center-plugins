// P9 官方插件包：赛马娘（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "uma",
  "contractVersion": 1,
  "games": [
    {
      "id": "uma",
      "title": "赛马娘"
    }
  ],
  "servers": [
    {
      "id": "uma-jp",
      "gameId": "uma",
      "regionLabel": "日服",
      "timezone": "Asia/Tokyo"
    },
    {
      "id": "uma-global",
      "gameId": "uma",
      "regionLabel": "国际服",
      "timezone": "UTC"
    },
    {
      "id": "uma-tw",
      "gameId": "uma",
      "regionLabel": "台服",
      "timezone": "Asia/Taipei"
    },
    {
      "id": "uma-kr",
      "gameId": "uma",
      "regionLabel": "韩服",
      "timezone": "Asia/Seoul"
    },
    {
      "id": "uma-cn",
      "gameId": "uma",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "uma-jp:gacha",
      "serverId": "uma-jp",
      "kind": "gacha",
      "trust": "official",
      "label": "官方公告（日文）",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://api.umapyoi.net/api/v1/gacha"
    },
    {
      "id": "uma-jp:event",
      "serverId": "uma-jp",
      "kind": "official",
      "trust": "official",
      "label": "官方公告（日文）",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://wiki.biligame.com/umamusume/api.php?action=parse&page=活动&prop=text&format=json&formatversion=2"
    },
    {
      "id": "uma-global:gacha",
      "serverId": "uma-global",
      "kind": "gacha",
      "trust": "third_party",
      "label": "GameTora",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://gachatracker.app/games/umamusume/banners/"
    },
    {
      "id": "uma-global:event",
      "serverId": "uma-global",
      "kind": "community",
      "trust": "third_party",
      "label": "GameTora",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://umamusume.com/api/ajax/pr_info_index?format=json"
    },
    {
      "id": "uma-tw:gacha",
      "serverId": "uma-tw",
      "kind": "gacha",
      "trust": "official",
      "label": "Komoe 官方公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "uma-tw:event",
      "serverId": "uma-tw",
      "kind": "official",
      "trust": "official",
      "label": "Komoe 官方公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "uma-kr:gacha",
      "serverId": "uma-kr",
      "kind": "gacha",
      "trust": "third_party",
      "label": "Daum 月度日程",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "uma-kr:event",
      "serverId": "uma-kr",
      "kind": "community",
      "trust": "third_party",
      "label": "Daum 月度日程",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    },
    {
      "id": "uma-cn:gacha",
      "serverId": "uma-cn",
      "kind": "gacha",
      "trust": "official",
      "label": "官方公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://wiki.biligame.com/umamusume/api.php?action=parse&page=简中卡池&prop=text&format=json&formatversion=2"
    },
    {
      "id": "uma-cn:event",
      "serverId": "uma-cn",
      "kind": "official",
      "trust": "official",
      "label": "官方公告",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      }
    }
  ],
  "config": [
    {
      "id": "source:uma-jp:gacha",
      "label": "采集 官方公告（日文）（uma-jp:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:uma-jp:event",
      "label": "采集 官方公告（日文）（uma-jp:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:uma-global:gacha",
      "label": "采集 GameTora（uma-global:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:uma-global:event",
      "label": "采集 GameTora（uma-global:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:uma-tw:gacha",
      "label": "采集 Komoe 官方公告（uma-tw:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:uma-tw:event",
      "label": "采集 Komoe 官方公告（uma-tw:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:uma-kr:gacha",
      "label": "采集 Daum 月度日程（uma-kr:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:uma-kr:event",
      "label": "采集 Daum 月度日程（uma-kr:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:uma-cn:gacha",
      "label": "采集 官方公告（uma-cn:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:uma-cn:event",
      "label": "采集 官方公告（uma-cn:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/uma/game-icons/uma.png",
    "backgroundUrl": "/api/v1/plugin-assets/uma/game-themes/uma.jpg",
    "brandColor": "#A84A7C"
  }
};

export const pluginModule = definePluginModule({ plugin });
