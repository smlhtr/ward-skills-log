import assert from 'node:assert/strict'
import {
  TARGET_SKILLS,
  SNAPSHOT_DATE,
  SNAPSHOT_DONE,
  TARGET_TOTAL,
  BASELINE_DONE,
  BASELINE_LEFT,
  EPADS_SEED_ID,
  EPADS_BP_FIX_ID,
  EPADS_DEC5B_ID,
  EPADS_DEC5C_ID,
  EPADS_ATTEMPTS,
  EPADS_DEC5B_ATTEMPTS,
  EPADS_DEC5C_ATTEMPTS,
  snapshotAttempts,
  baselineAttempts,
  mergeSeedAttempts,
  applyPendingSeeds,
  relocateVitalsToBp,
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

// Recreate the 5 Dec morning first-seed mapping, which put vitals on APGAR.
function firstSeedWrongAttempts() {
  const wrong = EPADS_ATTEMPTS.map((entry) => (
    entry.skillId === 'bp'
      ? { ...entry, skillId: 'other-apgar' }
      : { ...entry }
  ))
  return mergeSeedAttempts(snapshotAttempts(), wrong)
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

test('fresh baseline logs 34 attempts (31 of 56 target slots filled, plus 3 extras)', () => {
  const attempts = baselineAttempts()
  assert.equal(BASELINE_DONE, 34)
  assert.equal(BASELINE_LEFT, 22)
  assert.equal(countTargetDone(attempts), 34)
  assert.equal(EPADS_ATTEMPTS.length, 13)
  assert.equal(EPADS_DEC5B_ATTEMPTS.length, 4)
  assert.equal(EPADS_DEC5C_ATTEMPTS.length, 3)
  assert.equal(countSkillDone(attempts, 'other-apgar'), 0)
  assert.equal(countSkillDone(attempts, 'bp'), 1)
  assert.equal(countSkillDone(attempts, 'iv-drip'), 3)
  assert.equal(countSkillDone(attempts, 'venepuncture'), 6)
  assert.equal(countSkillDone(attempts, 'wound'), 3)
  assert.equal(countSkillDone(attempts, 'suturing'), 1)
  assert.equal(countSkillDone(attempts, 'im'), 3)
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
    '2026-12-05|Consultant',
    '2026-12-05|Consultant',
  ].sort())
  assert.equal(countSkillDone(a, 'venepuncture'), 6)

  assert.deepEqual(datesOf(a, 'im').sort(), [
    `${SNAPSHOT_DATE}|Logged (as of 2 Oct 2026)`,
    '2026-11-29|Consultant',
    '2026-12-05|Medical Officer',
  ].sort())
  assert.equal(countSkillDone(a, 'im'), 3)

  assert.deepEqual(datesOf(a, 'iv-drip').sort(), [
    '2026-11-30|Consultant',
    '2026-12-05|Consultant',
    '2026-12-05|Consultant',
  ].sort())
  assert.equal(countSkillDone(a, 'iv-drip'), 3)


  assert.deepEqual(datesOf(a, 'wound').sort(), [
    `${SNAPSHOT_DATE}|Logged (as of 2 Oct 2026)`,
    '2026-12-02|Associate',
    '2026-12-05|Medical Officer',
  ].sort())
  assert.equal(countSkillDone(a, 'wound'), 3)

  assert.deepEqual(datesOf(a, 'suturing'), ['2026-12-05|Medical Officer'])
  assert.equal(countSkillDone(a, 'suturing'), 1)

  assert.deepEqual(datesOf(a, 'bp'), ['2026-11-29|Consultant'])
  assert.equal(countSkillDone(a, 'other-apgar'), 0)
})

test('skills newly Met on a fresh load include Blood pressure', () => {
  const a = baselineAttempts()
  const newly = ['catheter-f', 'ecg', 'blood-culture', 'venepuncture', 'im', 'bp', 'iv-drip', 'suturing']
  for (const id of newly) {
    const skill = skillById(id)
    assert.ok(countSkillDone(a, id) >= skill.target, `${id} should be met`)
  }
  assert.equal(countSkillDone(a, 'iv-drip'), 3)
  assert.equal(countSkillDone(a, 'venepuncture'), 6)
  assert.equal(countSkillDone(a, 'im'), 3)
  assert.equal(countSkillDone(a, 'suturing'), 1)
  assert.equal(countSkillDone(a, 'catheter-removal'), 2)
  assert.equal(countSkillDone(a, 'iv-cannulation') < skillById('iv-cannulation').target, true)
  assert.equal(countSkillDone(a, 'wound'), 3)
  assert.equal(countSkillDone(a, 'wound') < skillById('wound').target, true)
})

test('defaultState already has all seeds marked applied', () => {
  const state = defaultState()
  assert.deepEqual(state.appliedSeeds, [EPADS_SEED_ID, EPADS_BP_FIX_ID, EPADS_DEC5B_ID, EPADS_DEC5C_ID])
  assert.equal(countTargetDone(state.attempts), 34)
  const again = applyPendingSeeds(state)
  assert.equal(again.changed, false)
  assert.equal(countTargetDone(again.attempts), 34)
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
  assert.deepEqual(migrated.appliedSeeds, [EPADS_SEED_ID, EPADS_BP_FIX_ID, EPADS_DEC5B_ID, EPADS_DEC5C_ID])
  assert.equal(countTargetDone(migrated.attempts), 34)
  assert.deepEqual(datesOf(migrated.attempts, 'ecg').sort(), datesOf(baselineAttempts(), 'ecg').sort())
  assert.deepEqual(datesOf(migrated.attempts, 'bp'), datesOf(baselineAttempts(), 'bp'))
  assert.equal(countSkillDone(migrated.attempts, 'other-apgar'), 0)
  assert.equal(countSkillDone(migrated.attempts, 'iv-drip'), 3)
  assert.equal(countSkillDone(migrated.attempts, 'venepuncture'), 6)
  assert.equal(countSkillDone(migrated.attempts, 'wound'), 3)
  assert.equal(countSkillDone(migrated.attempts, 'suturing'), 1)
  assert.equal(countSkillDone(migrated.attempts, 'im'), 3)

  const second = applyPendingSeeds(migrated)
  assert.equal(second.changed, false)
  assert.equal(countTargetDone(second.attempts), 34)
  assert.equal(countSkillDone(second.attempts, 'venepuncture'), 6)
  assert.equal(countSkillDone(second.attempts, 'iv-cannulation'), 3)
  assert.equal(countSkillDone(second.attempts, 'bp'), 1)
  assert.equal(countSkillDone(second.attempts, 'iv-drip'), 3)
  assert.equal(countSkillDone(second.attempts, 'wound'), 3)
  assert.equal(countSkillDone(second.attempts, 'suturing'), 1)
  assert.equal(countSkillDone(second.attempts, 'im'), 3)
})

test('follow-up moves the wrongly seeded 29 Nov APGAR tick onto Blood pressure', () => {
  const wrong = firstSeedWrongAttempts()
  assert.equal(countSkillDone(wrong, 'other-apgar'), 1)
  assert.equal(countSkillDone(wrong, 'bp'), 0)
  assert.equal(countTargetDone(wrong), 26)
  assert.deepEqual(datesOf(wrong, 'other-apgar'), ['2026-11-29|Consultant'])

  const migrated = applyPendingSeeds({
    theme: 'dark',
    attempts: wrong,
    appliedSeeds: [EPADS_SEED_ID],
  })
  assert.equal(migrated.changed, true)
  assert.deepEqual(migrated.appliedSeeds, [EPADS_SEED_ID, EPADS_BP_FIX_ID, EPADS_DEC5B_ID, EPADS_DEC5C_ID])
  assert.equal(countTargetDone(migrated.attempts), 34)
  assert.deepEqual(datesOf(migrated.attempts, 'bp'), ['2026-11-29|Consultant'])
  assert.equal(countSkillDone(migrated.attempts, 'other-apgar'), 0)
  assert.equal(countSkillDone(migrated.attempts, 'bp'), 1)
  assert.ok(skillById('bp').target <= countSkillDone(migrated.attempts, 'bp'))
  assert.equal(countSkillDone(migrated.attempts, 'iv-drip'), 3)
  assert.equal(countSkillDone(migrated.attempts, 'venepuncture'), 6)
  assert.equal(countSkillDone(migrated.attempts, 'wound'), 3)
  assert.equal(countSkillDone(migrated.attempts, 'suturing'), 1)
  assert.equal(countSkillDone(migrated.attempts, 'im'), 3)

  const again = applyPendingSeeds(migrated)
  assert.equal(again.changed, false)
  assert.equal(countTargetDone(again.attempts), 34)
  assert.equal(countSkillDone(again.attempts, 'other-apgar'), 0)
  assert.equal(countSkillDone(again.attempts, 'bp'), 1)
})

test('follow-up leaves a user APGAR tick on another date and does not overwrite a filled BP slot', () => {
  const wrong = firstSeedWrongAttempts()
  wrong['other-apgar'].push({ done: true, date: '2026-11-20', supervisor: 'Me' })
  wrong.bp[0] = { done: true, date: '2026-11-18', supervisor: 'Me' }

  const migrated = applyPendingSeeds({
    attempts: wrong,
    appliedSeeds: [EPADS_SEED_ID],
  })
  assert.deepEqual(datesOf(migrated.attempts, 'other-apgar'), ['2026-11-20|Me'])
  assert.deepEqual(datesOf(migrated.attempts, 'bp').sort(), [
    '2026-11-18|Me',
    '2026-11-29|Consultant',
  ].sort())
  assert.deepEqual(migrated.attempts.bp[0], { done: true, date: '2026-11-18', supervisor: 'Me' })
})

test('follow-up does not double-add BP if that date is already present', () => {
  const wrong = firstSeedWrongAttempts()
  wrong.bp[0] = { done: true, date: '2026-11-29', supervisor: 'Consultant' }
  const migrated = applyPendingSeeds({
    attempts: wrong,
    appliedSeeds: [EPADS_SEED_ID],
  })
  assert.equal(datesOf(migrated.attempts, 'bp').filter((row) => row.startsWith('2026-11-29|')).length, 1)
  assert.equal(countSkillDone(migrated.attempts, 'bp'), 1)
  assert.equal(countSkillDone(migrated.attempts, 'other-apgar'), 0)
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
  for (let i = 0; i < 4; i += 1) {
    assert.deepEqual(rows[i], before[i])
  }
  const added = rows.slice(4)
  assert.equal(added.length, 5)
  assert.deepEqual(
    added.map((row) => `${row.date}|${row.supervisor}`).sort(),
    [
      '2026-11-29|Consultant',
      '2026-11-29|Consultant',
      '2026-11-30|Consultant',
      '2026-12-05|Consultant',
      '2026-12-05|Consultant',
    ].sort(),
  )
  assert.equal(countSkillDone(migrated.attempts, 'venepuncture'), 9)
})

test('merge and relocate do not mutate the input', () => {
  const attempts = snapshotAttempts()
  const snapshot = JSON.stringify(attempts)
  mergeSeedAttempts(attempts, EPADS_ATTEMPTS)
  relocateVitalsToBp(attempts)
  assert.equal(JSON.stringify(attempts), snapshot)
})

test('5 Dec seed on a phone that already ran the earlier migrations', () => {
  const prior = applyPendingSeeds({
    attempts: snapshotAttempts(),
    appliedSeeds: [],
  }, [
    { id: EPADS_SEED_ID, attempts: EPADS_ATTEMPTS },
    { id: EPADS_BP_FIX_ID, apply: relocateVitalsToBp },
  ])
  assert.equal(countTargetDone(prior.attempts), 27)
  assert.equal(countSkillDone(prior.attempts, 'iv-drip'), 1)
  assert.equal(countSkillDone(prior.attempts, 'venepuncture'), 4)

  const migrated = applyPendingSeeds(prior)
  assert.equal(migrated.changed, true)
  assert.deepEqual(migrated.appliedSeeds, [EPADS_SEED_ID, EPADS_BP_FIX_ID, EPADS_DEC5B_ID, EPADS_DEC5C_ID])
  assert.equal(countTargetDone(migrated.attempts), 34)
  assert.equal(countSkillDone(migrated.attempts, 'iv-drip'), 3)
  assert.ok(countSkillDone(migrated.attempts, 'iv-drip') >= skillById('iv-drip').target)
  assert.equal(countSkillDone(migrated.attempts, 'venepuncture'), 6)
  assert.equal(datesOf(migrated.attempts, 'iv-drip').filter((row) => row.startsWith('2026-12-05|')).length, 2)
  assert.equal(datesOf(migrated.attempts, 'venepuncture').filter((row) => row.startsWith('2026-12-05|')).length, 2)
  assert.equal(countSkillDone(migrated.attempts, 'wound'), 3)
  assert.equal(countSkillDone(migrated.attempts, 'suturing'), 1)
  assert.equal(countSkillDone(migrated.attempts, 'im'), 3)

  const again = applyPendingSeeds(migrated)
  assert.equal(again.changed, false)
  assert.equal(countSkillDone(again.attempts, 'iv-drip'), 3)
  assert.equal(countSkillDone(again.attempts, 'venepuncture'), 6)
  assert.equal(countSkillDone(again.attempts, 'wound'), 3)
  assert.equal(countSkillDone(again.attempts, 'im'), 3)
})

test('dedupes by skill+date+supervisor count, not by date alone', () => {
  const prior = applyPendingSeeds({
    attempts: snapshotAttempts(),
    appliedSeeds: [],
  }, [
    { id: EPADS_SEED_ID, attempts: EPADS_ATTEMPTS },
    { id: EPADS_BP_FIX_ID, apply: relocateVitalsToBp },
  ])
  prior.attempts.venepuncture.push({ done: true, date: '2026-12-05', supervisor: 'Me' })
  const beforeUser = prior.attempts.venepuncture.map((row) => ({ ...row }))

  const migrated = applyPendingSeeds(prior)
  const rows = migrated.attempts.venepuncture
  for (let i = 0; i < beforeUser.length; i += 1) {
    assert.deepEqual(rows[i], beforeUser[i])
  }
  const keys = rows.filter((row) => row.done).map((row) => `${normalizeDate(row.date)}|${row.supervisor}`)
  assert.equal(keys.filter((k) => k === '2026-12-05|Me').length, 1)
  assert.equal(keys.filter((k) => k === '2026-12-05|Consultant').length, 2)
  assert.equal(countSkillDone(migrated.attempts, 'venepuncture'), 7)
})

test('if one of two same-day Consultant attempts already exists, add only the missing one', () => {
  const prior = applyPendingSeeds({
    attempts: snapshotAttempts(),
    appliedSeeds: [],
  }, [
    { id: EPADS_SEED_ID, attempts: EPADS_ATTEMPTS },
    { id: EPADS_BP_FIX_ID, apply: relocateVitalsToBp },
  ])
  prior.attempts['iv-drip'].push({ done: true, date: '2026-12-05', supervisor: 'Consultant' })
  const migrated = applyPendingSeeds(prior)
  const keys = datesOf(migrated.attempts, 'iv-drip')
  assert.equal(keys.filter((k) => k === '2026-12-05|Consultant').length, 2)
  assert.equal(countSkillDone(migrated.attempts, 'iv-drip'), 3)
})

test('afternoon 5 Dec seed on a phone that already ran the morning migrations', () => {
  const prior = applyPendingSeeds({
    attempts: snapshotAttempts(),
    appliedSeeds: [],
  }, [
    { id: EPADS_SEED_ID, attempts: EPADS_ATTEMPTS },
    { id: EPADS_BP_FIX_ID, apply: relocateVitalsToBp },
    { id: EPADS_DEC5B_ID, attempts: EPADS_DEC5B_ATTEMPTS },
  ])
  assert.equal(countTargetDone(prior.attempts), 31)
  assert.equal(countSkillDone(prior.attempts, 'wound'), 2)
  assert.equal(countSkillDone(prior.attempts, 'suturing'), 0)
  assert.equal(countSkillDone(prior.attempts, 'im'), 2)

  const migrated = applyPendingSeeds(prior)
  assert.equal(migrated.changed, true)
  assert.deepEqual(migrated.appliedSeeds, [EPADS_SEED_ID, EPADS_BP_FIX_ID, EPADS_DEC5B_ID, EPADS_DEC5C_ID])
  assert.equal(countTargetDone(migrated.attempts), 34)
  assert.equal(countSkillDone(migrated.attempts, 'wound'), 3)
  assert.equal(countSkillDone(migrated.attempts, 'suturing'), 1)
  assert.ok(countSkillDone(migrated.attempts, 'suturing') >= skillById('suturing').target)
  assert.equal(countSkillDone(migrated.attempts, 'im'), 3)
  assert.ok(countSkillDone(migrated.attempts, 'wound') < skillById('wound').target)
  assert.deepEqual(datesOf(migrated.attempts, 'wound').filter((row) => row.startsWith('2026-12-05|')), [
    '2026-12-05|Medical Officer',
  ])
  assert.deepEqual(datesOf(migrated.attempts, 'suturing'), ['2026-12-05|Medical Officer'])
  assert.equal(datesOf(migrated.attempts, 'im').filter((row) => row === '2026-12-05|Medical Officer').length, 1)

  const again = applyPendingSeeds(migrated)
  assert.equal(again.changed, false)
  assert.equal(countTargetDone(again.attempts), 34)
  assert.equal(countSkillDone(again.attempts, 'wound'), 3)
  assert.equal(countSkillDone(again.attempts, 'suturing'), 1)
  assert.equal(countSkillDone(again.attempts, 'im'), 3)
})

test('afternoon seed does not overwrite a user tick and still adds a different supervisor on the same date', () => {
  const prior = applyPendingSeeds({
    attempts: snapshotAttempts(),
    appliedSeeds: [],
  }, [
    { id: EPADS_SEED_ID, attempts: EPADS_ATTEMPTS },
    { id: EPADS_BP_FIX_ID, apply: relocateVitalsToBp },
    { id: EPADS_DEC5B_ID, attempts: EPADS_DEC5B_ATTEMPTS },
  ])
  prior.attempts.wound.push({ done: true, date: '2026-12-05', supervisor: 'Me' })
  const beforeWoundDone = prior.attempts.wound.filter((row) => row.done).map((row) => ({ ...row }))
  prior.attempts.im.push({ done: true, date: '2026-12-04', supervisor: 'Me' })
  const beforeIm = prior.attempts.im.map((row) => ({ ...row }))

  const migrated = applyPendingSeeds(prior)
  // Existing done ticks, including the user's 5 Dec wound, stay as they were.
  for (const row of beforeWoundDone) {
    assert.ok(
      migrated.attempts.wound.some((got) => (
        got.done === row.done && got.date === row.date && got.supervisor === row.supervisor
      )),
      `missing preserved wound tick ${row.date}|${row.supervisor}`,
    )
  }
  const woundKeys = datesOf(migrated.attempts, 'wound')
  assert.equal(woundKeys.filter((k) => k === '2026-12-05|Me').length, 1)
  assert.equal(woundKeys.filter((k) => k === '2026-12-05|Medical Officer').length, 1)
  const im = migrated.attempts.im
  for (let i = 0; i < beforeIm.length; i += 1) {
    assert.deepEqual(im[i], beforeIm[i])
  }
  assert.equal(datesOf(migrated.attempts, 'im').filter((k) => k === '2026-12-04|Me').length, 1)
  assert.equal(datesOf(migrated.attempts, 'im').filter((k) => k === '2026-12-05|Medical Officer').length, 1)
})

test('afternoon seed does not double-add if that skill+date+supervisor is already present', () => {
  const prior = applyPendingSeeds({
    attempts: snapshotAttempts(),
    appliedSeeds: [],
  }, [
    { id: EPADS_SEED_ID, attempts: EPADS_ATTEMPTS },
    { id: EPADS_BP_FIX_ID, apply: relocateVitalsToBp },
    { id: EPADS_DEC5B_ID, attempts: EPADS_DEC5B_ATTEMPTS },
  ])
  prior.attempts.suturing[0] = { done: true, date: '2026-12-05', supervisor: 'Medical Officer' }
  const migrated = applyPendingSeeds(prior)
  assert.equal(datesOf(migrated.attempts, 'suturing').filter((k) => k === '2026-12-05|Medical Officer').length, 1)
  assert.equal(countSkillDone(migrated.attempts, 'suturing'), 1)
})

console.log(`\n${passed} tests passed`)
