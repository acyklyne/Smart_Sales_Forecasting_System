# SMart

Explore monthly sales and estimate demand for the next three or six months. SMart runs locally in the browser with React, Recharts, PapaParse and TensorFlow.js.

## Run locally

Use Node.js 18+ and npm 9+. From the repository root run

```sh
cd sales_forecasting_app
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For a production build use `npm run build` and `npm run preview`. Run `npm test` for the data and model tests and `npm run lint` for ESLint.

## Using the dashboard

The opening dataset contains fictional sales for eight products and fixed illustrative projections. It loads without training a model.

1. Choose **Import CSV** to download a sample or select your own file. Check the record count and date range, then choose **Generate Forecast**.
2. Review the **Overview** for actual and forecast units. The product selector changes the chart, summary and exported forecast. The table below always compares the full catalog.
3. Use **Demand Scenario** to explore a change of −30% to +30% across all products. Monthly projections round to whole units. Expand the chart to compare the original and adjusted values. **Export Scenario** includes both values, and **Reset Scenario** restores the base forecast.
4. Search or sort **Products**. Press `/` to focus search, then select a row to inspect that product and export its forecast.
5. Open **Sales Data** to inspect the original records, download a CSV or **Clear Data**. Choose **Load Sample Data** on the empty dashboard to restore the demo.

The current import lives in memory. Refreshing or closing the tab clears it. Download any results you want to keep. Only the theme and the choice to hide or restore the sample are saved in browser storage.

## CSV format

Use a comma-separated UTF-8 file up to 5 MB. Include these three columns in any order. Dates must use YYYY-MM. Quantities must be whole numbers greater than or equal to zero.

```csv
sales_date,product_description,quantity_sold
2025-01,"Desk lamp, white",120
2025-01,Wireless mouse,85
2025-02,"Desk lamp, white",135
2025-02,Wireless mouse,92
```

## Interpreting results

- SMart sums duplicate rows per product and calendar month. The combined chart adds all reported products for each month. A missing month is a gap. Include an explicit zero for months with no sales.
- The percentage compares projected units with the immediately preceding period of equal length. Missing months or a zero baseline prevent a percentage comparison.
- A small neural network trains for 100 epochs on normalized month and product indices and observed units. Identical monthly quantities use a constant projection. The forecast starts after the last month in the file. The three-month view uses the first three months of the same six-month run.
- This is an exploratory model. The numeric product index imposes an ordering, training varies between runs, and the model has no explicit seasonal features or accuracy guarantees. Review the estimates against held-out sales before using them for planning.

## License

MIT
