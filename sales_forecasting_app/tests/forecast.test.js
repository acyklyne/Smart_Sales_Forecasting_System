import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCSV, metrics, summarize, monthIndex, monthKey, scenarioRows, forecastExport } from '../src/utils/dataProcessing.js';
import { sample } from '../src/utils/sample.js';
import { trainModel } from '../src/utils/modelUtils.js';

const header = 'sales_date,product_description,quantity_sold\n';

test('quoted names, reordered headers and duplicate monthly rows', () => {
  const rows = parseCSV('quantity_sold,sales_date,product_description\r\n5,2023-12,"Lamp, red"\r\n3,2023-12,"Lamp, red"\r\n2,2023-12,Desk');
  const {products, total, last} = summarize(rows);
  assert.equal(products.get('Lamp, red').get(last), 8);
  assert.equal(total.get(last), 10);
  assert.equal(monthKey(last + 1), '2024-01');
});

test('validation catches empty data, bad months, missing names and invalid quantities', () => {
  for (const row of ['', '2023-13,Desk,1', '2023-12,,4', '2023-12,Pen,', '2023-12,Pen,-2', '2023-12,Pen,2.4']) {
    assert.throws(() => parseCSV(header + row));
  }
  assert.throws(() => parseCSV('month,name,qty\n2024-01,A,3'), /columns/);
});

test('period comparisons respect missing months and zero baselines', () => {
  const series = new Map([[0,0],[2,0],[3,10],[4,11],[5,5]]);
  assert.equal(metrics(series,2,3).actual, null);
  series.set(1,0);
  assert.equal(metrics(series,2,3).change, null);
  series.set(1,20);
  assert.deepEqual(metrics(series,2,3), {actual:20, forecast:26, change:30, average:9, peak:4});
});

test('illustrative forecast reconciles with each product for both periods', () => {
  const {products, last, total} = summarize(sample.rows, sample.predictions);
  for (const horizon of [3, 6]) {
    const projected = [...products.values()].map(series => metrics(series,last,horizon).forecast);
    assert.equal(projected.reduce((a,b) => a+b), metrics(total,last,horizon).forecast);
  }
  assert.equal(metrics(total,last,6).forecast,36145);
  assert.equal(metrics(total,last,6).peak,monthIndex('2026-06'));
});

test('constant quantities and years before 2024 produce valid projections', async () => {
  const data = summarize(parseCSV(header + '2022-12,Desk,8'));
  const forecast = await trainModel(data, () => {}, new AbortController().signal);
  assert.equal(forecast.length,6);
  assert.equal(forecast[0].sales_date,'2023-01');
  assert.ok(forecast.every(row => row.predicted_quantity === 8));
});

test('model produces six finite monthly projections per product including year rollover', async () => {
  const data = summarize(parseCSV(header + '2025-11,Desk,8\n2025-11,Lamp,9\n2025-12,Desk,11\n2025-12,Lamp,12'));
  let progress;
  const forecast = await trainModel(data, value => { progress = value; }, new AbortController().signal);
  assert.equal(progress,100);
  assert.equal(forecast.length,12);
  assert.equal(forecast[11].sales_date,'2026-06');
  assert.ok(forecast.every(row => Number.isSafeInteger(row.predicted_quantity) && row.predicted_quantity >= 0));
});

test('demand scenarios never change the baseline, and products reconcile with exports', () => {
  const rows = sample.predictions;
  const base = summarize(sample.rows, rows);
  assert.equal(scenarioRows(rows, 0), rows);
  for (const percent of [-30, -7, 12, 30]) {
    const projected = summarize(sample.rows, scenarioRows(rows, percent));
    for (const horizon of [3, 6]) {
      const exported = forecastExport(rows, base.last, horizon, '', percent);
      assert.equal(exported.length, horizon * base.products.size);
      const sum = exported.reduce((total, row) => total + row.scenario_quantity, 0);
      const totals = metrics(projected.total, base.last, horizon);
      assert.equal(sum, totals.forecast);
      assert.equal(totals.actual, metrics(base.total, base.last, horizon).actual);
      assert.equal(exported[0].demand_change_percent, percent);
      assert.equal(exported[0].predicted_quantity, 1230);
      assert.equal(exported[0].scenario_quantity, Math.round(1230 * (100 + percent) / 100));
    }
  }
  assert.equal(rows[0].predicted_quantity, 1230);
});

test('a filtered scenario export follows the selected horizon and product', () => {
  const last = monthIndex('2025-12');
  const product = 'Wireless Mouse';
  const scenario = forecastExport(sample.predictions, last, 3, product, 10);
  assert.equal(scenario.length, 3);
  assert.ok(scenario.every(row => row.product_description === product));
  assert.deepEqual(scenario.map(row => row.scenario_quantity), [825, 798, 902]);
  const original = forecastExport(sample.predictions, last, 3, product, 0);
  assert.deepEqual(original.map(row => row.predicted_quantity), [750, 725, 820]);
  assert.ok(original.every(row => !('scenario_quantity' in row)));
});
