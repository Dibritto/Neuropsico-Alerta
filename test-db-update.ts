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
    const res = await connection.execute('UPDATE usuarios SET bio = ?, especialidade = ?, instagram = ?, linkedin = ? WHERE usuario = "admin" AND bio IS NULL', [
          'Especialista dedicada ao desenvolvimento cognitivo, emocional e de aprendizagem, com foco em atendimento personalizado e estratégias baseadas em evidências científicas para transformação e desenvolvimento neurológico e educacional de crianças e adolescentes.', 
          'Neuropsicopedagoga',
          'marina_neuro',
          'marina-silva'
        ]);
    console.log(res);
  } catch (err) {
    console.error(err);
  }
  await connection.end();
}
run();
