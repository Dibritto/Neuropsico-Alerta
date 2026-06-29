import mysql from 'mysql2/promise';
import crypto from 'crypto';

async function testLogin() {
  const db = await mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME
  });
  try {
    const [rows]: any = await db.execute('SELECT * FROM usuarios LIMIT 5');
    console.log('Users:', rows.map((u: any) => u.usuario));
    
    // Check hash for "Neuro2026" for one of them
    if (rows.length > 0) {
      const user = rows[0];
      const hmac = crypto.createHmac('sha256', process.env.JWT_SECRET || 'secret_key_neuro_2026_jwt!');
      hmac.update('Neuro2026');
      const computedHash = hmac.digest('hex');
      console.log('Computed hash for Neuro2026:', computedHash);
      console.log('DB hash for user', user.usuario, ':', user.senha_hash);
      console.log('Match:', computedHash === user.senha_hash);
    }
  } catch (err) {
    console.error(err);
  } finally {
    await db.end();
  }
}
testLogin();
