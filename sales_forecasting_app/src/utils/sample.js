import { monthIndex, monthKey } from './dataProcessing.js';

// Illustrative monthly history followed by six example projections.
// Kept fixed so visitors can explore the interface without loading TensorFlow.
const catalog = [
  ['Wireless Headphones', [580, 710, 640, 830, 710, 860, 1020, 890, 980, 1130, 1010, 1190, 1230, 1190, 1310, 1420, 1340, 1520]],
  ['Mechanical Keyboard', [490, 550, 520, 590, 705, 630, 810, 710, 690, 860, 810, 940, 880, 950, 1040, 1140, 990, 1180]],
  ['Wireless Mouse', [610, 710, 660, 815, 790, 880, 950, 880, 920, 805, 840, 790, 750, 725, 820, 780, 730, 850]],
  ['Portable Speaker', [310, 480, 415, 530, 380, 460, 570, 500, 610, 710, 660, 750, 680, 780, 790, 880, 810, 930]],
  ['USB-C Hub', [250, 360, 290, 440, 340, 440, 570, 460, 510, 665, 560, 580, 620, 570, 740, 820, 710, 815]],
  ['Desk Lamp', [170, 250, 210, 320, 285, 390, 470, 370, 540, 560, 405, 480, 410, 380, 460, 520, 480, 460]],
  ['Laptop Stand', [110, 210, 160, 240, 205, 270, 290, 350, 320, 450, 325, 430, 470, 410, 505, 540, 510, 625]],
  ['HD Webcam', [175, 180, 135, 230, 160, 240, 320, 260, 280, 360, 275, 380, 325, 310, 440, 460, 370, 480]],
];

export const sample = { name: 'Sample Data', rows: [], predictions: [] };
for (const [product_description, values] of catalog) {
  values.forEach((value, i) => {
    const record = { sales_date: monthKey(monthIndex('2025-01') + i), product_description };
    if (i < 12) sample.rows.push({...record, quantity_sold: value});
    else sample.predictions.push({...record, predicted_quantity: value});
  });
}
