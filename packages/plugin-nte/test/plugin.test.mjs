import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchNteRecord, pluginModule } from '../lib/index.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(ROOT, 'src/index.ts'), 'utf8');

const listHtml = '<a href="/m/news/gamebroad/20261216/265609.html"><h2>《异环》1.6版本「绯愿的终幕曲」更新公告</h2><p>2026-12-16</p></a>';
const detailHtml = `<p>更新维护时间：2026年12月17日06:00 - 11:00</p>
<p>一、 全新角色&弧盘</p>
<p>● 全新限定S级角色「妮夏」</p>
<p>开放时间：12月17日版本更新后-1月7日05:59</p>
<p>六、 全新活动</p>
<p>● 「环期赠礼」签到活动</p>
<p>活动时间：12月17日版本更新后-1月28日05:59</p>`;

function fakeFetch(url) {
  const text = String(url).includes('265609.html') ? detailHtml : listHtml;
  return Promise.resolve({ ok: true, text: async () => text });
}

describe('异环 官方插件包', () => {
  it('manifest + SDK 整区服 collect + 资源 + 无核心 import', () => {
    assert.equal(pluginModule.plugin.id, 'nte');
    assert.deepEqual(pluginModule.entryCollectors.map((c) => c.id), ['nte-official']);
    assert.ok(pluginModule.plugin.sources.every((s) => s.collector?.kind === 'custom' && s.collector.ref === 'nte-official'));
    assert.equal(src.includes('@gacha-center/calendar-adapter'), false);
    assert.equal(src.includes('@gacha-center/plugin-registry'), false);
    assert.equal(existsSync(join(ROOT, 'assets')), true);
    assert.match(pluginModule.plugin.theme.iconUrl, new RegExp('^/api/v1/plugin-assets/nte/'));
  });

  it('解析官网 gamebroad 1.6 更新：卡池/活动分侧、版本更新后推开始、结束 exact', async () => {
    const result = await fetchNteRecord(fakeFetch);
    assert.equal(result.gacha.length, 1);
    assert.equal(result.events.length, 1);
    assert.equal(result.gacha[0].title, '全新限定S级角色「妮夏」');
    assert.equal(result.gacha[0].startsConfidence, 'inferred');
    assert.equal(result.gacha[0].startTs, Date.parse('2026-12-17T11:00:00+08:00'));
    assert.equal(result.gacha[0].endsConfidence, 'exact');
    assert.equal(result.gacha[0].endTs, Date.parse('2027-01-07T05:59:00+08:00'));
    assert.equal(result.events[0].title, '「环期赠礼」签到活动');
    assert.equal(result.events[0].endTs, Date.parse('2027-01-28T05:59:00+08:00'));
  });
  it('跨年相对结束：维护 2026-12-27，活动到 1 月 10 日应推为 2027 年', async () => {
    const crossList = '<a href="/m/news/gamebroad/20261227/1.html"><h2>跨年活动公告</h2><p>2026-12-27</p></a>';
    const crossDetail = `<p>更新维护时间：2026年12月27日06:00 - 10:00</p>
<p>● 跨年活动</p><p>活动时间：版本更新后～1月10日05:59</p>`;
    const fetchCross = (url) => Promise.resolve({ ok: true, text: async () => String(url).includes('1.html') ? crossDetail : crossList });
    const result = await fetchNteRecord(fetchCross);
    assert.equal(result.events.length, 1);
    assert.equal(result.events[0].startTs, Date.parse('2026-12-27T10:00:00+08:00'));
    assert.equal(result.events[0].endTs, Date.parse('2027-01-10T05:59:00+08:00'));
    assert.ok(result.events[0].endTs > result.events[0].startTs);
  });

  it('显式年份优先：公告发表于 2026-12，但活动写 2027 年 1 月 1 日须保留 2027', async () => {
    const yearList = '<a href="/m/news/gamebroad/20261230/2.html"><h2>2027 跨年活动更新公告</h2><p>2026-12-30</p></a>';
    const yearDetail = `<p>更新维护时间：2026年12月30日06:00 - 10:00</p>
<p>● 元旦活动</p><p>活动时间：2027年1月1日 10:00 ~ 2027年1月10日 05:59</p>`;
    const fetchYear = (url) => Promise.resolve({ ok: true, text: async () => String(url).includes('2.html') ? yearDetail : yearList });
    const result = await fetchNteRecord(fetchYear);
    assert.equal(result.events.length, 1);
    assert.equal(result.events[0].startTs, Date.parse('2027-01-01T10:00:00+08:00'));
    assert.equal(result.events[0].endTs, Date.parse('2027-01-10T05:59:00+08:00'));
  });

  it('缺省年份的明确日期范围：2026-12 公告中的 1月1日 ~ 1月10日应推为 2027 年', async () => {
    const plainList = '<a href="/m/news/gamebroad/20261227/3.html"><h2>元旦活动更新公告</h2><p>2026-12-27</p></a>';
    const plainDetail = `<p>更新维护时间：2026年12月27日06:00 - 10:00</p>
<p>● 元旦活动</p><p>活动时间：1月1日 10:00 ~ 1月10日 05:59</p>`;
    const fetchPlain = (url) => Promise.resolve({ ok: true, text: async () => String(url).includes('3.html') ? plainDetail : plainList });
    const result = await fetchNteRecord(fetchPlain);
    assert.equal(result.events.length, 1);
    assert.equal(result.events[0].startTs, Date.parse('2027-01-01T10:00:00+08:00'));
    assert.equal(result.events[0].endTs, Date.parse('2027-01-10T05:59:00+08:00'));
  });

  it('近期历史与跨年未来组合：同一 2026-12-27 公告内统一推断', async () => {
    const comboList = '<a href="/m/news/gamebroad/20261227/4.html"><h2>多活动更新公告</h2><p>2026-12-27</p></a>';
    const comboDetail = `<p>更新维护时间：2026年12月27日06:00 - 10:00</p>
<p>● 历史一</p><p>活动时间：11月26日 10:00 ~ 12月31日 23:59</p>
<p>● 历史二</p><p>活动时间：12月1日 10:00 ~ 12月31日 23:59</p>
<p>● 跨年</p><p>活动时间：1月1日 10:00 ~ 1月10日 05:59</p>
<p>● 显式</p><p>活动时间：2027年1月1日 10:00 ~ 2027年1月10日 05:59</p>`;
    const fetchCombo = (url) => Promise.resolve({ ok: true, text: async () => String(url).includes('4.html') ? comboDetail : comboList });
    const result = await fetchNteRecord(fetchCombo);
    const byTitle = new Map(result.events.map((item) => [item.title, item]));
    assert.deepEqual([...byTitle.keys()].sort(), ['历史一', '历史二', '显式', '跨年'].sort());
    assert.equal(byTitle.get('历史一').startTs, Date.parse('2026-11-26T10:00:00+08:00'));
    assert.equal(byTitle.get('历史一').endTs, Date.parse('2026-12-31T23:59:00+08:00'));
    assert.equal(byTitle.get('历史二').startTs, Date.parse('2026-12-01T10:00:00+08:00'));
    assert.equal(byTitle.get('历史二').endTs, Date.parse('2026-12-31T23:59:00+08:00'));
    assert.equal(byTitle.get('跨年').startTs, Date.parse('2027-01-01T10:00:00+08:00'));
    assert.equal(byTitle.get('跨年').endTs, Date.parse('2027-01-10T05:59:00+08:00'));
    assert.equal(byTitle.get('显式').startTs, Date.parse('2027-01-01T10:00:00+08:00'));
    assert.equal(byTitle.get('显式').endTs, Date.parse('2027-01-10T05:59:00+08:00'));
  });

  it('单条非法日期跳过，不阻断同公告有效活动', async () => {
    const badList = '<a href="/m/news/gamebroad/20261227/5.html"><h2>混合活动更新公告</h2><p>2026-12-27</p></a>';
    const badDetail = `<p>更新维护时间：2026年12月27日06:00 - 10:00</p>
<p>● 非法月份</p><p>活动时间：13月1日 10:00 ~ 13月10日 05:59</p>
<p>● 非法日期</p><p>活动时间：2月30日 10:00 ~ 3月10日 05:59</p>
<p>● 有效活动</p><p>活动时间：12月1日 10:00 ~ 12月31日 23:59</p>`;
    const fetchBad = (url) => Promise.resolve({ ok: true, text: async () => String(url).includes('5.html') ? badDetail : badList });
    const result = await fetchNteRecord(fetchBad);
    assert.equal(result.events.length, 1);
    assert.equal(result.events[0].title, '有效活动');
    assert.equal(result.events[0].startTs, Date.parse('2026-12-01T10:00:00+08:00'));
    assert.equal(result.events[0].endTs, Date.parse('2026-12-31T23:59:00+08:00'));
  });

});
