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
    assert.equal(gacha.dateOnly, true, 'BWiki 卡池来源必须声明 dateOnly');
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
    const expiredPage = `{{活动计时|海域活动|2026/11/01 16:00|2026/11/30 23:59}}
{| class="shipinfo"
| {{#invoke: 舰娘图标|仅带框头像|旧角色}}
| '''名称'''：{{#invoke: 舰娘图标|仅文字|旧角色|文字上色=3}}<br />'''获取方式'''：<span style="color:forestgreen;">限时建造</span>
|}`;
    const recent = [
      ...Array.from({ length: 150 }, (_, i) => ({ title: `建造模拟器/限时建造/存档区/2025.01.${String((i % 28) + 1).padStart(2, '0')}` })),
      { title: '碧蓝海事局旧活动活动专题' },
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
      if (u.includes('action=parse') && decodeURIComponent(u).includes('旧活动')) {
        return Promise.resolve({ ok: true, json: async () => ({ parse: { wikitext: expiredPage } }) });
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
    assert.equal(items[0].startsConfidence, 'unknown', 'dateOnly 来源不得标 exact');
    assert.equal(items[0].endsConfidence, 'unknown', 'dateOnly 来源不得标 exact');
    assert.ok(requested.some((u) => u.includes('rclimit=500')), '最近变更必须放宽到 500 条');
    assert.ok(requested.some((u) => decodeURIComponent(u).includes('旧活动')), '应先尝试最近编辑的旧专题，但不得返回过期卡池');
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
        9.开启限时活动「仅日期结束」，活动时间2026年12月24日10:00~2027年1月7日；
        10.开启限时复刻活动「限界挑战：摩羯座」，活动时间2027年1月1日00:00~2027年1月31日23:59
        11.开启限时活动「跨年活动」，活动时间1月1日00:00~1月10日23:59；
        12.开启限时活动「仅日期开始」，活动时间2026年12月24日~2027年1月5日23:59；
        13.「信标·META」限时开放「可怖·META」挑战，开放时间2026年12月24日维护后~2027年3月11日维护；
        14.兑换开放时间：2026年12月24日维护后~2027年1月13日23:59；
        15.活动奖励领取开放时间：2026年12月24日维护后~2027年1月13日23:59；
        16.兑换商店开放时间：2026年12月24日维护后~2027年1月13日23:59；
        17.补给商店开放时间：2026年12月24日维护后~2027年1月13日23:59；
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
    assert.deepEqual([...byTitle.keys()].sort(), ['JUUs动态', '世界巡游', '冬日贺卡与心愿', '出发！旅行车队', '限界挑战：摩羯座', '仅日期结束', '跨年活动', '仅日期开始', '「信标·META」限时开放「可怖·META」挑战'].sort(), '同名 JUUs 只保留新公告；兑换开放时间不得当成活动');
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
    const dateOnly = byTitle.get('仅日期结束');
    assert.equal(dateOnly.endTs, Date.parse('2027-01-07T23:59:00+08:00'));
    assert.equal(dateOnly.endsConfidence, 'unknown', '仅给日期的结束不得标 exact 触发精确提醒');
    const crossYear = byTitle.get('跨年活动');
    assert.equal(crossYear.startTs, Date.parse('2027-01-01T00:00:00+08:00'), '12 月公告的 1 月活动必须落到次年');
    assert.equal(crossYear.endTs, Date.parse('2027-01-10T23:59:00+08:00'));
    const dateOnlyStart = byTitle.get('仅日期开始');
    assert.equal(dateOnlyStart.startTs, Date.parse('2026-12-24T00:00:00+08:00'));
    assert.equal(dateOnlyStart.startsConfidence, 'unknown', '缺开始时刻仍保存排期，但不触发开始提醒');
    assert.equal(dateOnlyStart.endTs, Date.parse('2027-01-05T23:59:00+08:00'));
    const beacon = byTitle.get('「信标·META」限时开放「可怖·META」挑战');
    assert.ok(beacon, '「开放时间」关键词的活动必须被采集');
    assert.equal(beacon.startTs, Date.parse('2026-12-24T16:00:00+08:00'));
    assert.equal(beacon.endTs, Date.parse('2027-03-11T10:00:00+08:00'));
    assert.ok(!items.some((item) => /奖励领取|兑换商店|补给商店/.test(item.title ?? '')), '奖励领取/商店开放时间不得采集为普通活动');
  });

  it('官网公告标题：嵌套引号不被截断，无引号活动不沿用上一条标题', async () => {
    const now = Date.parse('2026-12-31T14:00:00+08:00');
    const post = { id: '401', title: '2026维护公告（2026年12月24日10:00）', displayTime: '2026-12-24 10:00:00' };
    const content = `司令部将于12月24日10:00~16:00对以下港区进行改造建设。
      1.开启限时活动「联动「星」庆典」，活动时间2026年12月24日维护后~2027年1月7日维护
      2.新增玩法 舰船演练，活动时间2026年12月24日10:00~2027年1月5日23:59；`;
    const fetchImpl = (url) => {
      const u = String(url);
      if (u.includes('news/list')) return Promise.resolve({ ok: true, json: async () => ({ code: 0, data: [post] }) });
      return Promise.resolve({ ok: true, json: async () => ({ code: 0, data: { ...post, content } }) });
    };
    const items = await fetchHlEventItems(fetchImpl, now);
    assert.deepEqual(items.map((item) => item.title).sort(), ['联动「星」庆典', '舰船演练'].sort());
    const nested = items.find((item) => item.title.includes('联动'));
    assert.equal(nested.title, '联动「星」庆典');
    assert.equal(nested.raw, '2026年12月24日维护后 ~ 2027年1月7日维护');
  });

  it('长期活动按窗口回溯（120 天）：1 月 25 日仍能看到 11 月 24 日公告的「世界巡游」', async () => {
    const now = Date.parse('2027-01-25T14:00:00+08:00');
    const posts = [
      { id: '501', title: '2027维护公告（2027年1月22日10:00）', displayTime: '2027-01-22 10:00:00' },
      { id: '500', title: '2026维护公告（2026年11月24日10:00）', displayTime: '2026-11-24 10:00:00' },
    ];
    const details = {
      501: '司令部将于1月22日10:00~16:00进行改造建设。2.开启限时活动「新年活动」，活动时间2027年1月22日维护后~2027年2月5日23:59；',
      500: '司令部将于11月24日10:00~16:00进行改造建设。4.开启限时活动「世界巡游」，活动时间2026年12月1日00:00~2027年1月31日23:59；',
    };
    const fetchImpl = (url) => {
      const u = String(url);
      if (u.includes('news/list')) return Promise.resolve({ ok: true, json: async () => ({ code: 0, data: posts }) });
      const id = u.split('/').pop();
      return Promise.resolve({ ok: true, json: async () => ({ code: 0, data: { ...posts.find((p) => p.id === id), content: details[id] } }) });
    };
    const items = await fetchHlEventItems(fetchImpl, now);
    const cruise = items.find((item) => item.title === '世界巡游');
    assert.ok(cruise, '发布已 62 天的长档活动仍应被聚合');
    assert.equal(cruise.startTs, Date.parse('2026-12-01T00:00:00+08:00'));
    assert.equal(cruise.endTs, Date.parse('2027-01-31T23:59:00+08:00'));
  });

  it('同名活动不同窗口：同一开始时刻按改期覆盖；重叠但起止不同/非重叠都保留', async () => {
    const now = Date.parse('2027-02-15T12:00:00+08:00');
    const posts = [
      { id: '602', title: '2027维护公告（2027年2月12日10:00）', displayTime: '2027-02-12 10:00:00' },
      { id: '601', title: '2027维护公告（2027年1月15日10:00）', displayTime: '2027-01-15 10:00:00' },
    ];
    const details = {
      602: `司令部将于2月12日10:00~16:00进行改造建设。
        1.开启限时活动「同名活动」，活动时间2027年2月1日00:00~2027年2月20日23:59；
        2.开启限时活动「将来活动」，活动时间2027年3月1日00:00~2027年3月10日23:59；
        3.开启限时活动「同名活动」，活动时间2027年3月1日00:00~2027年3月10日23:59；
        4.开启限时活动「同名改期」，活动时间2027年2月1日00:00~2027年2月25日23:59；`,
      601: `司令部将于1月15日10:00~16:00进行改造建设。
        1.开启限时活动「同名活动」，活动时间2027年1月15日00:00~2027年2月20日23:59；
        2.开启限时活动「同名改期」，活动时间2027年2月1日00:00~2027年2月20日23:59；`,
    };
    const fetchImpl = (url) => {
      const u = String(url);
      if (u.includes('news/list')) return Promise.resolve({ ok: true, json: async () => ({ code: 0, data: posts }) });
      const id = u.split('/').pop();
      return Promise.resolve({ ok: true, json: async () => ({ code: 0, data: { ...posts.find((p) => p.id === id), content: details[id] } }) });
    };
    const items = await fetchHlEventItems(fetchImpl, now);
    const sameName = items.filter((item) => item.title === '同名活动');
    assert.equal(sameName.length, 3, '重叠但起止不同无法确认同一期，必须保留；不重叠的新一期也保留');
    assert.deepEqual(sameName.map((item) => item.startTs).sort(), [
      Date.parse('2027-01-15T00:00:00+08:00'),
      Date.parse('2027-02-01T00:00:00+08:00'),
      Date.parse('2027-03-01T00:00:00+08:00'),
    ]);
    assert.equal(items.filter((item) => item.title === '将来活动').length, 1);
    const rescheduled = items.filter((item) => item.title === '同名改期');
    assert.equal(rescheduled.length, 2, '同起点不同终点也缺少改期证据，两份都保留并交由核心核对');
    assert.deepEqual(rescheduled.map((item) => item.endTs).sort(), [
      Date.parse('2027-02-20T23:59:00+08:00'),
      Date.parse('2027-02-25T23:59:00+08:00'),
    ]);
  });

  it('同名长档活动不被较短重叠窗口覆盖（世界巡游 12/1-1/31 与 12/24-12/30 都保留）', async () => {
    const now = Date.parse('2026-12-25T12:00:00+08:00');
    const posts = [
      { id: '612', title: '2026维护公告（2026年12月24日10:00）', displayTime: '2026-12-24 10:00:00' },
      { id: '611', title: '2026维护公告（2026年11月24日10:00）', displayTime: '2026-11-24 10:00:00' },
    ];
    const details = {
      612: '司令部将于12月24日10:00~16:00进行改造建设。1.开启限时活动「世界巡游」，活动时间2026年12月24日00:00~2026年12月30日23:59；',
      611: '司令部将于11月24日10:00~16:00进行改造建设。4.开启限时活动「世界巡游」，活动时间2026年12月1日00:00~2027年1月31日23:59；',
    };
    const fetchImpl = (url) => {
      const u = String(url);
      if (u.includes('news/list')) return Promise.resolve({ ok: true, json: async () => ({ code: 0, data: posts }) });
      const id = u.split('/').pop();
      return Promise.resolve({ ok: true, json: async () => ({ code: 0, data: { ...posts.find((p) => p.id === id), content: details[id] } }) });
    };
    const items = await fetchHlEventItems(fetchImpl, now);
    const cruise = items.filter((item) => item.title === '世界巡游');
    assert.equal(cruise.length, 2, '重叠但无法确认同一期：长档旧窗口与较短新窗口都保留，交给身份核对');
    assert.ok(cruise.some((item) => item.startTs === Date.parse('2026-12-01T00:00:00+08:00') && item.endTs === Date.parse('2027-01-31T23:59:00+08:00')));
    assert.ok(cruise.some((item) => item.startTs === Date.parse('2026-12-24T00:00:00+08:00') && item.endTs === Date.parse('2026-12-30T23:59:00+08:00')));
  });

  it('任一维护公告详情失败 → 整侧失败（不得只返回部分公告伪装成功）', async () => {
    const now = Date.parse('2026-12-31T14:00:00+08:00');
    const posts = [
      { id: '702', title: '2026维护公告（2026年12月24日10:00）', displayTime: '2026-12-24 10:00:00' },
      { id: '701', title: '2026维护公告（2026年12月16日10:00）', displayTime: '2026-12-16 10:00:00' },
    ];
    const fetchImpl = (url) => {
      const u = String(url);
      if (u.includes('news/list')) return Promise.resolve({ ok: true, json: async () => ({ code: 0, data: posts }) });
      if (u.endsWith('/702')) {
        return Promise.resolve({ ok: true, json: async () => ({ code: 0, data: { ...posts[0], content: '司令部将于12月24日10:00~16:00进行改造建设。1.开启限时活动「新活动」，活动时间2026年12月24日维护后~2027年1月7日维护；' } }) });
      }
      return Promise.resolve({ ok: false, status: 503, json: async () => ({}) });
    };
    await assert.rejects(fetchHlEventItems(fetchImpl, now), /hl-event-detail-fetch-failed:701/);
  });

  it('非最新历史公告 404 可跳过（不永久拖垮整侧）；最新公告或 5xx 仍失败', async () => {
    const now = Date.parse('2026-12-31T14:00:00+08:00');
    const posts = [
      { id: '902', title: '2026维护公告（2026年12月24日10:00）', displayTime: '2026-12-24 10:00:00' },
      { id: '901', title: '2026维护公告（2026年12月16日10:00）', displayTime: '2026-12-16 10:00:00' },
    ];
    const fetchImpl = (url) => {
      const u = String(url);
      if (u.includes('news/list')) return Promise.resolve({ ok: true, json: async () => ({ code: 0, data: posts }) });
      if (u.endsWith('/902')) {
        return Promise.resolve({ ok: true, json: async () => ({ code: 0, data: { ...posts[0], content: '司令部将于12月24日10:00~16:00进行改造建设。1.开启限时活动「新活动」，活动时间2026年12月24日维护后~2027年1月7日维护；' } }) });
      }
      return Promise.resolve({ ok: false, status: 404, json: async () => ({}) });
    };
    const items = await fetchHlEventItems(fetchImpl, now);
    assert.equal(items.length, 1);
    assert.equal(items[0].title, '新活动');
  });
});
