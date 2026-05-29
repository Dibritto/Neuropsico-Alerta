import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let content = fs.readFileSync(path.join(__dirname, 'database_schema.sql'), 'utf-8');

const replacements = [
  ['title`', 'titulo`'],
  ['category`', 'categoria`'],
  ['price`', 'preco`'],
  ['type`', 'tipo`'],
  ['description`', 'descricao`'],
  ['image`', 'imagem`'],
  ['author_name`', 'autor_nome`'],
  ['author_role`', 'autor_cargo`'],
  ['badges`', 'tags`'],
  ['benefits`', 'beneficios`'],
  ['date`', 'data_publicacao`'],
  ['readTime`', 'tempo_leitura`'],
  ['summary`', 'resumo`']
];

for (const [eng, br] of replacements) {
    // Replace all occurrences of `word` or word` (in case of INSERT queries)
    content = content.split('`' + eng).join('`' + br);
}

fs.writeFileSync(path.join(__dirname, 'database_schema.sql'), content, 'utf-8');
console.log('Fixed database_schema.sql properly.');
