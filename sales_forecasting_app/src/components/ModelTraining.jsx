import React, { useState, useMemo } from 'react';
import { Button, Spinner } from 'react-bootstrap';
import { trainModel } from '../utils/modelUtils';

const ModelTraining = ({ processedData, dataStats, onPredictions, handleReset, hasPredictions }) => {
  const [error, setError] = useState(null);
  const [training, setTraining] = useState(false);

  const handleTraining = async () => {
    setTraining(true);
    setError(null);
    try {
      const predictions = await trainModel(processedData, dataStats);
      onPredictions(predictions);
    } catch (err) {
      setError(err.message || 'Training failed. Please try again.');
    } finally {
      setTraining(false);
    }
  };

  const predictionSummary = useMemo(() => {
    if (!hasPredictions) return null;
    return {
      total: processedData.length,
      products: new Set(processedData.map(d => d.encoded_product)).size
    };
  }, [hasPredictions, processedData]);

  if (!processedData || processedData.length === 0) {
    return null;
  }

  return (
    <>
      {error && <div className="alert-custom mb-3 fade-in">{error}</div>}

      <div className="d-flex justify-content-between align-items-center" style={{ gap: 12, flexWrap: 'wrap' }}>
        <Button
          className="btn-predict"
          onClick={handleTraining}
          disabled={training}
        >
          {training ? (
            <>
              <Spinner as="span" size="sm" animation="border" className="me-2" />
              Training...
            </>
          ) : (
            'Generate Forecast'
          )}
        </Button>
        <Button
          className="btn-remove"
          onClick={handleReset}
          disabled={training}
        >
          Remove Data
        </Button>
      </div>

      {training && (
        <div className="text-center mt-3 fade-in">
          <Spinner animation="border" variant="custom" />
          <div style={{ color: '#94a3b8', fontSize: '0.85rem', marginTop: 8 }}>
            Training neural network (100 epochs)
          </div>
          <div style={{ color: '#64748b', fontSize: '0.75rem', marginTop: 4 }}>
            {processedData.length} data points across {predictionSummary?.products ?? 0} product(s)
          </div>
        </div>
      )}

      {hasPredictions && (
        <div className="prediction-summary fade-in">
          <div className="prediction-stat">
            <div className="pred-stat-value" style={{ color: '#10b981' }}>Ready</div>
            <div className="pred-stat-label">Model Status</div>
          </div>
          <div className="prediction-stat">
            <div className="pred-stat-value">6</div>
            <div className="pred-stat-label">Months Forecast</div>
          </div>
          <div className="prediction-stat">
            <div className="pred-stat-value">{predictionSummary?.products ?? 0}</div>
            <div className="pred-stat-label">Products</div>
          </div>
        </div>
      )}
    </>
  );
};

export default ModelTraining;
