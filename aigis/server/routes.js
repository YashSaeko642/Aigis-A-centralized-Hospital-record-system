import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { User, Hospital, Record, Appointment, Surgery, Bill, Shift, AccessLog } from './models.js';
import { sign, auth, as, publicUser } from './auth.js';
import { chartFor, idCard } from './views.js';

const r = Router();
const h = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const fail = (res, code, error) => res.status(code).json({ error });
const today = () => new Date().toLocaleDateString('sv');
const uhid = () => 'AIG-' + Math.floor(10000000 + Math.random() * 90000000);
const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 60, standardHeaders: true, legacyHeaders: false });
const hid = (req) => req.user.hospital?._id;

const log = (req, patient, scope, extra = {}) => AccessLog.create({
  actor: req.user._id, actorName: req.user.name, actorRole: req.role, hospital: hid(req), patient, scope, ...extra,
});

/* ---------- auth ---------- */
r.post('/auth/signup', limiter, h(async (req, res) => {
  const { name, email, password, dob, gender, phone, bloodGroup } = req.body;
  if (!name || !email || !password) return fail(res, 400, 'Name, email and password are required.');
  if (password.length < 8) return fail(res, 400, 'Password needs at least 8 characters.');
  if (await User.findOne({ email: email.toLowerCase() })) return fail(res, 409, 'An account with this email already exists.');
  const u = await User.create({
    name, email, passwordHash: await bcrypt.hash(password, 10), roles: ['patient'], uhid: uhid(),
    profile: { dob, gender, phone, bloodGroup },
  });
  res.status(201).json({ token: sign(u), user: publicUser(u) });
}));

r.post('/auth/login', limiter, h(async (req, res) => {
  const { email, password } = req.body;
  const u = await User.findOne({ email: String(email || '').toLowerCase() }).populate('hospital');
  if (!u || !u.active || !(await bcrypt.compare(password || '', u.passwordHash)))
    return fail(res, 401, 'Email or password is incorrect.');
  res.json({ token: sign(u), user: publicUser(u) });
}));

r.get('/auth/me', auth, (req, res) => res.json({ user: publicUser(req.user) }));

/* ---------- directory (any signed-in user) ---------- */
r.get('/directory/doctors', auth, h(async (req, res) => {
  const docs = await User.find({ roles: 'doctor', active: true, department: { $exists: true } })
    .populate('hospital', 'name city').select('name department specialization fee hospital');
  res.json(docs);
}));

const SLOTS = [];
for (let hr = 9; hr < 17; hr++) if (hr !== 13) for (const m of ['00', '30']) SLOTS.push(`${String(hr).padStart(2, '0')}:${m}`);

async function freeSlots(doctor, date) {
  if (new Date(date + 'T00:00').getDay() === 0 || date < today()) return [];
  const taken = (await Appointment.find({ doctor, date, status: { $ne: 'cancelled' } })).map((a) => a.slot);
  const now = new Date().toTimeString().slice(0, 5);
  return SLOTS.filter((s) => !taken.includes(s) && (date > today() || s > now));
}
r.get('/directory/slots', auth, h(async (req, res) => res.json(await freeSlots(req.query.doctor, req.query.date))));

/* ---------- staff shared ---------- */
const staff = as('doctor', 'nurse', 'finance', 'er', 'admin');

r.post('/staff/clock', auth, staff, h(async (req, res) => {
  const open = await Shift.findOne({ user: req.user._id, clockOut: null });
  if (req.body.action === 'in') {
    if (open) return fail(res, 409, 'You are already clocked in.');
    await Shift.create({ user: req.user._id, hospital: hid(req), role: req.role, clockIn: new Date() });
  } else {
    if (!open) return fail(res, 409, 'You are not clocked in.');
    open.clockOut = new Date(); await open.save();
  }
  res.json({ ok: true });
}));
r.get('/staff/shift', auth, staff, h(async (req, res) => {
  const recent = await Shift.find({ user: req.user._id }).sort({ clockIn: -1 }).limit(5);
  res.json({ open: recent.find((s) => !s.clockOut) || null, recent });
}));

r.get('/staff/patients/search', auth, as('doctor', 'nurse', 'finance'), h(async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (q.length < 2) return res.json([]);
  const re = new RegExp(esc(q), 'i');
  const found = await User.find({ roles: 'patient', $or: [{ name: re }, { uhid: re }] }).limit(8);
  res.json(found.map(idCard));
}));

/* ---------- patient ---------- */
const P = [auth, as('patient')];
r.get('/patient/overview', ...P, h(async (req, res) => {
  const [upcoming, records, bills, access] = await Promise.all([
    Appointment.find({ patient: req.user._id, date: { $gte: today() }, status: { $in: ['booked', 'checked-in'] } })
      .sort({ date: 1, slot: 1 }).populate('doctor', 'name').populate('hospital', 'name'),
    Record.countDocuments({ patient: req.user._id }),
    Bill.find({ patient: req.user._id, status: 'unpaid' }),
    AccessLog.countDocuments({ patient: req.user._id }),
  ]);
  res.json({ upcoming, records, outstanding: bills.reduce((s, b) => s + b.total, 0), access });
}));

r.get('/patient/profile', ...P, (req, res) => res.json({ profile: req.user.profile, privacy: req.user.privacy, name: req.user.name, uhid: req.user.uhid, email: req.user.email }));
r.put('/patient/profile', ...P, h(async (req, res) => {
  const b = req.body, list = (v) => (Array.isArray(v) ? v : String(v || '').split(',')).map((s) => s.trim()).filter(Boolean);
  const p = req.user.profile;
  Object.assign(p, {
    dob: b.dob || p.dob, gender: b.gender, bloodGroup: b.bloodGroup, phone: b.phone, address: b.address,
    allergies: list(b.allergies), conditions: list(b.conditions), medications: list(b.medications),
    emergencyContact: b.emergencyContact, insurance: b.insurance,
  });
  if (b.name) req.user.name = b.name;
  await req.user.save();
  res.json({ ok: true });
}));
r.put('/patient/privacy', ...P, h(async (req, res) => {
  req.user.privacy.shareAcrossHospitals = !!req.body.shareAcrossHospitals;
  await req.user.save(); res.json({ ok: true });
}));

r.get('/patient/records', ...P, h(async (req, res) => {
  const recs = await Record.find({ patient: req.user._id }).sort({ date: -1 })
    .populate('hospital', 'name').populate('author', 'name').select('-privateNotes');
  res.json(recs);
}));
r.get('/patient/access-log', ...P, h(async (req, res) => {
  res.json(await AccessLog.find({ patient: req.user._id }).sort({ createdAt: -1 }).limit(50).populate('hospital', 'name'));
}));
r.get('/patient/bills', ...P, h(async (req, res) => {
  res.json(await Bill.find({ patient: req.user._id }).sort({ createdAt: -1 }).populate('hospital', 'name'));
}));
r.get('/patient/appointments', ...P, h(async (req, res) => {
  res.json(await Appointment.find({ patient: req.user._id }).sort({ date: -1, slot: -1 })
    .populate('doctor', 'name').populate('hospital', 'name'));
}));
r.post('/patient/appointments', ...P, h(async (req, res) => {
  const { doctorId, date, slot, reason } = req.body;
  const doc = await User.findById(doctorId);
  if (!doc || !doc.roles.includes('doctor')) return fail(res, 404, 'Doctor not found.');
  if (!(await freeSlots(doc._id, date)).includes(slot)) return fail(res, 409, 'That slot was just taken. Pick another time.');
  const a = await Appointment.create({ patient: req.user._id, doctor: doc._id, hospital: doc.hospital, department: doc.department, date, slot, reason });
  res.status(201).json(a);
}));
r.patch('/patient/appointments/:id/cancel', ...P, h(async (req, res) => {
  const a = await Appointment.findOne({ _id: req.params.id, patient: req.user._id });
  if (!a) return fail(res, 404, 'Appointment not found.');
  a.status = 'cancelled'; await a.save(); res.json(a);
}));

/* ---------- doctor ---------- */
const D = [auth, as('doctor')];
async function doctorRelated(doc, patient) {
  return (await Appointment.exists({ doctor: doc, patient, status: { $ne: 'cancelled' } }))
    || (await Surgery.exists({ surgeon: doc, patient }))
    || (await Record.exists({ author: doc, patient }));
}
r.get('/doctor/appointments', ...D, h(async (req, res) => {
  res.json(await Appointment.find({ doctor: req.user._id, date: { $gte: today() }, status: { $ne: 'cancelled' } })
    .sort({ date: 1, slot: 1 }).populate('patient', 'name uhid profile.dob profile.gender'));
}));
r.patch('/doctor/appointments/:id', ...D, h(async (req, res) => {
  const a = await Appointment.findOne({ _id: req.params.id, doctor: req.user._id });
  if (!a) return fail(res, 404, 'Appointment not found.');
  a.status = req.body.status; await a.save();
  if (a.status === 'completed' && !(await Bill.exists({ appointment: a._id }))) {
    const pt = await User.findById(a.patient);
    await Bill.create({
      patient: a.patient, hospital: a.hospital, appointment: a._id,
      items: [{ desc: `${a.department} consultation`, amount: req.user.fee }], total: req.user.fee,
      claim: pt.profile?.insurance?.policyNo ? 'submitted' : 'none',
    });
  }
  res.json(a);
}));
r.get('/doctor/surgeries', ...D, h(async (req, res) => {
  const from = new Date(); from.setHours(0, 0, 0, 0);
  res.json(await Surgery.find({ surgeon: req.user._id, scheduledAt: { $gte: from }, status: { $ne: 'cancelled' } })
    .sort({ scheduledAt: 1 }).populate('patient', 'name uhid'));
}));
r.post('/doctor/surgeries', ...D, h(async (req, res) => {
  const { patientId, procedure, room, scheduledAt, durationMins } = req.body;
  if (!patientId || !procedure || !scheduledAt) return fail(res, 400, 'Patient, procedure and time are required.');
  const s = await Surgery.create({ patient: patientId, surgeon: req.user._id, hospital: hid(req), procedure, room, scheduledAt, durationMins });
  res.status(201).json(s);
}));
r.get('/doctor/patients', ...D, h(async (req, res) => {
  const me = req.user._id;
  const ids = new Set([
    ...(await Appointment.find({ doctor: me }).distinct('patient')),
    ...(await Surgery.find({ surgeon: me }).distinct('patient')),
    ...(await Record.find({ author: me }).distinct('patient')),
  ].map(String));
  res.json((await User.find({ _id: { $in: [...ids] } })).map(idCard));
}));
r.get('/doctor/patients/:id', ...D, h(async (req, res) => {
  if (!(await doctorRelated(req.user._id, req.params.id)))
    return fail(res, 403, 'You have no active care relationship with this patient. In an emergency, use Emergency access.');
  const chart = await chartFor(req.params.id, 'doctor', req.user);
  await log(req, req.params.id, 'Clinical chart');
  res.json(chart);
}));
r.post('/doctor/patients/:id/records', ...D, h(async (req, res) => {
  if (!(await doctorRelated(req.user._id, req.params.id))) return fail(res, 403, 'No care relationship with this patient.');
  const b = req.body;
  const rec = await Record.create({
    patient: req.params.id, hospital: hid(req), author: req.user._id, authorRole: 'doctor', department: req.user.department,
    type: b.type || 'consultation', title: b.title, diagnosis: b.diagnosis, notes: b.notes, privateNotes: b.privateNotes,
    prescriptions: (b.prescriptions || []).filter((p) => p.drug), confidential: !!b.confidential,
  });
  res.status(201).json(rec);
}));

/* ---------- nurse ---------- */
const N = [auth, as('nurse')];
async function nurseRelated(hospital, patient) {
  return (await Appointment.exists({ hospital, patient, status: { $in: ['booked', 'checked-in'] } }))
    || (await Surgery.exists({ hospital, patient, status: { $in: ['scheduled', 'in-progress'] } }));
}
r.get('/nurse/ward', ...N, h(async (req, res) => {
  const hospital = hid(req);
  const [appts, surgeries] = await Promise.all([
    Appointment.find({ hospital, date: today(), status: { $in: ['booked', 'checked-in'] } }).sort({ slot: 1 })
      .populate('patient', 'name uhid').populate('doctor', 'name'),
    Surgery.find({ hospital, status: { $in: ['scheduled', 'in-progress'] }, scheduledAt: { $gte: new Date(Date.now() - 864e5) } })
      .sort({ scheduledAt: 1 }).limit(10).populate('patient', 'name uhid').populate('surgeon', 'name'),
  ]);
  res.json({ appts, surgeries });
}));
r.get('/nurse/patients/:id', ...N, h(async (req, res) => {
  if (!(await nurseRelated(hid(req), req.params.id))) return fail(res, 403, 'This patient is not on your hospital\'s board right now.');
  const chart = await chartFor(req.params.id, 'nurse', req.user);
  await log(req, req.params.id, 'Nursing view');
  res.json(chart);
}));
r.post('/nurse/patients/:id/vitals', ...N, h(async (req, res) => {
  if (!(await nurseRelated(hid(req), req.params.id))) return fail(res, 403, 'Patient is not on your board.');
  const { bp, pulse, temp, spo2, weight, note } = req.body;
  const rec = await Record.create({
    patient: req.params.id, hospital: hid(req), author: req.user._id, authorRole: 'nurse', department: 'Nursing',
    type: 'vitals', title: 'Vitals check', vitals: { bp, pulse, temp, spo2, weight }, nursingNotes: note,
  });
  res.status(201).json(rec);
}));

/* ---------- finance ---------- */
const F = [auth, as('finance')];
r.get('/finance/overview', ...F, h(async (req, res) => {
  const bills = await Bill.find({ hospital: hid(req) }).populate('patient', 'name uhid').sort({ createdAt: -1 });
  const sum = (f) => bills.filter(f).reduce((s, b) => s + b.total, 0);
  res.json({
    billed: sum(() => true), collected: sum((b) => b.status === 'paid'), outstanding: sum((b) => b.status === 'unpaid'),
    pendingClaims: bills.filter((b) => b.claim === 'submitted').length, recent: bills.slice(0, 6),
  });
}));
r.get('/finance/bills', ...F, h(async (req, res) => {
  res.json(await Bill.find({ hospital: hid(req) }).populate('patient', 'name uhid').sort({ createdAt: -1 }));
}));
r.patch('/finance/bills/:id', ...F, h(async (req, res) => {
  const b = await Bill.findOne({ _id: req.params.id, hospital: hid(req) });
  if (!b) return fail(res, 404, 'Bill not found.');
  if (req.body.status) b.status = req.body.status;
  if (req.body.claim) b.claim = req.body.claim;
  await b.save(); res.json(b);
}));
r.get('/finance/patients/:id', ...F, h(async (req, res) => {
  const chart = await chartFor(req.params.id, 'finance', req.user);
  if (!chart) return fail(res, 404, 'Patient not found.');
  await log(req, req.params.id, 'Billing & insurance'); res.json(chart);
}));

/* ---------- emergency (break-glass) ---------- */
const E = [auth, as('er')];
r.post('/er/search', ...E, h(async (req, res) => {
  const re = new RegExp(esc(String(req.body.query || '').trim()), 'i');
  if (String(req.body.query || '').trim().length < 3) return res.json([]);
  const found = await User.find({ roles: 'patient', $or: [{ name: re }, { uhid: re }, { 'profile.phone': re }] }).limit(8);
  res.json(found.map(idCard));
}));
r.post('/er/access', ...E, h(async (req, res) => {
  const reason = String(req.body.reason || '').trim();
  if (reason.length < 10) return fail(res, 400, 'Describe the emergency (at least 10 characters). This is shown to the patient.');
  const chart = await chartFor(req.body.patientId, 'er', req.user);
  if (!chart) return fail(res, 404, 'Patient not found.');
  await log(req, req.body.patientId, 'Complete history (emergency access)', { reason, emergency: true });
  res.json(chart);
}));

/* ---------- admin ---------- */
const A = [auth, as('admin')];
r.get('/admin/overview', ...A, h(async (req, res) => {
  const [patients, staffCount, appts, onShift, glass] = await Promise.all([
    User.countDocuments({ roles: 'patient' }),
    User.countDocuments({ roles: { $in: ['doctor', 'nurse', 'finance', 'er'] } }),
    Appointment.countDocuments({ date: today(), status: { $ne: 'cancelled' } }),
    Shift.countDocuments({ clockOut: null }),
    AccessLog.countDocuments({ emergency: true, createdAt: { $gte: new Date(Date.now() - 7 * 864e5) } }),
  ]);
  res.json({ patients, staff: staffCount, appointmentsToday: appts, onShift, emergencyAccess7d: glass });
}));
r.get('/admin/hospitals', ...A, h(async (req, res) => res.json(await Hospital.find())));
r.get('/admin/users', ...A, h(async (req, res) => {
  res.json(await User.find().sort({ createdAt: -1 }).limit(200).populate('hospital', 'name').select('-passwordHash -profile'));
}));
r.post('/admin/users', ...A, h(async (req, res) => {
  const { name, email, password, roles, department, specialization, hospital, fee } = req.body;
  if (!name || !email || !password || !roles?.length) return fail(res, 400, 'Name, email, password and at least one role are required.');
  if (await User.findOne({ email: email.toLowerCase() })) return fail(res, 409, 'Email already in use.');
  const u = await User.create({
    name, email, passwordHash: await bcrypt.hash(password, 10), roles, department, specialization, hospital: hospital || undefined,
    fee: fee || 500, ...(roles.includes('patient') ? { uhid: uhid() } : {}),
  });
  res.status(201).json({ id: u._id });
}));
r.patch('/admin/users/:id', ...A, h(async (req, res) => {
  const u = await User.findById(req.params.id);
  if (!u) return fail(res, 404, 'User not found.');
  ['roles', 'department', 'specialization', 'hospital', 'active'].forEach((k) => { if (k in req.body) u[k] = req.body[k] || undefined; });
  if ('active' in req.body) u.active = !!req.body.active;
  if (u.roles.includes('patient') && !u.uhid) u.uhid = uhid();
  await u.save(); res.json({ ok: true });
}));
r.get('/admin/audit', ...A, h(async (req, res) => {
  res.json(await AccessLog.find().sort({ createdAt: -1 }).limit(100).populate('patient', 'name uhid').populate('hospital', 'name'));
}));

export default r;
