// P9 官方插件包：嘟嘟脸恶作剧（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "ddlezj",
  "contractVersion": 1,
  "games": [
    {
      "id": "ddlezj",
      "title": "嘟嘟脸恶作剧"
    }
  ],
  "servers": [
    {
      "id": "ddlezj",
      "gameId": "ddlezj",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "ddlezj:event",
      "serverId": "ddlezj",
      "kind": "community",
      "trust": "third_party",
      "label": "TapTap",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://api.biligame.com/news/list?gameExtensionId=1282&positionId=2&typeId=1&pageNum=1&pageSize=50"
    }
  ],
  "config": [
    {
      "id": "source:ddlezj:event",
      "label": "采集 TapTap（ddlezj:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/ddlezj/game-icons/ddlezj.png",
    "backgroundUrl": "/api/v1/plugin-assets/ddlezj/game-themes/ddlezj.jpg",
    "brandColor": "#5C6E2E"
  }
};

export const pluginModule = definePluginModule({ plugin });
