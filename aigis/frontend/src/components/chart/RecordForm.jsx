import { useState } from 'react';
import { Field } from '@/components/ui';
import { Modal } from '@/components/Modal';
import { doctorService } from '@/services';

export function RecordForm({ id, onClose, onDone, act }) {
  const [f, setF] = useState({ type: 'consultation', title: '', diagnosis: '', notes: '', privateNotes: '', drug: '', dose: '', duration: '', confidential: false });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const save = async (e) => { e.preventDefault(); const ok = await act(() => doctorService.addRecord(id, { ...f, prescriptions: [{ drug: f.drug, dose: f.dose, duration: f.duration }] }), 'Record saved'); if (ok) onDone(); };
  return (
    <Modal title="Add clinical record" onClose={onClose}>
      <form className="form" onSubmit={save}>
        <div className="form two"><Field label="Type"><select value={f.type} onChange={set('type')}>{['consultation', 'lab', 'imaging', 'procedure', 'discharge'].map((t) => <option key={t}>{t}</option>)}</select></Field>
          <Field label="Title"><input value={f.title} onChange={set('title')} required /></Field></div>
        <Field label="Diagnosis"><input value={f.diagnosis} onChange={set('diagnosis')} /></Field>
        <Field label="Clinical notes (shared with the patient and treating doctors)"><textarea value={f.notes} onChange={set('notes')} /></Field>
        <Field label="Private notes (only you can read these)"><textarea value={f.privateNotes} onChange={set('privateNotes')} /></Field>
        <div className="form two"><Field label="Prescription"><input value={f.drug} onChange={set('drug')} placeholder="Drug" /></Field><Field label="Dose"><input value={f.dose} onChange={set('dose')} /></Field></div>
        <Field label="Duration"><input value={f.duration} onChange={set('duration')} /></Field>
        <label className="row sm"><input type="checkbox" className="switch" checked={f.confidential} onChange={set('confidential')} /> Confidential: hidden from other staff and emergency access</label>
        <button className="btn">Save record</button>
      </form>
    </Modal>
  );
}
