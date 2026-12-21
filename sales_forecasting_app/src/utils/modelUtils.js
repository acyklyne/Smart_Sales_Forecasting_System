import * as tf from '@tensorflow/tfjs';
import { monthKey } from './dataProcessing.js';

export async function trainModel({products, first, last}, onProgress, signal) {
  const features = [], labels = [], future = [];
  let min = Infinity, max = -Infinity;
  const encode = (month, product) => [
    (month - first) / Math.max(1, last - first),
    product / Math.max(1, products.size - 1),
  ];
  let index = 0;
  for (const [name, series] of products) {
    for (const [month, quantity] of series) {
      features.push(encode(month, index));
      labels.push(quantity);
      min = Math.min(min, quantity);
      max = Math.max(max, quantity);
    }
    for (let i = 1; i <= 6; i++) {
      future.push({ sales_date: monthKey(last + i), product_description: name, input: encode(last + i, index) });
    }
    index++;
  }
  if (max === min) return future.map(({sales_date, product_description}) =>
    ({sales_date, product_description, predicted_quantity: min}));

  const model = tf.sequential();
  const optimizer = tf.train.adam(0.01);
  const xs = tf.tensor2d(features);
  const ys = tf.tensor2d(labels.map(value => [(value - min) / (max - min)]));
  try {
    model.add(tf.layers.dense({ units: 16, activation: 'relu', inputShape: [2] }));
    model.add(tf.layers.dense({ units: 8, activation: 'relu' }));
    model.add(tf.layers.dense({ units: 1 }));
    model.compile({optimizer, loss: 'meanSquaredError'});
    await model.fit(xs, ys, {
      epochs: 100, batchSize: 128,
      callbacks: {
        onBatchEnd: () => { if (signal.aborted) model.stopTraining = true; },
        onEpochEnd: epoch => onProgress(epoch + 1),
      },
    });
    signal.throwIfAborted();
    const values = tf.tidy(() => model.predict(tf.tensor2d(future.map(item => item.input))).dataSync());
    return future.map(({sales_date, product_description}, i) => {
      const quantity = Math.round(values[i] * (max - min) + min);
      if (!Number.isSafeInteger(quantity)) throw new Error('Forecast out of range. Check the quantities in your file.');
      return {sales_date, product_description, predicted_quantity: Math.max(0, quantity)};
    });
  } finally {
    xs.dispose();
    ys.dispose();
    model.dispose();
    optimizer.dispose();
  }
}
