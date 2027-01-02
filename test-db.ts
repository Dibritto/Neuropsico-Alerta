import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  const connection = await mysql.createConnection(process.env.DATABASE_URL as string);
  try {
    const [rows] = await connection.execute('DESCRIBE usuarios');
    console.log(rows);
  } catch (err) {
    console.error(err);
  }
  await connection.end();
}
run();
