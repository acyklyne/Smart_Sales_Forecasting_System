import { useEffect, useRef, useState } from 'react';
import { Download, FileCheck2, LockKeyhole, UploadCloud } from 'lucide-react';
import { Modal } from './Controls';
import { downloadCSV, format, parseCSV, rangeLabel, summarize } from '../utils/dataProcessing';
import { sample } from '../utils/sample';

export default function FileUpload({onImport, onClose}) {
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(null);
  const input = useRef(null);
  const run = useRef(null);
  useEffect(() => () => run.current?.abort(), []);

  async function read(source) {
    if (!source || busy) return;
    setFile(null);
    setError('');
    if (!/\.csv$/i.test(source.name)) return setError('Choose a .csv file.');
    if (source.size > 5 * 1024 * 1024) return setError('Choose a CSV of 5 MB or less.');
    setBusy(true);
    try {
      const rows = parseCSV(await source.text());
      setFile({name: source.name, rows, summary: summarize(rows)});
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function generate() {
    setBusy(true);
    setProgress(0);
    setError('');
    const {signal} = run.current = new AbortController();
    try {
      const { trainModel } = await import('../utils/modelUtils');
      signal.throwIfAborted();
      const predictions = await trainModel(file.summary, setProgress, signal);
      if (!signal.aborted) onImport({name: file.name, rows: file.rows, predictions});
    } catch (err) {
      if (signal.aborted) return;
      setError('Could not generate the forecast. ' + err.message);
      setProgress(null);
      setBusy(false);
    }
  }
  return <Modal title="Import Sales Data" onClose={onClose}>
    <p>Use a CSV with these columns in any order.</p>
    <div className="example">
      <code>sales_date,product_description,quantity_sold<br/>2025-01,Wireless Mouse,120</code>
    </div>
    <button className="link" onClick={() => downloadCSV(sample.rows, 'smart-sample.csv')}>
      <Download size={15}/> Download Sample CSV
    </button>
    <input ref={input} hidden type="file" accept=".csv" onChange={e => {read(e.target.files[0]); e.target.value = '';}}/>
    <button className={'drop ' + (dragging ? 'drag' : '')} disabled={busy}
      onClick={() => input.current.click()}
      onDragOver={e => {e.preventDefault(); setDragging(true);}}
      onDragLeave={() => setDragging(false)}
      onDrop={e => {e.preventDefault(); setDragging(false); read(e.dataTransfer.files[0]);}}>
      {file ? <>
        <FileCheck2 size={26}/><strong>{file.name}</strong>
        <span>{format(file.rows.length)} records · {format(file.summary.products.size)} products</span>
        <span>{rangeLabel(file.summary.first, file.summary.last)}</span>
        {!busy && <b>Choose Another File</b>}
      </> : <>
        <UploadCloud size={28}/><strong>{busy ? 'Reading…' : 'Choose a CSV or drop it here'}</strong>
        <span>YYYY-MM dates · Whole units · Up to 5 MB</span>
      </>}
    </button>
    {error && <p role="alert">{error}</p>}
    {progress !== null ? <div role="status">
      <p>{progress ? 'Training forecast model · ' + progress + '%' : 'Preparing forecast…'}</p>
      <progress max="100" value={progress}/>
    </div> : <p className="privacy"><LockKeyhole size={15}/> Your sales data stays in this tab. Refreshing clears it.</p>}
    <div className="actions">
      <button onClick={onClose}>Cancel</button>
      <button className="primary" disabled={!file || busy} onClick={generate}>Generate Forecast</button>
    </div>
  </Modal>;
}
