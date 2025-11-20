const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  password: 'azerty',
  host: 'localhost',
  port: 5432,
  database: 'projet_tse',
});

(async () => {
  const client = await pool.connect();
  try {
    const r = await client.query(`
      SELECT column_name, data_type
      FROM information_schema.columns
      WHERE table_name='groupe'
    `);
    r.rows.forEach(c => console.log(`${c.column_name}: ${c.data_type}`));
  } finally {
    client.release();
    await pool.end();
  }
})();
