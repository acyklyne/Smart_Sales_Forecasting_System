# Smart Sales Forecasting System

A browser-based sales forecasting application using TensorFlow.js for machine learning. Upload historical sales data (CSV) and generate 6-month predictions using a neural network trained entirely in the browser.

## Features

- **CSV Upload** - Upload sales data with date, product, and quantity columns
- **Automatic Validation** - File format, size, and content validation
- **Neural Network Forecasting** - Trains a TensorFlow.js model in-browser
- **Interactive Charts** - Visualize actual vs predicted sales with Recharts
- **Product Search** - Filter predictions by product name
- **Responsive Design** - Works on desktop and mobile

## Tech Stack

- **Vite** - Build tool and dev server
- **React 18** - UI framework
- **TensorFlow.js** - ML training in the browser
- **Recharts** - Data visualization
- **React Bootstrap** - UI components
- **Tailwind CSS** - Utility styles
- **PapaParse** (via custom parser) - CSV handling

## Quick Start

### Prerequisites

- Node.js 18+
- npm 9+

### Install

```bash
cd sales_forecasting_app
npm install
```

### Run (Development)

```bash
npm run dev
```

Opens at [http://localhost:3000](http://localhost:3000)

### Build (Production)

```bash
npm run build
npm run preview
```

## Usage

1. Click **Upload** and select a CSV file
2. The CSV must have headers: `sales_date, product_description, quantity_sold`
3. Date format: `YYYY-MM` (e.g., `2024-01`)
4. Click **Predict** to train the model and generate forecasts
5. Use the search box to filter by product

### Sample CSV Format

```csv
sales_date,product_description,quantity_sold
2024-01,Widget A,120
2024-01,Widget B,85
2024-02,Widget A,135
2024-02,Widget B,92
```

## Project Structure

```
sales_forecasting_app/
├── public/               # Static assets
├── src/
│   ├── components/
│   │   ├── ErrorBoundary.js   # React error boundary
│   │   ├── FileUpload.js      # CSV upload & validation
│   │   ├── ModelTraining.js   # Train trigger button
│   │   └── SalesChart.js      # Forecast visualization
│   ├── utils/
│   │   ├── dataProcessing.js  # CSV parsing & normalization
│   │   └── modelUtils.js      # TensorFlow.js model definition
│   ├── App.js
│   ├── App.css
│   ├── index.js
│   └── index.css
├── index.html             # Vite entry point
├── package.json
├── vite.config.js
└── README.md
```

## Scripts

| Command           | Description                  |
| ----------------- | ---------------------------- |
| `npm run dev`     | Start development server     |
| `npm run build`   | Build for production         |
| `npm run preview` | Preview production build     |
| `npm run lint`    | Run ESLint                   |

## License

MIT
