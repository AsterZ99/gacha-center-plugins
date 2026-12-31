import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchHlEventItems, fetchHlGachaItems, hlGachaCollector, pluginModule } from '../lib/index.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(ROOT, 'src/index.ts'), 'utf8');
const NOW = Date.parse('2026-11-30T00:00:00Z');

function fakeFetch() {
  return Promise.resolve({
    ok: true,
    json: async () => ({ parse: { wikitext: '\n{{建造模拟器/限时建造/存档区|2026.11.24-2026.12.10}}\n{{建造模拟器/限时建造/存档区|角色A|2}}\n{{建造模拟器/限时建造/存档区|角色B|2}}\n' } }),
  });
}

describe('plugin-azur-lane 官方包', () => {
  it('hl + hl-jp 同插件；gacha 是 SDK side collector，event 走 core', () => {
    assert.equal(pluginModule.plugin.id, 'azur-lane');
    assert.deepEqual(pluginModule.plugin.servers.map((s) => s.id).sort(), ['hl', 'hl-jp']);
    assert.deepEqual(pluginModule.collectors.map((c) => c.id), ['hl-gacha-override', 'hl-event-override']);
    const gacha = pluginModule.plugin.sources.find((s) => s.id === 'hl:gacha');
    assert.equal(gacha.collector.kind, 'custom');
    assert.equal(gacha.collector.ref, 'hl-gacha-override');
    const event = pluginModule.plugin.sources.find((s) => s.id === 'hl:event');
    assert.equal(event.collector.kind, 'custom');
    assert.equal(event.collector.ref, 'hl-event-override');
  });
  it('collect 只依赖 SDK context；主题资源随包', async () => {
    const result = await hlGachaCollector.collect({ fetch: fakeFetch, now: () => NOW });
    assert.equal(result.items.length, 1);
    assert.match(result.items[0].title, /角色A/);
    assert.equal(src.includes('@gacha-center/calendar-adapter'), false);
    assert.equal(src.includes('@gacha-center/plugin-registry'), false);
    assert.equal(existsSync(join(ROOT, 'assets/game-icons/hl.png')), true);
    assert.match(pluginModule.plugin.theme.backgroundUrl, /^\/api\/v1\/plugin-assets\/azur-lane\//);
  });

  it('存档区暂无当前池时，从最近变更里找到被挤出 100 条外的当期活动专题', async () => {
    const now = Date.parse('2026-12-31T00:00:00+08:00');
    const oldArchive = '{{建造模拟器/限时建造/存档区|2026.11.24-2026.12.10}}\n{{建造模拟器/限时建造/存档区|莫洛托夫|2}}\n';
    const activePage = `{{活动计时|海域活动|2026/12/16 16:00|2027/01/07 23:59}}
{| class="shipinfo"
| {{#invoke: 舰娘图标|仅带框头像|诺曼底}}
| '''名称'''：{{#invoke: 舰娘图标|仅文字|诺曼底|文字上色=3}}<br />'''获取方式'''：<span style="color:forestgreen;">限时建造</span>
|}`;
    const recent = [
      ...Array.from({ length: 150 }, (_, i) => ({ title: `建造模拟器/限时建造/存档区/2025.01.${String((i % 28) + 1).padStart(2, '0')}` })),
      { title: '碧蓝海事局致我的主角活动专题' },
    ];
    const requested = [];
    const fetchImpl = (url) => {
      const u = String(url);
      requested.push(u);
      if (u.includes('list=recentchanges')) {
        return Promise.resolve({ ok: true, json: async () => ({ query: { recentchanges: recent } }) });
      }
      if (u.includes('action=parse') && decodeURIComponent(u).includes('致我的主角')) {
        return Promise.resolve({ ok: true, json: async () => ({ parse: { wikitext: activePage } }) });
      }
      if (u.includes('action=parse')) {
        return Promise.resolve({ ok: true, json: async () => ({ parse: { wikitext: oldArchive } }) });
      }
      throw new Error(`unexpected url ${u}`);
    };
    const items = await fetchHlGachaItems(fetchImpl, now);
    assert.equal(items.length, 1);
    assert.equal(items[0].title, '限时建造：致我的主角');
    assert.equal(items[0].startTs, Date.parse('2026-12-16T16:00:00+08:00'));
    assert.equal(items[0].endTs, Date.parse('2027-01-07T23:59:00+08:00'));
    assert.ok(requested.some((u) => u.includes('rclimit=500')), '最近变更必须放宽到 500 条');
  });

  it('官网公告聚合多篇维护公告：跨公告长档活动不丢，结束“维护”不误读下一句 00:00', async () => {
    const now = Date.parse('2026-12-31T14:00:00+08:00');
    const posts = [
      { id: '202', title: '2026维护公告（2026年12月24日10:00）', displayTime: '2026-12-24 10:00:00' },
      { id: '201', title: '2026维护公告（2026年12月16日10:00）', displayTime: '2026-12-16 10:00:00' },
    ];
    const details = {
      202: `亲爱的指挥官：司令部将于12月24日10:00~16:00对以下港区进行改造建设。一、内容新增
        6.开启限时活动「铃音寄语」，活动时间2026年12月24日维护后~2026年12月30日23:59；
        7.开启限时活动「冬日贺卡与心愿」，活动时间2026年12月24日维护后~2027年1月7日维护；
        8.「JUUs动态」开启，活动时间2026年12月24日维护后~2027年1月8日维护；
        10.开启限时复刻活动「限界挑战：摩羯座」，活动时间2027年1月1日00:00~2027年1月31日23:59
        指挥官等级达到80级以后可进行「限界挑战」挑战。`,
      201: `亲爱的指挥官：司令部将于12月16日10:00~16:00对以下港区进行改造建设。一、内容新增
        9.开启限时活动「出发！旅行车队」，活动时间2026年12月16日维护后~2027年1月7日维护 12月22日每日00:00开放一回新游戏，总计7回，活动期间完成任务可获得奖励。
        15.「JUUs动态」开启，活动时间2026年12月16日维护后~2027年1月7日维护；
        16.「世界巡游」开启，活动时间2026年11月30日16:00~2027年1月31日23:59`,
    };
    const fetchImpl = (url) => {
      const u = String(url);
      if (u.includes('news/list')) return Promise.resolve({ ok: true, json: async () => ({ code: 0, data: posts }) });
      const id = u.split('/').pop();
      if (details[id]) return Promise.resolve({ ok: true, json: async () => ({ code: 0, data: { id, title: posts.find((p) => p.id === id).title, displayTime: posts.find((p) => p.id === id).displayTime, content: details[id] } }) });
      throw new Error(`unexpected url ${u}`);
    };
    const items = await fetchHlEventItems(fetchImpl, now);
    const byTitle = new Map(items.map((item) => [item.title, item]));
    assert.deepEqual([...byTitle.keys()].sort(), ['JUUs动态', '世界巡游', '冬日贺卡与心愿', '出发！旅行车队', '限界挑战：摩羯座'].sort(), '同名 JUUs 只保留新公告；已结束的铃音寄语不返回');
    assert.equal(byTitle.get('JUUs动态').endTs, Date.parse('2027-01-08T10:00:00+08:00'));
    assert.equal(byTitle.get('冬日贺卡与心愿').startTs, Date.parse('2026-12-24T16:00:00+08:00'));
    assert.equal(byTitle.get('冬日贺卡与心愿').startsConfidence, 'inferred');
    assert.equal(byTitle.get('冬日贺卡与心愿').endTs, Date.parse('2027-01-07T10:00:00+08:00'));
    assert.equal(byTitle.get('冬日贺卡与心愿').endsConfidence, 'inferred');
    assert.equal(byTitle.get('冬日贺卡与心愿').raw, '2026年12月24日维护后 ~ 2027年1月7日维护');
    const travel = byTitle.get('出发！旅行车队');
    assert.equal(travel.startTs, Date.parse('2026-12-16T16:00:00+08:00'));
    assert.equal(travel.endTs, Date.parse('2027-01-07T10:00:00+08:00'), '不能被下一句“每日00:00”带偏');
    const capricorn = byTitle.get('限界挑战：摩羯座');
    assert.equal(capricorn.startTs, Date.parse('2027-01-01T00:00:00+08:00'));
    assert.equal(capricorn.endTs, Date.parse('2027-01-31T23:59:00+08:00'));
  });
});
