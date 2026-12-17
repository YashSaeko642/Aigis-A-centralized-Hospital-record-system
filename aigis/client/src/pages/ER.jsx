import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Glass, Badge, Page, Field, useAct } from '../ui';
import { ChartView } from './Chart';
import { api } from '../api';

export function ERRoutes() {
  return <Routes><Route index element={<Navigate to="access" replace />} /><Route path="access" element={<Access />} /></Routes>;
}

function Access() {
  const act = useAct();
  const [q, setQ] = useState(''); const [res, setRes] = useState([]); const [pt, setPt] = useState(null); const [reason, setReason] = useState(''); const [view, setView] = useState(null);
  const search = async (v) => { setQ(v); setRes(v.length > 2 ? await api('/er/search', { method: 'POST', body: { query: v } }).catch(() => []) : []); };
  const unlock = async (e) => { e.preventDefault(); const d = await act(() => api('/er/access', { method: 'POST', body: { patientId: pt.id, reason } })); if (d) setView(d); };
  const reset = () => { setView(null); setPt(null); setReason(''); setQ(''); setRes([]); };
  return (
    <Page title="Emergency access" sub="Opens the complete history across all hospitals. Every access is logged with your reason and shown to the patient." actions={view && <button className="btn ghost" onClick={reset}>Close chart</button>}>
      {view ? <div className="stack"><Glass className="notice emerg"><b>Emergency access active</b><span>Logged under your name with the reason: &quot;{reason}&quot;</span></Glass><ChartView view={view} /></div> : (
        <div className="grid two">
          <Glass className="pad stack"><h2>1. Find the patient</h2><input placeholder="Name, Aigis ID or phone" value={q} onChange={(e) => search(e.target.value)} />
            {res.map((p) => <button key={p.id} className={`btn ghost ${pt?.id === p.id ? 'on' : ''}`} style={{ justifyContent: 'space-between', display: 'flex' }} onClick={() => setPt(p)}><span>{p.name} · {p.uhid}</span><span className="mute">{p.age} yrs</span></button>)}</Glass>
          <Glass className="pad"><form className="form" onSubmit={unlock}><h2>2. State the emergency</h2>
            {pt ? <div className="row"><Badge tone="rose">Selected</Badge><b>{pt.name}</b></div> : <p className="mute sm">Select a patient first.</p>}
            <Field label="Reason (the patient will see this)"><textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Unconscious on arrival, chest pain, needs allergy and medication history" /></Field>
            <button className="btn danger" disabled={!pt || reason.trim().length < 10}>Unlock full history</button></form></Glass>
        </div>)}
    </Page>
  );
}
