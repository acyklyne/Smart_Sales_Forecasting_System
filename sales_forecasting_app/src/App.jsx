import { useEffect, useMemo, useState } from 'react';
import { CircleHelp, Database, Download, FileChartColumn, LayoutDashboard, Moon, Package, Sun, Table2, Trash2, Upload } from 'lucide-react';
import FileUpload from './components/FileUpload';
import SalesChart from './components/SalesChart';
import Summary from './components/Summary';
import Records from './components/Records';
import { Change, Modal } from './components/Controls';
import { sample } from './utils/sample';
import { downloadCSV, forecastExport, format, metrics, monthLabel, rangeLabel, scenarioRows, summarize } from './utils/dataProcessing';

const views = [['Overview', LayoutDashboard], ['Products', Package], ['Sales Data', Table2]];

function preference(key) {
  try { return window.localStorage.getItem('smart.' + key); }
  catch { return null; }
}
function remember(key, value) {
  try { window.localStorage.setItem('smart.' + key, value); }
  catch { /* Private browsing can restrict storage. Keep the session usable. */ }
}

function Guide({demo, onClose}) {
  return <Modal title="How SMart Works" onClose={onClose}>
    {demo && <p>You’re exploring sample sales and illustrative projections. Import a CSV to generate your own forecast.</p>}
    <h3>Sales Trend</h3>
    <p>SMart totals units by month. A solid line shows recorded sales. The orange dashed line shows future demand. Missing months leave gaps. Expand the chart for exact values.</p>
    <h3>Forecast Period</h3>
    <p>A TensorFlow.js model trains in this tab after import. Choose three or six months after the last record. Estimates can vary between runs.</p>
    <h3>Demand Scenario</h3>
    <p>Drag the slider to adjust projected demand for every product by up to 30%. Each monthly estimate is rounded to whole units. Reset to Base to see the original forecast.</p>
    <p>Scenario exports include both projections. Your actual sales never change. The product selector filters the chart, summary and overview export.</p>
    <h3>Reading The Change</h3>
    <p>Change compares projected units with the previous period of equal length. A dash means some months are missing or the previous total was zero.</p>
    <h3>Keyboard Shortcuts</h3>
    <p>Press / to search products. Use arrow keys on the chart or slider. Escape closes a dialog.</p>
  </Modal>;
}

export default function App() {
  const [source, setSource] = useState(() => preference('sample') === 'hidden' ? null : sample);
  const [light, setLight] = useState(() => preference('theme') === 'light');
  const [revision, setRevision] = useState(0);
  const [view, setView] = useState(0);
  const [modal, setModal] = useState('');
  const [product, setProduct] = useState('');
  const [horizon, setHorizon] = useState(6);
  const [adjustment, setAdjustment] = useState(0);
  const [notice, setNotice] = useState('');
  const base = useMemo(() => source && summarize(source.rows, source.predictions), [source]);
  const data = useMemo(() => adjustment && source
    ? summarize(source.rows, scenarioRows(source.predictions, adjustment)) : base, [source, base, adjustment]);
  const {first, last, total, products} = data ?? {};
  const demo = source === sample;
  const history = view === 2;
  const close = () => setModal('');
  const mode = light ? 'Dark' : 'Light';
  const detailName = modal?.name ?? product;
  const detail = modal?.name || modal === 'expand';
  const detailSeries = detail && (products.get(detailName) ?? total);
  const original = detail && (base.products.get(detailName) ?? base.total);
  const detailStats = detail && metrics(detailSeries, last, horizon);

  useEffect(() => {
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? '#e9e9e6' : '#141517');
    remember('theme', light ? 'light' : 'dark');
  }, [light]);
  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(() => setNotice(''), 2600);
    return () => window.clearTimeout(id);
  }, [notice]);

  function navigate(next) {
    setView(next);
    setProduct('');
  }
  function replace(next) {
    if (!next || next === sample) remember('sample', next ? 'visible' : 'hidden');
    setSource(next);
    setRevision(previous => previous + 1);
    navigate(0);
    setHorizon(6);
    setAdjustment(0);
    close();
    setNotice(!next ? 'Data cleared' : next === sample ? 'Sample data restored' : 'Forecast ready');
  }
  function exportForecast(name) {
    const rows = forecastExport(source.predictions, last, horizon, name, adjustment);
    downloadCSV(rows, adjustment ? 'smart-scenario.csv' : 'smart-forecast.csv');
    setNotice('CSV ready · ' + format(rows.length) + ' records');
  }
  const importButton = <button className="primary" onClick={() => setModal('import')}><Upload size={16}/>Import CSV</button>;
  return <>
    <header>
      <div className="wrap header-inner">
        <div className="brand"><img width="33" src={import.meta.env.BASE_URL + 'smart.svg'} alt=""/>SMart</div>
        <nav aria-label="Main Navigation">
          {views.map(([name, Icon], i) => <button key={name} aria-current={view === i ? 'page' : undefined}
            onClick={() => navigate(i)}><Icon size={16}/>{name}</button>)}
        </nav>
        <div className="tools">
          <button className="icon" title={'Switch to ' + mode + ' Mode'} aria-label={'Switch to ' + mode + ' Mode'} onClick={() => setLight(!light)}>
            {light ? <Moon size={18}/> : <Sun size={19}/>}
          </button>
          <button className="icon" title="How It Works" aria-label="How It Works" onClick={() => setModal('guide')}><CircleHelp size={19}/></button>
          {importButton}
        </div>
      </div>
    </header>
    <main className="wrap" key={view + '-' + revision}>
      <div className="page-head row">
        <div>
          <h1>{['Sales Forecast', 'Products', 'Sales Data'][view]}</h1>
          {source && <div className="source">
            <Database size={14}/><span title={source.name}>{source.name}</span><i/>
            {history ? rangeLabel(first, last) : rangeLabel(last+1, last+horizon)}
          </div>}
        </div>
        {source && <div className="actions">
          {history ? <>
            <button onClick={() => setModal('reset')}><Trash2 size={16}/>Clear Data</button>
            <button onClick={() => downloadCSV(source.rows, 'smart-sales.csv')}><Download size={16}/>Download CSV</button>
          </> : <>
            <div className="toggle period" role="group" aria-label="Forecast Horizon">
              {[3,6].map(n => <button key={n} aria-pressed={horizon === n} onClick={() => setHorizon(n)}>{n} Months</button>)}
            </div>
            <button onClick={() => exportForecast(view === 0 ? product : '')}><Download size={16}/>{adjustment ? 'Export Scenario' : 'Export CSV'}</button>
          </>}
        </div>}
      </div>
      {!source ? <section className="panel blank">
        <FileChartColumn size={38}/><h2>No Sales Data</h2>
        <p>Import a sales file or try the sample to explore a forecast.</p>
        <div className="actions">{importButton}<button onClick={() => replace(sample)}>Load Sample Data</button></div>
      </section> : <>
        {view === 0 && <div className="overview">
          <SalesChart data={data} product={product} horizon={horizon} onSelect={setProduct}
            adjustment={adjustment} onExpand={() => setModal('expand')}/>
          <Summary last={last} series={products.get(product) ?? total} horizon={horizon}
            adjustment={adjustment} onAdjust={setAdjustment} explain={() => setModal('guide')}/>
        </div>}
        <Records data={data} rows={history ? source.rows : null} demo={demo} horizon={horizon}
          adjustment={history ? 0 : adjustment} onReset={() => setAdjustment(0)} onProduct={setModal}/>
      </>}
    </main>
    {modal === 'import' && <FileUpload onImport={replace} onClose={close}/>}
    {modal === 'reset' && <Modal title="Clear Sales Data?" onClose={close}>
      <p>{demo ? 'This hides the sample data until you load it again.' : 'This removes your imported data and forecast from this tab. Your original file stays on your device.'}</p>
      <div className="actions"><button onClick={close}>Cancel</button><button className="primary" onClick={() => replace(null)}>Clear Data</button></div>
    </Modal>}
    {modal === 'guide' && <Guide demo={demo} onClose={close}/>}
    {detail && <Modal wide title={detailName || 'All Products'} onClose={close}>
      <p>{rangeLabel(last+1, last+horizon)} · <strong>{format(detailStats.forecast)} units</strong> <Change value={detailStats.change}/></p>
      <SalesChart data={data} product={detailName} horizon={horizon} adjustment={adjustment}/>
      <table className="monthly">
        <thead><tr><th>Month</th><th>Forecast</th>{!!adjustment && <th>Scenario ({adjustment}%)</th>}</tr></thead>
        <tbody>{Array.from({length:horizon}, (_,i) => last+i+1).map(m =>
          <tr key={m}><td>{monthLabel(m)}</td><td>{format(original.get(m))}</td>{!!adjustment && <td>{format(detailSeries.get(m))}</td>}</tr>)}</tbody>
      </table>
      <div className="actions"><button onClick={() => exportForecast(detailName)}><Download size={16}/>{adjustment ? 'Export Scenario' : 'Export CSV'}</button>
        {modal.name && <button className="primary" onClick={() => {setView(0); setProduct(modal.name); close(); window.scrollTo({top:0});}}>Show In Overview</button>}</div>
    </Modal>}
    {notice && <div role="status" className="toast">{notice}</div>}
  </>;
}
