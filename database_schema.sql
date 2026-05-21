-- Script SQL para inicialização do Banco de Dados NeuropsicoAlerta na Hostinger
-- Certifique-se de executar este script em seu gerenciador MySQL (como phpMyAdmin)

-- 1. Criação da tabela de Categorias
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Criação da tabela de Produtos
-- Aqui adotamos JSON para armazenar as badges e benefits para simplificar o relacional e manter o retorno ágil para o frontend
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(150) NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    category_id INT,
    price_string VARCHAR(50) NOT NULL, -- Salvando como string (ex: 'R$ 49,90') para formato visual
    price_decimal DECIMAL(10, 2) NOT NULL, -- Para cálulos
    type ENUM('E-book', 'Jogo') NOT NULL,
    description TEXT,
    image_url VARCHAR(500),
    author_name VARCHAR(100) DEFAULT 'NeuropsicoAlerta',
    author_role VARCHAR(100) DEFAULT 'Equipe Clínica',
    badges JSON, -- Exemplo: '["Novo", "Para Pais"]'
    benefits JSON, -- Exemplo: '[{"icon": "Target", "text": "Estratégias..."}]'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- 3. Criação da Tabela de Blog
CREATE TABLE IF NOT EXISTS blog_posts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(150) NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    excerpt TEXT,
    content LONGTEXT,
    image_url VARCHAR(500),
    author_name VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Criação de Tabela de Pedidos
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_name VARCHAR(255) NOT NULL,
    customer_email VARCHAR(255) NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    status ENUM('Pendente', 'Concluído', 'Cancelado') DEFAULT 'Pendente',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- INSERÇÃO DE DADOS INICIAIS (MOCK)
INSERT INTO categories (name) VALUES ('TDAH'), ('Dislexia'), ('Autismo'), ('Desenvolvimento Cognitivo'), ('Inteligência Emocional'), ('Alfabetização');

INSERT INTO products (slug, title, category_id, price_string, price_decimal, type, description, image_url, author_name, author_role, badges, benefits) VALUES 
('guia-pratico-tdah', 'Guia Prático: Entendendo e Apoiando Crianças com TDAH', 1, 'R$ 49,90', 49.90, 'E-book', 'Estratégias validadas pela neuropsicopedagogia para ajudar crianças com TDAH a desenvolverem foco e organização no dia a dia.', 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=1000&auto=format&fit=crop', 'Dra. Marina Silva', 'Neuropsicopedagoga', '["Novo", "Para Pais"]', '[{"icon": "Target", "text": "Estratégias práticas para melhorar o foco e a atenção"}, {"icon": "CheckCircle2", "text": "Rotinas adaptadas para a realidade familiar"}, {"icon": "Heart", "text": "Apoio no desenvolvimento da inteligência emocional"}, {"icon": "Shield", "text": "Técnicas para lidar com a impulsividade"}]'),
('atividades-ludicas-dislexia', 'Atividades Lúdicas para Dislexia', 2, 'R$ 39,90', 39.90, 'E-book', 'Um caderno de atividades prontas para imprimir que auxiliam no processo de leitura e escrita de crianças com dislexia.', 'https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=1000&auto=format&fit=crop', 'Dra. Marina Silva', 'Neuropsicopedagoga', '["Mais Vendido", "6-12 anos"]', '[{"icon": "Brain", "text": "Exercícios focados em consciência fonológica"}, {"icon": "Star", "text": "Atividades lúdicas que não parecem lição de casa"}, {"icon": "Zap", "text": "Estímulo à memória visual e auditiva"}, {"icon": "CheckCircle2", "text": "Material pronto para impressão e uso imediato"}]');
