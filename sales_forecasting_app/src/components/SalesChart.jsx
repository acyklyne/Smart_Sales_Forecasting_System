import { useId, useState } from 'react';
import { ChartColumn, ChartSpline, Package } from 'lucide-react';
import { Area, Bar, CartesianGrid, ComposedChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { format, monthLabel } from '../utils/dataProcessing';
import { Select } from './Controls';

const blue = '#355af5', orange = '#f48232';
const compact = new Intl.NumberFormat('en-US', {notation: 'compact', maximumFractionDigits: 1});

function Detail({active, payload}) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return <div className="tooltip">
    {monthLabel(point.month)} · {point.actual != null ? 'Actual' : 'Forecast'}
    <strong>{format(point.actual ?? point.forecast)} units</strong>
  </div>;
}

function MonthTick({x, y, payload: {value}, start, longRange}) {
  const [month, year] = monthLabel(value).split(' ');
  return <text x={x} y={y + 14} textAnchor="middle" fill="#657086" fontSize={12}>
    {month}{(longRange || value === start || value % 12 === 0) && ' ’' + year.slice(-2)}
  </text>;
}

export default function SalesChart({data, product, onSelect, horizon}) {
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
      month, actual: month <= last ? value : null,
      forecast: month > last || (!bars && month === last) ? value : null,
    };
  });
  // Use regular month intervals even when the year labels are wider.
  const tickCapacity = Math.max(1, Math.floor((width - 70) / 54));
  const tickStep = Math.ceil((points.length - 1) / tickCapacity);
  const hasGaps = points.some(p => p.month <= last && p.actual == null);
  const common = {isAnimationActive: false, strokeWidth: 3, type: 'monotone', activeDot: {r: 5, strokeWidth: 2}};
  return <section className="panel trend">
    <div className="row">
      <h2>Sales trend</h2>
      <div className="actions">
        {onSelect && <Select icon={Package} label="Chart product" value={product} onChange={onSelect}>
          <option value="">All products</option>
          {[...products.keys()].sort().map(name => <option key={name}>{name}</option>)}
        </Select>}
        <div className="toggle" role="group" aria-label="Chart type">
          <button aria-label="Line chart" title="Line chart" aria-pressed={!bars} onClick={() => setBars(false)}><ChartSpline size={17}/></button>
          <button aria-label="Bar chart" title="Bar chart" aria-pressed={bars} onClick={() => setBars(true)}><ChartColumn size={17}/></button>
        </div>
      </div>
    </div>
    <div className={bars ? "legend bars" : "legend"}><span>Actual sales</span><span>Forecast</span>
      {last - first >= 12 && <Select label="History shown" value={history} onChange={v => setHistory(+v)}>
        <option value="12">12 mo history</option>
        {last - first >= 24 && <option value="24">24 mo history</option>}
        <option value="0">Full history</option>
      </Select>}
    </div>
    <div className="plot">
      <ResponsiveContainer width="100%" height="100%" onResize={setWidth}>
        <ComposedChart data={points} margin={{top: 14, bottom: 0, left: 0, right: 20}} accessibilityLayer>
          <defs>
            {[blue, orange].map((color, i) => <linearGradient key={color} id={id+i} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.21}/>
              <stop offset="100%" stopColor={color} stopOpacity={0.015}/>
            </linearGradient>)}
          </defs>
          <CartesianGrid vertical={false} stroke="#dce1ea" strokeDasharray="4 4"/>
          <XAxis dataKey="month" axisLine={false} tickLine={false} tick={<MonthTick start={start} longRange={points.length > 24}/>}
            interval={tickStep - 1} height={32} fontSize={12}/>
          <YAxis width={47} axisLine={false} tickLine={false} tickMargin={10} allowDecimals={false}
            tick={{fill:'#657086', fontSize:12}} tickFormatter={value => compact.format(value).toLowerCase()} tickCount={6}/>
          <Tooltip content={<Detail/>} cursor={{stroke:'#aab3c4', fill:'#eff2fa', strokeDasharray:'4 4'}}/>
          <ReferenceLine x={last} stroke="#99a4b9" strokeDasharray="4 4"/>
          {bars ? <>
            <Bar isAnimationActive={false} dataKey="actual" stackId="sales" fill={blue} radius={[4,4,0,0]} maxBarSize={40}/>
            <Bar isAnimationActive={false} dataKey="forecast" stackId="sales" fill={orange} radius={[4,4,0,0]} maxBarSize={40}/>
          </> : <>
            <Area {...common} dataKey="actual" stroke={blue} fill={'url(#'+id+'0)'} dot={points.length < 8 || hasGaps ? {r: 3, fill:blue} : false}/>
            <Area {...common} dataKey="forecast" stroke={orange} strokeDasharray="7 6" fill={'url(#'+id+'1)'}
              dot={({cx, cy, index, payload}) => cy == null ? <g key={index}/> :
                <circle key={index} cx={cx} cy={cy} r={payload.month === last ? 5 : 3.6}
                  stroke={payload.month === last ? blue : orange} strokeWidth={2.4} fill="white"/>}/>
          </>}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
    <table className="sr">
      <caption>Monthly units for {product || 'all products'}</caption>
      <tbody>{points.map(p => <tr key={p.month}><th>{monthLabel(p.month)} {p.month <= last ? 'actual' : 'forecast'}</th>
        <td>{format(p.actual ?? p.forecast)}</td></tr>)}</tbody>
    </table>
  </section>;
}
