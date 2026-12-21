import { useEffect, useRef } from 'react';
import { ArrowDownRight, ArrowUpRight, ChevronDown, Minus, X } from 'lucide-react';

export function Select({icon: Icon, label, value, onChange, children}) {
  return <label className="select">
    {Icon && <Icon size={16} />}
    <select aria-label={label} value={value} onChange={e => onChange(e.target.value)}>{children}</select>
    <ChevronDown size={15} />
  </label>;
}

export function Change({value}) {
  if (value === null) return <span title="No comparable sales">—</span>;
  const Icon = value > 0 ? ArrowUpRight : value < 0 ? ArrowDownRight : Minus;
  return <span className={'change ' + (value < 0 ? 'down' : value > 0 ? 'up' : '')}>
    <Icon size={15} strokeWidth={2.4}/>
    <span className="sr">{value > 0 ? 'Up ' : value < 0 ? 'Down ' : ''}</span>
    {Math.abs(value).toFixed(1)}%
  </span>;
}

export function Modal({title, onClose, children, wide = false}) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog ref={ref} className={wide ? 'wide' : ''} aria-labelledby="dialog-title"
    onCancel={onClose} onClick={e => { if (e.target === ref.current) onClose(); }}>
    <div className="modal-body">
      <div className="row">
        <h2 id="dialog-title">{title}</h2>
        <button className="icon" aria-label="Close" onClick={onClose}><X size={20}/></button>
      </div>
      {children}
    </div>
  </dialog>;
}
