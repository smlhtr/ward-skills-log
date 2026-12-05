import assert from 'node:assert/strict'
import {
  TARGET_SKILLS,
  SNAPSHOT_DATE,
  SNAPSHOT_DONE,
  TARGET_TOTAL,
  BASELINE_DONE,
  BASELINE_LEFT,
  EPADS_SEED_ID,
  EPADS_ATTEMPTS,
  snapshotAttempts,
  baselineAttempts,
  mergeSeedAttempts,
  applyPendingSeeds,
  defaultState,
  countTargetDone,
  countSkillDone,
  normalizeDate,
} from './src/data.js'

function datesOf(attempts, skillId) {
  return (attempts[skillId] || [])
    .filter((row) => row.done)
    .map((row) => `${normalizeDate(row.date)}|${row.supervisor}`)
}

function skillById(id) {
  return TARGET_SKILLS.find((s) => s.id === id)
}

let passed = 0
function test(name, fn) {
  fn()
  passed += 1
  console.log(`ok  ${name}`)
}

test('normalizeDate handles ISO and DMY', () => {
  assert.equal(normalizeDate('2026-11-23'), '2026-11-23')
  assert.equal(normalizeDate('2026-11-23T00:00:00.000Z'), '2026-11-23')
  assert.equal(normalizeDate('23/11/2026'), '2026-11-23')
})

test('2 Oct snapshot still has 14 of 56', () => {
  assert.equal(SNAPSHOT_DONE, 14)
  assert.equal(TARGET_TOTAL, 56)
  assert.equal(countTargetDone(snapshotAttempts()), 14)
})

test('fresh baseline is 26 of 56 (12 target ePADS + original 14)', () => {
  const attempts = baselineAttempts()
  assert.equal(BASELINE_DONE, 26)
  assert.equal(BASELINE_LEFT, 30)
  assert.equal(countTargetDone(attempts), 26)
  assert.equal(EPADS_ATTEMPTS.length, 13)
  // vital signs is an other-skill, so 13 ePADS - 1 other = 12 target
  assert.equal(countSkillDone(attempts, 'other-apgar'), 1)
})

test('fresh baseline maps each ePADS entry onto the right skill, date and role', () => {
  const a = baselineAttempts()
  assert.deepEqual(datesOf(a, 'iv-cannulation').sort(), [
    `${SNAPSHOT_DATE}|Logged (as of 2 Oct 2026)`,
    '2026-11-23|Associate (Prof/Consultant)',
    '2026-11-23|Associate (Prof/Consultant)',
  ].sort())
  assert.equal(countSkillDone(a, 'iv-cannulation'), 3)
  assert.equal(skillById('iv-cannulation').target, 4)

  assert.deepEqual(datesOf(a, 'catheter-f').sort(), [
    `${SNAPSHOT_DATE}|Logged (as of 2 Oct 2026)`,
    '2026-11-25|Nurse',
  ].sort())
  assert.equal(countSkillDone(a, 'catheter-f'), 2)

  assert.deepEqual(datesOf(a, 'ecg').sort(), [
    `${SNAPSHOT_DATE}|Logged (as of 2 Oct 2026)`,
    `${SNAPSHOT_DATE}|Logged (as of 2 Oct 2026)`,
    '2026-11-25|Nurse',
    '2026-11-30|Consultant',
  ].sort())
  assert.equal(countSkillDone(a, 'ecg'), 4)

  assert.deepEqual(datesOf(a, 'blood-culture').sort(), [
    `${SNAPSHOT_DATE}|Logged (as of 2 Oct 2026)`,
    '2026-11-25|Medical Officer',
  ].sort())
  assert.equal(countSkillDone(a, 'blood-culture'), 2)

  assert.deepEqual(datesOf(a, 'venepuncture').sort(), [
    `${SNAPSHOT_DATE}|Logged (as of 2 Oct 2026)`,
    '2026-11-29|Consultant',
    '2026-11-29|Consultant',
    '2026-11-30|Consultant',
  ].sort())
  assert.equal(countSkillDone(a, 'venepuncture'), 4)

  assert.deepEqual(datesOf(a, 'im').sort(), [
    `${SNAPSHOT_DATE}|Logged (as of 2 Oct 2026)`,
    '2026-11-29|Consultant',
  ].sort())
  assert.equal(countSkillDone(a, 'im'), 2)

  assert.deepEqual(datesOf(a, 'iv-drip'), ['2026-11-30|Consultant'])
  assert.equal(countSkillDone(a, 'iv-drip'), 1)

  assert.deepEqual(datesOf(a, 'wound').sort(), [
    `${SNAPSHOT_DATE}|Logged (as of 2 Oct 2026)`,
    '2026-12-02|Associate',
  ].sort())
  assert.equal(countSkillDone(a, 'wound'), 2)

  assert.deepEqual(datesOf(a, 'other-apgar'), ['2026-11-29|Consultant'])
})

test('skills newly Met on a fresh load: female catheter, ECG, blood culture, venepuncture, IM', () => {
  const a = baselineAttempts()
  const newly = ['catheter-f', 'ecg', 'blood-culture', 'venepuncture', 'im']
  for (const id of newly) {
    const skill = skillById(id)
    assert.ok(countSkillDone(a, id) >= skill.target, `${id} should be met`)
  }
  assert.equal(countSkillDone(a, 'catheter-removal'), 2)
  assert.equal(countSkillDone(a, 'iv-cannulation') < skillById('iv-cannulation').target, true)
  assert.equal(countSkillDone(a, 'iv-drip') < skillById('iv-drip').target, true)
  assert.equal(countSkillDone(a, 'wound') < skillById('wound').target, true)
  assert.equal(countSkillDone(a, 'bp'), 0)
})

test('defaultState already has the seed marked applied', () => {
  const state = defaultState()
  assert.deepEqual(state.appliedSeeds, [EPADS_SEED_ID])
  assert.equal(countTargetDone(state.attempts), 26)
  const again = applyPendingSeeds(state)
  assert.equal(again.changed, false)
  assert.equal(countTargetDone(again.attempts), 26)
})

test('migration on pre-existing 2 Oct-only state matches a fresh baseline', () => {
  const old = {
    theme: 'light',
    attempts: snapshotAttempts(),
    appliedSeeds: [],
  }
  assert.equal(countTargetDone(old.attempts), 14)
  const migrated = applyPendingSeeds(old)
  assert.equal(migrated.changed, true)
  assert.equal(migrated.theme, 'light')
  assert.deepEqual(migrated.appliedSeeds, [EPADS_SEED_ID])
  assert.equal(countTargetDone(migrated.attempts), 26)
  assert.deepEqual(datesOf(migrated.attempts, 'ecg').sort(), datesOf(baselineAttempts(), 'ecg').sort())
  assert.deepEqual(datesOf(migrated.attempts, 'other-apgar'), datesOf(baselineAttempts(), 'other-apgar'))

  const second = applyPendingSeeds(migrated)
  assert.equal(second.changed, false)
  assert.equal(countTargetDone(second.attempts), 26)
  assert.equal(countSkillDone(second.attempts, 'venepuncture'), 4)
  assert.equal(countSkillDone(second.attempts, 'iv-cannulation'), 3)
})

test('does not double-add an attempt already present for the same skill and date', () => {
  const attempts = snapshotAttempts()
  attempts.ecg[2] = { done: true, date: '2026-11-25', supervisor: 'Nurse' }
  const migrated = applyPendingSeeds({ attempts, appliedSeeds: [] })
  const ecgDates = migrated.attempts.ecg.filter((row) => row.done).map((row) => normalizeDate(row.date))
  assert.equal(ecgDates.filter((d) => d === '2026-11-25').length, 1)
  assert.equal(ecgDates.filter((d) => d === '2026-11-30').length, 1)
  assert.equal(countSkillDone(migrated.attempts, 'ecg'), 4)
})

test('if only one of two same-day attempts exists, add just the missing one', () => {
  const attempts = snapshotAttempts()
  attempts['iv-cannulation'][1] = {
    done: true,
    date: '2026-11-23',
    supervisor: 'Associate (Prof/Consultant)',
  }
  const migrated = applyPendingSeeds({ attempts, appliedSeeds: [] })
  const dates = migrated.attempts['iv-cannulation']
    .filter((row) => row.done)
    .map((row) => normalizeDate(row.date))
  assert.equal(dates.filter((d) => d === '2026-11-23').length, 2)
  assert.equal(countSkillDone(migrated.attempts, 'iv-cannulation'), 3)
})

test('never overwrites a user tick; appends if all slots are already filled', () => {
  const attempts = snapshotAttempts()
  attempts.venepuncture[1] = { done: true, date: '2026-11-20', supervisor: 'Me' }
  attempts.venepuncture[2] = { done: true, date: '2026-11-21', supervisor: 'Me' }
  attempts.venepuncture[3] = { done: true, date: '2026-11-22', supervisor: 'Me' }
  const before = attempts.venepuncture.map((row) => ({ ...row }))
  const migrated = applyPendingSeeds({ attempts, appliedSeeds: [] })
  const rows = migrated.attempts.venepuncture
  // original four ticks preserved
  for (let i = 0; i < 4; i += 1) {
    assert.deepEqual(rows[i], before[i])
  }
  const added = rows.slice(4)
  assert.equal(added.length, 3)
  assert.deepEqual(
    added.map((row) => `${row.date}|${row.supervisor}`).sort(),
    ['2026-11-29|Consultant', '2026-11-29|Consultant', '2026-11-30|Consultant'].sort(),
  )
  assert.equal(countSkillDone(migrated.attempts, 'venepuncture'), 7)
})

test('mergeSeedAttempts does not mutate the input', () => {
  const attempts = snapshotAttempts()
  const snapshot = JSON.stringify(attempts)
  mergeSeedAttempts(attempts, EPADS_ATTEMPTS)
  assert.equal(JSON.stringify(attempts), snapshot)
})

console.log(`\n${passed} tests passed`)
