import mysql from 'mysql2/promise';
async function listAllTables() {
  const db = await mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME
  });
  try {
    const [rows] = await db.query('SELECT table_schema, table_name FROM information_schema.tables');
    console.log(rows);
  } catch (err) {
    console.error(err);
  } finally {
    await db.end();
  }
}
listAllTables();
