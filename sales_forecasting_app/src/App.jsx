import React, { useState, useMemo, useCallback } from 'react';
import { Card } from 'react-bootstrap';
import ErrorBoundary from './components/ErrorBoundary';
import FileUpload from './components/FileUpload';
import ModelTraining from './components/ModelTraining';
import SalesChart from './components/SalesChart';
import { processData } from './utils/dataProcessing';
import 'bootstrap/dist/css/bootstrap.min.css';

const RecordsIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" />
  </svg>
);

const ProductsIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z" /><line x1="7" y1="7" x2="7.01" y2="7" />
  </svg>
);

const CalendarIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

const ChartIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" />
  </svg>
);

function App() {
  const [data, setData] = useState([]);
  const [processedData, setProcessedData] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [error, setError] = useState(null);
  const [dataStats, setDataStats] = useState({ min: 0, max: 0 });

  const handleFileUpload = useCallback((rawData) => {
    try {
      setData(rawData);
      const { processed, dataStats: stats } = processData(rawData);
      setProcessedData(processed);
      setDataStats(stats);
      setPredictions([]);
      setError(null);
    } catch (err) {
      setError('Error processing data: ' + err.message);
    }
  }, []);

  const handleReset = useCallback(() => {
    setData([]);
    setProcessedData([]);
    setPredictions([]);
    setDataStats({ min: 0, max: 0 });
    setError(null);
  }, []);

  const handlePredictions = useCallback((preds) => {
    setPredictions(preds);
  }, []);

  const stats = useMemo(() => {
    if (!data.length) return null;
    const dates = data.map(d => d.sales_date).sort();
    const products = new Set(data.map(d => d.product_description));
    const quantities = data.map(d => d.quantity_sold);
    return {
      records: data.length,
      products: products.size,
      dateRange: `${dates[0]} \u2014 ${dates[dates.length - 1]}`,
      avgQuantity: Math.round(quantities.reduce((a, b) => a + b, 0) / quantities.length)
    };
  }, [data]);

  return (
    <div className="app-wrapper">
      <div className="container">
        <div className="app-header">
          <h1>Smart Sales Forecasting</h1>
          <div className="subtitle">Browser-based demand forecasting with TensorFlow.js</div>
        </div>

        <ErrorBoundary>
          <Card className="main-card">
            <Card.Header>
              Data Upload
            </Card.Header>
            <Card.Body>
              <FileUpload onFileUpload={handleFileUpload} error={error} />

              {stats && (
                <div className="stats-row fade-in">
                  <div className="stat-card">
                    <div className="stat-icon"><RecordsIcon /></div>
                    <div className="stat-value">{stats.records}</div>
                    <div className="stat-label">Records</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon"><ProductsIcon /></div>
                    <div className="stat-value">{stats.products}</div>
                    <div className="stat-label">Products</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon"><CalendarIcon /></div>
                    <div className="stat-value" style={{ fontSize: '1rem' }}>{stats.dateRange}</div>
                    <div className="stat-label">Date Range</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon"><ChartIcon /></div>
                    <div className="stat-value">{stats.avgQuantity}</div>
                    <div className="stat-label">Avg Qty / Month</div>
                  </div>
                </div>
              )}

              <ModelTraining
                processedData={processedData}
                dataStats={dataStats}
                onPredictions={handlePredictions}
                handleReset={handleReset}
                hasPredictions={predictions.length > 0}
              />
            </Card.Body>
          </Card>

          {data.length > 0 && (
            <div className="fade-in">
              <SalesChart data={data} predictions={predictions} />
            </div>
          )}
        </ErrorBoundary>
      </div>
    </div>
  );
}

export default App;
