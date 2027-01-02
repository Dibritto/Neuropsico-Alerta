-- NeuropsicoAlerta: esquema único do banco (MySQL / MariaDB).
-- Mantido em paridade com public/api/schema.sql e server.ts.
-- Não apaga dados (sem DROP TABLE) e pode ser executado novamente com segurança.
-- Crie o usuário administrador inicial via variáveis de ambiente ADMIN_USER / ADMIN_PASSWORD
-- (as senhas são gravadas com bcrypt automaticamente no primeiro login ou inicialização).

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS `usuarios` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nome` VARCHAR(100) NOT NULL,
  `usuario` VARCHAR(50) NOT NULL UNIQUE,
  `senha_hash` VARCHAR(255) NOT NULL,
  `avatar` LONGTEXT DEFAULT NULL,
  `capa` LONGTEXT DEFAULT NULL,
  `telefone` VARCHAR(30) DEFAULT NULL,
  `nivel` VARCHAR(20) DEFAULT 'admin',
  `bio` TEXT DEFAULT NULL,
  `especialidade` VARCHAR(150) DEFAULT NULL,
  `instagram` VARCHAR(150) DEFAULT NULL,
  `linkedin` VARCHAR(150) DEFAULT NULL,
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `login_tentativas` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `ip` VARCHAR(45) NOT NULL,
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX (`ip`, `criado_em`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `produtos` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `titulo` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(150) NOT NULL UNIQUE,
  `categoria` VARCHAR(100) NOT NULL,
  `preco` VARCHAR(30) NOT NULL,
  `tipo` ENUM('E-book', 'Jogo') NOT NULL,
  `descricao` TEXT NOT NULL,
  `imagem` LONGTEXT NOT NULL,
  `autor_nome` VARCHAR(100) NOT NULL,
  `autor_cargo` VARCHAR(100) NOT NULL,
  `tags` TEXT DEFAULT NULL,
  `beneficios` TEXT DEFAULT NULL,
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `blog_posts` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `titulo` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(150) NOT NULL UNIQUE,
  `categoria` VARCHAR(150) NOT NULL,
  `data_publicacao` VARCHAR(50) NOT NULL,
  `tempo_leitura` VARCHAR(30) NOT NULL,
  `imagem` LONGTEXT NOT NULL,
  `resumo` TEXT NOT NULL,
  `autor_nome` VARCHAR(100) NOT NULL,
  `autor_cargo` VARCHAR(100) NOT NULL,
  `conteudo` LONGTEXT DEFAULT NULL,
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `mensagens` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nome` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `telefone` VARCHAR(50) NOT NULL,
  `servico` VARCHAR(150) DEFAULT NULL,
  `mensagem` TEXT NOT NULL,
  `lida` TINYINT(1) DEFAULT 0,
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `newsletter` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `vendas` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `pedido_id` VARCHAR(50) DEFAULT NULL,
  `cliente_nome` VARCHAR(255) NOT NULL,
  `cliente_email` VARCHAR(255) NOT NULL,
  `produto_id` INT DEFAULT NULL,
  `produto_nome` VARCHAR(255) NOT NULL,
  `produto_titulo` VARCHAR(255) DEFAULT NULL,
  `valor` DECIMAL(10,2) NOT NULL,
  `status` VARCHAR(50) DEFAULT 'Pendente',
  `metodo_pagamento` VARCHAR(50) DEFAULT 'PIX',
  `data_venda` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `site_settings` (
  `id` INT PRIMARY KEY,
  `titulo_site` VARCHAR(200) NOT NULL,
  `nome_clinica` VARCHAR(200) NOT NULL,
  `nome_responsavel` VARCHAR(200) NOT NULL,
  `telefone` VARCHAR(50) DEFAULT NULL,
  `whatsapp` VARCHAR(50) DEFAULT NULL,
  `email` VARCHAR(150) DEFAULT NULL,
  `endereco` TEXT DEFAULT NULL,
  `instagram` VARCHAR(150) DEFAULT NULL,
  `facebook` VARCHAR(150) DEFAULT NULL,
  `horario_funcionamento` VARCHAR(255) DEFAULT 'Segunda a Sexta: 08:00 às 18:00',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `site_settings` (`id`, `titulo_site`, `nome_clinica`, `nome_responsavel`)
VALUES (1, 'NeuropsicoAlerta - Portal Clínico', 'Clínica NeuropsicoAlerta', 'Dra. Andreia Britto');
