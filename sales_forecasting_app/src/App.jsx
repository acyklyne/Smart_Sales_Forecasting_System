import { useMemo, useState } from 'react';
import { CalendarDays, CircleHelp, Database, Download, Info, LayoutDashboard, Package, Table2, Trash2, Upload } from 'lucide-react';
import FileUpload from './components/FileUpload';
import SalesChart from './components/SalesChart';
import Records from './components/Records';
import { Change, Modal, Select } from './components/Controls';
import { sample } from './utils/sample';
import { downloadCSV, format, metrics, monthIndex, monthLabel, rangeLabel, summarize } from './utils/dataProcessing';

const views = [['Overview', LayoutDashboard], ['Products', Package], ['Sales Data', Table2]];

function Summary({series, last, horizon, explain}) {
  const {forecast, change, average, peak} = metrics(series, last, horizon);
  return <aside className="summary">
    <svg className="waves" viewBox="0 0 360 130" preserveAspectRatio="none" aria-hidden="true">
      {Array.from({length:34}, (_, i) => <path key={i} fill="none" stroke="currentColor" strokeWidth=".9"
        d={`M-10 ${40 + i*3} C110 ${-20+i*5} 158 ${175-i*4} 246 ${75+i*1.7} S340 ${18+i*3} 380 ${10+i*3}`}/>)}
    </svg>
    <h2>Forecasted Sales <button className="icon" aria-label="About The Forecast" onClick={explain}><Info size={16}/></button></h2>
    <div className="volume"><strong>{format(forecast)}</strong> units</div>
    <div className="comparison">{change === null ? 'No comparable sales period' :
      <><Change value={change}/> vs. previous {horizon} months</>}</div>
    <dl>
      <div><dt>Monthly Average</dt><dd>{format(average)} units</dd></div>
      <div><dt>Peak Month</dt><dd>{monthLabel(peak)}</dd></div>
    </dl>
  </aside>;
}

export default function App() {
  const [source, setSource] = useState(sample);
  const [revision, setRevision] = useState(0);
  const [view, setView] = useState(0);
  const [modal, setModal] = useState('');
  const [product, setProduct] = useState('');
  const [horizon, setHorizon] = useState(6);
  const data = useMemo(() => summarize(source.rows, source.predictions), [source]);
  const {first, last, total, products} = data;
  const demo = source === sample;
  const history = view === 2;
  const close = () => setModal('');
  function replace(next) {
    setSource(next);
    setRevision(previous => previous + 1);
    setView(0);
    setProduct('');
    setHorizon(6);
    close();
  }
  function exportForecast(name) {
    const rows = source.predictions.filter(row => (!name || row.product_description === name)
      && monthIndex(row.sales_date) <= last + horizon);
    downloadCSV(rows, 'smart-forecast.csv');
  }
  return <>
    <header>
      <div className="wrap header-inner">
        <div className="brand"><img width="34" src={import.meta.env.BASE_URL + 'smart.svg'} alt=""/>SMart</div>
        <nav aria-label="Main Navigation">
          {views.map(([name, Icon], i) => <button key={name} aria-current={view === i ? 'page' : undefined}
            onClick={() => {setView(i); setProduct('');}}><Icon size={17}/>{name}</button>)}
        </nav>
        <div className="tools">
          <button className="icon" title="How It Works" aria-label="How It Works" onClick={() => setModal('guide')}><CircleHelp size={20}/></button>
          <button className="primary" onClick={() => setModal('import')}><Upload size={16}/>Import CSV</button>
        </div>
      </div>
    </header>
    <main className="wrap">
      <div className="page-head row">
        <div>
          <h1>{['Sales Forecast', 'Products', 'Sales Data'][view]}</h1>
          <div className="source">
            <Database size={14}/><span title={source.name}>{source.name}</span><i/>
            {history ? rangeLabel(first, last) : rangeLabel(last+1, last+horizon)}
          </div>
        </div>
        <div className="actions">
          {history ? <>
            {!demo && <button onClick={() => setModal('reset')}><Trash2 size={16}/>Remove Data</button>}
            <button onClick={() => downloadCSV(source.rows, 'smart-sales.csv')}><Download size={16}/>Download CSV</button>
          </> : <>
            <Select label="Forecast Horizon" icon={CalendarDays} value={horizon} onChange={v => setHorizon(Number(v))}>
              {[3,6].map(n => <option key={n} value={n}>Next {n} Months</option>)}
            </Select>
            <button onClick={() => exportForecast(view === 0 ? product : '')}><Download size={16}/>Export CSV</button>
          </>}
        </div>
      </div>
      {view === 0 && <div className="overview">
        <SalesChart key={revision} data={data} product={product} horizon={horizon} onSelect={setProduct}/>
        <Summary last={last} series={products.get(product) ?? total} horizon={horizon} explain={() => setModal('guide')}/>
      </div>}
      <Records key={view + '-' + revision} data={data} rows={history ? source.rows : null} demo={demo} horizon={horizon} onProduct={setModal}/>
    </main>
    {modal === 'import' && <FileUpload onImport={replace} onClose={close}/>}
    {modal === 'reset' && <Modal title="Remove Imported Data?" onClose={close}>
      <p>This clears the current forecast and restores the sample data. Your original file stays on your device.</p>
      <div className="actions"><button onClick={close}>Cancel</button><button className="primary" onClick={() => replace(sample)}>Remove Data</button></div>
    </Modal>}
    {modal === 'guide' && <Modal title="How SMart Works" onClose={close}>
      {demo && <p>You’re exploring sample sales and illustrative projections. Import a CSV to generate your own forecast.</p>}
      <h3>Monthly Sales</h3>
      <p>SMart adds up units for each product and month. Blue shows historical sales. Orange shows estimated demand. Gaps indicate missing months.</p>
      <h3>Forecast Period</h3>
      <p>A TensorFlow.js model trains on your imported data in this tab. Choose the next three or six months after the last record. These estimates can vary between runs.</p>
      <h3>Reading The Change</h3>
      <p>Projected units are compared with the same number of preceding months. A dash means the comparison lacks a full history or a nonzero baseline. The small trends in the product table show up to 12 months of actual sales.</p>
      <p>The product selector applies to the chart, summary and export. The breakdown always compares all products.</p>
    </Modal>}
    {modal?.series && <Modal wide title={modal.name} onClose={close}>
      <p>{rangeLabel(last+1, last+horizon)} · <strong>{format(modal.forecast)} units</strong> <Change value={modal.change}/></p>
      <SalesChart data={data} product={modal.name} horizon={horizon}/>
      <div className="actions"><button onClick={() => exportForecast(modal.name)}><Download size={16}/>Export Product CSV</button>
        <button className="primary" onClick={() => {setView(0); setProduct(modal.name); close(); window.scrollTo(0,0);}}>Show In Overview</button></div>
    </Modal>}
  </>;
}
