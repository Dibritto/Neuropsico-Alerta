import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import jwt from 'jsonwebtoken';
import axios from 'axios';
import nodemailer from 'nodemailer';
import db from './db.js';
import { upload, uploadToCloudinary } from './upload.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_for_dev_only';

// Configuração do Nodemailer (SMTP Hostinger)
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.hostinger.com',
  port: parseInt(process.env.EMAIL_PORT || '465'),
  secure: true, // Use SSL
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// PagSeguro Config
const PAGSEGURO_EMAIL = process.env.PAGSEGURO_EMAIL;
const PAGSEGURO_TOKEN = process.env.PAGSEGURO_TOKEN;
const PAGSEGURO_BASE_URL = process.env.PAGSEGURO_ENV === 'sandbox' 
  ? 'https://ws.sandbox.pagseguro.uol.com.br/v2/checkout' 
  : 'https://ws.pagseguro.uol.com.br/v2/checkout';
const PAGSEGURO_REDIRECT_BASE = process.env.PAGSEGURO_ENV === 'sandbox'
  ? 'https://sandbox.pagseguro.uol.com.br/v2/checkout/payment.html?code='
  : 'https://pagseguro.uol.com.br/v2/checkout/payment.html?code=';

// Middlewares
app.use(cors());
app.use(express.json());

// Middleware de Autenticação JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Acesso negado. Token não fornecido.' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Token inválido ou expirado.' });
    }
    req.user = user;
    next();
  });
};

// ======== ROTAS DA API ======== // Rota de Checkout do PagSeguro
app.post('/api/checkout', async (req, res) => {
  const connection = await db.getConnection();
  try {
    const { items, customer } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'Carrinho vazio.' });
    }

    await connection.beginTransaction();

    // 1. Calcular total e criar o pedido no banco com status 'pending'
    const totalAmount = items.reduce((acc, item) => {
      const price = parseFloat(item.price.replace('R$', '').replace('.', '').replace(',', '.').trim());
      return acc + (price * item.quantity);
    }, 0);

    const [orderResult] = await connection.query(
      'INSERT INTO orders (customer_name, customer_email, total_amount, status) VALUES (?, ?, ?, ?)',
      [customer.name, customer.email, totalAmount, 'pending']
    );
    const orderId = orderResult.insertId;

    // 2. Inserir itens do pedido
    for (const item of items) {
      const price = parseFloat(item.price.replace('R$', '').replace('.', '').replace(',', '.').trim());
      await connection.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, item.id, item.quantity, price]
      );
    }

    // 3. Gerar Checkout no PagSeguro
    const params = new URLSearchParams();
    params.append('email', PAGSEGURO_EMAIL);
    params.append('token', PAGSEGURO_TOKEN);
    params.append('currency', 'BRL');
    params.append('receiverEmail', PAGSEGURO_EMAIL);
    params.append('reference', orderId.toString()); // Usamos o ID do pedido como referência
    
    items.forEach((item, index) => {
      const i = index + 1;
      params.append(`itemId${i}`, item.id);
      params.append(`itemDescription${i}`, item.title);
      const priceVal = parseFloat(item.price.replace('R$', '').replace('.', '').replace(',', '.').trim()).toFixed(2);
      params.append(`itemAmount${i}`, priceVal);
      params.append(`itemQuantity${i}`, item.quantity);
    });

    params.append('senderName', customer.name);
    params.append('senderEmail', customer.email);

    const response = await axios.post(PAGSEGURO_BASE_URL, params.toString(), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=ISO-8859-1'
      }
    });

    await connection.commit();

    const codeMatch = response.data.match(/<code>(.*?)<\/code>/);
    if (codeMatch && codeMatch[1]) {
      const code = codeMatch[1];
      res.json({ success: true, checkoutUrl: `${PAGSEGURO_REDIRECT_BASE}${code}` });
    } else {
      throw new Error('Código de checkout não encontrado na resposta do PagSeguro.');
    }

  } catch (error) {
    await connection.rollback();
    console.error('Erro no Checkout PagSeguro:', error.response?.data || error.message);
    res.status(500).json({ 
      error: 'Erro ao processar checkout com PagSeguro.',
      details: error.response?.data
    });
  } finally {
    connection.release();
  }
});

// Endpoint de Formulário de Contato (Envio de E-mail Real)
app.post('/api/contato', async (req, res) => {
  const { name, email, phone, service, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Nome, e-mail e mensagem são obrigatórios.' });
  }

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: process.env.EMAIL_USER, // A clínica recebe o e-mail
    subject: `Novo Contato: ${name} - ${service || 'Geral'}`,
    html: `
      <h2>Nova Mensagem de Contato - Neuropsico-Alerta</h2>
      <p><strong>Nome:</strong> ${name}</p>
      <p><strong>E-mail:</strong> ${email}</p>
      <p><strong>Telefone:</strong> ${phone || 'Não informado'}</p>
      <p><strong>Serviço de Interesse:</strong> ${service || 'Não informado'}</p>
      <p><strong>Mensagem:</strong></p>
      <div style="padding: 15px; background-color: #f4f4f4; border-radius: 8px;">
        ${message}
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    res.json({ success: true, message: 'Mensagem enviada com sucesso!' });
  } catch (error) {
    console.error('Erro ao enviar e-mail:', error);
    res.status(500).json({ error: 'Falha ao enviar e-mail. Tente novamente mais tarde.' });
  }
});

// Endpoint de Autenticação Administrativa com JWT
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  
  const defaultUser = process.env.ADMIN_USER || 'admin';
  const defaultPass = process.env.ADMIN_PASS || 'neuro2026';

  if (username === defaultUser && password === defaultPass) {
    const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: '8h' });
    res.status(200).json({ success: true, token });
  } else {
    res.status(401).json({ success: false, error: 'Credenciais inválidas' });
  }
});

// Endpoint de Upload de Imagem (Protegido)
app.post('/api/upload', authenticateToken, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhum arquivo enviado.' });
    }
    const result = await uploadToCloudinary(req.file.buffer);
    res.json({ url: result.secure_url, public_id: result.public_id });
  } catch (error) {
    console.error('Erro no upload:', error);
    res.status(500).json({ error: 'Falha no upload da imagem.' });
  }
});

// Endpoint: Todos os produtos (Público)
app.get('/api/produtos', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 100; // Default alto para não quebrar a listagem atual
    const offset = (page - 1) * limit;

    const [rows] = await db.query(`
      SELECT p.*, c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      ORDER BY p.created_at DESC
      LIMIT ? OFFSET ?
    `, [limit, offset]);
    
    const [[{ total }]] = await db.query('SELECT COUNT(*) as total FROM products');
    
    const formattedProducts = rows.map(prod => {
      let badges = [];
      let benefits = [];
      try { badges = typeof prod.badges === 'string' ? JSON.parse(prod.badges) : prod.badges || []; } catch(e) {}
      try { benefits = typeof prod.benefits === 'string' ? JSON.parse(prod.benefits) : prod.benefits || []; } catch(e) {}

      return {
        id: prod.id.toString(),
        slug: prod.slug,
        title: prod.title,
        category: prod.category_name || 'Geral',
        price: prod.price_string,
        type: prod.type,
        description: prod.description,
        image: prod.image_url,
        author: {
          name: prod.author_name,
          role: prod.author_role
        },
        badges: badges,
        benefits: benefits
      };
    });

    res.json({
      data: formattedProducts,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Erro ao buscar produtos:', error);
    res.status(500).json({ error: 'Erro interno DB' });
  }
});

// Endpoint de Criação de Produto (Protegido)
app.post('/api/produtos', authenticateToken, async (req, res) => {
  try {
    const { title, slug, category_id, price_string, type, description, image_url } = req.body;
    const price_decimal = parseFloat((price_string || '0').replace('R$', '').replace('.', '').replace(',', '.').trim()) || 0;

    const query = `
      INSERT INTO products (
        title, slug, category_id, price_string, price_decimal, type, description, image_url, 
        author_name, author_role, badges, benefits
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'NeuropsicoAlerta', 'Equipe Clínica', '["Novo"]', '[]')
    `;

    const [result] = await db.query(query, [
      title, slug || title.toLowerCase().replace(/ /g, '-'), category_id || 1, price_string, price_decimal, type, description, image_url
    ]);

    res.status(201).json({ id: result.insertId, message: 'Produto cadastrado com sucesso!' });
  } catch (error) {
    console.error('Erro ao criar produto:', error);
    res.status(500).json({ error: 'Erro interno DB' });
  }
});

// Endpoint de Edição de Produto (Protegido)
app.put('/api/produtos/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, slug, category_id, price_string, type, description, image_url } = req.body;
    const price_decimal = parseFloat((price_string || '0').replace('R$', '').replace('.', '').replace(',', '.').trim()) || 0;

    const query = `
      UPDATE products 
      SET title = ?, slug = ?, category_id = ?, price_string = ?, price_decimal = ?, type = ?, description = ?, image_url = ?
      WHERE id = ?
    `;

    await db.query(query, [
      title, slug || title.toLowerCase().replace(/ /g, '-'), category_id || 1, price_string, price_decimal, type, description, image_url, id
    ]);

    res.json({ message: 'Produto atualizado com sucesso!' });
  } catch (error) {
    console.error('Erro ao editar produto:', error);
    res.status(500).json({ error: 'Erro interno DB' });
  }
});

// Endpoint de Exclusão de Produto (Protegido)
app.delete('/api/produtos/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM products WHERE id = ?', [id]);
    res.json({ message: 'Produto removido com sucesso!' });
  } catch (error) {
    console.error('Erro ao excluir produto:', error);
    res.status(500).json({ error: 'Erro interno DB' });
  }
});

// Endpoint de Blog (Público)
app.get('/api/blog', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 100;
    const offset = (page - 1) * limit;

    const [rows] = await db.query('SELECT * FROM blog_posts ORDER BY created_at DESC LIMIT ? OFFSET ?', [limit, offset]);
    const [[{ total }]] = await db.query('SELECT COUNT(*) as total FROM blog_posts');

    const formattedPosts = rows.map(post => {
      // author_name pode conter "Dra. Marina Silva | TDAH" — extraímos a categoria
      let authorName = post.author_name || 'Dra. Marina Silva';
      let category = 'Geral';
      if (authorName.includes(' | ')) {
        const parts = authorName.split(' | ');
        authorName = parts[0].trim();
        category = parts[1].trim();
      }
      
      // Calcula tempo de leitura estimado
      const wordCount = (post.content || post.excerpt || '').split(/\s+/).length;
      const readTime = `${Math.max(1, Math.round(wordCount / 200))} min`;

      return {
        id: post.id.toString(),
        title: post.title,
        slug: post.slug,
        category,
        date: new Date(post.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }),
        readTime,
        image: post.image_url || 'https://images.unsplash.com/photo-1594608661623-aa0bd3a69d98?q=80&w=1000&auto=format&fit=crop',
        summary: post.excerpt,
        content: post.content || post.excerpt,
        author: {
          name: authorName,
          role: 'Neuropsicopedagoga'
        }
      };
    });
    
    res.json({
      data: formattedPosts,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Erro ao buscar blog:', error);
    res.status(500).json({ error: 'Erro interno DB' });
  }
});

// Endpoint de Criação de Post de Blog (Protegido)
app.post('/api/blog', authenticateToken, async (req, res) => {
  try {
    const { title, category_name, excerpt, content, image_url } = req.body;
    const slug = title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const query = `
      INSERT INTO blog_posts (
        title, slug, excerpt, content, image_url, author_name
      ) VALUES (?, ?, ?, ?, ?, ?)
    `;

    const [result] = await db.query(query, [
      title, slug, excerpt, content || excerpt, image_url,
      category_name ? `Dra. Marina Silva | ${category_name}` : 'Dra. Marina Silva'
    ]);

    res.status(201).json({ id: result.insertId, message: 'Artigo publicado com sucesso!' });
  } catch (error) {
    console.error('Erro ao criar artigo de blog:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Endpoint de Edição de Post de Blog (Protegido)
app.put('/api/blog/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, excerpt, content, image_url } = req.body;
    const slug = title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const query = `
      UPDATE blog_posts 
      SET title = ?, slug = ?, excerpt = ?, content = ?, image_url = ?
      WHERE id = ?
    `;

    await db.query(query, [title, slug, excerpt, content || excerpt, image_url, id]);

    res.json({ message: 'Artigo atualizado com sucesso!' });
  } catch (error) {
    console.error('Erro ao editar blog:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Endpoint de Exclusão de Post de Blog (Protegido)
app.delete('/api/blog/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM blog_posts WHERE id = ?', [id]);
    res.json({ message: 'Artigo removido com sucesso!' });
  } catch (error) {
    console.error('Erro ao excluir blog:', error);
    res.status(500).json({ error: 'Erro interno DB' });
  }
});

// Endpoint de Pedidos (Protegido)
app.get('/api/vendas', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM orders ORDER BY created_at DESC LIMIT 10');
    const formattedOrders = rows.map(order => ({
      id: `#${order.id}`,
      customer: order.customer_name,
      email: order.customer_email,
      product: 'Diversos',
      date: new Date(order.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }),
      amount: `R$ ${order.total_amount.toFixed(2).replace('.', ',')}`,
      status: order.status
    }));
    res.json(formattedOrders);
  } catch (error) {
    console.error('Erro ao buscar vendas:', error);
    res.status(500).json({ error: 'Erro interno DB' });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'Servidor Node.js rodando perfeitamente!' });
});

import fs from 'fs';

// INTEGRAÇÃO COM O FRONT-END
const distPath = path.join(__dirname, '../dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
}

app.get('*', (req, res) => {
  const indexPath = path.join(distPath, 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(404).json({ error: 'Backend API is running. Frontend build not found. If running locally, access via Vite (port 3000).' });
  }
});

// Inicia o Servidor Node
app.listen(PORT, () => {
  console.log(`[Hostinger] Servidor backend rodando na porta ${PORT}`);
});
