import React, { useState, useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, Brush, Label
} from 'recharts';

const ALL_PRODUCTS = '';

const SalesChart = ({ data, predictions }) => {
  const products = useMemo(() =>
    [...new Set(data.map(d => d.product_description))].sort(),
    [data]
  );

  const [selectedProduct, setSelectedProduct] = useState(ALL_PRODUCTS);

  const filteredData = useMemo(() => {
    let combined = [...data, ...predictions];
    if (selectedProduct) {
      combined = combined.filter(d => d.product_description === selectedProduct);
    }
    return combined.sort((a, b) => a.sales_date.localeCompare(b.sales_date));
  }, [data, predictions, selectedProduct]);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const product = payload[0]?.payload?.product_description;
      return (
        <div style={{
          backgroundColor: '#1a2332',
          padding: '12px 16px',
          border: '1px solid rgba(99, 102, 241, 0.2)',
          borderRadius: '8px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
        }}>
          <div style={{ color: '#94a3b8', fontSize: '0.75rem', marginBottom: 4 }}>{label}</div>
          {product && <div style={{ color: '#64748b', fontSize: '0.7rem', marginBottom: 6 }}>{product}</div>}
          {payload.map((p, idx) => (
            <div key={idx} style={{ color: p.color, fontSize: '0.85rem', fontWeight: 500 }}>
              {p.name}: <strong>{p.value}</strong>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="chart-container">
      <div className="chart-header">
        <h5>Sales Forecast Visualization</h5>
        <select
          className="product-select"
          value={selectedProduct}
          onChange={e => setSelectedProduct(e.target.value)}
        >
          <option value={ALL_PRODUCTS}>All Products</option>
          {products.map(p => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
      </div>

      <ResponsiveContainer width="100%" height={450}>
        <LineChart
          data={filteredData}
          margin={{ top: 5, right: 16, left: 8, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.06)" />
          <XAxis
            dataKey="sales_date"
            angle={-40}
            textAnchor="end"
            height={70}
            tick={{ fill: '#64748b', fontSize: 11 }}
            axisLine={{ stroke: 'rgba(99,102,241,0.1)' }}
            tickLine={{ stroke: 'rgba(99,102,241,0.1)' }}
          >
            <Label value="Sales Date" offset={-6} position="insideBottom" style={{ fill: '#64748b', fontSize: 11 }} />
          </XAxis>
          <YAxis
            tick={{ fill: '#64748b', fontSize: 11 }}
            axisLine={{ stroke: 'rgba(99,102,241,0.1)' }}
            tickLine={{ stroke: 'rgba(99,102,241,0.1)' }}
          >
            <Label
              value="Quantity Sold"
              angle={-90}
              position="insideLeft"
              offset={-4}
              style={{ fill: '#64748b', fontSize: 11, textAnchor: 'middle' }}
            />
          </YAxis>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            verticalAlign="top"
            height={36}
            wrapperStyle={{ fontSize: '0.8rem', color: '#94a3b8' }}
          />
          <Line
            type="monotone"
            dataKey="quantity_sold"
            stroke="#6366f1"
            name="Actual Sales"
            strokeWidth={2}
            dot={{ r: 3, fill: '#6366f1', stroke: 'none' }}
            activeDot={{ r: 6, fill: '#818cf8', stroke: '#1a2332', strokeWidth: 2 }}
            connectNulls
          />
          <Line
            type="monotone"
            dataKey="predicted_quantity"
            stroke="#10b981"
            name="Predicted Sales"
            strokeWidth={2}
            strokeDasharray="6 3"
            dot={{ r: 3, fill: '#10b981', stroke: 'none' }}
            activeDot={{ r: 6, fill: '#34d399', stroke: '#1a2332', strokeWidth: 2 }}
            connectNulls
          />
          <Brush
            dataKey="sales_date"
            height={28}
            stroke="#6366f1"
            fill="#0f1a2e"
            travellerWidth={10}
            gap={2}
            startIndex={Math.max(0, filteredData.length - 12)}
            className="brush-slider"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SalesChart;
