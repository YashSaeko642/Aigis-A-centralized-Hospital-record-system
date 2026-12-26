import { useState } from 'react';
import { Field } from '@/components/ui';
import { Modal } from '@/components/Modal';
import { nurseService } from '@/services';

export function VitalsForm({ id, onClose, onDone, act }) {
  const [f, setF] = useState({ bp: '', pulse: '', temp: '', spo2: '', weight: '', note: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = async (e) => { e.preventDefault(); const ok = await act(() => nurseService.addVitals(id, f), 'Vitals recorded'); if (ok) onDone(); };
  return (
    <Modal title="Record vitals" onClose={onClose}>
      <form className="form" onSubmit={save}>
        <div className="form two"><Field label="Blood pressure"><input value={f.bp} onChange={set('bp')} placeholder="120/80" /></Field><Field label="Pulse (bpm)"><input type="number" value={f.pulse} onChange={set('pulse')} /></Field>
          <Field label="Temperature (°C)"><input type="number" step="0.1" value={f.temp} onChange={set('temp')} /></Field><Field label="SpO₂ (%)"><input type="number" value={f.spo2} onChange={set('spo2')} /></Field></div>
        <Field label="Weight (kg)"><input type="number" value={f.weight} onChange={set('weight')} /></Field>
        <Field label="Nursing note"><textarea value={f.note} onChange={set('note')} /></Field>
        <button className="btn">Save vitals</button>
      </form>
    </Modal>
  );
}

// Name / Aigis ID search used by doctor, nurse and finance
