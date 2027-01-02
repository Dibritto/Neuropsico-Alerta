import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import mysql from 'mysql2/promise';
import dns from 'dns/promises';
import net from 'net';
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

// DB Config (suporta DATABASE_URL da Hostinger ou variáveis individuais DB_*)
function buildDbConfig() {
  const baseConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || '',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    connectTimeout: 5000
  };

  const databaseUrl = (process.env.DATABASE_URL || '').trim();
  if (databaseUrl) {
    try {
      const parsed = new URL(databaseUrl);
      const dbName = parsed.pathname.replace(/^\/+/, '');
      return {
        ...baseConfig,
        host: parsed.hostname || baseConfig.host,
        port: parsed.port ? Number(parsed.port) : baseConfig.port,
        user: parsed.username ? decodeURIComponent(parsed.username) : baseConfig.user,
        password: parsed.password ? decodeURIComponent(parsed.password) : baseConfig.password,
        database: dbName ? decodeURIComponent(dbName) : baseConfig.database
      };
    } catch {
      console.warn('DATABASE_URL invalid; falling back to DB_HOST/DB_USER/DB_PASS/DB_NAME.');
    }
  }

  // Force IPv4 IP literal for srv793.hstgr.io to prevent IPv6 access denial in preview container
  return { ...baseConfig, host: '212.85.3.234' };
}

const dbConfig = buildDbConfig();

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

let pool = mysql.createPool(dbConfig);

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
      let userName = envAdminUser;
      if (rows.length > 0) {
        userId = rows[0].id;
        userName = rows[0].nome;
        await db.execute('UPDATE usuarios SET senha_hash = ? WHERE id = ?', [newHash, userId]);
      } else {
        const [ins]: any = await db.execute(
          'INSERT INTO usuarios (nome, usuario, senha_hash, nivel) VALUES (?, ?, ?, ?)',
          [userName, envAdminUser, newHash, 'admin']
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
    return res.json({});
  } catch (err: any) {
    if (isDbConnectionError(err)) {
      isDbConnected = false;
      lastDbError = { code: err.code, message: err.message };
      console.warn(`DB unavailable for /api/site-settings (${err.code}).`);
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
    return res.json({
      id: 1,
      titulo_site: '',
      nome_clinica: '',
      nome_responsavel: '',
      telefone: '',
      whatsapp: '',
      email: '',
      endereco: '',
      instagram: '',
      facebook: '',
      horario_funcionamento: ''
    });
  } catch (err: any) {
    if (isDbConnectionError(err)) {
      isDbConnected = false;
      return res.status(503).json({ error: 'Banco de dados indisponível no momento.' });
    }
    console.error("Failed to get site_settings in SQL:", err.message);
    return res.status(500).json({ error: 'Erro de banco de dados ao obter configurações de administração.' });
  }
});

app.post('/api/admin/site-settings', validateAuth, async (req, res) => {
  const input = req.body || {};
  try {
    const db = await getDb();
    await db.execute(
      `INSERT INTO site_settings (id, titulo_site, nome_clinica, nome_responsavel, telefone, whatsapp, email, endereco, instagram, facebook, horario_funcionamento)
       VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         titulo_site = VALUES(titulo_site),
         nome_clinica = VALUES(nome_clinica),
         nome_responsavel = VALUES(nome_responsavel),
         telefone = VALUES(telefone),
         whatsapp = VALUES(whatsapp),
         email = VALUES(email),
         endereco = VALUES(endereco),
         instagram = VALUES(instagram),
         facebook = VALUES(facebook),
         horario_funcionamento = VALUES(horario_funcionamento)`,
      [
        String(input.titulo_site || '').trim(),
        String(input.nome_clinica || '').trim(),
        String(input.nome_responsavel || '').trim(),
        String(input.telefone || '').trim(),
        String(input.whatsapp || '').trim(),
        String(input.email || '').trim(),
        String(input.endereco || '').trim(),
        String(input.instagram || '').trim(),
        String(input.facebook || '').trim(),
        String(input.horario_funcionamento || '').trim()
      ]
    );
    return res.json({ success: true, msg: 'Configurações do site atualizadas com sucesso!' });
  } catch (err: any) {
    if (isDbConnectionError(err)) {
      isDbConnected = false;
      return res.status(503).json({ error: 'Banco de dados indisponível no momento.' });
    }
    console.error("SQL update site settings failed:", err.message);
    return res.status(500).json({ error: 'Erro de banco de dados ao salvar as configurações.' });
  }
});

// Site Content (CMS sections, Hero images & Design System colors)
const ALLOWED_SITE_CONTENT_SECTIONS = new Set(['hero', 'services', 'about', 'values', 'contact', 'theme']);
const THEME_COLOR_KEYS = ['primary', 'primaryDark', 'secondary', 'accent', 'pageBg', 'surfaceBg', 'headingText', 'bodyText', 'footerBg'];

function isSafeImageSrc(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (trimmed === '') return true;
  if (/^https?:\/\/[^\s"'<>]+$/i.test(trimmed)) return true;
  if (/^\/uploads\/[a-zA-Z0-9._/-]+$/i.test(trimmed)) return true;
  if (/^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) return true;
  return false;
}

function isHexColor(value: unknown): boolean {
  return typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value.trim());
}

app.get('/api/site-content', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!isDbConnected) {
    return res.json({ sections: {} });
  }
  try {
    const db = await getDb();
    const [rows]: any = await db.execute('SELECT section_key, content_json FROM site_content');
    const sections: Record<string, any> = {};
    for (const row of rows || []) {
      if (!ALLOWED_SITE_CONTENT_SECTIONS.has(row.section_key)) continue;
      try {
        sections[row.section_key] = JSON.parse(row.content_json);
      } catch {
        // Skip malformed row gracefully
      }
    }
    return res.json({ sections });
  } catch (err: any) {
    if (isDbConnectionError(err)) {
      isDbConnected = false;
      return res.json({ sections: {} });
    }
    console.error('Failed to load public site_content:', err.message);
    return res.json({ sections: {} });
  }
});

app.get('/api/admin/site-content', validateAuth, async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const db = await getDb();
    const [rows]: any = await db.execute('SELECT section_key, content_json, updated_at FROM site_content');
    const sections: Record<string, any> = {};
    const updatedAt: Record<string, string> = {};
    for (const row of rows || []) {
      if (!ALLOWED_SITE_CONTENT_SECTIONS.has(row.section_key)) continue;
      try {
        sections[row.section_key] = JSON.parse(row.content_json);
        if (row.updated_at) updatedAt[row.section_key] = String(row.updated_at);
      } catch {
        // ignore malformed row
      }
    }
    return res.json({ sections, updatedAt });
  } catch (err: any) {
    if (isDbConnectionError(err)) {
      isDbConnected = false;
      return res.status(503).json({ error: 'Banco de dados indisponível no momento.' });
    }
    console.error('Failed to load admin site_content:', err.message);
    return res.status(500).json({ error: 'Erro de banco de dados ao carregar personalização do site.' });
  }
});

app.post('/api/admin/site-content/:section', validateAuth, async (req, res) => {
  const section = String(req.params.section || '').trim();
  if (!ALLOWED_SITE_CONTENT_SECTIONS.has(section)) {
    return res.status(400).json({ error: 'Seção inválida para personalização.' });
  }
  const payload = req.body?.content;
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return res.status(400).json({ error: 'Dados inválidos enviados para a seção.' });
  }

  if (section === 'theme') {
    const sanitizedTheme: Record<string, string> = {};
    for (const key of THEME_COLOR_KEYS) {
      const val = payload[key];
      if (!isHexColor(val)) {
        return res.status(400).json({ error: `Cor inválida para "${key}". Use o formato hexadecimal #RRGGBB.` });
      }
      sanitizedTheme[key] = val.trim().toLowerCase();
    }
    try {
      const db = await getDb();
      await db.execute(
        `INSERT INTO site_content (section_key, content_json)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE content_json = VALUES(content_json)`,
        [section, JSON.stringify(sanitizedTheme)]
      );
      return res.json({ success: true, section, content: sanitizedTheme, msg: 'Paleta de cores salva com sucesso!' });
    } catch (err: any) {
      if (isDbConnectionError(err)) {
        isDbConnected = false;
        return res.status(503).json({ error: 'Banco de dados indisponível no momento.' });
      }
      console.error('SQL save theme failed:', err.message);
      return res.status(500).json({ error: 'Erro ao salvar paleta de cores no banco de dados.' });
    }
  }

  if (section === 'hero') {
    if (!isSafeImageSrc(payload.mainImage ?? '')) {
      return res.status(400).json({ error: 'Imagem principal inválida. Envie uma imagem JPG/PNG/WebP/GIF ou use uma URL http(s).' });
    }
    if (!isSafeImageSrc(payload.bgImage ?? '')) {
      return res.status(400).json({ error: 'Imagem de fundo inválida. Envie uma imagem JPG/PNG/WebP/GIF ou use uma URL http(s).' });
    }
  }

  const serialized = JSON.stringify(payload);
  if (serialized.length > 15 * 1024 * 1024) {
    return res.status(413).json({ error: 'O conteúdo desta seção excedeu o limite máximo permitido.' });
  }

  try {
    const db = await getDb();
    await db.execute(
      `INSERT INTO site_content (section_key, content_json)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE content_json = VALUES(content_json)`,
      [section, serialized]
    );
    return res.json({ success: true, section, content: payload, msg: 'Seção salva com sucesso!' });
  } catch (err: any) {
    if (isDbConnectionError(err)) {
      isDbConnected = false;
      return res.status(503).json({ error: 'Banco de dados indisponível no momento.' });
    }
    if (err?.code === 'ER_DATA_TOO_LONG' || err?.code === 'ER_NET_PACKET_TOO_LARGE' || /max_allowed_packet|packet too large/i.test(err?.message || '')) {
      return res.status(413).json({ error: 'A imagem enviada é muito grande para o banco de dados. Reduza o tamanho ou use uma URL.' });
    }
    console.error(`SQL save site_content (${section}) failed:`, err.message);
    return res.status(500).json({ error: 'Erro de banco de dados ao salvar o conteúdo da seção.' });
  }
});

app.delete('/api/admin/site-content/:section', validateAuth, async (req, res) => {
  const section = String(req.params.section || '').trim();
  if (!ALLOWED_SITE_CONTENT_SECTIONS.has(section)) {
    return res.status(400).json({ error: 'Seção inválida.' });
  }
  try {
    const db = await getDb();
    await db.execute('DELETE FROM site_content WHERE section_key = ?', [section]);
    return res.json({ success: true, section, msg: 'Seção restaurada para o padrão.' });
  } catch (err: any) {
    if (isDbConnectionError(err)) {
      isDbConnected = false;
      return res.status(503).json({ error: 'Banco de dados indisponível no momento.' });
    }
    console.error(`SQL delete site_content (${section}) failed:`, err.message);
    return res.status(500).json({ error: 'Erro de banco de dados ao restaurar seção.' });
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
    if (requested.includes('..') || !/^[a-zA-Z0-9_.-]+$/.test(requested)) {
      return res.status(400).json({ error: 'Perfil inválido.' });
    }
    res.set('Cache-Control', 'no-store');
    let rows: any = [];

    if (requested === 'admin') {
      const configuredAdmin = (process.env.ADMIN_USER || '').trim();
      if (configuredAdmin) {
        [rows] = await db.execute(
          'SELECT nome, avatar, capa, telefone, bio, especialidade, instagram, linkedin FROM usuarios WHERE usuario = ? LIMIT 1',
          [configuredAdmin]
        );
      }
      if (!rows || !rows[0]) {
        const completenessExpr =
          "((avatar IS NOT NULL AND avatar <> '') + (capa IS NOT NULL AND capa <> '') + (telefone IS NOT NULL AND telefone <> '') + (bio IS NOT NULL AND bio <> '') + (especialidade IS NOT NULL AND especialidade <> '') + (instagram IS NOT NULL AND instagram <> '') + (linkedin IS NOT NULL AND linkedin <> ''))";
        [rows] = await db.execute(
          `SELECT nome, avatar, capa, telefone, bio, especialidade, instagram, linkedin
           FROM usuarios
           WHERE nivel = 'admin'
           ORDER BY ${completenessExpr} DESC, id DESC
           LIMIT 1`
        );
      }
      if (!rows || !rows[0]) {
        const completenessExpr =
          "((avatar IS NOT NULL AND avatar <> '') + (capa IS NOT NULL AND capa <> '') + (telefone IS NOT NULL AND telefone <> '') + (bio IS NOT NULL AND bio <> '') + (especialidade IS NOT NULL AND especialidade <> '') + (instagram IS NOT NULL AND instagram <> '') + (linkedin IS NOT NULL AND linkedin <> ''))";
        [rows] = await db.execute(
          `SELECT nome, avatar, capa, telefone, bio, especialidade, instagram, linkedin
           FROM usuarios
           ORDER BY ${completenessExpr} DESC, id DESC
           LIMIT 1`
        );
      }
    } else {
      [rows] = await db.execute(
        'SELECT nome, avatar, capa, telefone, bio, especialidade, instagram, linkedin FROM usuarios WHERE usuario = ? LIMIT 1',
        [requested]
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
  const userId = Number(req.user?.id);
  if (!Number.isInteger(userId) || userId <= 0) {
    return res.status(401).json({ error: 'Sessão inválida. Faça login novamente.' });
  }

  try {
    const db = await getDb();

    const [oldRows]: any = await db.execute(
      'SELECT id, nome, especialidade FROM usuarios WHERE id = ? LIMIT 1',
      [userId]
    );
    if (!oldRows || oldRows.length === 0) {
      return res.status(404).json({ error: 'Perfil não encontrado no banco de dados.' });
    }
    const oldName = String(oldRows[0].nome || '').trim();
    const oldCargo = String(oldRows[0].especialidade || '').trim();

    if (Object.prototype.hasOwnProperty.call(input, 'nome')) {
      const nextNome = String(input.nome ?? '').trim();
      if (!nextNome) {
        return res.status(400).json({ error: 'O nome completo é obrigatório.' });
      }
    }

    const allowedFields = ['nome', 'avatar', 'capa', 'telefone', 'bio', 'especialidade', 'instagram', 'linkedin'];
    const fields: string[] = [];
    const params: any[] = [];

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(input, field)) {
        let val = input[field] == null ? '' : String(input[field]).trim();
        if ((field === 'avatar' || field === 'capa') && val !== '') {
          if (val.startsWith('uploads/')) {
            val = '/' + val;
          }
          const isAllowedImage = /^data:image\/(jpeg|jpg|png|webp|gif);base64,/i.test(val) || /^https?:\/\//i.test(val) || val.startsWith('/uploads/');
          if (!isAllowedImage) {
            return res.status(400).json({ error: `URL ou formato de imagem inválido para o campo ${field}.` });
          }
        }
        fields.push(`\`${field}\` = ?`);
        params.push(val);
      }
    }

    if (typeof input.password === 'string' && input.password.length > 0) {
      if (input.password.length < 6) {
        return res.status(400).json({ error: 'A nova senha deve ter pelo menos 6 caracteres.' });
      }
      fields.push('`senha_hash` = ?');
      params.push(hashPasswordBcrypt(input.password));
    }

    if (fields.length === 0) {
      return res.status(400).json({ error: 'Nenhum campo para atualizar.' });
    }

    params.push(userId);
    await db.execute(`UPDATE usuarios SET ${fields.join(', ')} WHERE id = ?`, params);

    // Sincroniza autor_nome / autor_cargo somente com os valores reais anteriores do banco (sem impedir o salvamento do perfil)
    try {
      const nextName = Object.prototype.hasOwnProperty.call(input, 'nome') ? String(input.nome ?? '').trim() : oldName;
      const nextCargo = Object.prototype.hasOwnProperty.call(input, 'especialidade') ? String(input.especialidade ?? '').trim() : oldCargo;

      if (nextName && oldName && nextName !== oldName) {
        await db.execute('UPDATE produtos SET autor_nome = ? WHERE autor_nome = ?', [nextName, oldName]);
        await db.execute('UPDATE blog_posts SET autor_nome = ? WHERE autor_nome = ?', [nextName, oldName]);
      }
      if (nextCargo && oldCargo && nextCargo !== oldCargo) {
        await db.execute('UPDATE produtos SET autor_cargo = ? WHERE autor_cargo = ?', [nextCargo, oldCargo]);
        await db.execute('UPDATE blog_posts SET autor_cargo = ? WHERE autor_cargo = ?', [nextCargo, oldCargo]);
      }
    } catch (syncErr: any) {
      console.warn('Author metadata sync skipped:', syncErr?.message);
    }

    const [updatedRows]: any = await db.execute(
      'SELECT id, nome, usuario, avatar, capa, telefone, nivel, bio, especialidade, instagram, linkedin FROM usuarios WHERE id = ? LIMIT 1',
      [userId]
    );

    return res.json({
      success: true,
      msg: 'Perfil atualizado com sucesso!',
      profile: updatedRows[0] || null
    });
  } catch (err: any) {
    if (isDbConnectionError(err)) {
      isDbConnected = false;
      return res.status(503).json({ error: 'Banco de dados indisponível no momento.' });
    }
    if (err?.code === 'ER_DATA_TOO_LONG' || err?.code === 'ER_NET_PACKET_TOO_LARGE' || /max_allowed_packet|packet too large/i.test(err?.message || '')) {
      return res.status(413).json({ error: 'A imagem enviada é muito grande para o banco de dados. Reduza o tamanho da imagem ou use uma URL.' });
    }
    if (err?.code === 'ER_BAD_FIELD_ERROR') {
      return res.status(500).json({ error: 'Coluna ausente na tabela usuarios. Execute o schema.sql atualizado no banco de dados.' });
    }
    console.error("SQL profile update failed:", err.message);
    return res.status(500).json({ error: `Erro de banco de dados ao salvar o perfil (${err?.code || 'ERR'}).` });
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

    await db.execute(`CREATE TABLE IF NOT EXISTS \`site_content\` (
      \`section_key\` VARCHAR(64) PRIMARY KEY,
      \`content_json\` LONGTEXT NOT NULL,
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
    const ensureColumn = async (table: string, column: string, definition: string) => {
      try {
        const [cols]: any = await db.execute(`SHOW COLUMNS FROM \`${table}\` LIKE ?`, [column]);
        if (!cols || cols.length === 0) {
          await db.execute(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${definition}`);
        }
      } catch (e) { /* ignore */ }
    };

    const ensureLongText = async (table: string, column: string, nullable = true) => {
      try {
        const [cols]: any = await db.execute(`SHOW COLUMNS FROM \`${table}\` LIKE ?`, [column]);
        if (cols && cols[0] && !String(cols[0].Type || '').toLowerCase().includes('longtext')) {
          await db.execute(`ALTER TABLE \`${table}\` MODIFY COLUMN \`${column}\` LONGTEXT ${nullable ? 'DEFAULT NULL' : 'NOT NULL'}`);
        }
      } catch (e) { /* ignore */ }
    };

    await ensureColumn('produtos', 'categoria', 'VARCHAR(100) NOT NULL');
    await ensureColumn('blog_posts', 'categoria', 'VARCHAR(150) NOT NULL');

    await ensureColumn('usuarios', 'avatar', 'LONGTEXT DEFAULT NULL');
    await ensureColumn('usuarios', 'capa', 'LONGTEXT DEFAULT NULL');
    await ensureColumn('usuarios', 'telefone', 'VARCHAR(30) DEFAULT NULL');
    await ensureColumn('usuarios', 'nivel', "VARCHAR(20) DEFAULT 'admin'");
    await ensureColumn('usuarios', 'bio', 'TEXT DEFAULT NULL');
    await ensureColumn('usuarios', 'especialidade', 'VARCHAR(150) DEFAULT NULL');
    await ensureColumn('usuarios', 'instagram', 'VARCHAR(150) DEFAULT NULL');
    await ensureColumn('usuarios', 'linkedin', 'VARCHAR(150) DEFAULT NULL');

    await ensureColumn('vendas', 'pedido_id', 'VARCHAR(50) DEFAULT NULL');
    await ensureColumn('vendas', 'produto_id', 'INT DEFAULT NULL');
    await ensureColumn('vendas', 'produto_nome', 'VARCHAR(255) DEFAULT NULL');
    await ensureColumn('vendas', 'produto_titulo', 'VARCHAR(255) DEFAULT NULL');
    await ensureColumn('vendas', 'metodo_pagamento', "VARCHAR(50) DEFAULT 'PIX'");
    await ensureColumn('vendas', 'data_venda', 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP');

    try {
      await db.execute("ALTER TABLE `vendas` MODIFY COLUMN `status` VARCHAR(50) DEFAULT 'Pendente'");
    } catch (e) { /* ignore */ }

    try {
      const [hasRespondida]: any = await db.execute("SHOW COLUMNS FROM `mensagens` LIKE 'respondida'");
      const [hasLida]: any = await db.execute("SHOW COLUMNS FROM `mensagens` LIKE 'lida'");
      if (hasRespondida?.length && !hasLida?.length) {
        await db.execute('ALTER TABLE `mensagens` CHANGE COLUMN `respondida` `lida` TINYINT(1) DEFAULT 0');
      } else if (!hasLida?.length) {
        await db.execute('ALTER TABLE `mensagens` ADD COLUMN `lida` TINYINT(1) DEFAULT 0');
      }
    } catch (e) { /* ignore */ }

    await ensureColumn('site_settings', 'horario_funcionamento', 'VARCHAR(255) DEFAULT NULL');

    await ensureLongText('produtos', 'imagem', false);
    await ensureLongText('blog_posts', 'imagem', false);
    await ensureLongText('usuarios', 'avatar', true);
    await ensureLongText('usuarios', 'capa', true);

    try {
      const [passCol]: any = await db.execute("SHOW COLUMNS FROM `usuarios` LIKE 'senha_hash'");
      const match = String(passCol?.[0]?.Type || '').match(/varchar\((\d+)\)/i);
      if (match && Number(match[1]) < 255) {
        await db.execute('ALTER TABLE `usuarios` MODIFY COLUMN `senha_hash` VARCHAR(255) NOT NULL');
      }
    } catch (e) { /* ignore */ }

    // Seed default admin from environment variables (only when table is empty)
    const [users]: any = await db.execute('SELECT COUNT(*) as count FROM usuarios');
    if (users[0].count === 0) {
      const seedUser = (process.env.ADMIN_USER || '').trim();
      const seedPass = process.env.ADMIN_PASSWORD || '';
      if (seedUser && seedPass) {
        const passHash = hashPasswordBcrypt(seedPass);
        await db.execute(
          'INSERT INTO usuarios (nome, usuario, senha_hash, nivel) VALUES (?, ?, ?, ?)',
          [seedUser, seedUser, passHash, 'admin']
        );
      } else {
        console.warn('No users found in usuarios table. Set ADMIN_USER and ADMIN_PASSWORD to seed an admin account.');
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
    // Defense-in-depth guard against CVE-2026-140097 (__vite-browser-external / __vite-optional-peer-dep injection)
    app.use((req, res, next) => {
      let decoded = req.originalUrl || req.url || '';
      for (let i = 0; i < 3; i++) {
        try {
          const nextDecoded = decodeURIComponent(decoded);
          if (nextDecoded === decoded) break;
          decoded = nextDecoded;
        } catch {
          return res.status(400).send('Bad Request');
        }
      }
      if (
        decoded.includes('__vite-browser-external') ||
        decoded.includes('__vite-optional-peer-dep')
      ) {
        return res.status(403).send('Forbidden');
      }
      next();
    });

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
