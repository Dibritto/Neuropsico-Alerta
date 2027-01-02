import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import mysql from 'mysql2/promise';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HAS_ENV_JWT_SECRET = Boolean(process.env.JWT_SECRET && process.env.JWT_SECRET.trim() !== '');
const JWT_SECRET = HAS_ENV_JWT_SECRET
  ? (process.env.JWT_SECRET as string).trim()
  : crypto.randomBytes(32).toString('hex');

if (!HAS_ENV_JWT_SECRET) {
  console.warn('JWT_SECRET is not set. Using an ephemeral in-memory signing key; set JWT_SECRET in your server environment for persistent sessions.');
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function hashPasswordBcrypt(password: string): string {
  return bcrypt.hashSync(password, 10);
}

function verifyPassword(password: string, storedHash: string): { ok: boolean; needsRehash: boolean } {
  if (!storedHash) return { ok: false, needsRehash: false };
  // Support PHP password_hash ($2y$) and bcryptjs ($2a$/$2b$)
  if (/^\$2[aby]\$/.test(storedHash)) {
    const normalized = storedHash.startsWith('$2y$') ? '$2b$' + storedHash.slice(4) : storedHash;
    return { ok: bcrypt.compareSync(password, normalized), needsRehash: false };
  }
  // Legacy HMAC-SHA256 verification (auto-upgraded to bcrypt on login when JWT_SECRET is set)
  if (HAS_ENV_JWT_SECRET) {
    const legacyHash = crypto.createHmac('sha256', JWT_SECRET).update(password).digest('hex');
    if (safeEqual(storedHash, legacyHash)) {
      return { ok: true, needsRehash: true };
    }
  }
  return { ok: false, needsRehash: false };
}

// --- DATABASE STATE ---
let isDbConnected = false;

// DB Config
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || '',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  connectTimeout: 5000
};

function isDbConnectionError(err: any): boolean {
  const code = err?.code || '';
  return [
    'ER_ACCESS_DENIED_ERROR',
    'ER_DBACCESS_DENIED_ERROR',
    'ER_BAD_DB_ERROR',
    'ECONNREFUSED',
    'ENOTFOUND',
    'ETIMEDOUT',
    'EHOSTUNREACH',
    'PROTOCOL_CONNECTION_LOST'
  ].includes(code);
}

let lastDbError: { code?: string; message?: string } | null = null;

const pool = mysql.createPool(dbConfig);

async function getDb() {
  return pool;
}

app.use(express.json({ limit: '50mb' }));

// Request logging for debugging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Auth Middleware
async function validateAuth(req: any, res: any, next: any) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token de autenticação ausente ou inválido.' });
  }
  const token = authHeader.split(' ')[1];
  
  try {
    const decoded: any = jwt.verify(token, JWT_SECRET);
    console.log('Decoded token:', decoded);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido ou expirado.' });
  }
}

// --- API ROUTES ---

// Auth Login
app.post('/api/auth/login', async (req, res) => {
  const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  
  if (!username || !password) {
    return res.status(400).json({ error: 'Usuário e senha são obrigatórios.' });
  }

  try {
    const db = await getDb();
    const [rows]: any = await db.execute('SELECT * FROM usuarios WHERE usuario = ? LIMIT 1', [username]);

    if (rows.length > 0) {
      const dbUser = rows[0];
      const verification = verifyPassword(password, String(dbUser.senha_hash || ''));
      if (verification.ok) {
        if (verification.needsRehash) {
          await db.execute('UPDATE usuarios SET senha_hash = ? WHERE id = ?', [hashPasswordBcrypt(password), dbUser.id]);
        }
        const token = jwt.sign({ id: dbUser.id, user: dbUser.usuario }, JWT_SECRET, { expiresIn: '24h' });
        return res.json({
          success: true,
          msg: 'Login realizado com sucesso!',
          username: dbUser.usuario,
          name: dbUser.nome,
          token
        });
      }
    }

    // Sync password hash when ADMIN_USER / ADMIN_PASSWORD are explicitly configured in server env
    const envAdminUser = (process.env.ADMIN_USER || '').trim();
    const envAdminPass = process.env.ADMIN_PASSWORD || '';
    if (envAdminUser && envAdminPass && safeEqual(envAdminUser, username) && safeEqual(envAdminPass, password)) {
      const newHash = hashPasswordBcrypt(password);
      let userId: number;
      let userName = 'Dra. Andreia Britto';
      if (rows.length > 0) {
        userId = rows[0].id;
        userName = rows[0].nome;
        await db.execute('UPDATE usuarios SET senha_hash = ? WHERE id = ?', [newHash, userId]);
      } else {
        const [ins]: any = await db.execute(
          'INSERT INTO usuarios (nome, usuario, senha_hash, nivel, especialidade) VALUES (?, ?, ?, ?, ?)',
          [userName, envAdminUser, newHash, 'admin', 'Neuropsicopedagoga']
        );
        userId = ins.insertId;
      }
      const token = jwt.sign({ id: userId, user: envAdminUser }, JWT_SECRET, { expiresIn: '24h' });
      return res.json({
        success: true,
        msg: 'Login realizado com sucesso!',
        username: envAdminUser,
        name: userName,
        token
      });
    }

    if (rows.length > 0) {
      console.warn('Password mismatch for user:', rows[0].usuario);
    }
    return res.status(401).json({ error: 'Usuário ou senha inválidos.' });
  } catch (err: any) {
    if (isDbConnectionError(err)) {
      isDbConnected = false;
      lastDbError = { code: err.code, message: err.message };
      return res.status(503).json({ error: 'Banco de dados indisponível. Verifique as variáveis de ambiente e o acesso ao MySQL.', code: err.code });
    }
    console.error("DB login check failed:", err.message);
    return res.status(500).json({ error: 'Erro interno de banco de dados ao realizar login.' });
  }
});

// Site Settings
app.get('/api/site-settings', async (req, res) => {
  if (!isDbConnected) {
    return res.json({});
  }
  try {
    const db = await getDb();
    const [rows]: any = await db.execute('SELECT * FROM site_settings WHERE id = 1 LIMIT 1');
    if (rows && rows[0]) {
      return res.json(rows[0]);
    }
    // Criação sob demanda para resiliência total contra tabelas vazias
    await db.execute(
      'INSERT IGNORE INTO site_settings (id, titulo_site, nome_clinica, nome_responsavel, telefone, whatsapp, email, endereco, instagram, facebook, horario_funcionamento) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [1, 'NeuropsicoAlerta - Portal Clínico', 'Clínica NeuropsicoAlerta', 'Dra. Marina Silva', '(11) 3333-4444', '(11) 99999-8888', 'contato@neuropsicoalerta.com.br', 'Rua das Flores, 123 - São Paulo/SP', '@neuropsicoalerta', 'facebook.com/neuropsicoalerta', 'Segunda a Sexta: 08:00 às 18:00']
    );
    const [retryRows]: any = await db.execute('SELECT * FROM site_settings WHERE id = 1 LIMIT 1');
    if (retryRows && retryRows[0]) {
      return res.json(retryRows[0]);
    }
    return res.json({});
  } catch (err: any) {
    if (isDbConnectionError(err)) {
      isDbConnected = false;
      lastDbError = { code: err.code, message: err.message };
      console.warn(`DB unavailable for /api/site-settings (${err.code}). Returning empty fallback.`);
      return res.json({});
    }
    console.error("Failed to get public site_settings in SQL:", err.message);
    return res.status(500).json({ error: 'Erro de banco de dados ao obter configurações.' });
  }
});

app.get('/api/admin/site-settings', validateAuth, async (req, res) => {
  try {
    const db = await getDb();
    const [rows]: any = await db.execute('SELECT * FROM site_settings WHERE id = 1 LIMIT 1');
    if (rows && rows[0]) {
      return res.json(rows[0]);
    }
    // Criação sob demanda para resiliência total contra tabelas vazias
    await db.execute(
      'INSERT IGNORE INTO site_settings (id, titulo_site, nome_clinica, nome_responsavel, telefone, whatsapp, email, endereco, instagram, facebook, horario_funcionamento) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [1, 'NeuropsicoAlerta - Portal Clínico', 'Clínica NeuropsicoAlerta', 'Dra. Marina Silva', '(11) 3333-4444', '(11) 99999-8888', 'contato@neuropsicoalerta.com.br', 'Rua das Flores, 123 - São Paulo/SP', '@neuropsicoalerta', 'facebook.com/neuropsicoalerta', 'Segunda a Sexta: 08:00 às 18:00']
    );
    const [retryRows]: any = await db.execute('SELECT * FROM site_settings WHERE id = 1 LIMIT 1');
    if (retryRows && retryRows[0]) {
      return res.json(retryRows[0]);
    }
    return res.status(404).json({ error: 'Configurações do site não encontradas.' });
  } catch (err: any) {
    console.error("Failed to get site_settings in SQL:", err);
    return res.status(500).json({ error: 'Erro de banco de dados ao obter configurações de administração.', details: err.message });
  }
});

app.post('/api/admin/site-settings', validateAuth, async (req, res) => {
  const input = req.body || {};
  try {
    const db = await getDb();
    await db.execute(
      'UPDATE site_settings SET titulo_site = ?, nome_clinica = ?, nome_responsavel = ?, telefone = ?, whatsapp = ?, email = ?, endereco = ?, instagram = ?, facebook = ?, horario_funcionamento = ? WHERE id = 1',
      [
        input.titulo_site || '', input.nome_clinica || '', input.nome_responsavel || '',
        input.telefone || '', input.whatsapp || '', input.email || '',
        input.endereco || '', input.instagram || '', input.facebook || '', input.horario_funcionamento || 'Segunda a Sexta: 08:00 às 18:00'
      ]
    );
    return res.json({ success: true, msg: 'Configurações do site atualizadas com sucesso!' });
  } catch (err: any) {
    console.error("SQL update site settings failed:", err);
    return res.status(500).json({ error: 'Erro de banco de dados ao salvar as configurações.', details: err.message });
  }
});

app.get('/api/admin/profile/diagnostic', validateAuth, async (req: any, res) => {
  try {
    const db = await getDb();
    // Check current database state for the user (excluding password hash)
    const [rows]: any = await db.execute(
      'SELECT id, nome, usuario, avatar, capa, telefone, nivel, bio, especialidade, instagram, linkedin, criado_em FROM usuarios WHERE id = ?',
      [req.user.id]
    );
    
    // Check table structure
    const [columns]: any = await db.execute('SHOW COLUMNS FROM usuarios');
    
    return res.json({
        user_id: req.user.id,
        user_from_token: req.user,
        database_user_record: rows[0] || null,
        table_columns: columns
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Erro de diagnóstico.', details: err.message });
  }
});

// Profile
app.get('/api/admin/profile', validateAuth, async (req: any, res) => {
  try {
    const db = await getDb();
    const [rows]: any = await db.execute('SELECT id, nome, usuario, avatar, capa, telefone, nivel, bio, especialidade, instagram, linkedin FROM usuarios WHERE id = ? LIMIT 1', [req.user.id]);
    if (rows && rows[0]) {
      return res.json(rows[0]);
    }
    return res.status(404).json({ error: 'Usuário não encontrado.' });
  } catch (err: any) {
    console.error("SQL profile fetch failed:", err);
    return res.status(500).json({ error: 'Erro de banco de dados ao buscar dados do perfil.', details: err.message });
  }
});

app.get('/api/profile/:username', async (req, res) => {
  if (!isDbConnected) {
    return res.status(503).json({
      error: 'Serviço temporariamente indisponível.',
      unavailable: true
    });
  }
  try {
    const db = await getDb();
    const requested = req.params.username;
    let [rows]: any = await db.execute(
      'SELECT nome, avatar, capa, telefone, bio, especialidade, instagram, linkedin FROM usuarios WHERE usuario = ? LIMIT 1',
      [requested]
    );
    if ((!rows || !rows[0]) && requested === 'admin') {
      [rows] = await db.execute(
        "SELECT nome, avatar, capa, telefone, bio, especialidade, instagram, linkedin FROM usuarios WHERE nivel = 'admin' ORDER BY id ASC LIMIT 1"
      );
    }
    if (rows && rows[0]) {
      return res.json(rows[0]);
    }
    return res.status(404).json({ error: 'Perfil não encontrado.' });
  } catch (err: any) {
    if (isDbConnectionError(err)) {
      isDbConnected = false;
      lastDbError = { code: err.code, message: err.message };
      console.warn(`DB unavailable for /api/profile/${req.params.username} (${err.code}).`);
      return res.status(503).json({
        error: 'Serviço temporariamente indisponível.',
        unavailable: true
      });
    }
    console.error("SQL public profile fetch failed:", err.message);
    return res.status(500).json({ error: 'Erro de banco de dados ao carregar perfil.' });
  }
});

app.post('/api/admin/profile', validateAuth, async (req: any, res) => {
  const input = req.body || {};
  try {
    const db = await getDb();

    // Get old values for synchronization
    const [oldRows]: any = await db.execute('SELECT nome, especialidade FROM usuarios WHERE id = ?', [req.user.id]);
    const oldName = oldRows[0]?.nome;
    const oldCargo = oldRows[0]?.especialidade;

    const allowedFields = ['nome', 'avatar', 'capa', 'telefone', 'bio', 'especialidade', 'instagram', 'linkedin'];
    const fields: string[] = [];
    const params: any[] = [];

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(input, field)) {
        fields.push(`${field} = ?`);
        params.push(input[field]);
      }
    }
    
    if (typeof input.password === 'string' && input.password.length > 0) {
      fields.push("senha_hash = ?");
      params.push(hashPasswordBcrypt(input.password));
    }
    
    if (fields.length === 0) {
      return res.status(400).json({ error: 'Nenhum campo para atualizar.' });
    }

    params.push(req.user.id);
    const sql = `UPDATE usuarios SET ${fields.join(', ')} WHERE id = ?`;
    
    const [result]: any = await db.execute(sql, params);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Perfil não encontrado para atualização.' });
    }

    // Sync if name or cargo changed
    const oldAuthorNames = ['Dra. Marina Silva', 'NeuropsicoAlerta'];
    const oldAuthorCargos = ['Neuropsicopedagoga', 'Equipe Clínica'];

    if (input.nome && oldName && input.nome !== oldName) {
        for (const name of oldAuthorNames) {
            await db.execute('UPDATE produtos SET autor_nome = ? WHERE autor_nome = ?', [input.nome, name]);
            await db.execute('UPDATE blog_posts SET autor_nome = ? WHERE autor_nome = ?', [input.nome, name]);
        }
    }
    if (input.especialidade && oldCargo && input.especialidade !== oldCargo) {
        for (const cargo of oldAuthorCargos) {
            await db.execute('UPDATE produtos SET autor_cargo = ? WHERE autor_cargo = ?', [input.especialidade, cargo]);
            await db.execute('UPDATE blog_posts SET autor_cargo = ? WHERE autor_cargo = ?', [input.especialidade, cargo]);
        }
    }
    
    return res.json({ success: true, msg: 'Perfil atualizado com sucesso!' });
  } catch (err: any) {
    console.error("SQL profile update failed:", err);
    return res.status(500).json({ error: 'Erro de banco de dados ao salvar o perfil.', details: err.message });
  }
});

// Sales
app.get('/api/admin/sales', validateAuth, async (req, res) => {
  try {
    const db = await getDb();
    const [vendas]: any = await db.execute('SELECT * FROM vendas ORDER BY id DESC');
    
    // Garantir compatibilidade entre campos data_venda/criado_em e produto_nome/produto_titulo
    vendas.forEach((v: any) => {
      if (!v.data_venda && v.criado_em) v.data_venda = v.criado_em;
      if (!v.criado_em && v.data_venda) v.criado_em = v.data_venda;
      if (!v.produto_nome && v.produto_titulo) v.produto_nome = v.produto_titulo;
      if (!v.produto_titulo && v.produto_nome) v.produto_titulo = v.produto_nome;
    });

    let totalPago = 0;
    vendas.forEach((v: any) => {
      if (v.status === 'Pago' || v.status === 'Concluído') {
        totalPago += parseFloat(v.valor);
      }
    });

    return res.json({
      vendas: vendas,
      stats: {
        total_pago: totalPago,
        quantidade: vendas.length
      }
    });
  } catch (err: any) {
    console.error("SQL sales fetch failed:", err);
    return res.status(500).json({ error: 'Erro de banco de dados ao buscar registros de vendas.', details: err.message });
  }
});

app.post('/api/sales', async (req, res) => {
  const { cliente_nome, cliente_email, produtos, metodo_pagamento } = req.body || {};
  if (!cliente_nome || !cliente_email || !Array.isArray(produtos) || produtos.length === 0) {
    return res.status(400).json({ error: 'Dados do pedido incompletos.' });
  }

  const allowedMethods = ['PIX', 'Cartão', 'Boleto', 'A combinar'];
  const paymentMethod = allowedMethods.includes(metodo_pagamento) ? metodo_pagamento : 'A combinar';

  const inseridos: any[] = [];
  try {
    const db = await getDb();
    for (const prod of produtos) {
      const rawId = Number.parseInt(String(prod?.id), 10);
      if (!Number.isInteger(rawId) || rawId <= 0) {
        return res.status(400).json({ error: 'Produto inválido no pedido.' });
      }
      // Look up authoritative price and title on the server (never trust client price)
      const [prodRows]: any = await db.execute('SELECT id, titulo, preco FROM produtos WHERE id = ? LIMIT 1', [rawId]);
      if (!prodRows || prodRows.length === 0) {
        return res.status(404).json({ error: `Produto #${rawId} não encontrado.` });
      }
      const dbProd = prodRows[0];
      const quantity = Math.min(Math.max(Number.parseInt(String(prod?.quantity || 1), 10) || 1, 1), 50);
      const unitPrice = parseFloat(String(dbProd.preco).replace(/[^\d.,]/g, '').replace(',', '.')) || 0;
      const totalPrice = unitPrice * quantity;
      const p_id = `#${Date.now().toString().slice(-4)}${Math.floor(Math.random() * 100)}`;
      
      await db.execute(
        'INSERT INTO vendas (pedido_id, cliente_nome, cliente_email, produto_id, produto_nome, produto_titulo, valor, status, metodo_pagamento) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          p_id,
          String(cliente_nome).trim(),
          String(cliente_email).trim(),
          dbProd.id,
          dbProd.titulo,
          dbProd.titulo,
          totalPrice.toFixed(2),
          'Pendente',
          paymentMethod
        ]
      );

      inseridos.push({
        pedido_id: p_id,
        cliente_nome: String(cliente_nome).trim(),
        cliente_email: String(cliente_email).trim(),
        produto_id: dbProd.id,
        produto_nome: dbProd.titulo,
        valor: totalPrice.toFixed(2),
        status: 'Pendente',
        metodo_pagamento: paymentMethod
      });
    }
    return res.status(201).json({ success: true, vendas: inseridos, msg: 'Pedido registrado como pendente.' });
  } catch (err: any) {
    if (isDbConnectionError(err)) {
      isDbConnected = false;
      return res.status(503).json({ error: 'Banco de dados indisponível no momento. Tente novamente em instantes.' });
    }
    console.error("Erro ao registrar pedido no MySQL:", err.message);
    return res.status(500).json({ error: 'Erro de banco de dados ao registrar o pedido.' });
  }
});

app.post('/api/admin/sales/toggle-status', validateAuth, async (req, res) => {
  const { id, status } = req.body;
  if (!id || !['Pendente', 'Pago', 'Cancelado'].includes(status)) {
    return res.status(400).json({ error: 'Dados inválidos para atualizar o pedido.' });
  }

  try {
    const db = await getDb();
    await db.execute('UPDATE vendas SET status = ? WHERE id = ?', [status, id]);
    return res.json({ success: true, msg: 'Status do pedido atualizado!' });
  } catch (err: any) {
    console.error("SQL sales toggle failed:", err);
    return res.status(500).json({ error: 'Erro de banco de dados ao atualizar o status.', details: err.message });
  }
});

// Products
app.get('/api/products', async (req, res) => {
  if (!isDbConnected) {
    return res.status(503).json({ error: 'Banco de dados indisponível no momento.' });
  }
  try {
    const db = await getDb();
    const [rows]: any = await db.execute('SELECT * FROM produtos ORDER BY id DESC');
    res.json(rows);
  } catch (err: any) {
    if (isDbConnectionError(err)) {
      isDbConnected = false;
      lastDbError = { code: err.code, message: err.message };
      console.warn(`DB unavailable for /api/products (${err.code}).`);
      return res.status(503).json({ error: 'Banco de dados indisponível no momento.' });
    }
    console.error("SQL products fetch failed:", err.message);
    return res.status(500).json({ error: 'Erro de banco de dados ao buscar produtos.' });
  }
});

app.post('/api/products', validateAuth, async (req, res) => {
  const p = req.body || {};
  const titulo = String(p.titulo || '').trim();
  const slug = String(p.slug || '').trim();
  const descricao = String(p.descricao || '').trim();
  if (!titulo || !slug || !descricao) {
    return res.status(400).json({ error: 'Título, slug e descrição do produto são obrigatórios.' });
  }
  const benefits = typeof p.beneficios === 'string' ? p.beneficios : JSON.stringify(Array.isArray(p.beneficios) ? p.beneficios : []);
  const autor_nome = String(p.autor_nome || '').trim();
  const autor_cargo = String(p.autor_cargo || '').trim();
  const badges = typeof p.tags === 'string' ? p.tags.trim() : (Array.isArray(p.tags) ? p.tags.join(',') : '');
  const tipo = p.tipo === 'Jogo' ? 'Jogo' : 'E-book';

  try {
    const db = await getDb();
    const [result]: any = await db.execute(
      'INSERT INTO produtos (titulo, slug, categoria, preco, tipo, descricao, imagem, autor_nome, autor_cargo, tags, beneficios) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [titulo, slug, String(p.categoria || '').trim(), String(p.preco || '').trim(), tipo, descricao, String(p.imagem || '').trim(), autor_nome, autor_cargo, badges, benefits]
    );
    return res.status(201).json({ success: true, id: result.insertId, msg: 'Produto criado com sucesso!' });
  } catch (err: any) {
    if (err?.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Já existe um produto cadastrado com este slug/título.' });
    }
    if (isDbConnectionError(err)) {
      isDbConnected = false;
      return res.status(503).json({ error: 'Banco de dados indisponível no momento.' });
    }
    console.error("SQL product insert failed:", err.message);
    return res.status(500).json({ error: 'Erro de banco de dados ao criar produto.' });
  }
});

app.put('/api/products/:id', validateAuth, async (req, res) => {
  const { id } = req.params;
  const p = req.body || {};
  const titulo = String(p.titulo || '').trim();
  const slug = String(p.slug || '').trim();
  const descricao = String(p.descricao || '').trim();
  if (!titulo || !slug || !descricao) {
    return res.status(400).json({ error: 'Título, slug e descrição do produto são obrigatórios.' });
  }
  const benefits = typeof p.beneficios === 'string' ? p.beneficios : JSON.stringify(Array.isArray(p.beneficios) ? p.beneficios : []);
  const badges = typeof p.tags === 'string' ? p.tags.trim() : (Array.isArray(p.tags) ? p.tags.join(',') : '');
  const tipo = p.tipo === 'Jogo' ? 'Jogo' : 'E-book';

  try {
    const db = await getDb();
    const [result]: any = await db.execute(
      'UPDATE produtos SET titulo = ?, slug = ?, categoria = ?, preco = ?, tipo = ?, descricao = ?, imagem = ?, autor_nome = ?, autor_cargo = ?, tags = ?, beneficios = ? WHERE id = ?',
      [titulo, slug, String(p.categoria || '').trim(), String(p.preco || '').trim(), tipo, descricao, String(p.imagem || '').trim(), String(p.autor_nome || '').trim(), String(p.autor_cargo || '').trim(), badges, benefits, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Produto não encontrado no banco de dados.' });
    }
    return res.json({ success: true, msg: 'Produto atualizado com sucesso!' });
  } catch (err: any) {
    if (err?.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Já existe outro produto usando este slug.' });
    }
    if (isDbConnectionError(err)) {
      isDbConnected = false;
      return res.status(503).json({ error: 'Banco de dados indisponível no momento.' });
    }
    console.error("SQL product edit failed:", err.message);
    return res.status(500).json({ error: 'Erro de banco de dados ao atualizar o produto.' });
  }
});

app.delete('/api/products/:id', validateAuth, async (req, res) => {
  const { id } = req.params;

  try {
    const db = await getDb();
    const [result]: any = await db.execute('DELETE FROM produtos WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Produto não encontrado no banco de dados.' });
    }
    return res.json({ success: true, msg: 'Produto excluído com sucesso!' });
  } catch (err: any) {
    if (isDbConnectionError(err)) {
      isDbConnected = false;
      return res.status(503).json({ error: 'Banco de dados indisponível no momento.' });
    }
    console.error("SQL product delete failed:", err.message);
    return res.status(500).json({ error: 'Erro de banco de dados ao excluir o produto.' });
  }
});

// Blog
app.get('/api/blog', async (req, res) => {
  if (!isDbConnected) {
    return res.status(503).json({ error: 'Banco de dados indisponível no momento.' });
  }
  try {
    const db = await getDb();
    const [rows]: any = await db.execute('SELECT * FROM blog_posts ORDER BY id DESC');
    res.json(rows);
  } catch (err: any) {
    if (isDbConnectionError(err)) {
      isDbConnected = false;
      lastDbError = { code: err.code, message: err.message };
      console.warn(`DB unavailable for /api/blog (${err.code}).`);
      return res.status(503).json({ error: 'Banco de dados indisponível no momento.' });
    }
    console.error("SQL blog fetch failed:", err.message);
    return res.status(500).json({ error: 'Erro de banco de dados ao buscar posts do blog.' });
  }
});

app.post('/api/blog', validateAuth, async (req, res) => {
  const p = req.body || {};
  const titulo = String(p.titulo || '').trim();
  const slug = String(p.slug || '').trim();
  const resumo = String(p.resumo || '').trim();
  if (!titulo || !slug || !resumo) {
    return res.status(400).json({ error: 'Título, slug e resumo do artigo são obrigatórios.' });
  }
  const today = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });

  try {
    const db = await getDb();
    const [result]: any = await db.execute(
      'INSERT INTO blog_posts (titulo, slug, categoria, data_publicacao, tempo_leitura, imagem, resumo, autor_nome, autor_cargo, conteudo) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [titulo, slug, String(p.categoria || '').trim(), String(p.data_publicacao || today).trim(), String(p.tempo_leitura || '5 min').trim(), String(p.imagem || '').trim(), resumo, String(p.autor_nome || '').trim(), String(p.autor_cargo || '').trim(), String(p.conteudo || '')]
    );
    return res.status(201).json({ success: true, id: result.insertId, msg: 'Post criado com sucesso!' });
  } catch (err: any) {
    if (err?.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Já existe um artigo cadastrado com este slug/título.' });
    }
    if (isDbConnectionError(err)) {
      isDbConnected = false;
      return res.status(503).json({ error: 'Banco de dados indisponível no momento.' });
    }
    console.error("SQL blog post creation failed:", err.message);
    return res.status(500).json({ error: 'Erro de banco de dados ao criar post.' });
  }
});

app.put('/api/blog/:id', validateAuth, async (req, res) => {
  const { id } = req.params;
  const p = req.body || {};
  const titulo = String(p.titulo || '').trim();
  const slug = String(p.slug || '').trim();
  const resumo = String(p.resumo || '').trim();
  if (!titulo || !slug || !resumo) {
    return res.status(400).json({ error: 'Título, slug e resumo do artigo são obrigatórios.' });
  }

  try {
    const db = await getDb();
    const [result]: any = await db.execute(
      'UPDATE blog_posts SET titulo = ?, slug = ?, categoria = ?, data_publicacao = ?, tempo_leitura = ?, imagem = ?, resumo = ?, autor_nome = ?, autor_cargo = ?, conteudo = ? WHERE id = ?',
      [titulo, slug, String(p.categoria || '').trim(), String(p.data_publicacao || '').trim(), String(p.tempo_leitura || '5 min').trim(), String(p.imagem || '').trim(), resumo, String(p.autor_nome || '').trim(), String(p.autor_cargo || '').trim(), String(p.conteudo || ''), id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Artigo não encontrado no banco de dados.' });
    }
    return res.json({ success: true, msg: 'Post atualizado com sucesso!' });
  } catch (err: any) {
    if (err?.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Já existe outro artigo usando este slug.' });
    }
    if (isDbConnectionError(err)) {
      isDbConnected = false;
      return res.status(503).json({ error: 'Banco de dados indisponível no momento.' });
    }
    console.error("SQL blog update failed:", err.message);
    return res.status(500).json({ error: 'Erro de banco de dados ao atualizar post.' });
  }
});

app.delete('/api/blog/:id', validateAuth, async (req, res) => {
  const { id } = req.params;

  try {
    const db = await getDb();
    const [result]: any = await db.execute('DELETE FROM blog_posts WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Artigo não encontrado no banco de dados.' });
    }
    return res.json({ success: true, msg: 'Post excluído com sucesso!' });
  } catch (err: any) {
    if (isDbConnectionError(err)) {
      isDbConnected = false;
      return res.status(503).json({ error: 'Banco de dados indisponível no momento.' });
    }
    console.error("SQL blog delete failed:", err.message);
    return res.status(500).json({ error: 'Erro de banco de dados ao excluir post.' });
  }
});

// Contact Messages (Public)
app.post('/api/contact', async (req, res) => {
  const { nome, email, telefone, servico, mensagem } = req.body;
  if (!nome || !email || !telefone || !mensagem) {
    return res.status(400).json({ error: 'Todos os campos obrigatórios devem ser preenchidos.' });
  }

  try {
    const db = await getDb();
    await db.execute(
      'INSERT INTO mensagens (nome, email, telefone, servico, mensagem) VALUES (?, ?, ?, ?, ?)',
      [nome, email, telefone, servico, mensagem]
    );
    return res.status(201).json({ success: true, msg: 'Sua solicitação clínica foi recebida com pleno êxito!' });
  } catch (err: any) {
    console.error("SQL message submission failed:", err);
    return res.status(500).json({ error: 'Erro de banco de dados ao enviar mensagem de contato.', details: err.message });
  }
});

// Admin Contact Requests
app.get('/api/admin/contact-requests', validateAuth, async (req, res) => {
  try {
    const db = await getDb();
    const [rows]: any = await db.execute('SELECT * FROM mensagens ORDER BY criado_em DESC');
    res.json(rows);
  } catch (err: any) {
    console.error("SQL message query failed:", err);
    return res.status(500).json({ error: 'Erro de banco de dados ao buscar mensagens de contato.', details: err.message });
  }
});

app.post('/api/admin/contact-requests/:id/toggle-read', validateAuth, async (req: any, res) => {
  const { id } = req.params;

  try {
    const db = await getDb();
    const [rows]: any = await db.execute('SELECT lida FROM mensagens WHERE id = ?', [id]);
    if (rows.length > 0) {
      const nextStatus = rows[0].lida ? 0 : 1;
      await db.execute('UPDATE mensagens SET lida = ? WHERE id = ?', [nextStatus, id]);
      return res.json({ success: true, msg: `Mensagem marcada como ${nextStatus ? 'lida' : 'não lida'}!` });
    }
    return res.status(404).json({ error: 'Mensagem não encontrada.' });
  } catch (err: any) {
    console.error("SQL message toggle-read failed:", err);
    return res.status(500).json({ error: 'Erro de banco de dados ao atualizar status de leitura.', details: err.message });
  }
});

app.delete('/api/admin/contact-requests/:id', validateAuth, async (req, res) => {
  const { id } = req.params;

  try {
    const db = await getDb();
    await db.execute('DELETE FROM mensagens WHERE id = ?', [id]);
    return res.json({ success: true, msg: 'Mensagem excluída!' });
  } catch (err: any) {
    console.error("SQL message delete failed:", err);
    return res.status(500).json({ error: 'Erro de banco de dados ao excluir mensagem.', details: err.message });
  }
});

// Newsletter (Public)
app.post('/api/newsletter', async (req, res) => {
  const { email } = req.body;
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Por favor, forneça um e-mail válido.' });
  }

  try {
    const db = await getDb();
    try {
      await db.execute('INSERT INTO newsletter (email) VALUES (?)', [email.trim().toLowerCase()]);
      return res.status(201).json({ success: true, msg: 'E-mail cadastrado com sucesso na nossa newsletter!' });
    } catch (insertErr: any) {
      const errCode = (insertErr as any).code;
      if (errCode === 'ER_DUP_ENTRY' || errCode === '23505') {
        return res.json({ success: true, msg: 'Este e-mail já está cadastrado em nossa newsletter!' });
      }
      throw insertErr;
    }
  } catch (err: any) {
    console.error("SQL newsletter subscription failed:", err);
    return res.status(500).json({ error: 'Erro de banco de dados ao salvar assinatura.', details: err.message });
  }
});

// Admin Newsletter
app.get('/api/admin/newsletter', validateAuth, async (req, res) => {
  try {
    const db = await getDb();
    const [rows]: any = await db.execute('SELECT * FROM newsletter ORDER BY criado_em DESC');
    res.json(rows);
  } catch (err: any) {
    console.error("SQL newsletter query failed:", err);
    return res.status(500).json({ error: 'Erro de banco de dados ao buscar inscritos da newsletter.', details: err.message });
  }
});

app.delete('/api/admin/newsletter/:id', validateAuth, async (req, res) => {
  const { id } = req.params;

  try {
    const db = await getDb();
    await db.execute('DELETE FROM newsletter WHERE id = ?', [id]);
    return res.json({ success: true, msg: 'Assinante removido!' });
  } catch (err: any) {
    console.error("SQL newsletter delete failed:", err);
    return res.status(500).json({ error: 'Erro de banco de dados ao excluir assinante.', details: err.message });
  }
});

app.get('/api/db-test', validateAuth, async (req, res) => {
  try {
    const db = await getDb();
    await db.execute('SELECT 1');
    const [tables]: any = await db.query('SHOW TABLES');
    isDbConnected = true;
    lastDbError = null;
    res.json({
      success: true,
      msg: 'Conexão com o banco de dados está ATIVA!',
      details: {
        status: "Conectado",
        engine: "MySQL2 (Node.js)",
        tables_found: tables.length
      }
    });
  } catch (err: any) {
    isDbConnected = false;
    lastDbError = { code: err.code, message: err.message };
    res.status(500).json({
      success: false,
      msg: "Falha na conexão com o banco de dados.",
      code: err.code || null
    });
  }
});

app.get('/api/admin/schema', validateAuth, async (req, res) => {
  try {
    const db = await getDb();
    const [tableRows]: any = await db.query('SHOW TABLES');
    const tables: { name: string; columns: any[] }[] = [];
    for (const row of tableRows) {
      const tblName = String(Object.values(row)[0] || '');
      if (!/^[a-zA-Z0-9_]+$/.test(tblName)) continue;
      const [cols]: any = await db.query(`SHOW COLUMNS FROM \`${tblName}\``);
      tables.push({
        name: tblName,
        columns: (cols || []).map((c: any) => ({
          name: c.Field,
          type: c.Type,
          nullable: c.Null === 'YES',
          key: c.Key || '',
          defaultValue: c.Default,
          extra: c.Extra || ''
        }))
      });
    }
    return res.json({ success: true, tables });
  } catch (err: any) {
    if (isDbConnectionError(err)) {
      isDbConnected = false;
      return res.status(503).json({ error: 'Banco de dados indisponível no momento.' });
    }
    console.error("SQL schema fetch failed:", err.message);
    return res.status(500).json({ error: 'Erro ao consultar estrutura do banco de dados.' });
  }
});

// Health
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    database: isDbConnected ? 'connected' : 'disconnected',
    ...(lastDbError ? { dbErrorCode: lastDbError.code } : {})
  });
});

async function initDb() {
  try {
    const db = pool;
    // Test connection directly against configured database so shared hosts without CREATE DATABASE work.
    await db.execute('SELECT 1');
    console.log('Database connection verified. Checking schema...');

    // Create Tables
    await db.execute(`CREATE TABLE IF NOT EXISTS \`produtos\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`titulo\` VARCHAR(255) NOT NULL,
      \`slug\` VARCHAR(150) NOT NULL UNIQUE,
      \`categoria\` VARCHAR(100) NOT NULL,
      \`preco\` VARCHAR(30) NOT NULL,
      \`tipo\` ENUM('E-book', 'Jogo') NOT NULL,
      \`descricao\` TEXT NOT NULL,
      \`imagem\` LONGTEXT NOT NULL,
      \`autor_nome\` VARCHAR(100) NOT NULL,
      \`autor_cargo\` VARCHAR(100) NOT NULL,
      \`tags\` TEXT DEFAULT NULL,
      \`beneficios\` TEXT DEFAULT NULL,
      \`criado_em\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`);

    await db.execute(`CREATE TABLE IF NOT EXISTS \`usuarios\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`nome\` VARCHAR(100) NOT NULL,
      \`usuario\` VARCHAR(50) NOT NULL UNIQUE,
      \`senha_hash\` VARCHAR(255) NOT NULL,
      \`avatar\` LONGTEXT DEFAULT NULL,
      \`capa\` LONGTEXT DEFAULT NULL,
      \`telefone\` VARCHAR(30) DEFAULT NULL,
      \`nivel\` VARCHAR(20) DEFAULT 'admin',
      \`bio\` TEXT DEFAULT NULL,
      \`especialidade\` VARCHAR(150) DEFAULT NULL,
      \`instagram\` VARCHAR(150) DEFAULT NULL,
      \`linkedin\` VARCHAR(150) DEFAULT NULL,
      \`criado_em\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`);

    await db.execute(`CREATE TABLE IF NOT EXISTS \`site_settings\` (
      \`id\` INT PRIMARY KEY,
      \`titulo_site\` VARCHAR(200) NOT NULL,
      \`nome_clinica\` VARCHAR(200) NOT NULL,
      \`nome_responsavel\` VARCHAR(200) NOT NULL,
      \`telefone\` VARCHAR(50) DEFAULT NULL,
      \`whatsapp\` VARCHAR(50) DEFAULT NULL,
      \`email\` VARCHAR(150) DEFAULT NULL,
      \`endereco\` TEXT DEFAULT NULL,
      \`instagram\` VARCHAR(150) DEFAULT NULL,
      \`facebook\` VARCHAR(150) DEFAULT NULL,
      \`horario_funcionamento\` VARCHAR(255) DEFAULT 'Segunda a Sexta: 08:00 às 18:00',
      \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`);

    await db.execute(`CREATE TABLE IF NOT EXISTS \`vendas\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`pedido_id\` VARCHAR(50) DEFAULT NULL,
      \`cliente_nome\` VARCHAR(255) NOT NULL,
      \`cliente_email\` VARCHAR(255) NOT NULL,
      \`produto_id\` INT DEFAULT NULL,
      \`produto_nome\` VARCHAR(255) NOT NULL,
      \`produto_titulo\` VARCHAR(255) DEFAULT NULL,
      \`valor\` DECIMAL(10,2) NOT NULL,
      \`status\` VARCHAR(50) DEFAULT 'Pendente',
      \`metodo_pagamento\` VARCHAR(50) DEFAULT 'PIX',
      \`data_venda\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`);

    await db.execute(`CREATE TABLE IF NOT EXISTS \`blog_posts\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`titulo\` VARCHAR(255) NOT NULL,
      \`slug\` VARCHAR(150) NOT NULL UNIQUE,
      \`categoria\` VARCHAR(150) NOT NULL,
      \`data_publicacao\` VARCHAR(50) NOT NULL,
      \`tempo_leitura\` VARCHAR(30) NOT NULL,
      \`imagem\` LONGTEXT NOT NULL,
      \`resumo\` TEXT NOT NULL,
      \`autor_nome\` VARCHAR(100) NOT NULL,
      \`autor_cargo\` VARCHAR(100) NOT NULL,
      \`conteudo\` LONGTEXT DEFAULT NULL,
      \`criado_em\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`);

    await db.execute(`CREATE TABLE IF NOT EXISTS \`mensagens\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`nome\` VARCHAR(255) NOT NULL,
      \`email\` VARCHAR(255) NOT NULL,
      \`telefone\` VARCHAR(50) NOT NULL,
      \`servico\` VARCHAR(150) DEFAULT NULL,
      \`mensagem\` TEXT NOT NULL,
      \`lida\` TINYINT(1) DEFAULT 0,
      \`criado_em\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`);

    await db.execute(`CREATE TABLE IF NOT EXISTS \`newsletter\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`email\` VARCHAR(255) NOT NULL UNIQUE,
      \`criado_em\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`);

    // --- AUTO schema migrations to prevent '#1054 - Unknown column/category' ---
    try {
      await db.execute('ALTER TABLE `produtos` ADD COLUMN `categoria` VARCHAR(100) NOT NULL AFTER `slug`');
    } catch (e) { /* Coluna category já existe ou ignore */ }

    try {
      await db.execute('ALTER TABLE `blog_posts` ADD COLUMN `categoria` VARCHAR(150) NOT NULL AFTER `slug`');
    } catch (e) { /* Coluna category já existe ou ignore */ }

    try {
      await db.execute('ALTER TABLE `usuarios` ADD COLUMN `avatar` VARCHAR(255) DEFAULT NULL AFTER `senha_hash`');
    } catch (e) { /* Coluna avatar já existe ou ignore */ }

    try {
      await db.execute('ALTER TABLE `usuarios` ADD COLUMN `telefone` VARCHAR(30) DEFAULT NULL AFTER `avatar`');
    } catch (e) { /* Coluna telefone já existe ou ignore */ }

    try {
      await db.execute('ALTER TABLE `usuarios` ADD COLUMN `capa` VARCHAR(255) DEFAULT NULL AFTER `avatar`');
    } catch (e) { /* ignore */ }

    try {
      await db.execute('ALTER TABLE `usuarios` ADD COLUMN `nivel` VARCHAR(20) DEFAULT \'admin\' AFTER `telefone`');
    } catch (e) { /* Coluna nivel já existe ou ignore */ }

    try {
      await db.execute('ALTER TABLE `usuarios` ADD COLUMN `bio` TEXT DEFAULT NULL AFTER `nivel`');
    } catch (e) { /* ignore */ }

    try {
      await db.execute('ALTER TABLE `usuarios` ADD COLUMN `especialidade` VARCHAR(150) DEFAULT NULL AFTER `bio`');
    } catch (e) { /* ignore */ }

    try {
      await db.execute('ALTER TABLE `usuarios` ADD COLUMN `instagram` VARCHAR(150) DEFAULT NULL AFTER `especialidade`');
    } catch (e) { /* ignore */ }

    try {
      await db.execute('ALTER TABLE `usuarios` ADD COLUMN `linkedin` VARCHAR(150) DEFAULT NULL AFTER `instagram`');
    } catch (e) { /* ignore */ }

    try {
      await db.execute('ALTER TABLE `vendas` ADD COLUMN `pedido_id` VARCHAR(50) DEFAULT NULL AFTER `id`');
    } catch (e) { /* Coluna pedido_id já existe ou ignore */ }

    try {
      await db.execute('ALTER TABLE `vendas` ADD COLUMN `produto_id` INT DEFAULT NULL AFTER `cliente_email`');
    } catch (e) { /* Coluna produto_id já existe ou ignore */ }

    try {
      await db.execute('ALTER TABLE `vendas` ADD COLUMN `produto_nome` VARCHAR(255) DEFAULT NULL AFTER `produto_id`');
    } catch (e) { /* Coluna produto_nome já existe ou ignore */ }

    try {
      await db.execute('ALTER TABLE `vendas` ADD COLUMN `produto_titulo` VARCHAR(255) DEFAULT NULL AFTER `produto_nome`');
    } catch (e) { /* Coluna produto_titulo já existe ou ignore */ }

    try {
      await db.execute('ALTER TABLE `vendas` ADD COLUMN `metodo_pagamento` VARCHAR(50) DEFAULT \'PIX\' AFTER `status`');
    } catch (e) { /* Coluna metodo_pagamento já existe ou ignore */ }

    try {
      await db.execute('ALTER TABLE `vendas` ADD COLUMN `data_venda` TIMESTAMP DEFAULT CURRENT_TIMESTAMP AFTER `metodo_pagamento`');
    } catch (e) { /* Coluna data_venda já existe ou ignore */ }

    try {
      await db.execute('ALTER TABLE `vendas` MODIFY COLUMN `status` VARCHAR(50) DEFAULT \'Pendente\'');
    } catch (e) { /* Alteração de status já efetuada ou ignore */ }

    try {
      await db.execute('ALTER TABLE `mensagens` CHANGE COLUMN `respondida` `lida` TINYINT(1) DEFAULT 0');
    } catch (e) { /* Renomeação já foi feita ou ignore */ }

    try {
      await db.execute('ALTER TABLE `mensagens` ADD COLUMN `lida` TINYINT(1) DEFAULT 0 AFTER `mensagem`');
    } catch (e) { /* Coluna lida já existe ou ignore */ }

    try {
      await db.execute('ALTER TABLE `site_settings` ADD COLUMN `horario_funcionamento` VARCHAR(255) DEFAULT \'Segunda a Sexta: 08:00 às 18:00\' AFTER `facebook`');
    } catch (e) { /* Coluna horario_funcionamento já existe ou ignore */ }

    try {
      await db.execute('ALTER TABLE `produtos` MODIFY COLUMN `imagem` LONGTEXT');
    } catch (e) { /* ignore */ }

    try {
      await db.execute('ALTER TABLE `blog_posts` MODIFY COLUMN `imagem` LONGTEXT');
    } catch (e) { /* ignore */ }

    try {
      await db.execute('ALTER TABLE `usuarios` MODIFY COLUMN `avatar` LONGTEXT');
    } catch (e) { /* ignore */ }

    try {
      await db.execute('ALTER TABLE `usuarios` MODIFY COLUMN `capa` LONGTEXT');
    } catch (e) { /* ignore */ }

    try {
      await db.execute('ALTER TABLE `usuarios` MODIFY COLUMN `senha_hash` VARCHAR(255) NOT NULL');
    } catch (e) { /* ignore */ }

    // Seed default admin from environment variables (only when table is empty)
    const [users]: any = await db.execute('SELECT COUNT(*) as count FROM usuarios');
    if (users[0].count === 0) {
      const seedUser = process.env.ADMIN_USER;
      const seedPass = process.env.ADMIN_PASSWORD;
      if (seedUser && seedPass) {
        const passHash = hashPasswordBcrypt(seedPass);
        await db.execute(
          'INSERT INTO usuarios (nome, usuario, senha_hash, nivel, especialidade) VALUES (?, ?, ?, ?, ?)',
          ['Dra. Andreia Britto', seedUser, passHash, 'admin', 'Neuropsicopedagoga']
        );
      } else {
        console.warn('No users found in usuarios table. Set ADMIN_USER and ADMIN_PASSWORD to seed an admin account.');
      }
    }

    // Seed site settings
    const [settings]: any = await db.execute('SELECT COUNT(*) as count FROM site_settings');
    if (settings[0].count === 0) {
      await db.execute(
        'INSERT INTO site_settings (id, titulo_site, nome_clinica, nome_responsavel, telefone, whatsapp, email, endereco, instagram, facebook, horario_funcionamento) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [1, 'NeuropsicoAlerta - Portal Clínico', 'Clínica NeuropsicoAlerta', 'Dra. Marina Silva', '(11) 3333-4444', '(11) 99999-8888', 'contato@neuropsicoalerta.com.br', 'Rua das Flores, 123 - São Paulo/SP', '@neuropsicoalerta', 'facebook.com/neuropsicoalerta', 'Segunda a Sexta: 08:00 às 18:00']
      );
    }

    // Seed generic sales
    const [salesCount]: any = await db.execute('SELECT COUNT(*) as count FROM vendas');
    if (salesCount[0].count === 0) {
      const sales = [
        ['Ana Clara Oliveira', 'ana.clara@gmail.com', 1, 'Guia Prático: TDAH', 49.90, 'Pago', 'Cartão'],
        ['Bruno Mendes', 'bruno.m@uol.com.br', 2, 'Atividades Dislexia', 39.90, 'Pago', 'PIX'],
        ['Carla Souza', 'carla.psico@bol.com.br', 5, 'Jogo Memória Emoções', 89.90, 'Pendente', 'Boleto'],
        ['Daniel Ferreira', 'daniel.f@gmail.com', 7, 'Trilha Atenção e Foco', 149.90, 'Pago', 'Cartão']
      ];
      for (const s of sales) {
        await db.execute('INSERT INTO vendas (cliente_nome, cliente_email, produto_id, produto_nome, valor, status, metodo_pagamento) VALUES (?, ?, ?, ?, ?, ?, ?)', s);
      }
    }

    console.log('Database schema checked/initialized');
    isDbConnected = true;
    lastDbError = null;
  } catch (err: any) {
    isDbConnected = false;
    lastDbError = { code: err?.code, message: err?.message };
    console.warn(`Database initialization skipped (${err?.code || 'ERR'}): ${err?.message}. Check DB_HOST, DB_USER, DB_PASS, DB_NAME and remote MySQL allowlist.`);
  }
}

// --- VITE MIDDLEWARE ---

async function startServer() {
  try {
    await initDb();
  } catch (dbErr) {
    console.error('Critical: Failed to initialize database on startup. Server will start in restricted mode.', dbErr);
  }

  const distPath = path.join(process.cwd(), 'dist');
  const hasBuiltDist = fs.existsSync(path.join(distPath, 'index.html'));
  const useVite = process.env.NODE_ENV === 'development' || (!hasBuiltDist && process.env.NODE_ENV !== 'production');

  if (useVite) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
