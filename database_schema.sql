-- =========================================================================
-- NeuropsicoAlerta - Estutura de Banco de Dados de Produção (MySQL / MariaDB)
-- Banco de dados de destino: u539840995_neuro
-- =========================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- Remoção de tabelas na ordem reversa de dependência (Garante que FKs não bloqueiem o DROP no phpMyAdmin da Hostinger)
DROP TABLE IF EXISTS `avaliacoes`;
DROP TABLE IF EXISTS `prestadores`;
DROP TABLE IF EXISTS `vendas`;
DROP TABLE IF EXISTS `mensagens`;
DROP TABLE IF EXISTS `blog_posts`;
DROP TABLE IF EXISTS `produtos`;
DROP TABLE IF EXISTS `site_settings`;
DROP TABLE IF EXISTS `usuarios`;

-- -------------------------------------------------------------------------
-- 1. TABELA: usuarios (Administradores do Painel)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `usuarios` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nome` VARCHAR(100) NOT NULL,
  `usuario` VARCHAR(50) NOT NULL UNIQUE,
  `senha_hash` VARCHAR(255) NOT NULL, -- Senha criptografada via HMAC-SHA256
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

-- Inserção de credenciais padrão (Senha 'neuro2026' com hash HMAC-SHA256 usando chave secreta padrão 'secret_key_neuro_2026_jwt!')
-- No PHP ou Node, a senha deve ser gerada usando: hash_hmac('sha256', 'neuro2026', 'secret_key_neuro_2026_jwt!')
INSERT INTO `usuarios` (`nome`, `usuario`, `senha_hash`, `nivel`) 
VALUES ('Dra. Marina Silva', 'admin', 'a48071617f15af7a8589391c0ce4556351b551567151c2285cc4da5fab34103d', 'admin')
ON DUPLICATE KEY UPDATE `nome` = `nome`;


-- -------------------------------------------------------------------------
-- 2. TABELA: prestadores (Profissionais/Prestadores Clínicos e de Portfólio)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `prestadores` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nome` VARCHAR(100) NOT NULL,
  `especialidade` VARCHAR(100) NOT NULL,
  `crp_crn` VARCHAR(30) DEFAULT NULL,
  `instagram` VARCHAR(100) DEFAULT NULL,
  `whatsapp` VARCHAR(30) DEFAULT NULL,
  `descricao` TEXT DEFAULT NULL,
  `foto` LONGTEXT DEFAULT NULL, -- Suporta Caminho Físico (/uploads/...) ou Base64 Inline
  `ativo` TINYINT(1) DEFAULT 1,
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Populando alguns prestadores de teste
INSERT INTO `prestadores` (`nome`, `especialidade`, `descricao`, `foto`) VALUES
('Dra. Marina Silva', 'Neuropsicopedagoga', 'Especialista em desenvolvimento cognitivo e reabilitação de transtornos de aprendizagem.', '/uploads/marina.jpg'),
('Equipe Clínica NeuropsicoAlerta', 'Desenvolvimento e Reabilitação', 'Corpo clínico multidisciplinar focado em soluções interativas e metodologias lúdicas inovadoras.', '/uploads/equipe.jpg');


-- -------------------------------------------------------------------------
-- 3. TABELA: avaliacoes (Review e Feedbacks Com Proteção Antifraude por IP)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `avaliacoes` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `prestador_id` INT NOT NULL,
  `cliente_nome` VARCHAR(100) NOT NULL,
  `estrelas` INT NOT NULL CHECK (`estrelas` BETWEEN 1 AND 5),
  `comentario` TEXT NOT NULL,
  `ip_origem` VARCHAR(45) NOT NULL, -- IPv4 ou IPv6
  `dispositivo` TEXT DEFAULT NULL,
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`prestador_id`) REFERENCES `prestadores`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- -------------------------------------------------------------------------
-- 4. TABELA: produtos (E-books e Jogos Pedagógicos da Loja)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `produtos` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `titulo` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(150) NOT NULL UNIQUE,
  `categoria` VARCHAR(100) NOT NULL,
  `preco` VARCHAR(30) NOT NULL, -- Ex: 'R$ 49,90' ou 'Grátis'
  `tipo` ENUM('E-book', 'Jogo') NOT NULL,
  `descricao` TEXT NOT NULL,
  `imagem` VARCHAR(255) NOT NULL,
  `autor_nome` VARCHAR(100) NOT NULL,
  `autor_cargo` VARCHAR(100) NOT NULL,
  `tags` TEXT DEFAULT NULL, -- Lista em CSV ou JSON de badges, ex: 'Novo,Para Pais'
  `beneficios` TEXT DEFAULT NULL, -- Benefícios estruturados em JSON para renderização facilitada no React
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Populando dados iniciais da loja comercial de forma exata
INSERT IGNORE INTO `produtos` (`id`, `titulo`, `slug`, `categoria`, `preco`, `tipo`, `descricao`, `imagem`, `autor_nome`, `autor_cargo`, `tags`, `beneficios`) VALUES
(1, 'Guia Prático: Entendendo e Apoiando Crianças com TDAH', 'guia-pratico-tdah', 'TDAH', 'R$ 49,90', 'E-book', 'Estratégias validadas pela neuropsicopedagogia para ajudar crianças com TDAH a desenvolverem foco e organização no dia a dia.', 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=1000&auto=format&fit=crop', 'Dra. Marina Silva', 'Neuropsicopedagoga', 'Novo,Para Pais', '[{"text":"Estratégias práticas para melhorar o foco e a atenção"},{"text":"Rotinas adaptadas para a realidade familiar"},{"text":"Apoio no desenvolvimento da inteligência emocional"},{"text":"Técnicas para lidar com a impulsividade"}]'),
(2, 'Atividades Lúdicas para Dislexia', 'atividades-ludicas-dislexia', 'Dislexia', 'R$ 39,90', 'E-book', 'Um caderno de atividades prontas para imprimir que auxiliam no processo de leitura e escrita de crianças com dislexia.', 'https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=1000&auto=format&fit=crop', 'Dra. Marina Silva', 'Neuropsicopedagoga', 'Mais Vendido,6-12 anos', '[{"text":"Exercícios focados em consciência fonológica"},{"text":"Atividades lúdicas que não parecem lição de casa"},{"text":"Estímulo à memória visual e auditiva"},{"text":"Material pronto para impressão e uso imediato"}]'),
(3, 'Rotinas Visuais para Autismo (TEA)', 'rotinas-visuais-tea', 'Autismo', 'Grátis', 'E-book', 'Material gratuito com cards visuais para estruturar a rotina de crianças no espectro autista, reduzindo a ansiedade.', 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?q=80&w=1000&auto=format&fit=crop', 'Dra. Marina Silva', 'Neuropsicopedagoga', 'Grátis,Material de Apoio', '[{"text":"Redução da ansiedade e previsibilidade"},{"text":"Mais de 50 cards visuais de atividades diárias"},{"text":"Facilita a comunicação e a transição entre tarefas"},{"text":"Promove a autonomia e independência da criança"}]'),
(4, 'Desenvolvimento Cognitivo na Primeira Infância', 'desenvolvimento-cognitivo-infancia', 'Desenvolvimento Cognitivo', 'R$ 29,90', 'E-book', 'Como estimular o cérebro do seu bebê nos primeiros anos de vida através de brincadeiras simples e afeto.', 'https://images.unsplash.com/photo-1594608661623-aa0bd3a69d98?q=80&w=1000&auto=format&fit=crop', 'Dra. Marina Silva', 'Neuropsicopedagoga', '0-5 anos', '[{"text":"Entenda os marcos do desenvolvimento infantil"},{"text":"Brincadeiras que fortalecem o vínculo afetivo"},{"text":"Estímulos adequados para cada fase (0 a 5 anos)"},{"text":"Prevenção de atrasos no desenvolvimento"}]'),
(5, 'Jogo da Memória das Emoções', 'jogo-memoria-emocoes', 'Inteligência Emocional', 'R$ 89,90', 'Jogo', 'Jogo de cartas resistente para ajudar crianças a identificar, nomear e expressar seus sentimentos de forma saudável.', 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?q=80&w=1000&auto=format&fit=crop', 'NeuropsicoAlerta', 'Equipe Clínica', 'Novo,4+ anos', '[{"text":"Desenvolve a inteligência emocional brincando"},{"text":"Ajuda a criança a nomear e expressar sentimentos"},{"text":"Treina a memória visual e a atenção"},{"text":"Material resistente e durável, ideal para crianças"}]'),
(6, 'Quebra-cabeça Silábico', 'quebra-cabeca-silabico', 'Alfabetização', 'R$ 119,90', 'Jogo', 'Peças de madeira com sílabas e imagens para estimular a consciência fonológica e a leitura inicial.', 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?q=80&w=1000&auto=format&fit=crop', 'NeuropsicoAlerta', 'Equipe Clínica', '6-8 anos', '[{"text":"Estimula a consciência fonológica"},{"text":"Facilita o processo de alfabetização"},{"text":"Desenvolve a coordenação motora fina"},{"text":"Peças em madeira reflorestada de alta qualidade"}]'),
(7, 'Trilha da Atenção e Foco', 'trilha-atencao-foco', 'TDAH', 'R$ 149,90', 'Jogo', 'Jogo de tabuleiro dinâmico focado em treinar o controle inibitório, atenção sustentada e memória de trabalho.', 'https://images.unsplash.com/photo-1606092195730-5d7b9af1efc5?q=80&w=1000&auto=format&fit=crop', 'NeuropsicoAlerta', 'Equipe Clínica', 'Mais Vendido,7+ anos', '[{"text":"Treino intensivo de atenção sustentada"},{"text":"Desenvolve o controle inibitório (freio comportamental)"},{"text":"Estimula a memória de trabalho"},{"text":"Divertido para jogar em família ou no consultório"}]'),
(8, 'Cartas de Habilidades Sociais', 'cartas-habilidades-sociais', 'Autismo', 'R$ 79,90', 'Jogo', 'Situações do cotidiano ilustradas para treinar respostas sociais, empatia e resolução de conflitos.', 'https://images.unsplash.com/photo-1576633587382-13ddf37a1fc1?q=80&w=1000&auto=format&fit=crop', 'NeuropsicoAlerta', 'Equipe Clínica', '8+ anos', '[{"text":"Treino prático de empatia e leitura social"},{"text":"Ensina a resolver conflitos de forma assertiva"},{"text":"Prepara a criança para situações reais do dia a dia"},{"text":"Ótimo recurso para terapeutas e pais"}]');


-- -------------------------------------------------------------------------
-- 5. TABELA: blog_posts (Artigos de Conhecimento Clínico)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `blog_posts` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `titulo` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(150) NOT NULL UNIQUE,
  `categoria` VARCHAR(150) NOT NULL,
  `data_publicacao` VARCHAR(50) NOT NULL, -- Ex: '15 Mai 2026'
  `tempo_leitura` VARCHAR(30) NOT NULL, -- Ex: '5 min'
  `imagem` VARCHAR(255) NOT NULL,
  `resumo` TEXT NOT NULL,
  `autor_nome` VARCHAR(100) NOT NULL,
  `autor_cargo` VARCHAR(100) NOT NULL,
  `conteudo` LONGTEXT DEFAULT NULL, -- Armazena em Markdown ou HTML dinâmico
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Populando os artigos padrão
INSERT IGNORE INTO `blog_posts` (`id`, `titulo`, `slug`, `categoria`, `data_publicacao`, `tempo_leitura`, `imagem`, `resumo`, `autor_nome`, `autor_cargo`, `conteudo`) VALUES
(1, 'Como identificar sinais de TDAH na primeira infância', 'sinais-tdah-primeira-infancia', 'TDAH', '15 Mai 2026', '5 min', 'https://images.unsplash.com/photo-1594608661623-aa0bd3a69d98?q=80&w=1000&auto=format&fit=crop', 'Aprenda a observar os comportamentos que podem indicar Transtorno de Déficit de Atenção e Hiperatividade em crianças pequenas.', 'Dra. Marina Silva', 'Neuropsicopedagoga', 'O Transtorno do Déficit de Atenção com Hiperatividade (TDAH) é um transtorno neurobiológico, de causas genéticas, que aparece na infância e frequentemente acompanha o indivíduo por toda a sua vida.\n\n### Principais Sinais de Atenção:\n1. **Agitação física extrema**: Dificuldade para ficar sentado na aula ou à mesa de refeição.\n2. **Impulsividade exacerbada**: Atitudes precipitadas, sem freio ou noção de perigo físico imediato.\n3. **Dificuldade de Foco sustentável**: Não termina tarefas ou se distrai ao mínimo ruído ambiente.'),
(2, 'Dislexia não é falta de inteligência: Entenda o transtorno', 'dislexia-nao-e-falta-de-inteligencia', 'Dislexia', '10 Mai 2026', '7 min', 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=1000&auto=format&fit=crop', 'Desmistificando a dislexia e mostrando como o apoio correto pode transformar a jornada escolar da criança.', 'Dra. Marina Silva', 'Neuropsicopedagoga', 'A dislexia de desenvolvimento é uma alteração neurobiológica caracterizada pela dificuldade no reconhecimento preciso das palavras, soletração e decodificação de grafemas em fonemas.'),
(3, '5 brincadeiras para estimular o desenvolvimento cognitivo', 'brincadeiras-desenvolvimento-cognitivo', 'Desenvolvimento Cognitivo', '02 Mai 2026', '4 min', 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?q=80&w=1000&auto=format&fit=crop', 'Atividades simples e divertidas que você pode fazer em casa para ajudar no desenvolvimento cerebral do seu filho.', 'Dra. Marina Silva', 'Neuropsicopedagoga', 'Brincar é a forma primordial pela qual a criança se comunica e compreende o mundo físico e social à sua volta. Atividades com jogos lúdicos fortalecem conexões neurais vitais.'),
(4, 'A importância da rotina para crianças atípicas', 'importancia-rotina-criancas-atipicas', 'Dicas para Pais', '28 Abr 2026', '6 min', 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?q=80&w=1000&auto=format&fit=crop', 'Como estruturar o dia a dia pode reduzir a ansiedade e melhorar o aprendizado de crianças com necessidades específicas.', 'Dra. Marina Silva', 'Neuropsicopedagoga', 'A rotina gera previsibilidade. Para o neurodesenvolvimento de crianças autistas, a estabilidade das tarefas reduz o estresse cortical e melhora consideravelmente o engajamento socioemocional.'),
(5, 'Estratégias de leitura para crianças com Dislexia', 'estrategias-leitura-dislexia', 'Dislexia', '20 Abr 2026', '8 min', 'https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=1000&auto=format&fit=crop', 'Métodos práticos e acolhedores para incentivar o hábito da leitura em crianças que enfrentam desafios com as palavras.', 'Dra. Marina Silva', 'Neuropsicopedagoga', 'Utilizar suportes visuais coloridos e cartões silábicos ajuda a engajar canais sensoriais alternativos na alfabetização.'),
(6, 'Como lidar com a frustração escolar', 'como-lidar-frustracao-escolar', 'Dicas para Pais', '15 Abr 2026', '5 min', 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?q=80&w=1000&auto=format&fit=crop', 'Apoio emocional e prático para momentos em que a criança se sente desmotivada com os estudos e tarefas de casa.', 'Dra. Marina Silva', 'Neuropsicopedagoga', 'Dificuldades escolares podem drenar a autoestima da criança. Apoiar os pequenos com empatia e técnica corretiva altera seu comportamento e resiliência psicológica frente aos desafios.');


-- -------------------------------------------------------------------------
-- 6. TABELA: mensagens (Leads do Formulário de Contato)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `mensagens` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nome` VARCHAR(150) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `telefone` VARCHAR(30) NOT NULL,
  `servico` VARCHAR(100) NOT NULL,
  `mensagem` TEXT NOT NULL,
  `lida` TINYINT(1) DEFAULT 0,
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------------------
-- 7. TABELA: vendas (Histórico de Pedidos e Vendas do Checkout)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `vendas` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `pedido_id` VARCHAR(50) NOT NULL UNIQUE, -- Código gerado, ex: '#1024'
  `cliente_nome` VARCHAR(150) NOT NULL,
  `cliente_email` VARCHAR(150) NOT NULL,
  `produto_titulo` VARCHAR(255) NOT NULL,
  `valor` DECIMAL(10,2) NOT NULL,
  `status` ENUM('Pendente', 'Concluído', 'Cancelado') DEFAULT 'Pendente',
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `vendas` (`id`, `pedido_id`, `cliente_nome`, `cliente_email`, `produto_titulo`, `valor`, `status`) VALUES
(1, '#1024', 'Maria Silva', 'maria.silva@email.com', 'Guia Prático: Entendendo e Apoiando Crianças com TDAH', 49.90, 'Concluído'),
(2, '#1023', 'João Santos', 'joao.santos@email.com', 'Jogo da Memória das Emoções', 89.90, 'Pendente'),
(3, '#1022', 'Ana Oliveira', 'ana.oli@email.com', 'Atividades Lúdicas para Dislexia', 39.90, 'Concluído'),
(4, '#1021', 'Carlos Eduardo', 'carlos.ed@email.com', 'Quebra-cabeça Silábico', 119.90, 'Concluído'),
(5, '#1020', 'Fernanda Lima', 'fernanda.lima@email.com', 'Guia Prático: Entendendo e Apoiando Crianças com TDAH', 49.90, 'Cancelado');


-- -------------------------------------------------------------------------
-- 8. TABELA: site_settings (Configurações Gerais de Identidade Visual e Contato)
-- -------------------------------------------------------------------------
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
  `atualizado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `site_settings` (`id`, `titulo_site`, `nome_clinica`, `nome_responsavel`, `telefone`, `whatsapp`, `email`, `endereco`, `instagram`, `facebook`, `horario_funcionamento`) VALUES
(1, 'NeuropsicoAlerta - Portal Clínico', 'Clínica NeuropsicoAlerta', 'Dra. Marina Silva', '(11) 3333-4444', '(11) 99999-8888', 'contato@neuropsicoalerta.com.br', 'Rua das Flores, 123 - São Paulo/SP', '@neuropsicoalerta', 'facebook.com/neuropsicoalerta', 'Segunda a Sexta: 08:00 às 18:00')
ON DUPLICATE KEY UPDATE `id` = `id`;


SET FOREIGN_KEY_CHECKS = 1;
-- =========================================================================
-- Banco de dados estruturado e pronto para implantação na Hostinger!
-- =========================================================================
