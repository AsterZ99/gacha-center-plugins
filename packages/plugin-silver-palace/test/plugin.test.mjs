import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseSilverWindow, pluginModule, silverPalaceEntryCollector } from '../lib/index.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(ROOT, 'src/index.ts'), 'utf8');
const NOW = Date.parse('2026-12-26T00:00:00+08:00');

const rows = [
  { id: '290', title: '「她心、炉芯」限时独白开场', category: 'events', publish_date: '2026-12-14' },
  { id: '302', title: '「拾星入夜」活动说明', category: 'events', publish_date: '2026-12-12' },
  { id: '386', title: '修复与优化说明', category: 'announcements', publish_date: '2026-12-24' },
  { id: '303', title: '「测试」日期级活动', category: 'events', publish_date: '2026-12-27' },
];
const detail = {
  '290': '亲爱的侦探：<br>◇【开放时间】<br>◆ 服务器开放后 ~ 2027年1月4日 11:59:59（服务器时间）',
  '302': '◇【活动时间】<br>◆ 1.0版本更新后 ~ 2027年1月25日5:59:59（UTC+8）',
  '386': '<p>修复若干问题</p>',
  '303': '活动时间：2026年12月27日 ~ 2027年1月3日',
};

function fakeFetch(url) {
  const u = String(url);
  if (u.includes('news_list')) return Promise.resolve({ ok: true, json: async () => ({ code: 0, data: { list: rows, total_page: 1 } }) });
  const id = new URL(u).searchParams.get('id');
  return Promise.resolve({ ok: true, json: async () => ({ code: 0, data: { id, title: rows.find((r) => r.id === id)?.title, content: detail[id] } }) });
}

describe('plugin-silver-palace 官方包', () => {
  it('manifest：白银之城国服，gacha/event 均指向整区服 EntryCollector', () => {
    assert.equal(pluginModule.plugin.id, 'silver-palace');
    assert.equal(pluginModule.plugin.servers[0].id, 'silver-palace-cn');
    assert.deepEqual(pluginModule.entryCollectors.map((c) => c.id), ['silver-palace-entry']);
    assert.ok(pluginModule.plugin.sources.every((s) => s.collector.ref === 'silver-palace-entry'));
    assert.match(pluginModule.plugin.theme.iconUrl, /^\/api\/v1\/plugin-assets\/silver-palace\//);
  });

  it('解析「服务器开放后 / 版本更新后 ~ 日期」窗口', () => {
    const a = parseSilverWindow('◆ 服务器开放后 ~ 2027年1月4日 11:59:59（服务器时间）');
    assert.equal(a.startTs, null);
    assert.equal(a.endTs, Date.parse('2027-01-04T11:59:59+08:00'));
    const b = parseSilverWindow('◆ 2026年12月1日 10:00 - 2026年12月10日 23:59');
    assert.equal(b.startTs, Date.parse('2026-12-01T10:00:00+08:00'));
    assert.equal(b.endTs, Date.parse('2026-12-10T23:59:00+08:00'));
    assert.equal(b.startsPrecision, 'datetime');
    assert.equal(b.endsPrecision, 'datetime');
  });

  it('日期级端点标 unknown 但保留日期边界；不把日期连字符当范围分隔符', () => {
    const dateOnly = parseSilverWindow('活动时间：2026年12月27日 ~ 2027年1月3日');
    assert.equal(dateOnly.startTs, Date.parse('2026-12-27T00:00:00+08:00'));
    assert.equal(dateOnly.endTs, Date.parse('2027-01-03T23:59:59+08:00'));
    assert.equal(dateOnly.startsPrecision, 'date');
    assert.equal(dateOnly.endsPrecision, 'date');
    assert.equal(parseSilverWindow('公告日期：2026-12-27'), null);
    const zhi = parseSilverWindow('2026年12月27日 10:00 至 2027年1月3日 12:00');
    assert.equal(zhi.startTs, Date.parse('2026-12-27T10:00:00+08:00'));
    assert.equal(zhi.endTs, Date.parse('2027-01-03T12:00:00+08:00'));
    assert.equal(zhi.startsPrecision, 'datetime');
    assert.equal(zhi.endsPrecision, 'datetime');
  });

  it('EntryCollector：按标题分出 gacha/event，过滤公告噪音，不依赖 core', async () => {
    const result = await silverPalaceEntryCollector.collect({ fetch: fakeFetch, now: () => NOW });
    assert.equal(result.gacha.length, 1);
    assert.equal(result.events.length, 2);
    assert.equal(result.gacha[0].title, '「她心、炉芯」限时独白开场');
    assert.equal(result.gacha[0].startsConfidence, 'unknown');
    assert.equal(result.gacha[0].endsConfidence, 'exact');
    assert.equal(result.events[0].title, '「拾星入夜」活动说明');
    const dateOnly = result.events.find((item) => item.title === '「测试」日期级活动');
    assert.equal(dateOnly?.startsConfidence, 'unknown');
    assert.equal(dateOnly?.endsConfidence, 'unknown');
    assert.equal(dateOnly?.startTs, Date.parse('2026-12-27T00:00:00+08:00'));
    assert.equal(dateOnly?.endTs, Date.parse('2027-01-03T23:59:59+08:00'));
    assert.equal(src.includes('@gacha-center/calendar-adapter'), false);
    assert.equal(src.includes('@gacha-center/plugin-registry'), false);
    assert.equal(existsSync(join(ROOT, 'assets/game-icons/silver-palace.png')), true);
    assert.equal(existsSync(join(ROOT, 'assets/game-themes/silver-palace.jpg')), true);
  });
});
