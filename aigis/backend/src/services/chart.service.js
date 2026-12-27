// The heart of Aigis privacy: every role gets a different projection of the same patient.
import { User, Record, Bill } from '../models/index.js';

const ageOf = (d) => (d ? Math.floor((Date.now() - new Date(d)) / 31557600000) : null);
const same = (a, b) => a && b && String(a._id || a) === String(b._id || b);

const identity = (p, extra = true) => ({
  id: p._id, name: p.name, uhid: p.uhid, age: ageOf(p.profile?.dob),
  ...(extra ? { gender: p.profile?.gender, bloodGroup: p.profile?.bloodGroup } : {}),
});
export const idCard = (p) => identity(p, true);

const fullRecord = (r, viewer) => ({
  id: r._id, date: r.date, type: r.type, title: r.title, department: r.department,
  hospital: r.hospital?.name, author: r.author?.name, diagnosis: r.diagnosis, notes: r.notes,
  vitals: r.vitals, prescriptions: r.prescriptions, labResults: r.labResults, nursingNotes: r.nursingNotes,
  confidential: r.confidential,
  ...(viewer && same(r.author, viewer) ? { privateNotes: r.privateNotes } : {}),
});
const nursingRecord = (r) => ({
  id: r._id, date: r.date, type: r.type, title: r.title, department: r.department,
  hospital: r.hospital?.name, author: r.author?.name, vitals: r.vitals,
  prescriptions: r.prescriptions, nursingNotes: r.nursingNotes,
  shiftPeriod: r.shiftPeriod, medicationStatus: r.medicationStatus, hygieneStatus: r.hygieneStatus,
});

export async function chartFor(patientId, role, viewer) {
  const p = await User.findById(patientId);
  if (!p || !p.roles.includes('patient')) return null;
  const pr = p.profile || {};
  const raw = await Record.find({ patient: p._id }).sort({ date: -1 }).populate('hospital', 'name').populate('author', 'name');
  const out = { role, patient: identity(p) };

  if (role === 'doctor') {
    const ok = raw.filter((r) => (p.privacy.shareAcrossHospitals || same(r.hospital, viewer.hospital))
      && (!r.confidential || same(r.author, viewer)));
    out.critical = { allergies: pr.allergies, conditions: pr.conditions, medications: pr.medications, emergencyContact: pr.emergencyContact };
    out.records = ok.map((r) => fullRecord(r, viewer));
    out.hidden = raw.length - ok.length;
    out.scope = ['Identity', 'Allergies & conditions', 'Medications', 'Full clinical records', 'Your own private notes'];
  } else if (role === 'nurse') {
    const ok = raw.filter((r) => same(r.hospital, viewer.hospital) && !r.confidential);
    out.critical = { allergies: pr.allergies, medications: pr.medications };
    out.records = ok.map(nursingRecord);
    out.hidden = raw.length - ok.length;
    out.scope = ['Identity', 'Allergies', 'Current medications', 'Vitals & nursing notes (this hospital only)'];
  } else if (role === 'finance') {
    out.patient = identity(p, false);
    out.insurance = pr.insurance;
    out.bills = await Bill.find({ patient: p._id, hospital: viewer.hospital?._id }).sort({ createdAt: -1 });
    out.scope = ['Name & Aigis ID', 'Insurance details', 'Bills & claims for this hospital'];
  } else if (role === 'er') {
    const ok = raw.filter((r) => !r.confidential);
    out.critical = { allergies: pr.allergies, conditions: pr.conditions, medications: pr.medications, emergencyContact: pr.emergencyContact };
    out.records = ok.map((r) => fullRecord(r));
    out.hidden = raw.length - ok.length;
    out.scope = ['Complete history across all hospitals', 'Allergies, conditions, medications', 'Emergency contact'];
  } else return null;
  return out;
}
