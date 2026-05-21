import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import db from './db.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runMigration() {
  console.log('Iniciando migração do Banco de Dados MySQL...');

  try {
    // Lê o conteúdo do arquivo SQL
    const sqlPath = path.join(__dirname, '../database_schema.sql');
    const sqlContent = fs.readFileSync(sqlPath, 'utf-8');

    console.log(`Executando Script SQL de uma vez...`);
    
    // Executa todo o script em uma única chamada (com multipleStatements habilitado)
    await db.query(sqlContent);

    console.log('✅ Migração concluída com sucesso! Tabelas e dados de teste criados/atualizados.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Erro durante a migração:', error);
    process.exit(1);
  }
}

runMigration();
