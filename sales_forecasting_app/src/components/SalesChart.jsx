import { useId, useState } from 'react';
import { ChartColumn, ChartSpline, Maximize2, Package } from 'lucide-react';
import { Area, Bar, CartesianGrid, ComposedChart, ReferenceArea, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { format, monthLabel } from '../utils/dataProcessing';
import { Select } from './Controls';

const actual = 'var(--actual)', orange = 'var(--accent)';
const compact = new Intl.NumberFormat('en-US', {notation: 'compact', maximumFractionDigits: 1});

function Detail({active, payload, adjustment}) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return <div className="tooltip">
    {monthLabel(point.month)} · {point.actual != null ? 'Actual' : adjustment ? 'Scenario' : 'Forecast'}
    <strong>{format(point.actual ?? point.forecast)} units</strong>
    {point.previous > 0 && <span>{((point.value / point.previous - 1) * 100).toFixed(1)}% vs. prior month</span>}
  </div>;
}

function MonthTick({x, y, payload: {value}, start, longRange}) {
  const [month, year] = monthLabel(value).split(' ');
  return <text x={x} y={y + 14} textAnchor="middle" fill="var(--muted)" fontSize={12}>
    {month}{(longRange || value === start || value % 12 === 0) && ' ’' + year.slice(-2)}
  </text>;
}

export default function SalesChart({data, product, onSelect, horizon, adjustment, onExpand}) {
  const [width, setWidth] = useState(600);
  const [bars, setBars] = useState(false);
  const [history, setHistory] = useState(12);
  const {products, total, first, last} = data;
  const series = products.get(product) ?? total;
  const id = useId().replace(/:/g, '');
  const start = history === 0 ? first : Math.max(first, last - history + 1);
  const points = Array.from({length: last + horizon - start + 1}, (_, i) => {
    const month = start + i, value = series.get(month);
    return {
      month, value, previous: series.get(month - 1), actual: month <= last ? value : null,
      forecast: month > last || (!bars && month === last) ? value : null,
    };
  });
  // Use regular month intervals even when the year labels are wider.
  const tickCapacity = Math.max(1, Math.floor((width - 70) / 54));
  const tickStep = Math.ceil((points.length - 1) / tickCapacity);
  const hasGaps = points.some(p => p.month <= last && p.actual == null);
  const common = {isAnimationActive: false, strokeWidth: 2.8, type: 'monotone', activeDot: {r: 5, strokeWidth: 2}};
  return <section className="panel trend">
    <div className="row">
      <h2>Sales Trend</h2>
      <div className="actions">
        {onSelect && <Select icon={Package} label="Chart Product" value={product} onChange={onSelect}>
          <option value="">All Products</option>
          {[...products.keys()].sort().map(name => <option key={name}>{name}</option>)}
        </Select>}
        <div className="toggle" role="group" aria-label="Chart Type">
          <button aria-label="Line Chart" title="Line Chart" aria-pressed={!bars} onClick={() => setBars(false)}><ChartSpline size={17}/></button>
          <button aria-label="Bar Chart" title="Bar Chart" aria-pressed={bars} onClick={() => setBars(true)}><ChartColumn size={17}/></button>
        </div>
        {onExpand && <button className="expand" title="Expand Chart" aria-label="Expand Chart" onClick={onExpand}><Maximize2 size={16}/></button>}
      </div>
    </div>
    <div className={bars ? "legend bars" : "legend"}><span>Actual Sales</span><span>{adjustment ? 'Scenario' : 'Forecast'}</span>
      {last - first >= 12 && <Select label="History Shown" value={history} onChange={v => setHistory(+v)}>
        <option value="12">12 Mo History</option>
        {last - first >= 24 && <option value="24">24 Mo History</option>}
        <option value="0">Full History</option>
      </Select>}
    </div>
    <div className="plot" key={[product,bars,horizon,history].join(":")}>
      <ResponsiveContainer width="100%" height="100%" onResize={setWidth}>
        <ComposedChart data={points} margin={{top: 14, bottom: 0, left: 0, right: 20}} accessibilityLayer>
          <defs>
            <pattern id={id+'hatch'} width="7" height="7" patternUnits="userSpaceOnUse">
              <path d="M0 7L7 0" stroke={orange} strokeOpacity=".13" strokeWidth="1"/>
            </pattern>
            {[actual, orange].map((color, i) => <linearGradient key={color} id={id+i} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.21}/>
              <stop offset="100%" stopColor={color} stopOpacity={0.015}/>
            </linearGradient>)}
          </defs>
          <CartesianGrid vertical={false} stroke="var(--grid)" strokeDasharray="3 5"/>
          <XAxis dataKey="month" axisLine={false} tickLine={false} tick={<MonthTick start={start} longRange={points.length > 24}/>}
            interval={tickStep - 1} height={32} fontSize={12}/>
          <YAxis width={47} axisLine={false} tickLine={false} tickMargin={10} allowDecimals={false}
            tick={{fill:'var(--muted)', fontSize:12}} tickFormatter={value => compact.format(value).toLowerCase()} tickCount={6}/>
          <Tooltip content={<Detail adjustment={adjustment}/>} animationDuration={110} cursor={{stroke:'var(--muted)', fill:'var(--grid)', strokeDasharray:'4 4'}}/>
          <ReferenceArea x1={last} x2={last+horizon} fill={'url(#'+id+'hatch)'} fillOpacity={1} stroke="none"/>
          <ReferenceLine x={last} stroke={orange} strokeOpacity=".65" strokeDasharray="4 4"/>
          {bars ? <>
            <Bar isAnimationActive={false} dataKey="actual" stackId="sales" fill={actual} radius={[4,4,0,0]} maxBarSize={40}/>
            <Bar isAnimationActive={false} dataKey="forecast" stackId="sales" fill={orange} radius={[4,4,0,0]} maxBarSize={40}/>
          </> : <>
            <Area {...common} dataKey="actual" stroke={actual} fill={'url(#'+id+'0)'} dot={points.length < 8 || hasGaps ? {r: 3, fill:actual} : false}/>
            <Area {...common} dataKey="forecast" stroke={orange} strokeDasharray="6 6" strokeLinecap="round" fill={'url(#'+id+'1)'}
              dot={({cx, cy, index, payload}) => cy == null ? <g key={index}/> :
                <circle key={index} cx={cx} cy={cy} r={payload.month === last ? 5 : 3.6}
                  stroke={payload.month === last ? actual : orange} strokeWidth={2.4} fill="var(--surface)"/>}/>
          </>}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
    <table className="sr">
      <caption>Monthly units for {product || 'all products'}</caption>
      <tbody>{points.map(p => <tr key={p.month}><th>{monthLabel(p.month)} {p.month <= last ? 'actual' : adjustment ? 'scenario' : 'forecast'}</th>
        <td>{format(p.actual ?? p.forecast)}</td></tr>)}</tbody>
    </table>
  </section>;
}
