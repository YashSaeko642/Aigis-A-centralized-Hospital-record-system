import { useState } from 'react';
import { Field } from '@/components/ui';
import { Modal } from '@/components/Modal';
import { doctorService } from '@/services';

export function ClinicalSummaryForm({ id, current = {}, onClose, onDone, act }) {
  const [f, setF] = useState({
    allergies: (current.allergies || []).join(', '),
    conditions: (current.conditions || []).join(', '),
    medications: (current.medications || []).join(', '),
  });
  const set = (key) => (e) => setF({ ...f, [key]: e.target.value });
  const save = async (e) => {
    e.preventDefault();
    const ok = await act(() => doctorService.updateClinicalSummary(id, f), 'Clinical summary updated');
    if (ok) onDone();
  };
  return (
    <Modal title="Update clinical summary" onClose={onClose}>
      <form className="form" onSubmit={save}>
        <p className="mute sm">Document verified allergies, conditions, and current medications for this patient.</p>
        <Field label="Allergies (comma separated)"><textarea value={f.allergies} onChange={set('allergies')} /></Field>
        <Field label="Conditions (comma separated)"><textarea value={f.conditions} onChange={set('conditions')} /></Field>
        <Field label="Current medications (comma separated)"><textarea value={f.medications} onChange={set('medications')} /></Field>
        <button className="btn">Save clinical summary</button>
      </form>
    </Modal>
  );
}
