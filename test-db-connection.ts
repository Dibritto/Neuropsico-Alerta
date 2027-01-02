import mysql from 'mysql2/promise';

async function testConnection() {
  console.log('--- Iniciando teste de conexão ---');
  try {
    const db = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASS,
      database: process.env.DB_NAME
    });
    
    // Testa consulta simples
    const [rows] = await db.execute('SELECT 1 as test');
    console.log('✅ Conexão bem-sucedida. Resultado da consulta:', rows);
    
    await db.end();
    console.log('--- Teste concluído com sucesso ---');
  } catch (error) {
    console.error('❌ Falha na conexão:', error);
    process.exit(1);
  }
}

testConnection();
