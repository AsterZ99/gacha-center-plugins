import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchHsrEventItems, pluginModule } from '../lib/index.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(ROOT, 'src/index.ts'), 'utf8');

const wikiHtml = `<p>活动时间</p><p>4.8版本更新后~</p><p>2027/02/01 05:59</p><p>「列车贪吃派对（测试版）」</p><p>「列车贪吃派对（测试版）」</p><p>额外活动</p>
<p>2026/12/11 04:00~</p><p>2026/12/23 03:59</p><p>「异器盈界」第十三期</p><p>「异器盈界」第十三期</p><p>特殊活动</p>
<p>4.7版本更新后~</p><p>2026/12/23 03:59</p><p>「剧场版绒绒号：欢闹厨房」</p><p>「剧场版绒绒号：欢闹厨房」</p><p>版本活动</p>`;

const officialList = {
  retcode: 0,
  data: {
    list: [
      { sTitle: '4.8版本「来自胶卷的旅客」版本更新说明', sIntro: '', sContent: '■更新时间 2026/12/23 06:00开始，预计5个小时完成。' },
      { sTitle: '4.7版本更新维护预告', sIntro: '', sContent: '▌更新时间 2026/11/11 06:00 开始，预计需要5个小时。' },
    ],
  },
};

function fakeFetch(url) {
  if (String(url).includes('getContentList')) {
    return Promise.resolve({ ok: true, json: async () => officialList });
  }
  return Promise.resolve({ ok: true, json: async () => ({ parse: { text: wikiHtml } }) });
}

describe('崩坏：星穹铁道 官方插件包', () => {
  it('manifest + gacha core + event BWiki collector + 资源', () => {
    assert.equal(pluginModule.plugin.id, 'hsr');
    assert.deepEqual(pluginModule.collectors.map((c) => c.id), ['hsr-bwiki-event']);
    const gacha = pluginModule.plugin.sources.find((s) => s.id === 'hsr:gacha');
    const event = pluginModule.plugin.sources.find((s) => s.id === 'hsr:event');
    assert.equal(gacha.collector.kind, 'core');
    assert.equal(event.collector.ref, 'hsr-bwiki-event');
    assert.equal(src.includes('@gacha-center/calendar-adapter'), false);
    assert.equal(src.includes('@gacha-center/plugin-registry'), false);
    assert.equal(existsSync(join(ROOT, 'assets')), true);
    assert.match(pluginModule.plugin.theme.iconUrl, new RegExp('^/api/v1/plugin-assets/hsr/'));
  });

  it('解析 BWiki 活动行：版本更新后按官方维护开始+预计时长锚定 inferred（06:00+5h=11:00），类型保留，结束 exact', async () => {
    const items = await fetchHsrEventItems(fakeFetch, Date.parse('2026-12-01T00:00:00+08:00'));
    assert.equal(items.length, 3);
    const target = items.find((item) => item.title === '「异器盈界」第十三期');
    assert.ok(target);
    assert.equal(target.startTs, Date.parse('2026-12-11T04:00:00+08:00'));
    assert.equal(target.startsConfidence, 'exact');
    assert.equal(target.category, '特殊活动');
    assert.equal(target.endsConfidence, 'exact');
    assert.equal(target.noticeId, null);
    assert.equal(target.itemId, null);

    const versioned = items.find((item) => item.title === '「列车贪吃派对（测试版）」');
    assert.ok(versioned);
    assert.equal(versioned.startTs, Date.parse('2026-12-23T11:00:00+08:00'));
    assert.equal(versioned.startsConfidence, 'inferred');
    assert.equal(versioned.category, '额外活动');
    assert.match(versioned.raw, /官方维护 2026-12-23 06:00 开始 \+ 预计5小时/);

    const oldVersion = items.find((item) => item.title === '「剧场版绒绒号：欢闹厨房」');
    assert.ok(oldVersion);
    assert.equal(oldVersion.startTs, Date.parse('2026-11-11T11:00:00+08:00'));
    assert.equal(oldVersion.startsConfidence, 'inferred');
    assert.equal(oldVersion.category, '版本活动', '版本活动要保留，才能与旧 core 行按同 kind 匹配');
  });

  it('官方更新公告不可用 → 显式失败（down），不再生成 unknown/待核对行', async () => {
    const wikiOnlyFetch = (url) => {
      if (String(url).includes('getContentList')) return Promise.reject(new Error('official-down'));
      return Promise.resolve({ ok: true, json: async () => ({ parse: { text: wikiHtml } }) });
    };
    await assert.rejects(
      fetchHsrEventItems(wikiOnlyFetch, Date.parse('2026-12-01T00:00:00+08:00')),
      /official-down/,
    );
  });

  it('单个版本缺维护时长/锚点 → 只跳过该版本，不拖累当前版本且不猜 10:00', async () => {
    const noDurationFetch = (url) => {
      if (String(url).includes('getContentList')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ retcode: 0, data: { list: [
            { sTitle: '4.8版本「来自胶卷的旅客」版本更新说明', sIntro: '', sContent: '■更新时间 2026/12/23 06:00开始，预计5个小时完成。' },
            { sTitle: '4.7版本「此刻，将群星付之一笑」版本更新说明', sIntro: '', sContent: '■更新时间 2026/11/11 06:00开始。' },
          ] } }),
        });
      }
      return Promise.resolve({ ok: true, json: async () => ({ parse: { text: wikiHtml } }) });
    };
    const items = await fetchHsrEventItems(noDurationFetch, Date.parse('2026-12-01T00:00:00+08:00'));
    assert.equal(items.length, 2, '4.8 版本活动 + 12/11 明确日期活动保留；4.7 缺锚点跳过');
    assert.ok(items.some((item) => item.title === '「列车贪吃派对（测试版）」'));
    assert.ok(!items.some((item) => item.title === '「剧场版绒绒号：欢闹厨房」'));
  });
  it('官方接口 HTTP 200 但 retcode!==0 / data 非法 → 显式失败（down），不能当空锚点成功', async () => {
    const businessFailFetch = (url) => {
      if (String(url).includes('getContentList')) {
        return Promise.resolve({ ok: true, json: async () => ({ retcode: -1, message: 'temporary failure', data: null }) });
      }
      return Promise.resolve({ ok: true, json: async () => ({ parse: { text: wikiHtml } }) });
    };
    await assert.rejects(
      fetchHsrEventItems(businessFailFetch, Date.parse('2026-12-01T00:00:00+08:00')),
      /hsr-official-api--1:temporary failure/,
    );
    const malformedFetch = (url) => {
      if (String(url).includes('getContentList')) {
        return Promise.resolve({ ok: true, json: async () => ({ retcode: 0, data: {} }) });
      }
      return Promise.resolve({ ok: true, json: async () => ({ parse: { text: wikiHtml } }) });
    };
    await assert.rejects(
      fetchHsrEventItems(malformedFetch, Date.parse('2026-12-01T00:00:00+08:00')),
      /hsr-official-invalid-data/,
    );
  });

  it('页面上的版本活动全部缺锚点（即使存在明确日期活动）→ 显式失败，不误报 ok', async () => {
    const emptyAnchorsFetch = (url) => {
      if (String(url).includes('getContentList')) {
        return Promise.resolve({ ok: true, json: async () => ({ retcode: 0, data: { list: [] } }) });
      }
      return Promise.resolve({ ok: true, json: async () => ({ parse: { text: wikiHtml } }) });
    };
    await assert.rejects(
      fetchHsrEventItems(emptyAnchorsFetch, Date.parse('2026-12-01T00:00:00+08:00')),
      /hsr-version-anchor-unavailable:4\.7,4\.8/,
    );
  });
});
