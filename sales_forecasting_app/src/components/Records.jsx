import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { format, metrics, monthIndex, monthLabel } from '../utils/dataProcessing';
import { Change } from './Controls';
import ProductArt from './ProductArt';

function Sparkline({series, last}) {
  const values = Array.from({length:12}, (_, i) => series.get(last + i - 11));
  const defined = values.filter(v => v != null);
  const min = Math.min(...defined), span = Math.max(...defined) - min;
  return <svg className="spark" viewBox="0 0 108 30" aria-hidden="true">
    <path stroke="currentColor" fill="none" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"
      d={values.map((v, i) => v == null ? '' : (values[i-1] == null ? 'M' : 'L') +
        (2 + i*9.4) + ',' + (span ? 27 - 24*(v-min)/span : 15) + 'h0.2').join(' ')}/>
  </svg>;
}

export default function Records({data, rows, horizon, demo, adjustment, onReset, onProduct}) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [sort, setSort] = useState(rows ? 'date' : 'forecast');
  const [direction, setDirection] = useState(-1);
  const input = useRef(null);
  useEffect(() => {
    function onShortcut(event) {
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey ||
          event.target.closest?.('input, select, textarea, dialog') || document.querySelector('dialog[open]')) return;
      event.preventDefault();
      input.current.focus();
    }
    window.addEventListener('keydown', onShortcut);
    return () => window.removeEventListener('keydown', onShortcut);
  }, []);
  const size = 10;
  const columns = rows ? {date:'Sales Month', name:'Product', quantity:'Units Sold'} :
    {name:'Product', actual:'Last ' + horizon + ' Months', forecast:'Next ' + horizon + ' Months', change:'Change'};
  const items = useMemo(() => rows ?
    rows.map(r => ({name:r.product_description, date:r.sales_date, quantity:r.quantity_sold})) :
    Array.from(data.products, ([name, series]) => ({name, series, ...metrics(series, data.last, horizon)})),
  [rows, data, horizon]);
  const filtered = useMemo(() => items.filter(item => item.name.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a,b) => {
      if (a[sort] == null || b[sort] == null) return (a[sort] == null) - (b[sort] == null);
      return direction * (typeof a[sort] === 'number' ? a[sort] - b[sort] : a[sort].localeCompare(b[sort]));
    }), [items, query, direction, sort]);
  const search = value => { setQuery(value); setPage(0); };
  const pages = Math.ceil(filtered.length / size);
  return <section className="panel records">
    <div className="row">
      <h2>{rows ? 'Sales Records' : 'Product Breakdown'} <small>{format(items.length)}</small></h2>
      <div className="actions">
      {!!adjustment && <button className="scenario-tag" title="Reset Scenario" onClick={onReset}>
        Scenario {adjustment > 0 ? '+' : ''}{adjustment}% <X size={13}/></button>}
      <div className="search">
        <Search size={16}/>
        <input ref={input} onKeyDown={e => { if (e.key === 'Escape') { search(''); input.current.blur(); } }} aria-label="Search Products" placeholder="Search Products" value={query} onChange={e => search(e.target.value)}/>
        {query ? <button className="icon" aria-label="Clear Search" onClick={() => search('')}><X size={16}/></button> : <kbd>/</kbd>}
      </div>
      </div>
    </div>
    <div className="table-scroll">
      <table className={rows ? 'history' : 'products'}>
        <thead><tr>
          {Object.entries(columns).map(([key,label]) => <th key={key}
            aria-sort={sort === key ? direction === 1 ? 'ascending' : 'descending' : undefined}>
            <button onClick={() => {
              setDirection(key === sort ? -direction : key === 'name' ? 1 : -1);
              setSort(key);
              setPage(0);
            }}>{label}
              {sort !== key ? <ArrowUpDown size={13}/> : direction === 1 ? <ArrowUp size={14}/> : <ArrowDown size={14}/>}
            </button>
          </th>)}
          {!rows && <><th>12-Month Trend</th><th><span className="sr">Details</span></th></>}
        </tr></thead>
        <tbody>
          {filtered.slice(page*size, (page+1)*size).map((item,i) => rows ?
            <tr key={i}><td>{monthLabel(monthIndex(item.date))}</td><td>{item.name}</td><td>{format(item.quantity)}</td></tr> :
            <tr key={item.name} onClick={() => onProduct(item)}>
              <td><button className="product" onClick={e => {e.stopPropagation(); onProduct(item);}}>
                <ProductArt name={item.name} demo={demo}/>{item.name}</button></td>
              <td>{format(item.actual)}</td><td><strong>{format(item.forecast)}</strong></td>
              <td><Change value={item.change}/></td>
              <td><Sparkline series={item.series} last={data.last}/></td>
              <td><ChevronRight size={17}/></td>
            </tr>)}
        </tbody>
      </table>
    </div>
    {!filtered.length && <div className="empty">No matching products. <button className="link" onClick={() => search('')}>Clear Search</button></div>}
    {pages > 1 && <div className="pager">Page {page+1} of {pages}
      <button aria-label="Previous Page" disabled={!page} onClick={() => setPage(page-1)}><ChevronLeft size={16}/></button>
      <button aria-label="Next Page" disabled={page+1 >= pages} onClick={() => setPage(page+1)}><ChevronRight size={16}/></button>
    </div>}
  </section>;
}
