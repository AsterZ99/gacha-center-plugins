// P9 官方插件包：初音未来：缤纷舞台（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "pjsk",
  "contractVersion": 1,
  "games": [
    {
      "id": "pjsk",
      "title": "初音未来：缤纷舞台"
    }
  ],
  "servers": [
    {
      "id": "pjsk",
      "gameId": "pjsk",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    },
    {
      "id": "pjsk-tc",
      "gameId": "pjsk",
      "regionLabel": "tc",
      "timezone": "Asia/Shanghai"
    },
    {
      "id": "pjsk-kr",
      "gameId": "pjsk",
      "regionLabel": "韩服",
      "timezone": "Asia/Seoul"
    }
  ],
  "sources": [
    {
      "id": "pjsk:gacha",
      "serverId": "pjsk",
      "kind": "gacha",
      "trust": "third_party",
      "label": "Sekai World 卡池表（代理）",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://sekai-world.github.io/sekai-master-db-cn-diff/gachas.json"
    },
    {
      "id": "pjsk:event",
      "serverId": "pjsk",
      "kind": "community",
      "trust": "third_party",
      "label": "Sekai World 活动表（代理）",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://sekai-world.github.io/sekai-master-db-cn-diff/events.json"
    },
    {
      "id": "pjsk-tc:gacha",
      "serverId": "pjsk-tc",
      "kind": "gacha",
      "trust": "third_party",
      "label": "Sekai World 卡池表（代理）",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://sekai-world.github.io/sekai-master-db-tc-diff/gachas.json"
    },
    {
      "id": "pjsk-tc:event",
      "serverId": "pjsk-tc",
      "kind": "community",
      "trust": "third_party",
      "label": "Sekai World 活动表（代理）",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://sekai-world.github.io/sekai-master-db-tc-diff/events.json"
    },
    {
      "id": "pjsk-kr:gacha",
      "serverId": "pjsk-kr",
      "kind": "gacha",
      "trust": "third_party",
      "label": "Sekai World 卡池表（韩文 · 代理）",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://sekai-world.github.io/sekai-master-db-kr-diff/gachas.json"
    },
    {
      "id": "pjsk-kr:event",
      "serverId": "pjsk-kr",
      "kind": "community",
      "trust": "third_party",
      "label": "Sekai World 活动表（韩文 · 代理）",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://sekai-world.github.io/sekai-master-db-kr-diff/events.json"
    }
  ],
  "config": [
    {
      "id": "source:pjsk:gacha",
      "label": "采集 Sekai World 卡池表（代理）（pjsk:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:pjsk:event",
      "label": "采集 Sekai World 活动表（代理）（pjsk:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:pjsk-tc:gacha",
      "label": "采集 Sekai World 卡池表（代理）（pjsk-tc:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:pjsk-tc:event",
      "label": "采集 Sekai World 活动表（代理）（pjsk-tc:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:pjsk-kr:gacha",
      "label": "采集 Sekai World 卡池表（韩文 · 代理）（pjsk-kr:gacha）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    },
    {
      "id": "source:pjsk-kr:event",
      "label": "采集 Sekai World 活动表（韩文 · 代理）（pjsk-kr:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/pjsk/game-icons/pjsk.png",
    "backgroundUrl": "/api/v1/plugin-assets/pjsk/game-themes/pjsk.jpg",
    "brandColor": "#8A5640"
  }
};

export const pluginModule = definePluginModule({ plugin });
