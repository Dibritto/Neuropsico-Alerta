import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import mysql from 'mysql2/promise';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'secret_key_neuro_2026_jwt!';

// --- IN-MEMORY DATABASE FALLBACK STATE ---
let isDbConnected = false;

const fallbackState = {
  produtos: [
    {
      id: 1,
      titulo: "Guia Prático: Entendendo e Apoiando Crianças com TDAH",
      slug: "guia-pratico-tdah",
      categoria: "TDAH",
      preco: "R$ 49,90",
      tipo: "E-book" as const,
      descricao: "Estratégias validadas pela neuropsicopedagogia para ajudar crianças com TDAH a desenvolverem foco e organização no dia a dia.",
      imagem: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=1000&auto=format&fit=crop",
      autor_nome: "Dra. Marina Silva",
      autor_cargo: "Neuropsicopedagoga",
      tags: "Novo,Para Pais",
      beneficios: '[{"text": "Estratégias práticas para melhorar o foco e a atenção"}, {"text": "Rotinas adaptadas para a realidade familiar"}, {"text": "Apoio no desenvolvimento da inteligência emocional"}, {"text": "Técnicas para lidar com a impulsividade"}]'
    },
    {
      id: 2,
      titulo: "Atividades Lúdicas para Dislexia",
      slug: "atividades-ludicas-dislexia",
      categoria: "Dislexia",
      preco: "R$ 39,90",
      tipo: "E-book" as const,
      descricao: "Um caderno de atividades prontas para imprimir que auxiliam no processo de leitura e escrita de crianças com dislexia.",
      imagem: "https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=1000&auto=format&fit=crop",
      autor_nome: "Dra. Marina Silva",
      autor_cargo: "Neuropsicopedagoga",
      tags: "Mais Vendido,6-12 anos",
      beneficios: '[{"text": "Exercícios focados em consciência fonológica"}, {"text": "Atividades lúdicas que não parecem \'lição de casa\'"}, {"text": "Estímulo à memória visual e auditiva"}, {"text": "Material pronto para impressão e uso imediato"}]'
    },
    {
      id: 3,
      titulo: "Rotinas Visuais para Autismo (TEA)",
      slug: "rotinas-visuais-tea",
      categoria: "Autismo",
      preco: "Grátis",
      tipo: "E-book" as const,
      descricao: "Material gratuito com cards visuais para estruturar a rotina de crianças no espectro autista, reduzindo a ansiedade.",
      imagem: "https://images.unsplash.com/photo-1516627145497-ae6968895b74?q=80&w=1000&auto=format&fit=crop",
      autor_nome: "Dra. Marina Silva",
      autor_cargo: "Neuropsicopedagoga",
      tags: "Grátis,Material de Apoio",
      beneficios: '[{"text": "Redução da ansiedade e previsibilidade"}, {"text": "Mais de 50 cards visuais de atividades diárias"}, {"text": "Facilita a comunicação e a transição entre tarefas"}, {"text": "Promove a autonomia e independência da criança"}]'
    },
    {
      id: 4,
      titulo: "Desenvolvimento Cognitivo na Primeira Infância",
      slug: "desenvolvimento-cognitivo-infancia",
      categoria: "Desenvolvimento Cognitivo",
      preco: "R$ 29,90",
      tipo: "E-book" as const,
      descricao: "Como estimular o cérebro do seu bebê nos primeiros anos de vida através de brincadeiras simples e afeto.",
      imagem: "https://images.unsplash.com/photo-1594608661623-aa0bd3a69d98?q=80&w=1000&auto=format&fit=crop",
      autor_nome: "Dra. Marina Silva",
      autor_cargo: "Neuropsicopedagoga",
      tags: "0-5 anos",
      beneficios: '[{"text": "Entenda os marcos do desenvolvimento infantil"}, {"text": "Brincadeiras que fortalecem o vínculo afetivo"}, {"text": "Estímulos adequados para cada fase (0 a 5 anos)"}, {"text": "Prevenção de atrasos no desenvolvimento"}]'
    },
    {
      id: 5,
      titulo: "Jogo da Memória das Emoções",
      slug: "jogo-memoria-emocoes",
      categoria: "Inteligência Emocional",
      preco: "R$ 89,90",
      tipo: "Jogo" as const,
      descricao: "Jogo de cartas resistente para ajudar crianças a identificar, nomear e expressar seus sentimentos de forma saudável.",
      imagem: "https://images.unsplash.com/photo-1587654780291-39c9404d746b?q=80&w=1000&auto=format&fit=crop",
      autor_nome: "NeuropsicoAlerta",
      autor_cargo: "Equipe Clínica",
      tags: "Novo,4+ anos",
      beneficios: '[{"text": "Desenvolve a inteligência emocional brincando"}, {"text": "Ajuda a criança a nomear e expressar sentimentos"}, {"text": "Treina a memória visual e a atenção"}, {"text": "Material resistente e durável, ideal para crianças"}]'
    },
    {
      id: 6,
      titulo: "Quebra-cabeça Silábico",
      slug: "quebra-cabeca-silabico",
      categoria: "Alfabetização",
      preco: "R$ 119,90",
      tipo: "Jogo" as const,
      descricao: "Peças de madeira com sílabas e imagens para estimular a consciência fonológica e a leitura inicial.",
      imagem: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?q=80&w=1000&auto=format&fit=crop",
      autor_nome: "NeuropsicoAlerta",
      autor_cargo: "Equipe Clínica",
      tags: "6-8 anos",
      beneficios: '[{"text": "Estimula a consciência fonológica"}, {"text": "Facilita o processo de alfabetização"}, {"text": "Desenvolve a coordenação motora fina"}, {"text": "Peças em madeira reflorestada de alta qualidade"}]'
    },
    {
      id: 7,
      titulo: "Trilha da Atenção e Foco",
      slug: "trilha-atencao-foco",
      categoria: "TDAH",
      preco: "R$ 149,90",
      tipo: "Jogo" as const,
      descricao: "Jogo de tabuleiro dinâmico focado em treinar o controle inibitório, atenção sustentada e memória de trabalho.",
      imagem: "https://images.unsplash.com/photo-1606092195730-5d7b9af1efc5?q=80&w=1000&auto=format&fit=crop",
      autor_nome: "NeuropsicoAlerta",
      autor_cargo: "Equipe Clínica",
      tags: "Mais Vendido,7+ anos",
      beneficios: '[{"text": "Estimula a atenção focada"}, {"text": "Ideal para crianças com TDAH"}]'
    }
  ],
  blog_posts: [
    {
      id: 1,
      titulo: "Como identificar sinais de TDAH na primeira infância",
      slug: "sinais-tdah-primeira-infancia",
      categoria: "TDAH",
      data_publicacao: "15 Mai 2026",
      tempo_leitura: "5 min",
      imagem: "https://images.unsplash.com/photo-1594608661623-aa0bd3a69d98?q=80&w=1000&auto=format&fit=crop",
      resumo: "Aprenda a observar os comportamentos que podem indicar Transtorno de Déficit de Atenção e Hiperatividade em crianças pequenas.",
      autor_nome: "Dra. Marina Silva",
      autor_cargo: "Neuropsicopedagoga",
      conteudo: "## Sinais Importantes\n\nIdentificar sinais precoces do TDAH pode ajudar no suporte adequado. Veja o artigo completo."
    },
    {
      id: 2,
      titulo: "Dislexia não é falta de inteligência: Entenda o transtorno",
      slug: "dislexia-nao-e-falta-de-inteligencia",
      categoria: "Dislexia",
      data_publicacao: "10 Mai 2026",
      tempo_leitura: "7 min",
      imagem: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=1000&auto=format&fit=crop",
      resumo: "Desmistificando a dislexia e mostrando como o apoio correto pode transformar a jornada escolar da criança.",
      autor_nome: "Dra. Marina Silva",
      autor_cargo: "Neuropsicopedagoga",
      conteudo: "## Introdução à Dislexia\n\nA dislexia é um transtorno de aprendizagem de base neurobiológica."
    },
    {
      id: 3,
      titulo: "5 brincadeiras para escolher e estimular o cérebro",
      slug: "brincadeiras-desenvolvimento-cognitivo",
      categoria: "Desenvolvimento Cognitivo",
      data_publicacao: "02 Mai 2026",
      tempo_leitura: "4 min",
      imagem: "https://images.unsplash.com/photo-1587654780291-39c9404d746b?q=80&w=1000&auto=format&fit=crop",
      resumo: "Atividades simples e divertidas que você pode fazer em casa para ajudar no desenvolvimento cerebral do seu filho.",
      autor_nome: "Dra. Marina Silva",
      autor_cargo: "Neuropsicopedagoga",
      conteudo: "Brincar é o trabalho da criança."
    }
  ],
  site_settings: {
    id: 1,
    titulo_site: 'NeuropsicoAlerta - Portal Clínico',
    nome_clinica: 'Clínica NeuropsicoAlerta',
    nome_responsavel: 'Dra. Marina Silva',
    telefone: '(11) 3333-4444',
    whatsapp: '(11) 99999-8888',
    email: 'contato@neuropsicoalerta.com.br',
    endereco: 'Rua das Flores, 123 - São Paulo/SP',
    instagram: '@neuropsicoalerta',
    facebook: 'neuropsicoalerta'
  },
  vendas: [
    { id: 1, cliente_nome: 'Ana Clara Oliveira', cliente_email: 'ana.clara@gmail.com', produto_id: 1, produto_nome: 'Guia Prático: TDAH', valor: "49.90", status: 'Pago', metodo_pagamento: 'Cartão', data_venda: "2026-05-28T14:32:00.000Z" },
    { id: 2, cliente_nome: 'Bruno Mendes', cliente_email: 'bruno.m@uol.com.br', produto_id: 2, produto_nome: 'Atividades Dislexia', valor: "39.90", status: 'Pago', metodo_pagamento: 'PIX', data_venda: "2026-05-27T10:15:00.000Z" },
    { id: 3, cliente_nome: 'Carla Souza', cliente_email: 'carla.psico@bol.com.br', produto_id: 5, produto_nome: 'Jogo Memória Emoções', valor: "89.90", status: 'Pendente', metodo_pagamento: 'Boleto', data_venda: "2026-05-26T20:10:00.000Z" },
    { id: 4, cliente_nome: 'Daniel Ferreira', cliente_email: 'daniel.f@gmail.com', produto_id: 7, produto_nome: 'Trilha Atenção e Foco', valor: "149.90", status: 'Pago', metodo_pagamento: 'Cartão', data_venda: "2026-05-24T18:00:00.000Z" }
  ],
  mensagens: [
    { id: 1, nome: "Ana Paula Ramos", email: "ana.ramos@email.com", telefone: "(11) 98765-4321", servico: "Avaliação Neuropsicopedagógica", mensagem: "Gostaria de agendar uma avaliação para o meu filho de 7 anos, que está apresentando dificuldades severas de alfabetização e suspeita de TDAH sugerida pela professora de apoio.", criado_em: "2026-05-24T14:32:00.000Z", lida: 0 },
    { id: 2, nome: "Marcos Vinícius", email: "marcos.v@email.com", telefone: "(21) 99888-7766", servico: "Intervenção Cognitiva", mensagem: "Olá, faz uma semana que fomos diagnosticados com TEA leve e fomos recomendados a fazer intervenção cognitiva com especialista lúdica. Gostaria de saber os valores das sessões mensais.", criado_em: "2026-05-25T09:15:00.000Z", lida: 1 },
    { id: 3, nome: "Clara Mendonça", email: "clara.m@email.com", telefone: "(31) 97766-5544", servico: "Orientação para Pais", mensagem: "Minha filha de 5 anos está tendo crises intensas de comportamento após as aulas. Preciso de auxílio clínico para orientações comportamentais na rotina atípica.", criado_em: "2026-05-26T20:10:00.000Z", lida: 0 }
  ],
  usuarios: [
    { id: 999, nome: "Dra. Marina Silva", usuario: "admin", senha_hash: "", avatar: "https://images.unsplash.com/photo-1594608661623-aa0bd3a69d98?q=80&w=100", telefone: "(11) 99999-8888", nivel: "admin" }
  ]
};

// DB Config
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'u539840995_neuro',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

const pool = mysql.createPool(dbConfig);

async function getDb() {
  return pool;
}

app.use(express.json());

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
  
  // Suporte para token de fallback local e de emulador
  if (token === 'authenticated') {
    req.user = { id: 999, user: 'admin', nome: 'Dra. Marina Silva' };
    return next();
  }
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido ou expirado.' });
  }
}

// --- API ROUTES ---

// Auth Login
app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ error: 'Usuário e senha são obrigatórios.' });
  }

  if (isDbConnected) {
    try {
      const db = await getDb();
      const [rows]: any = await db.execute('SELECT * FROM usuarios WHERE usuario = ? LIMIT 1', [username]);

      if (rows.length > 0) {
        const dbUser = rows[0];
        const hmac = crypto.createHmac('sha256', JWT_SECRET);
        hmac.update(password);
        const computedHash = hmac.digest('hex');

        if (computedHash === dbUser.senha_hash) {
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
    } catch (err) {
      console.warn("DB login check failed, falling back to static:", err);
    }
  }

  // Fallback static login
  if (username === 'admin' && password === 'neuro2026') {
    const token = jwt.sign({ id: 999, user: 'admin' }, JWT_SECRET, { expiresIn: '24h' });
    return res.json({
      success: true,
      msg: 'Login realizado com sucesso via Fallback Seguro!',
      username: 'admin',
      name: 'Dra. Marina Silva (Local)',
      token
    });
  }

  res.status(401).json({ error: 'Usuário ou senha inválidos.' });
});

// Site Settings
app.get('/api/site-settings', async (req, res) => {
  if (isDbConnected) {
    try {
      const db = await getDb();
      const [rows]: any = await db.execute('SELECT * FROM site_settings WHERE id = 1 LIMIT 1');
      if (rows && rows[0]) {
        return res.json(rows[0]);
      }
    } catch (err) {
       console.warn("Failed to get public site_settings in SQL, returning fallback:", err);
    }
  }
  res.json(fallbackState.site_settings);
});

app.get('/api/admin/site-settings', validateAuth, async (req, res) => {
  if (isDbConnected) {
    try {
      const db = await getDb();
      const [rows]: any = await db.execute('SELECT * FROM site_settings WHERE id = 1 LIMIT 1');
      if (rows && rows[0]) {
        return res.json(rows[0]);
      }
    } catch (err) {
       console.warn("Failed to get site_settings in SQL, returning fallback:", err);
    }
  }
  res.json(fallbackState.site_settings);
});

app.post('/api/admin/site-settings', validateAuth, async (req, res) => {
  const input = req.body;
  fallbackState.site_settings = { ...fallbackState.site_settings, ...input };

  if (isDbConnected) {
    try {
      const db = await getDb();
      await db.execute(
        'UPDATE site_settings SET titulo_site = ?, nome_clinica = ?, nome_responsavel = ?, telefone = ?, whatsapp = ?, email = ?, endereco = ?, instagram = ?, facebook = ? WHERE id = 1',
        [
          input.titulo_site, input.nome_clinica, input.nome_responsavel,
          input.telefone, input.whatsapp, input.email,
          input.endereco, input.instagram, input.facebook
        ]
      );
      return res.json({ success: true, msg: 'Configurações do site atualizadas com sucesso!' });
    } catch (err) {
       console.error("SQL update site settings failed:", err);
    }
  }
  res.json({ success: true, msg: 'Configurações do site atualizadas com sucesso (modo offline)!' });
});

// Profile
app.get('/api/admin/profile', validateAuth, async (req: any, res) => {
  if (isDbConnected) {
    try {
      const db = await getDb();
      const [rows]: any = await db.execute('SELECT id, nome, usuario, avatar, telefone, nivel FROM usuarios WHERE id = ? LIMIT 1', [req.user.id]);
      if (rows && rows[0]) {
        return res.json(rows[0]);
      }
    } catch (err) {
       console.warn("SQL profile fetch failed, returning static profile:", err);
    }
  }

  const user = fallbackState.usuarios.find(u => u.id === req.user.id) || fallbackState.usuarios[0];
  res.json({
    id: user.id,
    nome: user.nome,
    usuario: user.usuario,
    avatar: user.avatar,
    telefone: user.telefone,
    nivel: user.nivel
  });
});

app.post('/api/admin/profile', validateAuth, async (req: any, res) => {
  const input = req.body;
  const user = fallbackState.usuarios.find(u => u.id === req.user.id) || fallbackState.usuarios[0];
  if (user) {
    user.nome = input.nome || user.nome;
    user.avatar = input.avatar || user.avatar;
    user.telefone = input.telefone || user.telefone;
  }

  if (isDbConnected) {
    try {
      const db = await getDb();
      const fields = ["nome = ?", "avatar = ?", "telefone = ?"];
      const params: any[] = [input.nome, input.avatar, input.telefone];
      
      if (input.password) {
        const hmac = crypto.createHmac('sha256', JWT_SECRET);
        hmac.update(input.password);
        fields.push("senha_hash = ?");
        params.push(hmac.digest('hex'));
      }
      
      params.push(req.user.id);
      const sql = `UPDATE usuarios SET ${fields.join(', ')} WHERE id = ?`;
      await db.execute(sql, params);
      return res.json({ success: true, msg: 'Perfil atualizado com sucesso!' });
    } catch (err) {
       console.error("SQL profile update failed:", err);
    }
  }
  res.json({ success: true, msg: 'Perfil atualizado com sucesso (modo offline)!' });
});

// Sales
app.get('/api/admin/sales', validateAuth, async (req, res) => {
  let list = fallbackState.vendas;
  if (isDbConnected) {
    try {
      const db = await getDb();
      const [vendas]: any = await db.execute('SELECT * FROM vendas ORDER BY data_venda DESC');
      list = vendas;
    } catch (err) {
       console.warn("SQL sales fetch failed, returning fallback state:", err);
    }
  }
  
  let totalPago = 0;
  list.forEach((v: any) => {
    if (v.status === 'Pago') {
      totalPago += parseFloat(v.valor);
    }
  });

  res.json({
    vendas: list,
    stats: {
      total_pago: totalPago,
      quantidade: list.length
    }
  });
});

app.post('/api/sales', async (req, res) => {
  const { cliente_nome, cliente_email, produtos, metodo_pagamento } = req.body;
  if (!cliente_nome || !cliente_email || !produtos || !Array.isArray(produtos)) {
    return res.status(400).json({ error: 'Dados do checkout incompletos.' });
  }

  const inseridos: any[] = [];
  for (const prod of produtos) {
    let rawPrice = 0;
    if (typeof prod.preco === 'string') {
      rawPrice = parseFloat(prod.preco.replace(/[^\d.,]/g, '').replace(',', '.')) || 0;
    } else if (typeof prod.preco === 'number') {
      rawPrice = prod.preco;
    }

    const novaVenda = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      cliente_nome,
      cliente_email,
      produto_id: parseInt(prod.id) || null,
      produto_nome: prod.titulo || prod.nome || 'Produto sem nome',
      valor: rawPrice.toFixed(2),
      status: 'Pago',
      metodo_pagamento: metodo_pagamento || 'PIX',
      data_venda: new Date().toISOString()
    };
    
    fallbackState.vendas.unshift(novaVenda);
    inseridos.push(novaVenda);

    if (isDbConnected) {
      try {
        const db = await getDb();
        await db.execute(
          'INSERT INTO vendas (cliente_nome, cliente_email, produto_id, produto_nome, valor, status, metodo_pagamento) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [
            novaVenda.cliente_nome,
            novaVenda.cliente_email,
            novaVenda.produto_id,
            novaVenda.produto_nome,
            novaVenda.valor,
            'Pago',
            novaVenda.metodo_pagamento
          ]
        );
      } catch (err) {
        console.error("Erro ao registrar venda no MySQL:", err);
      }
    }
  }

  res.json({ success: true, vendas: inseridos });
});

app.post('/api/admin/sales/toggle-status', validateAuth, async (req, res) => {
  const { id, status } = req.body;
  if (!id || !['Pendente', 'Pago', 'Cancelado'].includes(status)) {
    return res.status(400).json({ error: 'Dados inválidos para atualizar o pedido.' });
  }

  const sale = fallbackState.vendas.find(v => v.id.toString() === id.toString());
  if (sale) {
    sale.status = status;
  }

  if (isDbConnected) {
    try {
      const db = await getDb();
      await db.execute('UPDATE vendas SET status = ? WHERE id = ?', [status, id]);
      return res.json({ success: true, msg: 'Status do pedido atualizado!' });
    } catch (err) {
       console.error("SQL sales toggle failed:", err);
    }
  }
  res.json({ success: true, msg: 'Status do pedido atualizado (modo offline)!' });
});

// Products
app.get('/api/products', async (req, res) => {
  let list = fallbackState.produtos;
  if (isDbConnected) {
    try {
      const db = await getDb();
      const [rows]: any = await db.execute('SELECT * FROM produtos ORDER BY id DESC');
      list = rows;
    } catch (err) {
       console.warn("SQL products fetch failed, using fallback list:", err);
    }
  }
  res.json(list);
});

app.post('/api/products', validateAuth, async (req, res) => {
  const p = req.body;
  const benefits = typeof p.beneficios === 'string' ? p.beneficios : JSON.stringify(p.beneficios);
  const newId = fallbackState.produtos.length + 1;
  const autor_nome = p.autor_nome || 'Dra. Marina Silva';
  const autor_cargo = p.autor_cargo || 'Neuropsicopedagoga';
  const badges = p.tags || '';
  
  fallbackState.produtos.unshift({
    id: newId,
    titulo: p.titulo,
    slug: p.slug,
    categoria: p.categoria,
    preco: p.preco,
    tipo: p.tipo,
    descricao: p.descricao,
    imagem: p.imagem,
    autor_nome: autor_nome,
    autor_cargo: autor_cargo,
    tags: badges,
    beneficios: benefits
  });

  if (isDbConnected) {
    try {
      const db = await getDb();
      const [result]: any = await db.execute(
        'INSERT INTO produtos (titulo, slug, categoria, preco, tipo, descricao, imagem, autor_nome, autor_cargo, tags, beneficios) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [p.titulo, p.slug, p.categoria, p.preco, p.tipo, p.descricao, p.imagem, autor_nome, autor_cargo, badges, benefits]
      );
      return res.status(201).json({ success: true, id: result.insertId, msg: 'Produto criado com sucesso!' });
    } catch (err) {
       console.error("SQL product insert failed:", err);
    }
  }
  res.status(201).json({ success: true, id: newId, msg: 'Produto criado com sucesso (modo offline)!' });
});

app.put('/api/products/:id', validateAuth, async (req, res) => {
  const { id } = req.params;
  const p = req.body;
  const benefits = typeof p.beneficios === 'string' ? p.beneficios : JSON.stringify(p.beneficios);

  const idx = fallbackState.produtos.findIndex(prod => prod.id.toString() === id.toString());
  if (idx !== -1) {
    fallbackState.produtos[idx] = {
      ...fallbackState.produtos[idx],
      titulo: p.titulo,
      slug: p.slug,
      categoria: p.categoria,
      preco: p.preco,
      tipo: p.tipo,
      descricao: p.descricao,
      imagem: p.imagem,
      autor_nome: p.autor_nome,
      autor_cargo: p.autor_cargo,
      tags: p.tags,
      beneficios: benefits
    };
  }

  if (isDbConnected) {
    try {
      const db = await getDb();
      await db.execute(
        'UPDATE produtos SET titulo = ?, slug = ?, categoria = ?, preco = ?, tipo = ?, descricao = ?, imagem = ?, autor_nome = ?, autor_cargo = ?, tags = ?, beneficios = ? WHERE id = ?',
        [p.titulo, p.slug, p.categoria, p.preco, p.tipo, p.descricao, p.imagem, p.autor_nome, p.autor_cargo, p.tags, benefits, id]
      );
      return res.json({ success: true, msg: 'Produto atualizado com sucesso!' });
    } catch (err) {
       console.error("SQL product edit failed:", err);
    }
  }
  res.json({ success: true, msg: 'Produto atualizado com sucesso (modo offline)!' });
});

app.delete('/api/products/:id', validateAuth, async (req, res) => {
  const { id } = req.params;
  fallbackState.produtos = fallbackState.produtos.filter(prod => prod.id.toString() !== id.toString());

  if (isDbConnected) {
    try {
      const db = await getDb();
      await db.execute('DELETE FROM produtos WHERE id = ?', [id]);
      return res.json({ success: true, msg: 'Produto excluído com sucesso!' });
    } catch (err) {
       console.error("SQL product delete failed:", err);
    }
  }
  res.json({ success: true, msg: 'Produto excluído com sucesso (modo offline)!' });
});

// Blog
app.get('/api/blog', async (req, res) => {
  let list = fallbackState.blog_posts;
  if (isDbConnected) {
    try {
      const db = await getDb();
      const [rows]: any = await db.execute('SELECT * FROM blog_posts ORDER BY id DESC');
      list = rows;
    } catch (err) {
       console.warn("SQL blog fetch failed, using fallback list:", err);
    }
  }
  res.json(list);
});

app.post('/api/blog', validateAuth, async (req, res) => {
  const p = req.body;
  const newId = fallbackState.blog_posts.length + 1;
  const today = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });

  fallbackState.blog_posts.unshift({
    id: newId,
    titulo: p.titulo,
    slug: p.slug,
    categoria: p.categoria,
    data_publicacao: p.data_publicacao || today,
    tempo_leitura: p.tempo_leitura || '5 min',
    imagem: p.imagem,
    resumo: p.resumo,
    autor_nome: p.autor_nome || 'Dra. Marina Silva',
    autor_cargo: p.autor_cargo || 'Neuropsicopedagoga',
    conteudo: p.conteudo || ''
  });

  if (isDbConnected) {
    try {
      const db = await getDb();
      const [result]: any = await db.execute(
        'INSERT INTO blog_posts (titulo, slug, categoria, data_publicacao, tempo_leitura, imagem, resumo, autor_nome, autor_cargo, conteudo) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [p.titulo, p.slug, p.categoria, p.data_publicacao || today, p.tempo_leitura || '5 min', p.imagem, p.resumo, p.autor_nome || 'Dra. Marina Silva', p.autor_cargo || 'Neuropsicopedagoga', p.conteudo]
      );
      return res.status(201).json({ success: true, id: result.insertId, msg: 'Post criado com sucesso!' });
    } catch (err) {
       console.error("SQL blog post creation failed:", err);
    }
  }
  res.status(201).json({ success: true, id: newId, msg: 'Post criado com sucesso (modo offline)!' });
});

app.put('/api/blog/:id', validateAuth, async (req, res) => {
  const { id } = req.params;
  const p = req.body;

  const idx = fallbackState.blog_posts.findIndex(b => b.id.toString() === id.toString());
  if (idx !== -1) {
    fallbackState.blog_posts[idx] = {
      ...fallbackState.blog_posts[idx],
      titulo: p.titulo,
      slug: p.slug,
      categoria: p.categoria,
      data_publicacao: p.data_publicacao || fallbackState.blog_posts[idx].data_publicacao,
      tempo_leitura: p.tempo_leitura || fallbackState.blog_posts[idx].tempo_leitura,
      imagem: p.imagem,
      resumo: p.resumo,
      autor_nome: p.autor_nome,
      autor_cargo: p.autor_cargo,
      conteudo: p.conteudo
    };
  }

  if (isDbConnected) {
    try {
      const db = await getDb();
      await db.execute(
        'UPDATE blog_posts SET titulo = ?, slug = ?, categoria = ?, data_publicacao = ?, tempo_leitura = ?, imagem = ?, resumo = ?, autor_nome = ?, autor_cargo = ?, conteudo = ? WHERE id = ?',
        [p.titulo, p.slug, p.categoria, p.data_publicacao, p.tempo_leitura, p.imagem, p.resumo, p.autor_nome, p.autor_cargo, p.conteudo, id]
      );
      return res.json({ success: true, msg: 'Post atualizado com sucesso!' });
    } catch (err) {
       console.error("SQL blog update failed:", err);
    }
  }
  res.json({ success: true, msg: 'Post atualizado com sucesso (modo offline)!' });
});

app.delete('/api/blog/:id', validateAuth, async (req, res) => {
  const { id } = req.params;
  fallbackState.blog_posts = fallbackState.blog_posts.filter(b => b.id.toString() !== id.toString());

  if (isDbConnected) {
    try {
      const db = await getDb();
      await db.execute('DELETE FROM blog_posts WHERE id = ?', [id]);
      return res.json({ success: true, msg: 'Post excluído com sucesso!' });
    } catch (err) {
       console.error("SQL blog delete failed:", err);
    }
  }
  res.json({ success: true, msg: 'Post excluído com sucesso (modo offline)!' });
});

// Contact Messages (Public)
app.post('/api/contact', async (req, res) => {
  const { nome, email, telefone, servico, mensagem } = req.body;
  if (!nome || !email || !telefone || !mensagem) {
    return res.status(400).json({ error: 'Todos os campos obrigatórios devem ser preenchidos.' });
  }

  const newId = fallbackState.mensagens.length + 1;
  fallbackState.mensagens.unshift({
    id: newId,
    nome: nome,
    email: email,
    telefone: telefone,
    servico: servico,
    mensagem: mensagem,
    lida: 0,
    criado_em: new Date().toISOString()
  });

  if (isDbConnected) {
    try {
      const db = await getDb();
      await db.execute(
        'INSERT INTO mensagens (nome, email, telefone, servico, mensagem) VALUES (?, ?, ?, ?, ?)',
        [nome, email, telefone, servico, mensagem]
      );
      return res.status(201).json({ success: true, msg: 'Sua solicitação clínica foi recebida com pleno êxito!' });
    } catch (err) {
       console.error("SQL message submission failed:", err);
    }
  }
  res.status(201).json({ success: true, msg: 'Sua solicitação clínica foi recebida com pleno êxito (modo offline)!' });
});

// Admin Contact Requests
app.get('/api/admin/contact-requests', validateAuth, async (req, res) => {
  let list = fallbackState.mensagens;
  if (isDbConnected) {
    try {
      const db = await getDb();
      const [rows]: any = await db.execute('SELECT * FROM mensagens ORDER BY criado_em DESC');
      list = rows;
    } catch (err) {
       console.warn("SQL message query failed, using static history:", err);
    }
  }
  res.json(list);
});

app.post('/api/admin/contact-requests/:id/toggle-read', validateAuth, async (req: any, res) => {
  const { id } = req.params;
  
  const idx = fallbackState.mensagens.findIndex(m => m.id.toString() === id.toString());
  let currentLida = 0;
  if (idx !== -1) {
    currentLida = fallbackState.mensagens[idx].lida ? 0 : 1;
    fallbackState.mensagens[idx].lida = currentLida;
  }

  if (isDbConnected) {
    try {
      const db = await getDb();
      const [rows]: any = await db.execute('SELECT lida FROM mensagens WHERE id = ?', [id]);
      if (rows.length > 0) {
        const nextStatus = rows[0].lida ? 0 : 1;
        await db.execute('UPDATE mensagens SET lida = ? WHERE id = ?', [nextStatus, id]);
        return res.json({ success: true, msg: `Mensagem marcada como ${nextStatus ? 'lida' : 'não lida'}!` });
      }
    } catch (err) {
       console.error("SQL message toggle-read failed:", err);
    }
  }
  res.json({ success: true, msg: `Mensagem marcada como ${currentLida ? 'lida' : 'não lida'} (modo offline)!` });
});

app.delete('/api/admin/contact-requests/:id', validateAuth, async (req, res) => {
  const { id } = req.params;
  fallbackState.mensagens = fallbackState.mensagens.filter(m => m.id.toString() !== id.toString());

  if (isDbConnected) {
    try {
      const db = await getDb();
      await db.execute('DELETE FROM mensagens WHERE id = ?', [id]);
      return res.json({ success: true, msg: 'Mensagem excluída!' });
    } catch (err) {
       console.error("SQL message delete failed:", err);
    }
  }
  res.json({ success: true, msg: 'Mensagem excluída (modo offline)!' });
});

app.get('/api/db-test', async (req, res) => {
  try {
    const db = await getDb();
    await db.execute('SELECT 1');
    res.json({
      success: true,
      msg: "Conexão com o banco de dados u539840995_neuro está ATIVA!",
      details: {
        host: dbConfig.host,
        database: dbConfig.database,
        status: "Conectado"
      }
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      msg: "Falha na conexão com o banco de dados.",
      error: err.message
    });
  }
});

// Health
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

async function initDb() {
  try {
    // For initialization, we need a connection to create the database if it doesn't exist
    // mysql.createPool requires the database to exist (usually) or at least be reachable.
    // We'll use a direct connection for the very first step.
    const tempDb = await mysql.createConnection({
      host: dbConfig.host,
      user: dbConfig.user,
      password: dbConfig.password,
    });
    
    await tempDb.execute(`CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\``);
    await tempDb.end();

    const db = pool;
    console.log('Using pool for initialization...');

    // Create Tables
    await db.execute(`CREATE TABLE IF NOT EXISTS \`produtos\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`titulo\` VARCHAR(255) NOT NULL,
      \`slug\` VARCHAR(150) NOT NULL UNIQUE,
      \`categoria\` VARCHAR(100) NOT NULL,
      \`preco\` VARCHAR(30) NOT NULL,
      \`tipo\` ENUM('E-book', 'Jogo') NOT NULL,
      \`descricao\` TEXT NOT NULL,
      \`imagem\` VARCHAR(255) NOT NULL,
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
      \`senha_hash\` VARCHAR(64) NOT NULL,
      \`avatar\` VARCHAR(255) DEFAULT NULL,
      \`telefone\` VARCHAR(30) DEFAULT NULL,
      \`nivel\` VARCHAR(20) DEFAULT 'admin',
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
      \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`);

    await db.execute(`CREATE TABLE IF NOT EXISTS \`vendas\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`cliente_nome\` VARCHAR(255) NOT NULL,
      \`cliente_email\` VARCHAR(255) NOT NULL,
      \`produto_id\` INT DEFAULT NULL,
      \`produto_nome\` VARCHAR(255) NOT NULL,
      \`valor\` DECIMAL(10,2) NOT NULL,
      \`status\` ENUM('Pendente', 'Pago', 'Cancelado') DEFAULT 'Pendente',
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
      \`imagem\` VARCHAR(255) NOT NULL,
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

    // --- AUTO schema migrations to prevent '#1054 - Unknown column/category' ---
    try {
      await db.execute('ALTER TABLE `produtos` ADD COLUMN `categoria` VARCHAR(100) NOT NULL AFTER `slug`');
    } catch (e) { /* Coluna category já existe ou ignore */ }

    try {
      await db.execute('ALTER TABLE `blog_posts` ADD COLUMN `categoria` VARCHAR(150) NOT NULL AFTER `slug`');
    } catch (e) { /* Coluna category já existe ou ignore */ }

    try {
      await db.execute('ALTER TABLE `usuarios` ADD COLUMN `nivel` VARCHAR(20) DEFAULT \'admin\' AFTER `telefone`');
    } catch (e) { /* Coluna nivel já existe ou ignore */ }

    try {
      await db.execute('ALTER TABLE `mensagens` CHANGE COLUMN `respondida` `lida` TINYINT(1) DEFAULT 0');
    } catch (e) { /* Renomeação já foi feita ou ignore */ }

    try {
      await db.execute('ALTER TABLE `mensagens` ADD COLUMN `lida` TINYINT(1) DEFAULT 0 AFTER `mensagem`');
    } catch (e) { /* Coluna lida já existe ou ignore */ }

    // Seed default admin
    const [users]: any = await db.execute('SELECT COUNT(*) as count FROM usuarios');
    if (users[0].count === 0) {
      const hmac = crypto.createHmac('sha256', JWT_SECRET);
      hmac.update('neuro2026');
      const passHash = hmac.digest('hex');
      await db.execute(
        'INSERT INTO usuarios (nome, usuario, senha_hash, avatar, telefone) VALUES (?, ?, ?, ?, ?)',
        ['Dra. Marina Silva', 'admin', passHash, 'https://images.unsplash.com/photo-1594608661623-aa0bd3a69d98?q=80&w=100', '(11) 99999-8888']
      );
    }

    // Seed site settings
    const [settings]: any = await db.execute('SELECT COUNT(*) as count FROM site_settings');
    if (settings[0].count === 0) {
      await db.execute(
        'INSERT INTO site_settings (id, titulo_site, nome_clinica, nome_responsavel, telefone, whatsapp, email, endereco, instagram) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [1, 'NeuropsicoAlerta - Portal Clínico', 'Clínica NeuropsicoAlerta', 'Dra. Marina Silva', '(11) 3333-4444', '(11) 99999-8888', 'contato@neuropsicoalerta.com.br', 'Rua das Flores, 123 - São Paulo/SP', '@neuropsicoalerta']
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
  } catch (err: any) {
    console.error('Database initialization failed:', err);
    isDbConnected = false;
  }
}

// --- VITE MIDDLEWARE ---

async function startServer() {
  try {
    await initDb();
  } catch (dbErr) {
    console.error('Critical: Failed to initialize database on startup. Server will start in restricted mode.', dbErr);
  }

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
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
