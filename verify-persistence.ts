import mysql from 'mysql2/promise';

async function verifyPersistence() {
  const db = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME
  });

  console.log('--- Teste de Persistência do Perfil ---');

  // 1. Simular a atualização que o servidor faria
  const newCapa = 'https://example.com/capa-nova.jpg';
  const newNome = 'Dra. Andreia Britto';
  
  await db.execute(
    'UPDATE usuarios SET nome = ?, capa = ? WHERE id = 1',
    [newNome, newCapa]
  );
  console.log('Dados atualizados no banco.');

  // 2. Verificar se o banco salvou
  const [rows]: any = await db.execute('SELECT nome, capa FROM usuarios WHERE id = 1');
  console.log('Dados recuperados do banco:', rows[0]);

  if (rows[0].nome === newNome && rows[0].capa === newCapa) {
    console.log('✅ Persistência confirmada com sucesso!');
  } else {
    console.error('❌ Falha na persistência.');
  }

  await db.end();
}

verifyPersistence();
