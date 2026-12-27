import { useState } from 'react';
import { Field } from '@/components/ui';
import { Modal } from '@/components/Modal';
import { nurseService } from '@/services';

export function VitalsForm({ id, onClose, onDone, act }) {
  const [f, setF] = useState({ bp: '', pulse: '', temp: '', spo2: '', weight: '', note: '', shiftPeriod: 'morning', medicationStatus: 'not-due', hygieneStatus: 'maintained' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = async (e) => { e.preventDefault(); const ok = await act(() => nurseService.addVitals(id, f), 'Vitals recorded'); if (ok) onDone(); };
  return (
    <Modal title="Record vitals" onClose={onClose}>
      <form className="form" onSubmit={save}>
        <div className="form two"><Field label="Blood pressure"><input value={f.bp} onChange={set('bp')} placeholder="120/80" /></Field><Field label="Pulse (bpm)"><input type="number" value={f.pulse} onChange={set('pulse')} /></Field>
          <Field label="Temperature (°C)"><input type="number" step="0.1" value={f.temp} onChange={set('temp')} /></Field><Field label="SpO₂ (%)"><input type="number" value={f.spo2} onChange={set('spo2')} /></Field></div>
        <Field label="Weight (kg)"><input type="number" value={f.weight} onChange={set('weight')} /></Field>
        <div className="form two"><Field label="Shift"><select value={f.shiftPeriod} onChange={set('shiftPeriod')}><option value="morning">Morning</option><option value="afternoon">Afternoon</option><option value="evening">Evening</option></select></Field>
          <Field label="Medication status"><select value={f.medicationStatus} onChange={set('medicationStatus')}><option value="given">Given</option><option value="not-given">Not given</option><option value="not-due">Not due this shift</option></select></Field>
          <Field label="Hygiene"><select value={f.hygieneStatus} onChange={set('hygieneStatus')}><option value="maintained">Maintained</option><option value="assistance-needed">Assistance needed</option><option value="not-done">Not done</option></select></Field></div>
        <Field label="Nursing note"><textarea value={f.note} onChange={set('note')} /></Field>
        <button className="btn">Save shift care check</button>
      </form>
    </Modal>
  );
}

// Name / Aigis ID search used by doctor, nurse and finance
