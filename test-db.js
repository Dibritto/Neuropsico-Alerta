import db from './server/db.js';

async function testConnection() {
  try {
    console.log('Testando conexão com Hostinger...');
    console.log(`Host: ${process.env.DB_HOST}`);
    console.log(`User: ${process.env.DB_USER}`);
    
    const [rows] = await db.query('SELECT 1 + 1 AS result');
    console.log('Conexão bem-sucedida! Resultado da consulta teste:', rows[0].result);
    
    // Mostrando tabelas
    const [tables] = await db.query('SHOW TABLES');
    console.log('Tabelas no banco de dados:');
    tables.forEach(row => {
      console.log(`- ${Object.values(row)[0]}`);
    });

  } catch (error) {
    console.error('Erro na conexão com o banco de dados:', error.message);
  } finally {
    process.exit();
  }
}

testConnection();
