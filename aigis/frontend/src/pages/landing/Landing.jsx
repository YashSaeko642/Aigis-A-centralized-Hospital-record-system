import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Glass } from '@/components/ui';
import { Logo } from '@/components/Logo';

const ROWS = [
  ['Name & Aigis ID', 'Ananya Sharma · AIG-10000002', ['doctor', 'nurse', 'finance', 'er']],
  ['Blood group', 'O positive', ['doctor', 'nurse', 'er']],
  ['Allergies', 'Penicillin', ['doctor', 'nurse', 'er']],
  ['Diagnosis & clinical notes', 'Type 2 diabetes, HbA1c 7.4%', ['doctor', 'er']],
  ['Medications', 'Metformin 500 mg', ['doctor', 'nurse', 'er']],
  ['History from other hospitals', '6 records · 3 hospitals', ['er']],
  ['Insurance policy', 'CarePlus Mutual · CPM-77120', ['finance']],
  ['Bill balance', '₹1,150 outstanding', ['finance']],
];

const LENSES = [
  ['doctor', 'Doctor', 'Sees the full clinical chart for patients in their care, plus their own private notes.'],
  ['nurse', 'Nurse', 'Sees allergies, medications and vitals. No diagnosis text, no billing.'],
  ['finance', 'Finance', 'Sees insurance and bills. Nothing clinical, ever.'],
  ['er', 'Emergency', 'Unlocks the complete history across hospitals. A reason is required and the patient is shown it.'],
];

export function Landing() {
  const [lens, setLens] = useState('doctor');
  const cur = LENSES.find((l) => l[0] === lens);
  return (
    <div>
      <nav className="lnav">
        <div className="brand"><Logo /> Aigis</div>
        <div className="row"><Link className="btn ghost sm" to="/login">Sign in</Link><Link className="btn sm" to="/signup">Create patient account</Link></div>
      </nav>

      <section className="hero">
        <div>
          <h1>One health record. <span>Only the right eyes</span> on each part of it.</h1>
          <p>Aigis keeps your history in one place across every hospital, and gives each department only what it needs to do its job.</p>
          <div className="row"><Link className="btn" to="/signup">Get my records</Link><Link className="btn ghost" to="/login">Hospital staff sign in</Link></div>
        </div>
        <div className="shield" aria-hidden><div className="ring" /><div className="ring" /><div className="ring" />
          <svg viewBox="0 0 120 124"><defs><linearGradient id="hg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7dffe0" /><stop offset="1" stopColor="#6a8dff" /></linearGradient></defs>
            <path d="M60 6 108 24v38c0 28-20 46-48 56C32 108 12 90 12 62V24z" fill="rgba(79,227,193,.08)" stroke="url(#hg)" strokeWidth="4" strokeLinejoin="round" />
            <path d="M60 38v40M40 58h40" stroke="url(#hg)" strokeWidth="7" strokeLinecap="round" /></svg>
        </div>
      </section>

      <section className="sec">
        <h2>Same patient. A different view for every role.</h2>
        <p>Pick a role to see what Aigis would show it for this patient. Everything else stays sealed.</p>
        <div className="lens">
          <div className="tabs">{LENSES.map(([k, n]) => <button key={k} className={lens === k ? 'on' : ''} onClick={() => setLens(k)}>{n}</button>)}</div>
          <Glass className="mock">
            <p className="mute sm" style={{ minHeight: 44 }}>{cur[2]}</p>
            {ROWS.map(([label, val, who]) => {
              const on = who.includes(lens);
              return <div key={label} className={`mrow ${on ? '' : 'off'}`}><span>{label}</span><span>{on ? val : <>••••••••</>}</span></div>;
            })}
          </Glass>
        </div>
      </section>

      <section className="sec">
        <div className="grid">
          {[['Patients own the record', 'See every visit, lab and prescription from every hospital, and see exactly who opened your chart.'],
            ['Care teams, not free-for-all', 'Doctors reach the charts of patients they treat. Nurses and billing get narrower views by design.'],
            ['Emergencies are not blocked', 'Emergency access opens the full history in seconds. It is always logged with a reason the patient can read.']]
            .map(([t, d]) => <Glass key={t} className="pad lift"><h3>{t}</h3><p className="mute" style={{ marginTop: 8 }}>{d}</p></Glass>)}
        </div>
      </section>
      <footer className="sec mute sm">Aigis is a capstone prototype. Demo data only.</footer>
    </div>
  );
}
