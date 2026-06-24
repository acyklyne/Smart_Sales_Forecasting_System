import React, { useState, useRef, useCallback } from 'react';
import { Spinner } from 'react-bootstrap';

const UploadIcon = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);

const FileIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" />
  </svg>
);

const generateSampleData = () => {
  const products = [
    'Ergonomic Office Chair', 'Standing Desk', 'LED Monitor 27"', 'Wireless Keyboard',
    'Noise Cancelling Headphones', 'Webcam HD Pro', 'USB-C Hub', 'Laptop Stand',
    'Mechanical Mouse', 'Desk Lamp LED'
  ];
  const rows = [];
  const startYear = 2023, startMonth = 1;
  for (let m = 0; m < 18; m++) {
    const year = startYear + Math.floor((startMonth - 1 + m) / 12);
    const month = ((startMonth - 1 + m) % 12) + 1;
    const date = `${year}-${String(month).padStart(2, '0')}`;
    products.forEach((p, idx) => {
      const base = 30 + idx * 8;
      const trend = m * 1.5;
      const seasonality = Math.sin((m / 12) * Math.PI * 2) * 15;
      const noise = (Math.random() - 0.5) * 20;
      const qty = Math.max(1, Math.round(base + trend + seasonality + noise));
      rows.push({ sales_date: date, product_description: p, quantity_sold: qty });
    });
  }
  return rows;
};

const FileUpload = ({ onFileUpload, error }) => {
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [validation, setValidation] = useState({ valid: true, message: '' });
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState(null);
  const inputRef = useRef(null);

  const validateCSV = (content) => {
    const lines = content.split('\n').filter(line => line.trim());
    if (lines.length < 2) {
      return { valid: false, message: 'File is empty or contains no data rows.' };
    }
    const expectedHeaders = ['sales_date', 'product_description', 'quantity_sold'];
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
    if (!expectedHeaders.every(h => headers.includes(h))) {
      return { valid: false, message: 'Invalid CSV format. Expected headers: sales_date, product_description, quantity_sold' };
    }
    const dateRegex = /^\d{4}-(?:0[1-9]|1[0-2])$/;
    for (let i = 1; i < lines.length; i++) {
      const [date, product, quantity] = lines[i].split(',').map(f => f.trim());
      if (!dateRegex.test(date)) {
        return { valid: false, message: `Invalid date format at line ${i + 1}. Expected YYYY-MM` };
      }
      if (!product || product.length < 1) {
        return { valid: false, message: `Empty product description at line ${i + 1}` };
      }
      if (isNaN(quantity) || parseInt(quantity) < 0) {
        return { valid: false, message: `Invalid quantity at line ${i + 1}. Must be a positive number` };
      }
    }
    return { valid: true, message: '' };
  };

  const parseCSV = (text) => {
    const validationResult = validateCSV(text);
    if (!validationResult.valid) {
      setValidation(validationResult);
      setLoading(false);
      return;
    }
    const rows = text.split('\n');
    const parsedData = rows.slice(1)
      .filter(row => row.trim())
      .map(row => {
        const [date, product, quantity] = row.split(',').slice(0, 3);
        return {
          sales_date: date.trim(),
          product_description: product.trim(),
          quantity_sold: parseInt(quantity.trim())
        };
      });
    setValidation({ valid: true, message: '' });
    onFileUpload(parsedData);
  };

  const processFile = useCallback((file) => {
    if (!file) return;
    if (!file.name.endsWith('.csv')) {
      setValidation({ valid: false, message: 'Please upload a CSV file' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setValidation({ valid: false, message: 'File size must be less than 5MB' });
      return;
    }
    setFileName(file.name);
    setFileSize(file.size);
    setLoading(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        parseCSV(e.target.result);
      } catch (err) {
        setValidation({ valid: false, message: `Error reading file: ${err.message}` });
      } finally {
        setLoading(false);
      }
    };
    reader.onerror = () => {
      setValidation({ valid: false, message: 'Error reading file' });
      setLoading(false);
    };
    reader.readAsText(file);
  }, [onFileUpload]);

  const handleFileChange = (event) => {
    const file = event.target.files ? event.target.files[0] : null;
    processFile(file);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    processFile(file);
  }, [processFile]);

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleSampleData = () => {
    setFileName('sample_sales_data.csv');
    setFileSize(null);
    setValidation({ valid: true, message: '' });
    const data = generateSampleData();
    onFileUpload(data);
  };

  const formatSize = (bytes) => {
    if (!bytes) return '';
    return bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`;
  };

  return (
    <>
      <div
        className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => inputRef.current?.click()}
      >
        <div className="upload-icon">
          <UploadIcon />
        </div>
        <div className="upload-text">
          {dragOver ? 'Release to upload' : 'Drop CSV file here'}
        </div>
        <div className="upload-hint">
          or <span className="browse-link" onClick={(e) => { e.stopPropagation(); inputRef.current?.click(); }}>select a file</span>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept=".csv"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
      </div>

      <div style={{ textAlign: 'center' }}>
        <button className="sample-btn" onClick={handleSampleData} type="button">
          Load sample data
        </button>
      </div>

      {fileName && (
        <div className="file-info fade-in">
          <span className="file-icon"><FileIcon /></span>
          <span className="file-name">{fileName}</span>
          {fileSize && <span className="file-size">{formatSize(fileSize)}</span>}
        </div>
      )}

      {loading && (
        <div className="text-center mb-3">
          <Spinner animation="border" variant="custom" />
          <div style={{ color: '#64748b', fontSize: '0.85rem', marginTop: 8 }}>Parsing file...</div>
        </div>
      )}

      {!validation.valid && (
        <div className="alert-custom mb-3 fade-in">{validation.message}</div>
      )}

      {error && <div className="alert-custom mb-3 fade-in">{error}</div>}
    </>
  );
};

export default FileUpload;
