import { useState, useEffect } from 'react';
import { Glass, Badge, Skeleton, Page, Field } from '@/components/ui';
import { useFetch } from '@/hooks/useFetch';
import { useAct } from '@/hooks/useAct';
import { fmtDate, fmtTime } from '@/utils/format';
import { patientService } from '@/services';

export function Profile() {
  const act = useAct(); const { data, loading, reload } = useFetch(patientService.profile); const log = useFetch(patientService.accessLog);
  const [f, setF] = useState(null);
  useEffect(() => { if (data) { const p = data.profile || {}; setF({ name: data.name, dob: p.dob?.slice(0, 10) || '', gender: p.gender || '', bloodGroup: p.bloodGroup || '', phone: p.phone || '', address: p.address || '', ec: p.emergencyContact || {}, ins: p.insurance || {} }); } }, [data]);
  if (loading || !f) return <Skeleton rows={4} />;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const sub = (g, k) => (e) => setF({ ...f, [g]: { ...f[g], [k]: e.target.value } });
  const save = (e) => { e.preventDefault(); act(() => patientService.saveProfile({ ...f, emergencyContact: f.ec, insurance: f.ins }), 'Profile saved'); };
  const share = (v) => act(async () => { await patientService.setSharing(v); reload(); }, 'Privacy updated');
  return (
    <Page title="Profile & privacy" sub={`Aigis ID ${data.uhid}`}>
      <div className="grid two">
        <Glass className="pad"><form className="form" onSubmit={save}>
          <h2>About you</h2>
          <div className="form two"><Field label="Full name"><input value={f.name} onChange={set('name')} /></Field><Field label="Date of birth"><input type="date" value={f.dob} onChange={set('dob')} /></Field>
            <Field label="Gender"><input value={f.gender} onChange={set('gender')} /></Field><Field label="Blood group"><input value={f.bloodGroup} onChange={set('bloodGroup')} /></Field>
            <Field label="Phone"><input value={f.phone} onChange={set('phone')} /></Field><Field label="Address"><input value={f.address} onChange={set('address')} /></Field></div>
          <h3>Emergency contact</h3>
          <div className="form two"><Field label="Name"><input value={f.ec.name || ''} onChange={sub('ec', 'name')} /></Field><Field label="Phone"><input value={f.ec.phone || ''} onChange={sub('ec', 'phone')} /></Field></div>
          <h3>Insurance</h3>
          <div className="form two"><Field label="Provider"><input value={f.ins.provider || ''} onChange={sub('ins', 'provider')} /></Field><Field label="Policy number"><input value={f.ins.policyNo || ''} onChange={sub('ins', 'policyNo')} /></Field></div>
          <button className="btn">Save personal details</button>
        </form></Glass>
        <div className="stack" style={{ alignContent: 'start' }}>
          <Glass className="pad stack"><h2>Clinical summary</h2><p className="mute sm">Allergies, conditions, and medications are maintained by your treating clinical team. You can review them here.</p>
            <div><b>Allergies</b><p className="mute sm">{data.profile?.allergies?.join(', ') || 'None documented'}</p></div>
            <div><b>Conditions</b><p className="mute sm">{data.profile?.conditions?.join(', ') || 'None documented'}</p></div>
            <div><b>Medications</b><p className="mute sm">{data.profile?.medications?.join(', ') || 'None documented'}</p></div>
          </Glass>
          <Glass className="pad stack"><h2>Sharing</h2>
            <label className="row between"><span>Let doctors at other hospitals see my history<div className="mute sm">When off, a doctor only sees records from their own hospital. Emergency access still works.</div></span>
              <input type="checkbox" className="switch" checked={data.privacy.shareAcrossHospitals} onChange={(e) => share(e.target.checked)} /></label></Glass>
          <Glass className="pad stack"><h2>Who opened your chart</h2>
            {log.data?.length ? log.data.map((l) => <div key={l._id} className="row between sm"><span><b>{l.actorName}</b> <span className="mute">({l.actorRole}, {l.hospital?.name})</span><div className="mute">{l.scope}{l.reason ? `: "${l.reason}"` : ''}</div></span><span className="row">{l.emergency && <Badge tone="rose">Emergency</Badge>}<span className="mute">{fmtDate(l.createdAt)} {fmtTime(l.createdAt)}</span></span></div>) : <p className="mute sm">No one has opened your chart yet.</p>}</Glass>
        </div>
      </div>
    </Page>
  );
}
