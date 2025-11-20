const { query } = require('./middleware/connexion_db');

(async () => {
  const r = await query(`SELECT table_name FROM information_schema.tables WHERE table_schema='public'`);
  r.rows.forEach(t => console.log(t.table_name));
  process.exit(0);
})();
