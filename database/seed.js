const bcrypt = require('bcrypt');
const pool = require('../server/src/config/db');
const { today, reportPeriod } = require('../server/src/utils/dates');
const { slots } = require('../server/src/validators/readings');
async function seed() {
  const hash = await bcrypt.hash('SweetyDemo123!', 12);
  const { rows } = await pool.query(
    'INSERT INTO users(name,email,password_hash) VALUES($1,$2,$3) ON CONFLICT(email) DO NOTHING RETURNING id',
    ['Alex Morgan', 'demo@sweety.local', hash],
  );
  const user =
    rows[0] ||
    (
      await pool.query('SELECT id FROM users WHERE email=$1', [
        'demo@sweety.local',
      ])
    ).rows[0];
  const end = today();
  const start = reportPeriod('monthly', end).start;
  const cursor = new Date(`${start}T00:00:00Z`);
  let index = 0;
  while (cursor.toISOString().slice(0, 10) <= end) {
    const date = cursor.toISOString().slice(0, 10);
    for (const [slotIndex, slot] of Object.keys(slots).entries()) {
      // Today deliberately has two pending slots to demonstrate completion and entry.
      if (date === end && slotIndex > 1) continue;
      const value = 96 + ((index * 7 + slotIndex * 17) % 63);
      await pool.query(
        'INSERT INTO readings(user_id,reading_date,time_slot,glucose_value) VALUES($1,$2,$3,$4) ON CONFLICT(user_id,reading_date,time_slot) DO NOTHING',
        [user.id, date, slot, value],
      );
    }
    index += 1;
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  console.log('Synthetic demo ready: demo@sweety.local / SweetyDemo123!');
  console.log(
    'Existing account credentials and readings are never overwritten.',
  );
}
seed()
  .catch(() => {
    console.error('Demo seed failed. Check your database setup.');
    process.exitCode = 1;
  })
  .finally(() => pool.end());
