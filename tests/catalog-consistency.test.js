import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = name => readFileSync(new URL('../AI_Compass/' + name, import.meta.url), 'utf8');
const tools = JSON.parse(read('data.json'));
const {summary, tool_statistics: stats} = JSON.parse(read('statistics.json'));

test('Kart ve anket sayıları yayımlanan özetle eşleşir', () => {
  const detailed = tools.filter(t => t.has_statistics);
  assert.equal(tools.length, summary.catalog_tools);
  assert.equal(detailed.length, summary.tools_with_charts);
  assert.equal(tools.length - detailed.length, summary.tools_without_charts);
  assert.deepEqual(new Set(detailed.map(t => t.id)), new Set(Object.keys(stats)));
  assert.equal(Object.values(stats).reduce((n, t) => n + t.surveys.length, 0), summary.tool_survey_records);
});

test('Çevrimdışı önizleme güncel kart ve anket verilerini taşır', () => {
  const html = read('ONIZLEME.html');
  const extract = (start, end) => {
    const i = html.indexOf(start);
    const j = html.indexOf(end, i + start.length);
    assert.ok(i >= 0 && j > i);
    return JSON.parse(html.slice(i + start.length, j));
  };
  const embedded = extract('window.AI_COMPASS_DATA=', ';window.AI_COMPASS_STATS=');
  const fields = ({logo, logo_url, ...rest}) => rest;
  assert.deepEqual(embedded.map(fields), tools.map(fields));
  assert.deepEqual(extract('window.AI_COMPASS_STATS=', ';window.AI_COMPASS_COMMENT_POLICY='), JSON.parse(read('statistics.json')));
});
