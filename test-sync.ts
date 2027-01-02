import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'u539840995_neuro',
  };
  const connection = await mysql.createConnection(dbConfig);
  try {
    // 1. Get old name (assuming ID 1 is the admin)
    const [rows]: any = await connection.execute('SELECT nome FROM usuarios WHERE id = ?', [1]);
    const oldName = rows[0].nome;
    const newName = 'Dra. Marina Silva Nova';

    console.log('Old name:', oldName);
    
    // 2. Update products (mock)
    // await connection.execute('UPDATE produtos SET autor_nome = ? WHERE autor_nome = ?', [newName, oldName]);
    
    // 3. Update blog posts (mock)
    // await connection.execute('UPDATE blog_posts SET autor_nome = ? WHERE autor_nome = ?', [newName, oldName]);

    console.log('Would update to:', newName);
  } catch (err) {
    console.error(err);
  }
  await connection.end();
}
run();
