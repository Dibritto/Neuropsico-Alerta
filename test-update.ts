import mysql from 'mysql2/promise';
async function testUpdate() {
  const db = await mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME
  });
  try {
    const [result]: any = await db.execute('UPDATE usuarios SET nome = ? WHERE id = ?', ['Dra. Andreia Britto Atualizada', 1]);
    console.log('Update result:', result);
  } catch (err) {
    console.error(err);
  } finally {
    await db.end();
  }
}
testUpdate();
