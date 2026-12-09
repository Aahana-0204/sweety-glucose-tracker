const bcrypt = require('bcrypt');
const pool = require('../server/src/config/db');
const { today, reportPeriod } = require('../server/src/utils/dates');
const { slots } = require('../server/src/validators/readings');
async function seed(db = pool, end = today()) {
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const hash = await bcrypt.hash('SweetyDemo123!', 12);
    const { rows } = await client.query(
      'INSERT INTO users(name,email,password_hash) VALUES($1,$2,$3) ON CONFLICT(email) DO NOTHING RETURNING id',
      ['Alex Morgan', 'demo@sweety.local', hash],
    );
    if (!rows.length) {
      await client.query('COMMIT');
      return false;
    }
    const user = rows[0];
    const start = reportPeriod('monthly', end).start;
    const cursor = new Date(`${start}T00:00:00Z`);
    let index = 0;
    while (cursor.toISOString().slice(0, 10) <= end) {
      const date = cursor.toISOString().slice(0, 10);
      for (const [slotIndex, slot] of Object.keys(slots).entries()) {
        // Today deliberately has two pending slots to demonstrate completion and entry.
        if (date === end && slotIndex > 1) continue;
        const value = 96 + ((index * 7 + slotIndex * 17) % 63);
        await client.query(
          'INSERT INTO readings(user_id,reading_date,time_slot,glucose_value) VALUES($1,$2,$3,$4) ON CONFLICT(user_id,reading_date,time_slot) DO NOTHING',
          [user.id, date, slot, value],
        );
      }
      index += 1;
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    await client.query('COMMIT');
    return true;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
if (require.main === module) {
  seed()
    .then((created) =>
      console.log(
        created
          ? 'Synthetic demo created: demo@sweety.local / SweetyDemo123!'
          : 'Demo already exists. Saved edits, deletions, and credentials were preserved.',
      ),
    )
    .catch(() => {
      console.error('Demo seed failed. Check your database setup.');
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}
module.exports = seed;
