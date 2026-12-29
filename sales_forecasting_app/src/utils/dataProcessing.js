import Papa from 'papaparse';

const headers = ['sales_date', 'product_description', 'quantity_sold'];
const numberFormat = new Intl.NumberFormat('en-US');
export const format = value => value == null ? '—' : numberFormat.format(value);

export function monthIndex(date) {
  const [year, month] = date.split('-').map(Number);
  return year * 12 + month - 1;
}

export function monthKey(index) {
  return String(Math.floor(index / 12)).padStart(4, '0') + '-' + String(index % 12 + 1).padStart(2, '0');
}

const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
export const monthLabel = index => months[index % 12] + ' ' + Math.floor(index / 12);
export const rangeLabel = (start, end) => start === end ? monthLabel(end) : monthLabel(start) + ' – ' + monthLabel(end);

export function parseCSV(text) {
  const { data, errors, meta } = Papa.parse(text, {
    delimiter: ',', header: true, skipEmptyLines: 'greedy',
    transformHeader: value => value.trim().toLowerCase(),
    transform: value => value.trim(),
  });
  if (!headers.every(key => meta.fields?.includes(key))) {
    throw new Error('Use these columns: ' + headers.join(', ') + '.');
  }
  if (errors.length) throw new Error('Check the CSV structure. ' + errors[0].message);
  if (!data.length) throw new Error('Add at least one sales record below the headers.');
  return data.map(({sales_date, product_description, quantity_sold}, i) => {
    const row = 'Row ' + (i + 2) + ': ';
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(sales_date)) throw new Error(row + 'use YYYY-MM for the sales month.');
    if (!product_description) throw new Error(row + 'enter a product name.');
    if (!/^\d+$/.test(quantity_sold) || !Number.isSafeInteger(+quantity_sold)) {
      throw new Error(row + 'quantity must be a non-negative whole number.');
    }
    return { sales_date, product_description, quantity_sold: +quantity_sold };
  });
}

export function downloadCSV(rows, filename) {
  const blob = new Blob([Papa.unparse(rows, {escapeFormulae: true})], {type: 'text/csv;charset=utf-8'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

// Store only observed months. Missing observations are distinct from zero sales.
export function summarize(rows, predictions = []) {
  const products = new Map();
  const total = new Map();
  let first = Infinity, last = -Infinity;
  function add(row, quantity) {
    const name = row.product_description;
    const month = monthIndex(row.sales_date);
    if (!products.has(name)) products.set(name, new Map());
    for (const series of [products.get(name), total]) {
      series.set(month, (series.get(month) ?? 0) + quantity);
    }
    return month;
  }
  for (const row of rows) {
    const month = add(row, row.quantity_sold);
    first = Math.min(first, month);
    last = Math.max(last, month);
  }
  for (const row of predictions) add(row, row.predicted_quantity);
  return { products, first, last, total };
}

export function metrics(series, last, horizon) {
  const prior = Array.from({length: horizon}, (_, i) => series.get(last - i));
  const future = Array.from({length: horizon}, (_, i) => series.get(last + i + 1));
  const sum = values => values.reduce((s, value) => s + value, 0);
  const actual = prior.includes(undefined) ? null : sum(prior);
  const forecast = sum(future);
  const change = actual ? 100 * (forecast - actual) / actual : null;
  const peak = last + 1 + future.indexOf(Math.max(...future));
  return { actual, forecast, change, peak, average: Math.round(forecast / horizon) };
}

// Round once at product/month level so the scenario, records and CSV agree.
export function scenarioRows(predictions, percent) {
  if (percent === 0) return predictions;
  return predictions.map(row => ({
    ...row,
    predicted_quantity: Math.round(row.predicted_quantity * (100 + percent) / 100),
  }));
}

export function forecastExport(predictions, last, horizon, product, percent) {
  const rows = predictions.filter(row => (!product || row.product_description === product)
    && monthIndex(row.sales_date) <= last + horizon);
  if (!percent) return rows;
  return scenarioRows(rows, percent).map((row, i) => ({
    ...rows[i], demand_change_percent: percent, scenario_quantity: row.predicted_quantity,
  }));
}
