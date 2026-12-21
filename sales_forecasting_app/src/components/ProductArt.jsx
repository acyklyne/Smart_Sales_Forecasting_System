import { Package } from 'lucide-react';

// Small catalog illustrations for the example products only.
const drawings = {
  'Wireless Headphones': <>
    <path d="M8 28C0 1 46 -1 40 28" fill="none" stroke="#383638" strokeWidth="5"/>
    <path d="M7 21C7 0 40 0 41 22" fill="none" stroke="#999591" strokeWidth="1.5"/>
    {[1,-1].map(sign => <g key={sign} transform={sign === 1 ? 'rotate(-14 12 33)' : 'translate(48 0) scale(-1 1) rotate(-14 12 33)'}>
      <rect x="6" y="22" width="10" height="18" rx="5" fill="#514e4e"/>
      <rect x="11" y="21" width="8" height="20" rx="4" fill="#222327"/>
      <path d="M8 27v8" stroke="#93918f" strokeWidth="2"/>
    </g>)}
  </>,
  'Mechanical Keyboard': <g transform="rotate(-17 24 24) skewX(5)">
    <rect x="1" y="15" width="42" height="20" rx="3" fill="#434853"/>
    <rect x="1" y="14" width="42" height="18" rx="2" fill="#9198a6"/>
    {Array.from({length:40}, (_,i) => <rect key={i} x={3+i%10*3.9} y={16+Math.floor(i/10)*3.8} width="3" height="2.9" rx=".5"
      fill={!i ? '#fb9056' : i%10===9 || i%10===0 ? '#374358' : '#f2f2ef'}/>)}
    <rect x="14" y="27" width="16" height="3" rx=".7" fill="white"/>
  </g>,
  'Wireless Mouse': <g transform="rotate(32 24 24)">
    <rect x="12" y="6" width="25" height="37" rx="12" fill="#888a90"/>
    <rect x="11" y="5" width="24" height="36" rx="12" fill="#fafaf9" stroke="#bdbebf"/>
    <path d="M23 6v14M12 21h22" stroke="#afafb1"/>
    <rect x="21" y="11" width="4" height="8" rx="2" fill="#54565a"/>
  </g>,
  'Portable Speaker': <g transform="rotate(-19 24 24)">
    <rect x="4" y="14" width="40" height="23" rx="9" fill="#292e38"/>
    <rect x="5" y="13" width="36" height="21" rx="8" fill="#434955"/>
    <circle cx="15" cy="23" r="7" fill="#24262d"/><circle cx="31" cy="23" r="7" fill="#24262d"/>
    <rect x="20" y="21" width="6" height="5" fill="#ff6748"/>
  </g>,
  'USB-C Hub': <g transform="rotate(-30 24 24)">
    <path d="M24 24V13q0-6-10-6" stroke="#383f4a" strokeWidth="3" fill="none"/>
    <rect x="5" y="19" width="38" height="14" rx="3" fill="#495160"/>
    <rect x="5" y="17" width="38" height="11" rx="3" fill="#9da5b1"/>
    <path d="M10 30h6m4 0h6m4 0h6" stroke="#181922" strokeWidth="2"/>
  </g>,
  'Desk Lamp': <>
    <path d="M12 40h22m-11-1L10 22l16-10" stroke="#323538" strokeWidth="3" fill="none"/>
    <path d="M23 13Q32 1 42 19L28 27Z" fill="#f2ac46"/>
  </>,
  'Laptop Stand': <>
    <path d="M5 18 30 7l13 7-26 13zM6 35l24-10 13 6-26 11z" fill="#b0b5bf"/>
    <path d="M17 27 43 14v4L17 31 5 22v-4zm11-3 8-3-5 12-8 4z" fill="#646c7a"/>
  </>,
  'HD Webcam': <>
    <path d="M24 28v8m-10 0h20" stroke="#575d68" strokeWidth="5"/>
    <rect x="4" y="11" width="40" height="20" rx="9" fill="#343841"/>
    <circle cx="24" cy="21" r="9" fill="#12151d" stroke="#9497a1"/>
    <circle cx="24" cy="21" r="5" fill="#35476f"/><circle cx="22" cy="19" r="2" fill="#a4adb8"/>
  </>,
};

export default function ProductArt({name, demo}) {
  return <span className="art" aria-hidden="true">{demo
    ? <svg viewBox="0 0 48 48">{drawings[name]}</svg> : <Package size={18}/>}</span>;
}
