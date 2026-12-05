export const SNAPSHOT_DATE = '2026-10-02'
export const SNAPSHOT_LABEL = '2 Oct 2026'
export const OTHER_COMPLETED = 3
export const EPADS_SEED_ID = 'epads-2026-12-05'
export const BASELINE_LABEL = '2 Oct 2026 + ePADS 23 Nov–5 Dec 2026'

export const SECTIONS = [
  'Bedside basics & monitoring',
  'Bloods & vascular access',
  'Injections & IV',
  'Airway & respiratory',
  'Catheters, drains & wounds',
  'Exams & assessments',
  'Ortho / procedural',
  'Other procedure skills (no target)',
]

export const TARGET_SKILLS = [
  { id: 'cbg', section: 'Bedside basics & monitoring', name: 'Capillary blood glucose', target: 4, achieved: 0 },
  { id: 'bp', section: 'Bedside basics & monitoring', name: 'Blood pressure (BP) (include postural BP)', target: 1, achieved: 0 },
  { id: 'ecg', section: 'Bedside basics & monitoring', name: 'Electrocardiogram (ECG)', target: 4, achieved: 2 },
  { id: 'doppler', section: 'Bedside basics & monitoring', name: 'Bedside arterial doppler', target: 1, achieved: 0 },
  { id: 'venepuncture', section: 'Bloods & vascular access', name: 'Venepuncture', target: 4, achieved: 1 },
  { id: 'blood-culture', section: 'Bloods & vascular access', name: 'Aseptic blood culture', target: 2, achieved: 1 },
  { id: 'abg', section: 'Bloods & vascular access', name: 'Arterial puncture for arterial blood gas', target: 2, achieved: 1 },
  { id: 'iv-cannulation', section: 'Bloods & vascular access', name: 'Intravenous (IV) cannulation', target: 4, achieved: 1 },
  { id: 'iv-drip', section: 'Injections & IV', name: 'Setup of IV drip', target: 3, achieved: 0 },
  { id: 'im', section: 'Injections & IV', name: 'Intramuscular (IM) injection', target: 2, achieved: 1 },
  { id: 'sc', section: 'Injections & IV', name: 'Subcutaneous (SC) injection / Calculation of dosage, administration of SC insulin', target: 4, achieved: 2 },
  { id: 'oxygen', section: 'Airway & respiratory', name: 'Initiation of supplemental oxygen (via nasal prong and/or facemask)', target: 4, achieved: 0 },
  { id: 'nebuliser', section: 'Airway & respiratory', name: 'Administration of nebulised treatment / Administration of inhaler treatment via MDI with spacer', target: 1, achieved: 0 },
  { id: 'airway', section: 'Airway & respiratory', name: 'Airway Assessment', target: 1, achieved: 0 },
  { id: 'bvm-assembly', section: 'Airway & respiratory', name: 'Assembly of Bag Valve Mask', target: 1, achieved: 0 },
  { id: 'bvm-vent', section: 'Airway & respiratory', name: 'Ventilation Using Bag And Mask', target: 1, achieved: 0 },
  { id: 'catheter-f', section: 'Catheters, drains & wounds', name: 'Urinary catheter insertion — female', target: 2, achieved: 1 },
  { id: 'catheter-m', section: 'Catheters, drains & wounds', name: 'Urinary catheter insertion — male', target: 2, achieved: 1 },
  { id: 'drains', section: 'Catheters, drains & wounds', name: 'Removal of surgical drains', target: 1, achieved: 0 },
  { id: 'wound', section: 'Catheters, drains & wounds', name: 'Wound care and dressing', target: 4, achieved: 1 },
  { id: 'catheter-removal', section: 'Catheters, drains & wounds', name: 'Removal of Urinary Catheter', target: 2, achieved: 2 },
  { id: 'amt', section: 'Exams & assessments', name: 'Abbreviated Mental Test (Singapore)', target: 1, achieved: 0 },
  { id: 'adl', section: 'Exams & assessments', name: 'Functional assessment (ADLs/IADLs)', target: 1, achieved: 0 },
  { id: 'fundoscopy', section: 'Exams & assessments', name: 'Fundoscopic Examination', target: 1, achieved: 0 },
  { id: 'otoscopy', section: 'Exams & assessments', name: 'Otoscopic Examination', target: 1, achieved: 0 },
  { id: 'backslab', section: 'Ortho / procedural', name: 'Application of backslab', target: 1, achieved: 0 },
  { id: 'suturing', section: 'Ortho / procedural', name: 'Basic suturing', target: 1, achieved: 0 },
]

export const OTHER_SKILLS = [
  { id: 'other-consciousness', section: 'Other procedure skills (no target)', name: 'Monitoring of consciousness level' },
  { id: 'other-sats', section: 'Other procedure skills (no target)', name: 'Oxygen saturation' },
  { id: 'other-skin-swab', section: 'Other procedure skills (no target)', name: 'Skin swab for pyogenic culture' },
  { id: 'other-urine', section: 'Other procedure skills (no target)', name: 'Urine specimen catch (bag & mid-stream urine)' },
  { id: 'other-mdi', section: 'Other procedure skills (no target)', name: 'Administration of inhaler treatment via MDI without spacer' },
  { id: 'other-gcs', section: 'Other procedure skills (no target)', name: 'Glasgow coma scale (GCS) scoring and pupillary reflexes' },
  { id: 'other-apgar', section: 'Other procedure skills (no target)', name: 'Measuring of vital signs and APGAR score' },
  { id: 'other-swab', section: 'Other procedure skills (no target)', name: 'Oropharyngeal (OP) and/or Middle Turbinate (MT) swab' },
  { id: 'other-ppe', section: 'Other procedure skills (no target)', name: 'Personal Protective Equipment (gown, glove, mask)' },
]

// 13 ePADS attempts from 23 Nov to 2 Dec 2026. Supervisor is the role only.
// "Measurement of vital signs, b..." on 29 Nov is orthostatic / postural BP,
// so it belongs under Blood pressure (include postural BP), not APGAR.
export const EPADS_ATTEMPTS = [
  { skillId: 'iv-cannulation', date: '2026-11-23', supervisor: 'Associate (Prof/Consultant)' },
  { skillId: 'iv-cannulation', date: '2026-11-23', supervisor: 'Associate (Prof/Consultant)' },
  { skillId: 'catheter-f', date: '2026-11-25', supervisor: 'Nurse' },
  { skillId: 'ecg', date: '2026-11-25', supervisor: 'Nurse' },
  { skillId: 'blood-culture', date: '2026-11-25', supervisor: 'Medical Officer' },
  { skillId: 'venepuncture', date: '2026-11-29', supervisor: 'Consultant' },
  { skillId: 'venepuncture', date: '2026-11-29', supervisor: 'Consultant' },
  { skillId: 'im', date: '2026-11-29', supervisor: 'Consultant' },
  { skillId: 'bp', date: '2026-11-29', supervisor: 'Consultant' },
  { skillId: 'venepuncture', date: '2026-11-30', supervisor: 'Consultant' },
  { skillId: 'ecg', date: '2026-11-30', supervisor: 'Consultant' },
  { skillId: 'iv-drip', date: '2026-11-30', supervisor: 'Consultant' },
  { skillId: 'wound', date: '2026-12-02', supervisor: 'Associate' },
]

// First publish (5 Dec morning) wrongly put the 29 Nov vitals attempt on APGAR.
// Phones that already ran epads-2026-12-05 need this follow-up to move it.
export const EPADS_BP_FIX_ID = 'epads-2026-12-05-bp'
export const VITALS_RELOCATE = {
  fromSkillId: 'other-apgar',
  toSkillId: 'bp',
  date: '2026-11-29',
  supervisor: 'Consultant',
}

// 5 Dec 2026, Consultant, Emergency posting. Times are 09:15 & 09:16 (IV drip)
// and 09:14 & 09:15 (venepuncture); the log stores the date only, so both
// attempts for each skill share 2026-12-05 and are distinguished by count.
export const EPADS_DEC5B_ID = 'epads-2026-12-05b'
export const EPADS_DEC5B_ATTEMPTS = [
  { skillId: 'iv-drip', date: '2026-12-05', supervisor: 'Consultant' },
  { skillId: 'iv-drip', date: '2026-12-05', supervisor: 'Consultant' },
  { skillId: 'venepuncture', date: '2026-12-05', supervisor: 'Consultant' },
  { skillId: 'venepuncture', date: '2026-12-05', supervisor: 'Consultant' },
]

// 5 Dec 2026 afternoon, Medical Officer, Emergency posting.
// Times are 14:32 (wound care, basic suturing) and 14:30 (IM injection);
// the log stores the date only.
export const EPADS_DEC5C_ID = 'epads-2026-12-05c'
export const EPADS_DEC5C_ATTEMPTS = [
  { skillId: 'wound', date: '2026-12-05', supervisor: 'Medical Officer' },
  { skillId: 'suturing', date: '2026-12-05', supervisor: 'Medical Officer' },
  { skillId: 'im', date: '2026-12-05', supervisor: 'Medical Officer' },
]

export const SEED_IDS = [EPADS_SEED_ID, EPADS_BP_FIX_ID, EPADS_DEC5B_ID, EPADS_DEC5C_ID]

export function snapshotAttempts() {
  const attempts = {}
  for (const skill of TARGET_SKILLS) {
    attempts[skill.id] = Array.from({ length: skill.target }, (_, i) => ({
      done: i < skill.achieved,
      date: i < skill.achieved ? SNAPSHOT_DATE : '',
      supervisor: i < skill.achieved ? `Logged (as of ${SNAPSHOT_LABEL})` : '',
    }))
  }
  for (const skill of OTHER_SKILLS) {
    attempts[skill.id] = [{ done: false, date: '', supervisor: '' }]
  }
  return attempts
}

export function normalizeDate(value) {
  if (!value) return ''
  const s = String(value).trim()
  const iso = s.match(/^(\d{4}-\d{2}-\d{2})/)
  if (iso) return iso[1]
  const dmy = s.match(/^(\d{1,2})[/.\\-](\d{1,2})[/.\\-](\d{4})$/)
  if (dmy) {
    return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`
  }
  return s
}

export function seedMatchKey(date, supervisor) {
  return `${normalizeDate(date)}|${String(supervisor || '').trim()}`
}

export function mergeSeedAttempts(attempts, seedEntries) {
  const next = {}
  for (const [id, rows] of Object.entries(attempts || {})) {
    next[id] = (rows || []).map((row) => ({ ...row }))
  }

  const bySkill = new Map()
  for (const entry of seedEntries) {
    if (!bySkill.has(entry.skillId)) bySkill.set(entry.skillId, [])
    bySkill.get(entry.skillId).push(entry)
  }

  for (const [skillId, entries] of bySkill) {
    if (!next[skillId]) next[skillId] = []
    const rows = next[skillId]

    const existingByKey = {}
    for (const row of rows) {
      if (!row.done) continue
      const date = normalizeDate(row.date)
      if (!date) continue
      const key = seedMatchKey(date, row.supervisor)
      existingByKey[key] = (existingByKey[key] || 0) + 1
    }

    const neededByKey = {}
    const samples = {}
    for (const entry of entries) {
      const date = normalizeDate(entry.date)
      const key = seedMatchKey(date, entry.supervisor)
      neededByKey[key] = (neededByKey[key] || 0) + 1
      if (!samples[key]) samples[key] = { ...entry, date }
    }

    for (const [key, needed] of Object.entries(neededByKey)) {
      const have = existingByKey[key] || 0
      const toAdd = Math.max(0, needed - have)
      const entry = samples[key]
      for (let n = 0; n < toAdd; n += 1) {
        const added = { done: true, date: entry.date, supervisor: entry.supervisor || '' }
        const idx = rows.findIndex((row) => !row.done)
        if (idx === -1) rows.push(added)
        else rows[idx] = added
      }
    }
  }

  return next
}

export function copyAttempts(attempts) {
  const next = {}
  for (const [id, rows] of Object.entries(attempts || {})) {
    next[id] = (rows || []).map((row) => ({ ...row }))
  }
  return next
}

function isSeededVitalsRow(row, move = VITALS_RELOCATE) {
  if (!row || !row.done) return false
  if (normalizeDate(row.date) !== move.date) return false
  return String(row.supervisor || '').trim() === move.supervisor
}

// Move the first-seed 29 Nov Consultant vitals tick off APGAR onto Blood pressure.
// Only removes a row that matches that seeded date and supervisor; leaves any other ticks.
export function relocateVitalsToBp(attempts, move = VITALS_RELOCATE) {
  const next = copyAttempts(attempts)
  const fromRows = next[move.fromSkillId] || []
  const idx = fromRows.findIndex((row) => isSeededVitalsRow(row, move))
  if (idx !== -1) {
    fromRows.splice(idx, 1)
    if (fromRows.length === 0) {
      fromRows.push({ done: false, date: '', supervisor: '' })
    }
    next[move.fromSkillId] = fromRows
  }
  return mergeSeedAttempts(next, [{
    skillId: move.toSkillId,
    date: move.date,
    supervisor: move.supervisor,
  }])
}

export const SEEDS = [
  { id: EPADS_SEED_ID, attempts: EPADS_ATTEMPTS },
  { id: EPADS_BP_FIX_ID, apply: relocateVitalsToBp },
  { id: EPADS_DEC5B_ID, attempts: EPADS_DEC5B_ATTEMPTS },
  { id: EPADS_DEC5C_ID, attempts: EPADS_DEC5C_ATTEMPTS },
]

export function applySeed(attempts, seed) {
  if (typeof seed.apply === 'function') return seed.apply(attempts)
  return mergeSeedAttempts(attempts, seed.attempts || [])
}

export function applyPendingSeeds(state, seeds = SEEDS) {
  let attempts = state.attempts
  const applied = Array.isArray(state.appliedSeeds) ? [...state.appliedSeeds] : []
  let changed = false
  for (const seed of seeds) {
    if (applied.includes(seed.id)) continue
    attempts = applySeed(attempts, seed)
    applied.push(seed.id)
    changed = true
  }
  return {
    theme: state.theme,
    attempts,
    appliedSeeds: applied,
    changed,
  }
}

export function baselineAttempts() {
  let attempts = snapshotAttempts()
  for (const seed of SEEDS) {
    attempts = applySeed(attempts, seed)
  }
  return attempts
}

export function defaultState(theme = 'dark') {
  return {
    theme,
    attempts: baselineAttempts(),
    appliedSeeds: SEEDS.map((seed) => seed.id),
  }
}

export function countTargetDone(attempts) {
  let done = 0
  for (const skill of TARGET_SKILLS) {
    done += (attempts[skill.id] || []).filter((row) => row.done).length
  }
  return done
}

export function countSkillDone(attempts, skillId) {
  return (attempts[skillId] || []).filter((row) => row.done).length
}

export const TARGET_TOTAL = TARGET_SKILLS.reduce((n, s) => n + s.target, 0)
export const SNAPSHOT_DONE = TARGET_SKILLS.reduce((n, s) => n + s.achieved, 0)
export const SNAPSHOT_LEFT = TARGET_TOTAL - SNAPSHOT_DONE
export const BASELINE_DONE = countTargetDone(baselineAttempts())
export const BASELINE_LEFT = TARGET_TOTAL - BASELINE_DONE
