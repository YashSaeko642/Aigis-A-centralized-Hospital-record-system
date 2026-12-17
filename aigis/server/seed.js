import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { Hospital, User, Record, Appointment, Surgery, Bill, AccessLog, Shift } from './models.js';

const day = (n) => new Date(Date.now() + n * 864e5);
const ds = (n) => day(n).toLocaleDateString('sv');
const at = (n, hh, mm = 0) => { const d = day(n); d.setHours(hh, mm, 0, 0); return d; };

export async function seed({ reset = false } = {}) {
  if (reset) await Promise.all([Hospital, User, Record, Appointment, Surgery, Bill, AccessLog, Shift].map((m) => m.deleteMany({})));
  const adminEmail = (process.env.ADMIN_EMAIL || 'kanwarzen642@gmail.com').toLowerCase();
  if (await User.exists({ email: adminEmail })) return false;

  const pw = (p) => bcrypt.hash(p, 10);
  const demoHash = await pw('Aigis@2026');
  const [H1, H2] = await Hospital.create([
    { name: 'Aigis City General', city: 'Bengaluru', code: 'ACG' },
    { name: 'Northside Medical Centre', city: 'Bengaluru', code: 'NMC' },
  ]);
  const mk = (o) => User.create({ passwordHash: demoHash, ...o });

  // The demo admin can act as every role from the role switcher.
  const admin = await mk({
    name: 'Kanwar', email: adminEmail, passwordHash: await pw(process.env.ADMIN_PASSWORD || 'Aigis@2026'),
    roles: ['admin', 'doctor', 'nurse', 'finance', 'er', 'patient'],
    department: 'Cardiology', specialization: 'Interventional cardiology', hospital: H1._id, fee: 800, uhid: 'AIG-10000001',
    profile: {
      dob: new Date('2001-05-14'), gender: 'Not specified', bloodGroup: 'B+', phone: '+91 90000 00001',
      allergies: ['Sulfa drugs'], conditions: ['Tension headaches'], medications: ['Vitamin D3 60k IU weekly'],
      emergencyContact: { name: 'Family contact', phone: '+91 90000 00002', relation: 'Parent' },
      insurance: { provider: 'Star Shield Health', policyNo: 'SSH-448201', validTill: '2027-03-31', coverage: 500000 },
    },
  });
  const meera = await mk({ name: 'Dr. Meera Rao', email: 'meera.rao@aigis.demo', roles: ['doctor'], department: 'Neurology', specialization: 'Headache & epilepsy', hospital: H1._id, fee: 700 });
  const arjun = await mk({ name: 'Dr. Arjun Menon', email: 'arjun.menon@aigis.demo', roles: ['doctor'], department: 'Orthopedics', specialization: 'Sports injuries', hospital: H2._id, fee: 650 });
  const sana = await mk({ name: 'Dr. Sana Iqbal', email: 'sana.iqbal@aigis.demo', roles: ['doctor'], department: 'General Medicine', specialization: 'Internal medicine', hospital: H2._id, fee: 400 });
  await mk({ name: 'Priya Nair', email: 'priya.nair@aigis.demo', roles: ['nurse'], department: 'Nursing', hospital: H1._id });
  await mk({ name: 'Rohan Das', email: 'rohan.das@aigis.demo', roles: ['finance'], department: 'Billing', hospital: H1._id });
  await mk({ name: 'Dr. Vikram Shah', email: 'vikram.shah@aigis.demo', roles: ['er', 'doctor'], department: 'Emergency Medicine', specialization: 'Trauma', hospital: H1._id, fee: 900 });

  const ins = (p, n) => ({ provider: p, policyNo: n, validTill: '2027-01-31', coverage: 300000 });
  const ananya = await mk({ name: 'Ananya Sharma', email: 'ananya@aigis.demo', roles: ['patient'], uhid: 'AIG-10000002',
    profile: { dob: new Date('1988-02-03'), gender: 'Female', bloodGroup: 'O+', phone: '+91 90000 10002', allergies: ['Penicillin'], conditions: ['Type 2 diabetes'], medications: ['Metformin 500 mg'], emergencyContact: { name: 'Ravi Sharma', phone: '+91 90000 10003', relation: 'Spouse' }, insurance: ins('CarePlus Mutual', 'CPM-77120') } });
  const rahul = await mk({ name: 'Rahul Verma', email: 'rahul@aigis.demo', roles: ['patient'], uhid: 'AIG-10000003',
    profile: { dob: new Date('1975-09-21'), gender: 'Male', bloodGroup: 'A+', phone: '+91 90000 10004', allergies: [], conditions: ['Hypertension'], medications: ['Amlodipine 5 mg'], emergencyContact: { name: 'Neha Verma', phone: '+91 90000 10005', relation: 'Spouse' }, insurance: ins('Star Shield Health', 'SSH-90211') } });
  const isha = await mk({ name: 'Isha Kapoor', email: 'isha@aigis.demo', roles: ['patient'], uhid: 'AIG-10000004', privacy: { shareAcrossHospitals: false },
    profile: { dob: new Date('1996-12-11'), gender: 'Female', bloodGroup: 'AB+', phone: '+91 90000 10006', allergies: ['Dust mites'], conditions: ['Asthma'], medications: ['Salbutamol inhaler'], emergencyContact: { name: 'Anil Kapoor', phone: '+91 90000 10007', relation: 'Father' } } });
  const faiz = await mk({ name: 'Mohammed Faiz', email: 'faiz@aigis.demo', roles: ['patient'], uhid: 'AIG-10000005',
    profile: { dob: new Date('1964-07-30'), gender: 'Male', bloodGroup: 'B-', phone: '+91 90000 10008', allergies: ['Aspirin'], conditions: ['Coronary artery disease', 'Stent (2021)'], medications: ['Clopidogrel 75 mg', 'Atorvastatin 20 mg'], emergencyContact: { name: 'Sara Faiz', phone: '+91 90000 10009', relation: 'Daughter' }, insurance: ins('CarePlus Mutual', 'CPM-33018') } });

  const rec = (patient, hospital, author, department, o) => Record.create({ patient: patient._id, hospital: hospital._id, author: author._id, authorRole: 'doctor', department, ...o });
  // Admin's own cross-hospital history
  await rec(admin, H2, sana, 'General Medicine', { date: day(-120), type: 'consultation', title: 'Viral fever', diagnosis: 'Seasonal viral fever', notes: 'Fever for 3 days, no red flags. Rest and fluids advised.', vitals: { bp: '118/76', pulse: 88, temp: 38.4, spo2: 98 }, prescriptions: [{ drug: 'Paracetamol', dose: '650 mg', duration: '3 days' }] });
  await rec(admin, H1, meera, 'Neurology', { date: day(-70), title: 'Recurring headaches', diagnosis: 'Tension-type headache', notes: 'Screen-time related. MRI brain normal. Sleep hygiene counselling.', privateNotes: 'Consider referral if frequency rises.' });
  await rec(admin, H2, arjun, 'Orthopedics', { date: day(-40), type: 'lab', title: 'Vitamin D panel', diagnosis: 'Vitamin D deficiency', labResults: [{ test: '25-OH Vitamin D', value: '14 ng/mL', range: '30-100', flag: 'Low' }, { test: 'Calcium', value: '9.1 mg/dL', range: '8.6-10.2', flag: 'Normal' }], prescriptions: [{ drug: 'Vitamin D3', dose: '60,000 IU weekly', duration: '8 weeks' }] });
  await rec(admin, H1, meera, 'Neurology', { date: day(-20), title: 'Counselling session', diagnosis: 'Stress management', notes: 'Confidential session notes.', confidential: true });
  // Others
  await rec(faiz, H1, admin, 'Cardiology', { date: day(-30), title: 'Follow-up after stent', diagnosis: 'Stable CAD, stent patent', notes: 'Exertional chest tightness on stairs. Stress echo planned.', privateNotes: 'Patient anxious; reassure.', vitals: { bp: '134/84', pulse: 76, spo2: 97 }, prescriptions: [{ drug: 'Clopidogrel', dose: '75 mg', duration: 'Ongoing' }, { drug: 'Atorvastatin', dose: '20 mg', duration: 'Ongoing' }] });
  await rec(faiz, H2, sana, 'General Medicine', { date: day(-200), title: 'Annual check', diagnosis: 'Dyslipidaemia', notes: 'LDL elevated. Statin dose reviewed.', labResults: [{ test: 'LDL', value: '148 mg/dL', range: '<100', flag: 'High' }] });
  await rec(rahul, H1, admin, 'Cardiology', { date: day(-14), title: 'Blood pressure review', diagnosis: 'Hypertension, uncontrolled', notes: 'Home readings 150/95. Plan diagnostic angiography.', prescriptions: [{ drug: 'Amlodipine', dose: '5 mg', duration: 'Ongoing' }] });
  await rec(ananya, H2, sana, 'General Medicine', { date: day(-60), type: 'lab', title: 'HbA1c', diagnosis: 'Diabetes, fair control', labResults: [{ test: 'HbA1c', value: '7.4 %', range: '<7', flag: 'High' }] });
  await rec(isha, H2, sana, 'General Medicine', { date: day(-90), title: 'Asthma review', diagnosis: 'Mild persistent asthma', notes: 'Inhaler technique corrected.' });
  await rec(isha, H1, meera, 'Neurology', { date: day(-25), title: 'Migraine assessment', diagnosis: 'Migraine without aura', notes: 'Trigger diary started.' });

  // Appointments for the admin acting as doctor, and as patient
  const ap = (patient, doctor, hosp, date, slot, reason, status = 'booked') => Appointment.create({ patient: patient._id, doctor: doctor._id, hospital: hosp._id, department: doctor.department, date, slot, reason, status });
  await ap(rahul, admin, H1, ds(0), '10:00', 'BP follow-up');
  await ap(ananya, admin, H1, ds(0), '11:30', 'Palpitations on exertion', 'checked-in');
  await ap(faiz, admin, H1, ds(0), '15:00', 'Pre-procedure review');
  await ap(isha, admin, H1, ds(1), '09:30', 'Chest discomfort');
  await ap(rahul, meera, H1, ds(2), '11:00', 'Headaches since last month');
  await ap(admin, meera, H1, ds(2), '10:30', 'Headache follow-up');
  const done = await ap(admin, sana, H2, ds(-4), '10:00', 'Routine check-up', 'completed');
  await Bill.create({ patient: admin._id, hospital: H2._id, appointment: done._id, items: [{ desc: 'General Medicine consultation', amount: 400 }], total: 400, claim: 'submitted' });

  await Surgery.create([
    { patient: faiz._id, surgeon: admin._id, hospital: H1._id, procedure: 'Coronary angioplasty', room: 'OT-2', scheduledAt: at(2, 8), durationMins: 120 },
    { patient: rahul._id, surgeon: admin._id, hospital: H1._id, procedure: 'Diagnostic angiography', room: 'Cath lab 1', scheduledAt: at(5, 9, 30), durationMins: 60 },
    { patient: ananya._id, surgeon: arjun._id, hospital: H2._id, procedure: 'Knee arthroscopy', room: 'OT-1', scheduledAt: at(3, 10), durationMins: 90 },
  ]);
  await Bill.create([
    { patient: rahul._id, hospital: H1._id, items: [{ desc: 'Cardiology consultation', amount: 800 }], total: 800, status: 'paid', claim: 'approved' },
    { patient: ananya._id, hospital: H1._id, items: [{ desc: 'Cardiology consultation', amount: 800 }, { desc: 'ECG', amount: 350 }], total: 1150, claim: 'submitted' },
    { patient: faiz._id, hospital: H1._id, items: [{ desc: 'Day-care procedure package (pre-authorisation)', amount: 185000 }], total: 185000, claim: 'submitted' },
    { patient: admin._id, hospital: H1._id, items: [{ desc: 'Neurology consultation', amount: 700 }], total: 700 },
  ]);
  // A past access so the patient's "who viewed my data" list is not empty
  await AccessLog.create({ actor: meera._id, actorName: meera.name, actorRole: 'doctor', hospital: H1._id, patient: admin._id, scope: 'Clinical chart' });
  console.log('Aigis demo data created. Admin:', adminEmail);
  return true;
}

if (process.argv[1].endsWith('seed.js')) {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/aigis');
  await seed({ reset: process.argv.includes('--reset') });
  await mongoose.disconnect();
}
