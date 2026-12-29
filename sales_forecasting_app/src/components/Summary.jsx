import { CalendarDays, ChartNoAxesColumn, Info, RotateCcw } from 'lucide-react';
import { Change } from './Controls';
import { format, metrics, monthLabel } from '../utils/dataProcessing';

// A relief of the three fins in the SMart mark, with staggered machined edges.
function Relief() {
  return <svg className="relief" aria-hidden="true" viewBox="0 0 164 148">
    <defs>
      <linearGradient id="edge" x2="0" y2="1">
        <stop stopColor="#ffd7a8"/><stop offset=".16" stopColor="#ff8d44"/>
        <stop offset=".9" stopColor="#e84c0a" stopOpacity="0"/>
      </linearGradient>
      <linearGradient id="face" x2=".2" y2="1">
        <stop stopColor="#ff752a"/><stop offset=".32" stopColor="#cf4d1a"/>
        <stop offset=".95" stopColor="#522006" stopOpacity="0"/>
      </linearGradient>
    </defs>
    {Array.from({length:13},(_,i) => {
      const y = 102 - i * 4.4 - Math.floor(i / 4) * 12;
      return <g key={i} transform={'translate(' + (i*10 + 6) + ' ' + y + ')'}>
        <path fill="url(#face)" d="M0 70 32 0 40 4 8 74Z"/>
        <path stroke="url(#edge)" strokeWidth="1.4" fill="none" d="M0 70 32 0 40 4 8 74"/>
      </g>;
    })}
  </svg>;
}

export default function Summary({series, last, horizon, explain, adjustment, onAdjust}) {
  const {forecast, change, average, peak} = metrics(series, last, horizon);
  const amount = (adjustment > 0 ? '+' : '') + adjustment + '%';
  return <aside className="panel summary">
    <Relief/>
    <h2>{adjustment ? 'Scenario Sales' : 'Forecasted Sales'}
      <button className="icon" aria-label="About The Forecast" onClick={explain}><Info size={15}/></button>
    </h2>
    <div className="volume">
      <strong className={forecast >= 1000000 ? 'long-number' : ''}>{format(forecast)}</strong> units
    </div>
    <div className="comparison">{change === null ? 'No comparable sales period' :
      <><Change value={change}/> vs. previous {horizon} months</>}</div>
    <dl>
      <div><dt><ChartNoAxesColumn size={16}/>Monthly Average</dt><dd>{format(average)} units</dd></div>
      <div><dt><CalendarDays size={16}/>Peak Month</dt><dd>{monthLabel(peak)}</dd></div>
    </dl>
    <div className="scenario">
      <div className="row">
        <label htmlFor="demand">Demand Scenario</label>
        <div className="actions">
          <button className="icon" disabled={!adjustment} onClick={() => onAdjust(0)}
            aria-label="Reset Scenario" title="Reset Scenario"><RotateCcw size={14}/></button>
          <output htmlFor="demand">{amount}</output>
        </div>
      </div>
      <div className="slider" style={{'--position': (adjustment + 30) / 60 * 100 + '%'}}>
        <input id="demand" type="range" min="-30" max="30" value={adjustment} aria-valuetext={amount}
          aria-describedby="scenario-hint" onChange={e => onAdjust(e.target.valueAsNumber)}/>
      </div>
      <div className="scale" aria-hidden="true"><span>−30%</span><span>Base</span><span>+30%</span></div>
      <span id="scenario-hint" className="sr">Adjust all projected units. Zero restores the original forecast.</span>
    </div>
  </aside>;
}
