<?php
/**
 * =========================================================================
 * NeuropsicoAlerta - Concentrador de API PHP (Arquitetura de Produção Hostinger)
 * Caminho do deploy: public_html/api/index.php
 * =========================================================================
 * Autor: AI Studio - Portabilidade Integrada
 */

// -------------------------------------------------------------------------
// 1. Cabeçalhos de Segurança, Controle de Acesso e CORS
// -------------------------------------------------------------------------
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, PATCH, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, X-User-Ip");
header("Content-Type: application/json; charset=UTF-8");

// Tratar requisição de pré-voo OPTIONS do navegador para máxima velocidade
if ($_SERVER['REQUEST_URI'] === 'OPTIONS' || $_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// -------------------------------------------------------------------------
// 2. Leitor de Variáveis de Ambiente (.env) Compatível de Alta Resiliência
// -------------------------------------------------------------------------
function loadEnv() {
    $paths = [
        dirname(__DIR__, 2) . '/.env',
        dirname(__DIR__) . '/.env',
        __DIR__ . '/.env'
    ];

    foreach ($paths as $path) {
        if (!file_exists($path) || !is_readable($path)) continue;
        $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
        if (!$lines) continue;
        foreach ($lines as $line) {
            $trimmed = trim($line);
            if ($trimmed === '' || strpos($trimmed, '#') === 0 || strpos($trimmed, '=') === false) continue;
            list($name, $value) = explode('=', $trimmed, 2);
            $name = trim($name);
            $value = trim($value);
            if (strlen($value) >= 2 && (($value[0] === '"' && substr($value, -1) === '"') || ($value[0] === "'" && substr($value, -1) === "'"))) {
                $value = substr($value, 1, -1);
            }
            if ($name !== '' && !isset($_ENV[$name])) {
                $_ENV[$name] = $value;
            }
            if ($name !== '' && getenv($name) === false) {
                putenv("$name=$value");
            }
        }
    }
}
loadEnv();

function getEnvVar($key, $default = '') {
    if (isset($_ENV[$key]) && $_ENV[$key] !== '') return $_ENV[$key];
    if (isset($_SERVER[$key]) && $_SERVER[$key] !== '') return $_SERVER[$key];
    $val = getenv($key);
    if ($val !== false && $val !== '') return $val;
    return $default;
}

// Credenciais via ambiente (Hostinger hPanel ou arquivo .env)
$db_host = getEnvVar('DB_HOST', 'localhost');
$db_name = getEnvVar('DB_NAME', 'u539840995_neuro');
$db_user = getEnvVar('DB_USER', 'root');
$db_pass = getEnvVar('DB_PASS', '');
$jwt_secret = getEnvVar('JWT_SECRET', 'secret_key_neuro_2026_jwt!');

// -------------------------------------------------------------------------
// 3. Conexão com Banco de Dados via PDO com Prepared Statements
// -------------------------------------------------------------------------
$pdo = null;
$pdo_error = null;

function autoSeedDatabase($pdo, $jwt_secret) {
    try {
        // Criar tabelas se não existirem (garante resiliência em qualquer MySQL)
        $pdo->exec("CREATE TABLE IF NOT EXISTS `produtos` (
          `id` INT AUTO_INCREMENT PRIMARY KEY,
          `titulo` VARCHAR(255) NOT NULL,
          `slug` VARCHAR(150) NOT NULL UNIQUE,
          `categoria` VARCHAR(100) NOT NULL,
          `preco` VARCHAR(30) NOT NULL,
          `tipo` ENUM('E-book', 'Jogo') NOT NULL,
          `descricao` TEXT NOT NULL,
          `imagem` VARCHAR(255) NOT NULL,
          `autor_nome` VARCHAR(100) NOT NULL,
          `autor_cargo` VARCHAR(100) NOT NULL,
          `tags` TEXT DEFAULT NULL,
          `beneficios` TEXT DEFAULT NULL,
          `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;");

        $pdo->exec("CREATE TABLE IF NOT EXISTS `blog_posts` (
          `id` INT AUTO_INCREMENT PRIMARY KEY,
          `titulo` VARCHAR(255) NOT NULL,
          `slug` VARCHAR(150) NOT NULL UNIQUE,
          `categoria` VARCHAR(150) NOT NULL,
          `data_publicacao` VARCHAR(50) NOT NULL,
          `tempo_leitura` VARCHAR(30) NOT NULL,
          `imagem` VARCHAR(255) NOT NULL,
          `resumo` TEXT NOT NULL,
          `autor_nome` VARCHAR(100) NOT NULL,
          `autor_cargo` VARCHAR(100) NOT NULL,
          `conteudo` LONGTEXT DEFAULT NULL,
          `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;");

        $pdo->exec("CREATE TABLE IF NOT EXISTS `usuarios` (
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;");

        $pdo->exec("CREATE TABLE IF NOT EXISTS `site_settings` (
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
          `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;");

        $pdo->exec("CREATE TABLE IF NOT EXISTS `mensagens` (
          `id` INT AUTO_INCREMENT PRIMARY KEY,
          `nome` VARCHAR(255) NOT NULL,
          `email` VARCHAR(255) NOT NULL,
          `telefone` VARCHAR(50) NOT NULL,
          `servico` VARCHAR(150) DEFAULT NULL,
          `mensagem` TEXT NOT NULL,
          `lida` TINYINT(1) DEFAULT 0,
          `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;");

        $pdo->exec("CREATE TABLE IF NOT EXISTS `vendas` (
          `id` INT AUTO_INCREMENT PRIMARY KEY,
          `cliente_nome` VARCHAR(255) NOT NULL,
          `cliente_email` VARCHAR(255) NOT NULL,
          `produto_id` INT DEFAULT NULL,
          `produto_nome` VARCHAR(255) NOT NULL,
          `valor` DECIMAL(10,2) NOT NULL,
          `status` ENUM('Pendente', 'Pago', 'Cancelado') DEFAULT 'Pendente',
          `metodo_pagamento` VARCHAR(50) DEFAULT 'PIX',
          `data_venda` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;");

        // --- AUTO schema migrations to prevent '#1054 - Unknown column/category' on production hostinger ---
        try {
            @$pdo->exec("ALTER TABLE `produtos` ADD COLUMN `categoria` VARCHAR(100) NOT NULL AFTER `slug`");
        } catch (Exception $e) { /* ignore */ }

        try {
            @$pdo->exec("ALTER TABLE `blog_posts` ADD COLUMN `categoria` VARCHAR(150) NOT NULL AFTER `slug`");
        } catch (Exception $e) { /* ignore */ }

        try {
            @$pdo->exec("ALTER TABLE `usuarios` ADD COLUMN `nivel` VARCHAR(20) DEFAULT 'admin' AFTER `telefone`");
        } catch (Exception $e) { /* ignore */ }

        try {
            @$pdo->exec("ALTER TABLE `usuarios` ADD COLUMN `capa` LONGTEXT DEFAULT NULL AFTER `avatar`");
        } catch (Exception $e) { /* ignore */ }

        try {
            @$pdo->exec("ALTER TABLE `usuarios` MODIFY COLUMN `avatar` LONGTEXT");
        } catch (Exception $e) { /* ignore */ }

        try {
            @$pdo->exec("ALTER TABLE `usuarios` MODIFY COLUMN `capa` LONGTEXT");
        } catch (Exception $e) { /* ignore */ }

        try {
            @$pdo->exec("ALTER TABLE `usuarios` MODIFY COLUMN `senha_hash` VARCHAR(255) NOT NULL");
        } catch (Exception $e) { /* ignore */ }

        try {
            @$pdo->exec("ALTER TABLE `usuarios` ADD COLUMN `bio` TEXT DEFAULT NULL AFTER `nivel`");
        } catch (Exception $e) { /* ignore */ }

        try {
            @$pdo->exec("ALTER TABLE `usuarios` ADD COLUMN `especialidade` VARCHAR(150) DEFAULT NULL AFTER `bio`");
        } catch (Exception $e) { /* ignore */ }

        try {
            @$pdo->exec("ALTER TABLE `usuarios` ADD COLUMN `instagram` VARCHAR(150) DEFAULT NULL AFTER `especialidade`");
        } catch (Exception $e) { /* ignore */ }

        try {
            @$pdo->exec("ALTER TABLE `usuarios` ADD COLUMN `linkedin` VARCHAR(150) DEFAULT NULL AFTER `instagram`");
        } catch (Exception $e) { /* ignore */ }

        try {
            @$pdo->exec("ALTER TABLE `mensagens` CHANGE COLUMN `respondida` `lida` TINYINT(1) DEFAULT 0");
        } catch (Exception $e) { /* ignore */ }

        try {
            @$pdo->exec("ALTER TABLE `mensagens` ADD COLUMN `lida` TINYINT(1) DEFAULT 0 AFTER `mensagem`");
        } catch (Exception $e) { /* ignore */ }

        // 0. Popular usuário admin somente se vazio e se ADMIN_USER/ADMIN_PASSWORD estiverem configurados
        $stmtUsers = $pdo->query("SELECT COUNT(*) FROM usuarios");
        if ($stmtUsers->fetchColumn() == 0) {
            $seedUser = trim(getEnvVar('ADMIN_USER', ''));
            $seedPass = getEnvVar('ADMIN_PASSWORD', '');
            if ($seedUser !== '' && $seedPass !== '') {
                $pass_hash = hash_hmac('sha256', $seedPass, $jwt_secret);
                $pdo->prepare("INSERT INTO usuarios (nome, usuario, senha_hash, nivel, especialidade) VALUES (?, ?, ?, ?, ?)")
                    ->execute(['Dra. Andreia Britto', $seedUser, $pass_hash, 'admin', 'Neuropsicopedagoga']);
            }
        }

        // 0B. Popular site_settings se vazio
        $stmtSite = $pdo->query("SELECT COUNT(*) FROM site_settings");
        if ($stmtSite->fetchColumn() == 0) {
            $pdo->prepare("INSERT INTO site_settings (id, titulo_site, nome_clinica, nome_responsavel, telefone, whatsapp, email, endereco, instagram) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
                ->execute([1, 'NeuropsicoAlerta - Portal Clínico', 'Clínica NeuropsicoAlerta', 'Dra. Marina Silva', '(11) 3333-4444', '(11) 99999-8888', 'contato@neuropsicoalerta.com.br', 'Rua das Flores, 123 - São Paulo/SP', '@neuropsicoalerta']);
        }

        // 0C. Popular vendas se vazio (Exemplos para o Dashboard)
        $stmtVen = $pdo->query("SELECT COUNT(*) FROM vendas");
        if ($stmtVen->fetchColumn() == 0) {
            $vendas = [
                ['Ana Clara Oliveira', 'ana.clara@gmail.com', 1, 'Guia Prático: TDAH', 49.90, 'Pago', 'Cartão'],
                ['Bruno Mendes', 'bruno.m@uol.com.br', 2, 'Atividades Dislexia', 39.90, 'Pago', 'PIX'],
                ['Carla Souza', 'carla.psico@bol.com.br', 5, 'Jogo Memória Emoções', 89.90, 'Pendente', 'Boleto'],
                ['Daniel Ferreira', 'daniel.f@gmail.com', 7, 'Trilha Atenção e Foco', 149.90, 'Pago', 'Cartão']
            ];
            $stmtInsVen = $pdo->prepare("INSERT INTO vendas (cliente_nome, cliente_email, produto_id, produto_nome, valor, status, metodo_pagamento) VALUES (?, ?, ?, ?, ?, ?, ?)");
            foreach ($vendas as $v) {
                $stmtInsVen->execute($v);
            }
        }

        // 1. Verificar se a tabela de produtos está vazia e popular
        $stmtProd = $pdo->query("SELECT COUNT(*) FROM produtos");
        if ($stmtProd->fetchColumn() == 0) {
            $produtos = [
                [
                    'titulo' => 'Guia Prático: Entendendo e Apoiando Crianças com TDAH',
                    'slug' => 'guia-pratico-tdah',
                    'categoria' => 'TDAH',
                    'preco' => 'R$ 49,90',
                    'tipo' => 'E-book',
                    'descricao' => 'Estratégias validadas pela neuropsicopedagogia para ajudar crianças com TDAH a desenvolverem foco e organização no dia a dia.',
                    'imagem' => 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=1000&auto=format&fit=crop',
                    'autor_nome' => 'Dra. Marina Silva',
                    'autor_cargo' => 'Neuropsicopedagoga',
                    'tags' => 'Novo,Para Pais',
                    'beneficios' => '[{"text":"Estratégias práticas para melhorar o foco e a atenção"},{"text":"Rotinas adaptadas para a realidade familiar"},{"text":"Apoio no desenvolvimento da inteligência emocional"},{"text":"Técnicas para lidar com a impulsividade"}]'
                ],
                [
                    'titulo' => 'Atividades Lúdicas para Dislexia',
                    'slug' => 'atividades-ludicas-dislexia',
                    'categoria' => 'Dislexia',
                    'preco' => 'R$ 39,90',
                    'tipo' => 'E-book',
                    'descricao' => 'Um caderno de atividades prontas para imprimir que auxiliam no processo de leitura e escrita de crianças com dislexia.',
                    'imagem' => 'https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=1000&auto=format&fit=crop',
                    'autor_nome' => 'Dra. Marina Silva',
                    'autor_cargo' => 'Neuropsicopedagoga',
                    'tags' => 'Mais Vendido,6-12 anos',
                    'beneficios' => '[{"text":"Exercícios focados em consciência fonológica"},{"text":"Atividades lúdicas que não parecem lição de casa"},{"text":"Estímulo à memória visual e auditiva"},{"text":"Material pronto para impressão e uso imediato"}]'
                ],
                [
                    'titulo' => 'Rotinas Visuais para Autismo (TEA)',
                    'slug' => 'rotinas-visuais-tea',
                    'categoria' => 'Autismo',
                    'preco' => 'Grátis',
                    'tipo' => 'E-book',
                    'descricao' => 'Material gratuito com cards visuais para estruturar a rotina de crianças no espectro autista, reduzindo a ansiedade.',
                    'imagem' => 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?q=80&w=1000&auto=format&fit=crop',
                    'autor_nome' => 'Dra. Marina Silva',
                    'autor_cargo' => 'Neuropsicopedagoga',
                    'tags' => 'Grátis,Material de Apoio',
                    'beneficios' => '[{"text":"Redução da ansiedade e previsibilidade"},{"text":"Mais de 50 cards visuais de atividades diárias"},{"text":"Facilita a comunicação e a transição entre tarefas"},{"text":"Promove a autonomia e independência da criança"}]'
                ],
                [
                    'titulo' => 'Desenvolvimento Cognitivo na Primeira Infância',
                    'slug' => 'desenvolvimento-cognitivo-infancia',
                    'categoria' => 'Desenvolvimento Cognitivo',
                    'preco' => 'R$ 29,90',
                    'tipo' => 'E-book',
                    'descricao' => 'Como estimular o cérebro do seu bebê nos primeiros anos de vida através de brincadeiras simples e afeto.',
                    'imagem' => 'https://images.unsplash.com/photo-1594608661623-aa0bd3a69d98?q=80&w=1000&auto=format&fit=crop',
                    'autor_nome' => 'Dra. Marina Silva',
                    'autor_cargo' => 'Neuropsicopedagoga',
                    'tags' => '0-5 anos',
                    'beneficios' => '[{"text":"Entenda os marcos do desenvolvimento infantil"},{"text":"Brincadeiras que fortalecem o vínculo afetivo"},{"text":"Estímulos adequados para cada fase (0 a 5 anos)"},{"text":"Prevenção de atrasos no desenvolvimento"}]'
                ],
                [
                    'titulo' => 'Jogo da Memória das Emoções',
                    'slug' => 'jogo-memoria-emocoes',
                    'categoria' => 'Inteligência Emocional',
                    'preco' => 'R$ 89,90',
                    'tipo' => 'Jogo',
                    'descricao' => 'Jogo de cartas resistente para ajudar crianças a identificar, nomear e expressar seus sentimentos de forma saudável.',
                    'imagem' => 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?q=80&w=1000&auto=format&fit=crop',
                    'autor_nome' => 'NeuropsicoAlerta',
                    'autor_cargo' => 'Equipe Clínica',
                    'tags' => 'Novo,4+ anos',
                    'beneficios' => '[{"text":"Desenvolve a inteligência emocional brincando"},{"text":"Ajuda a criança a nomear e expressar sentimentos"},{"text":"Treina a memória visual e a atenção"},{"text":"Material resistente e durável, ideal para crianças"}]'
                ],
                [
                    'titulo' => 'Quebra-cabeça Silábico',
                    'slug' => 'quebra-cabeca-silabico',
                    'categoria' => 'Alfabetização',
                    'preco' => 'R$ 119,90',
                    'tipo' => 'Jogo',
                    'descricao' => 'Peças de madeira com sílabas e imagens para estimular a consciência fonológica e a leitura inicial.',
                    'imagem' => 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?q=80&w=1000&auto=format&fit=crop',
                    'autor_nome' => 'NeuropsicoAlerta',
                    'autor_cargo' => 'Equipe Clínica',
                    'tags' => '6-8 anos',
                    'beneficios' => '[{"text":"Estimula a consciência fonológica"},{"text":"Facilita o processo de alfabetização"},{"text":"Desenvolve a coordenação motora fina"},{"text":"Peças em madeira reflorestada de alta qualidade"}]'
                ],
                [
                    'titulo' => 'Trilha da Atenção e Foco',
                    'slug' => 'trilha-atencao-foco',
                    'categoria' => 'TDAH',
                    'preco' => 'R$ 149,90',
                    'tipo' => 'Jogo',
                    'descricao' => 'Jogo de tabuleiro dinâmico focado em treinar o controle inibitório, atenção sustentada e memória de trabalho.',
                    'imagem' => 'https://images.unsplash.com/photo-1606092195730-5d7b9af1efc5?q=80&w=1000&auto=format&fit=crop',
                    'autor_nome' => 'NeuropsicoAlerta',
                    'autor_cargo' => 'Equipe Clínica',
                    'tags' => 'Mais Vendido,7+ anos',
                    'beneficios' => '[{"text":"Treino intensivo de atenção sustentada"},{"text":"Desenvolve o controle inibitório (freio comportamental)"},{"text":"Estimula a memória de trabalho"},{"text":"Divertido para jogar em família ou no consultório"}]'
                ],
                [
                    'titulo' => 'Cartas de Habilidades Sociais',
                    'slug' => 'cartas-habilidades-sociais',
                    'categoria' => 'Autismo',
                    'preco' => 'R$ 79,90',
                    'tipo' => 'Jogo',
                    'descricao' => 'Situações do cotidiano ilustradas para treinar respostas sociais, empatia e resolução de conflitos.',
                    'imagem' => 'https://images.unsplash.com/photo-1576633587382-13ddf37a1fc1?q=80&w=1000&auto=format&fit=crop',
                    'autor_nome' => 'NeuropsicoAlerta',
                    'autor_cargo' => 'Equipe Clínica',
                    'tags' => '8+ anos',
                    'beneficios' => '[{"text":"Treino prático de empatia e leitura social"},{"text":"Ensina a resolver conflitos de forma assertiva"},{"text":"Prepara a criança para situações reais do dia a dia"},{"text":"Ótimo recurso para terapeutas e pais"}]'
                ]
            ];
            
            $stmtInsert = $pdo->prepare("INSERT INTO produtos (titulo, slug, categoria, preco, tipo, descricao, imagem, autor_nome, autor_cargo, tags, beneficios) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
            foreach ($produtos as $p) {
                $stmtInsert->execute([$p['titulo'], $p['slug'], $p['categoria'], $p['preco'], $p['tipo'], $p['descricao'], $p['imagem'], $p['autor_nome'], $p['autor_cargo'], $p['tags'], $p['beneficios']]);
            }
        }

        // 2. Verificar se a tabela de blog_posts está vazia e popular
        $stmtBlog = $pdo->query("SELECT COUNT(*) FROM blog_posts");
        if ($stmtBlog->fetchColumn() == 0) {
            $posts = [
                [
                    'titulo' => 'Como identificar sinais de TDAH na primeira infância',
                    'slug' => 'sinais-tdah-primeira-infancia',
                    'categoria' => 'TDAH',
                    'data_publicacao' => '15 Mai 2026',
                    'tempo_leitura' => '5 min',
                    'imagem' => 'https://images.unsplash.com/photo-1594608661623-aa0bd3a69d98?q=80&w=1000&auto=format&fit=crop',
                    'resumo' => 'Aprenda a observar os comportamentos que podem indicar Transtorno de Déficit de Atenção e Hiperatividade em crianças pequenas.',
                    'autor_nome' => 'Dra. Marina Silva',
                    'autor_cargo' => 'Neuropsicopedagoga',
                    'conteudo' => "O Transtorno do Déficit de Atenção com Hiperatividade (TDAH) é um transtorno neurobiológico, de causas genéticas, que aparece na infância e frequentemente acompanha o indivíduo por toda a sua vida.\n\n### Principais Sinais de Atenção:\n1. **Agitação física extrema**: Dificuldade para ficar sentado na aula ou à mesa de refeição.\n2. **Impulsividade exacerbada**: Atitudes precipitadas, sem freio ou noção de perigo físico imediato.\n3. **Dificuldade de Foco sustentável**: Não termina tarefas ou se distrai ao mínimo ruído ambiente."
                ],
                [
                    'titulo' => 'Dislexia não é falta de inteligência: Entenda o transtorno',
                    'slug' => 'dislexia-nao-e-falta-de-inteligencia',
                    'categoria' => 'Dislexia',
                    'data_publicacao' => '10 Mai 2026',
                    'tempo_leitura' => '7 min',
                    'imagem' => 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=1000&auto=format&fit=crop',
                    'resumo' => 'Desmistificando a dislexia e mostrando como o apoio correto pode transformar a jornada escolar da criança.',
                    'autor_nome' => 'Dra. Marina Silva',
                    'autor_cargo' => 'Neuropsicopedagoga',
                    'conteudo' => 'A dislexia de desenvolvimento é uma alteração neurobiológica caracterizada pela dificuldade no reconhecimento preciso das palavras, soletração e decodificação de grafemas em fonemas.'
                ],
                [
                    'titulo' => '5 brincadeiras para estimular o desenvolvimento cognitivo',
                    'slug' => 'brincadeiras-desenvolvimento-cognitivo',
                    'categoria' => 'Desenvolvimento Cognitivo',
                    'data_publicacao' => '02 Mai 2026',
                    'tempo_leitura' => '4 min',
                    'imagem' => 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?q=80&w=1000&auto=format&fit=crop',
                    'resumo' => 'Atividades simples e divertidas que você pode fazer em casa para ajudar no desenvolvimento cerebral do seu filho.',
                    'autor_nome' => 'Dra. Marina Silva',
                    'autor_cargo' => 'Neuropsicopedagoga',
                    'conteudo' => 'Brincar é a forma primordial pela qual a criança se comunica e compreende o mundo físico e social à sua volta. Atividades com jogos lúdicos fortalecem conexões neurais vitais.'
                ],
                [
                    'titulo' => 'A importância da rotina para crianças atípicas',
                    'slug' => 'importancia-rotina-criancas-atipicas',
                    'categoria' => 'Dicas para Pais',
                    'data_publicacao' => '28 Abr 2026',
                    'tempo_leitura' => '6 min',
                    'imagem' => 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?q=80&w=1000&auto=format&fit=crop',
                    'resumo' => 'Como estruturar o dia a dia pode reduzir a ansiedade e melhorar o aprendizado de crianças com necessidades específicas.',
                    'autor_nome' => 'Dra. Marina Silva',
                    'autor_cargo' => 'Neuropsicopedagoga',
                    'conteudo' => 'A rotina gera previsibilidade. Para o neurodesenvolvimento de crianças autistas, a estabilidade das tarefas reduz o estresse cortical e melhora consideravelmente o engajamento socioemocional.'
                ],
                [
                    'titulo' => 'Estratégias de leitura para crianças com Dislexia',
                    'slug' => 'estrategias-leitura-dislexia',
                    'categoria' => 'Dislexia',
                    'data_publicacao' => '20 Abr 2026',
                    'tempo_leitura' => '8 min',
                    'imagem' => 'https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=1000&auto=format&fit=crop',
                    'resumo' => 'Métodos práticos e acolhedores para incentivar o hábito da leitura em crianças que enfrentam desafios com as palavras.',
                    'autor_nome' => 'Dra. Marina Silva',
                    'autor_cargo' => 'Neuropsicopedagoga',
                    'conteudo' => 'Utilizar suportes visuais coloridos e cartões silábicos ajuda a engajar canais sensoriais alternativos na alfabetização.'
                ],
                [
                    'titulo' => 'Como lidar com a frustração escolar',
                    'slug' => 'como-lidar-frustracao-escolar',
                    'categoria' => 'Dicas para Pais',
                    'data_publicacao' => '15 Abr 2026',
                    'tempo_leitura' => '5 min',
                    'imagem' => 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?q=80&w=1000&auto=format&fit=crop',
                    'resumo' => 'Apoio emocional e prático para momentos em que a criança se sente desmotivada com os estudos e tarefas de casa.',
                    'autor_nome' => 'Dra. Marina Silva',
                    'autor_cargo' => 'Neuropsicopedagoga',
                    'conteudo' => 'Dificuldades escolares podem drenar a autoestima da criança. Apoiar os pequenos com empatia e técnica corretiva altera seu comportamento e resiliência psicológica frente aos desafios.'
                ]
            ];

            $stmtInsert = $pdo->prepare("INSERT INTO blog_posts (titulo, slug, categoria, data_publicacao, tempo_leitura, imagem, resumo, autor_nome, autor_cargo, conteudo) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
            foreach ($posts as $post) {
                $stmtInsert->execute([$post['titulo'], $post['slug'], $post['categoria'], $post['data_publicacao'], $post['tempo_leitura'], $post['imagem'], $post['resumo'], $post['autor_nome'], $post['autor_cargo'], $post['conteudo']]);
            }
        }
    } catch (Exception $e) {
        // Ignora erros graciosamente para não impactar chamadas subsequentes
    }
}

try {
    $pdo = new PDO("mysql:host=$db_host;dbname=$db_name;charset=utf8mb4", $db_user, $db_pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false, // Segurança aprimorada contra Injections
    ]);
    
    // Alimenta o banco de dados se as tabelas estiverem vazias
    autoSeedDatabase($pdo, $jwt_secret);
    
} catch (PDOException $e) {
    $pdo_error = $e->getMessage();
}

// -------------------------------------------------------------------------
// 4. Utilitários Globais (Extração de IP, Tratamento de Dados e Erros)
// -------------------------------------------------------------------------
function getClientIp() {
    if (!empty($_SERVER['HTTP_CLIENT_IP'])) {
        return $_SERVER['HTTP_CLIENT_IP'];
    } elseif (!empty($_SERVER['HTTP_X_FORWARDED_FOR'])) {
        $ips = explode(',', $_SERVER['HTTP_X_FORWARDED_FOR']);
        return trim($ips[0]);
    }
    return $_SERVER['REMOTE_ADDR'];
}

function sendResponse($code, $data) {
    http_response_code($code);
    echo json_encode($data);
    exit();
}

function checkDbConnection() {
    global $pdo, $pdo_error;
    if ($pdo === null) {
        sendResponse(500, [
            "error" => "Conexão com o banco de dados indisponível no momento.",
            "details" => $pdo_error,
            "tip" => "Se você está no ambiente de visualização temporário (AI Studio), certifique-se de que os dados do banco de dados estejam preenchidos no arquivo .env na raiz do projeto e que o acesso externo do MySQL esteja liberado no painel da Hostinger. Se já publicou o site na Hostinger, confirme se as credenciais do banco 'u539840995_neuro' estão configuradas corretamente no .env usando host 'localhost'."
        ]);
    }
}

// -------------------------------------------------------------------------
// 4B. Armazenamento e Contingência Resiliente Local JSON (Modo Offline)
// -------------------------------------------------------------------------
define('PRODUCTS_JSON_FILE', __DIR__ . '/produtos_offline.json');
define('BLOG_JSON_FILE', __DIR__ . '/blog_offline.json');

function getDefaultProducts() {
    return [
        [
            'id' => 1,
            'titulo' => 'Guia Prático: Entendendo e Apoiando Crianças com TDAH',
            'slug' => 'guia-pratico-tdah',
            'categoria' => 'TDAH',
            'preco' => 'R$ 49,90',
            'tipo' => 'E-book',
            'descricao' => 'Estratégias validadas pela neuropsicopedagogia para ajudar crianças com TDAH a desenvolverem foco e organização no dia a dia.',
            'imagem' => 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=1000&auto=format&fit=crop',
            'autor_nome' => 'Dra. Marina Silva',
            'autor_cargo' => 'Neuropsicopedagoga',
            'tags' => 'Novo,Para Pais',
            'beneficios' => '[{"text":"Estratégias práticas para melhorar o foco e a atenção"},{"text":"Rotinas adaptadas para a realidade familiar"},{"text":"Apoio no desenvolvimento da inteligência emocional"},{"text":"Técnicas para lidar com a impulsividade"}]'
        ],
        [
            'id' => 2,
            'titulo' => 'Atividades Lúdicas para Dislexia',
            'slug' => 'atividades-ludicas-dislexia',
            'categoria' => 'Dislexia',
            'preco' => 'R$ 39,90',
            'tipo' => 'E-book',
            'descricao' => 'Um caderno de atividades prontas para imprimir que auxiliam no processo de leitura e escrita de crianças com dislexia.',
            'imagem' => 'https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=1000&auto=format&fit=crop',
            'autor_nome' => 'Dra. Marina Silva',
            'autor_cargo' => 'Neuropsicopedagoga',
            'tags' => 'Mais Vendido,6-12 anos',
            'beneficios' => '[{"text":"Exercícios focados em consciência fonológica"},{"text":"Atividades lúdicas que não parecem lição de casa"},{"text":"Estímulo à memória visual e auditiva"},{"text":"Material pronto para impressão e uso imediato"}]'
        ],
        [
            'id' => 3,
            'titulo' => 'Rotinas Visuais para Autismo (TEA)',
            'slug' => 'rotinas-visuais-tea',
            'categoria' => 'Autismo',
            'preco' => 'Grátis',
            'tipo' => 'E-book',
            'descricao' => 'Material gratuito com cards visuais para estruturar a rotina de crianças no espectro autista, reduzindo a ansiedade.',
            'imagem' => 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?q=80&w=1000&auto=format&fit=crop',
            'autor_nome' => 'Dra. Marina Silva',
            'autor_cargo' => 'Neuropsicopedagoga',
            'tags' => 'Grátis,Material de Apoio',
            'beneficios' => '[{"text":"Redução da ansiedade e previsibilidade"},{"text":"Mais de 50 cards visuais de atividades diárias"},{"text":"Facilita a comunicação e a transição entre tarefas"},{"text":"Promove a autonomia e independência da criança"}]'
        ],
        [
            'id' => 4,
            'titulo' => 'Desenvolvimento Cognitivo na Primeira Infância',
            'slug' => 'desenvolvimento-cognitivo-infancia',
            'categoria' => 'Desenvolvimento Cognitivo',
            'preco' => 'R$ 29,90',
            'tipo' => 'E-book',
            'descricao' => 'Como estimular o cérebro do seu bebê nos primeiros anos de vida através de brincadeiras simples e afeto.',
            'imagem' => 'https://images.unsplash.com/photo-1594608661623-aa0bd3a69d98?q=80&w=1000&auto=format&fit=crop',
            'autor_nome' => 'Dra. Marina Silva',
            'autor_cargo' => 'Neuropsicopedagoga',
            'tags' => '0-5 anos',
            'beneficios' => '[{"text":"Entenda os marcos do desenvolvimento infantil"},{"text":"Brincadeiras que fortalecem o vínculo afetivo"},{"text":"Estímulos adequados para cada fase (0 a 5 anos)"},{"text":"Prevenção de atrasos no desenvolvimento"}]'
        ],
        [
            'id' => 5,
            'titulo' => 'Jogo da Memória das Emoções',
            'slug' => 'jogo-memoria-emocoes',
            'categoria' => 'Inteligência Emocional',
            'preco' => 'R$ 89,90',
            'tipo' => 'Jogo',
            'descricao' => 'Jogo de cartas resistente para ajudar crianças a identificar, nomear e expressar seus sentimentos de forma saudável.',
            'imagem' => 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?q=80&w=1000&auto=format&fit=crop',
            'autor_nome' => 'NeuropsicoAlerta',
            'autor_cargo' => 'Equipe Clínica',
            'tags' => 'Novo,4+ anos',
            'beneficios' => '[{"text":"Desenvolve a inteligência emocional brincando"},{"text":"Ajuda a criança a nomear e expressar sentimentos"},{"text":"Treina a memória visual e a atenção"},{"text":"Material resistente e durável, ideal para crianças"}]'
        ],
        [
            'id' => 6,
            'titulo' => 'Quebra-cabeça Silábico',
            'slug' => 'quebra-cabeca-silabico',
            'categoria' => 'Alfabetização',
            'preco' => 'R$ 119,90',
            'tipo' => 'Jogo',
            'descricao' => 'Peças de madeira com sílabas e imagens para estimular a consciência fonológica e a leitura inicial.',
            'imagem' => 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?q=80&w=1000&auto=format&fit=crop',
            'autor_nome' => 'NeuropsicoAlerta',
            'autor_cargo' => 'Equipe Clínica',
            'tags' => '6-8 anos',
            'beneficios' => '[{"text":"Estimula a consciência fonológica"},{"text":"Facilita o processo de alfabetização"},{"text":"Desenvolve a coordenação motora fina"},{"text":"Peças em madeira reflorestada de alta qualidade"}]'
        ],
        [
            'id' => 7,
            'titulo' => 'Trilha da Atenção e Foco',
            'slug' => 'trilha-atencao-foco',
            'categoria' => 'TDAH',
            'preco' => 'R$ 149,90',
            'tipo' => 'Jogo',
            'descricao' => 'Jogo de tabuleiro dinâmico focado em treinar o controle inibitório, atenção sustentada e memória de trabalho.',
            'imagem' => 'https://images.unsplash.com/photo-1606092195730-5d7b9af1efc5?q=80&w=1000&auto=format&fit=crop',
            'autor_nome' => 'NeuropsicoAlerta',
            'autor_cargo' => 'Equipe Clínica',
            'tags' => 'Mais Vendido,7+ anos',
            'beneficios' => '[{"text":"Treino intensivo de atenção sustentada"},{"text":"Desenvolve o controle inibitório (freio comportamental)"},{"text":"Estimula a memória de trabalho"},{"text":"Divertido para jogar em família ou no consultório"}]'
        ],
        [
            'id' => 8,
            'titulo' => 'Cartas de Habilidades Sociais',
            'slug' => 'cartas-habilidades-sociais',
            'categoria' => 'Autismo',
            'preco' => 'R$ 79,90',
            'tipo' => 'Jogo',
            'descricao' => 'Situações do cotidiano ilustradas para treinar respostas sociais, empatia e resolução de conflitos.',
            'imagem' => 'https://images.unsplash.com/photo-1576633587382-13ddf37a1fc1?q=80&w=1000&auto=format&fit=crop',
            'autor_nome' => 'NeuropsicoAlerta',
            'autor_cargo' => 'Equipe Clínica',
            'tags' => '8+ anos',
            'beneficios' => '[{"text":"Treino prático de empatia e leitura social"},{"text":"Ensina a resolver conflitos de forma assertiva"},{"text":"Prepara a criança para situações reais do dia a dia"},{"text":"Ótimo recurso para terapeutas e pais"}]'
        ]
    ];
}

function getDefaultBlogs() {
    return [
        [
            'id' => 1,
            'titulo' => 'Como identificar sinais de TDAH na primeira infância',
            'slug' => 'sinais-tdah-primeira-infancia',
            'categoria' => 'TDAH',
            'data_publicacao' => '15 Mai 2026',
            'tempo_leitura' => '5 min',
            'imagem' => 'https://images.unsplash.com/photo-1594608661623-aa0bd3a69d98?q=80&w=1000&auto=format&fit=crop',
            'resumo' => 'Aprenda a observar os comportamentos que podem indicar Transtorno de Déficit de Atenção e Hiperatividade em crianças pequenas.',
            'autor_nome' => 'Dra. Marina Silva',
            'autor_cargo' => 'Neuropsicopedagoga',
            'conteudo' => "O Transtorno do Déficit de Atenção com Hiperatividade (TDAH) é um transtorno neurobiológico, de causas genéticas, que aparece na infância e frequentemente acompanha o indivíduo por toda a sua vida.\n\n### Principais Sinais de Atenção:\n1. **Agitação física extrema**: Dificuldade para ficar sentado na aula ou à mesa de refeição.\n2. **Impulsividade exacerbada**: Atitudes precipitadas, sem freio ou noção de perigo físico imediato.\n3. **Dificuldade de Foco sustentável**: Não termina tarefas ou se distrai ao mínimo ruído ambiente."
        ],
        [
            'id' => 2,
            'titulo' => 'Dislexia não é falta de inteligência: Entenda o transtorno',
            'slug' => 'dislexia-nao-e-falta-de-inteligencia',
            'categoria' => 'Dislexia',
            'data_publicacao' => '10 Mai 2026',
            'tempo_leitura' => '7 min',
            'imagem' => 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=1000&auto=format&fit=crop',
            'resumo' => 'Desmistificando a dislexia e mostrando como o apoio correto pode transformar a jornada escolar da criança.',
            'autor_nome' => 'Dra. Marina Silva',
            'autor_cargo' => 'Neuropsicopedagoga',
            'conteudo' => 'A dislexia de desenvolvimento é uma alteração neurobiológica caracterizada pela dificuldade no reconhecimento preciso das palavras, soletração e decodificação de grafemas em fonemas.'
        ],
        [
            'id' => 3,
            'titulo' => '5 brincadeiras para estimular o desenvolvimento cognitivo',
            'slug' => 'brincadeiras-desenvolvimento-cognitivo',
            'categoria' => 'Desenvolvimento Cognitivo',
            'data_publicacao' => '02 Mai 2026',
            'tempo_leitura' => '4 min',
            'imagem' => 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?q=80&w=1000&auto=format&fit=crop',
            'resumo' => 'Atividades simples e divertidas que você pode fazer em casa para ajudar no desenvolvimento cerebral do seu filho.',
            'autor_nome' => 'Dra. Marina Silva',
            'autor_cargo' => 'Neuropsicopedagoga',
            'conteudo' => 'Brincar é a forma primordial pela qual a criança se comunica e compreende o mundo físico e social à sua volta. Atividades com jogos lúdicos fortalecem conexões neurais vitais.'
        ]
    ];
}

function loadProductsFromJson() {
    if (!file_exists(PRODUCTS_JSON_FILE)) {
        $default = getDefaultProducts();
        file_put_contents(PRODUCTS_JSON_FILE, json_encode($default, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
        return $default;
    }
    $content = file_get_contents(PRODUCTS_JSON_FILE);
    $data = json_decode($content, true);
    return is_array($data) ? $data : getDefaultProducts();
}

function saveProductsToJson($data) {
    file_put_contents(PRODUCTS_JSON_FILE, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
}

function loadBlogFromJson() {
    if (!file_exists(BLOG_JSON_FILE)) {
        $default = getDefaultBlogs();
        file_put_contents(BLOG_JSON_FILE, json_encode($default, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
        return $default;
    }
    $content = file_get_contents(BLOG_JSON_FILE);
    $data = json_decode($content, true);
    return is_array($data) ? $data : getDefaultBlogs();
}

function saveBlogToJson($data) {
    file_put_contents(BLOG_JSON_FILE, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
}

// -------------------------------------------------------------------------
// 5. Autenticação JWT e Paridade Criptográfica (Node / PHP)
// -------------------------------------------------------------------------
// Função para gerar JWT HS256 em PHP Puro
function generateJWT($user_id, $username, $secret) {
    $header = json_encode(['typ' => 'JWT', 'alg' => 'HS256']);
    $payload = json_encode([
        'id' => $user_id,
        'user' => $username,
        'exp' => time() + (3600 * 24), // Expira em 24 Horas
        'iat' => time()
    ]);
    
    $base64UrlHeader = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($header));
    $base64UrlPayload = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($payload));
    
    $signature = hash_hmac('sha256', $base64UrlHeader . "." . $base64UrlPayload, $secret, true);
    $base64UrlSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));
    
    return $base64UrlHeader . "." . $base64UrlPayload . "." . $base64UrlSignature;
}

// Validar se o token recebido no cabeçalho 'Authorization: Bearer <token>' é válido
function validateAuth($secret) {
    $authHeader = '';
    if (function_exists('getallheaders')) {
        $headers = getallheaders();
        foreach ($headers as $k => $v) {
            if (strtolower($k) === 'authorization') {
                $authHeader = $v;
                break;
            }
        }
    }
    if (empty($authHeader) && !empty($_SERVER['HTTP_AUTHORIZATION'])) {
        $authHeader = $_SERVER['HTTP_AUTHORIZATION'];
    }
    if (empty($authHeader) && !empty($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
        $authHeader = $_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
    }
    
    if (empty($authHeader) || strpos($authHeader, 'Bearer ') !== 0) {
        sendResponse(401, ["error" => "Token de autenticação ausente ou inválido."]);
    }
    
    $token = trim(substr($authHeader, 7));
    $parts = explode('.', $token);
    if (count($parts) !== 3) {
        sendResponse(401, ["error" => "Formato do token inválido."]);
    }
    
    list($header, $payload, $signature) = $parts;
    
    // Validar assinatura (comparação segura contra timing attacks)
    $validSignature = hash_hmac('sha256', $header . "." . $payload, $secret, true);
    $base64UrlSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($validSignature));
    
    if (!hash_equals($base64UrlSignature, $signature)) {
        sendResponse(403, ["error" => "Assinatura do token inválida."]);
    }
    
    $paddedPayload = strtr($payload, '-_', '+/');
    $remainder = strlen($paddedPayload) % 4;
    if ($remainder) {
        $paddedPayload .= str_repeat('=', 4 - $remainder);
    }
    $data = json_decode(base64_decode($paddedPayload), true);
    if (!is_array($data) || (isset($data['exp']) && $data['exp'] < time())) {
        sendResponse(401, ["error" => "Token de autenticação expirado."]);
    }
    
    return $data; // Retorna os dados decodificados do usuário
}

// -------------------------------------------------------------------------
// 6. Roteamento Inteligente Avançado
// -------------------------------------------------------------------------
$request_uri = $_SERVER['REQUEST_URI'];
// Remover query strings da URL para coincidir corretamente as rotas de API
$route = strtok($request_uri, '?');

// Normalizar caminhos (ex: /neuropsico/api/auth -> /api/auth se rodar em subpasta)
$api_pos = strpos($route, '/api/');
if ($api_pos !== false) {
    $route = substr($route, $api_pos);
}

$method = $_SERVER['REQUEST_METHOD'];

// -------------------------------------------------------------------------
// ROTAS DE AUTENTICAÇÃO (Login de Administração)
// -------------------------------------------------------------------------
if ($route === '/api/auth/login' && $method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $user = isset($input['username']) ? trim($input['username']) : '';
    $pass = isset($input['password']) ? (string)$input['password'] : '';
    
    if ($user === '' || $pass === '') {
        sendResponse(400, ["error" => "Usuário e senha são obrigatórios."]);
    }
    
    // 1. Verificar em banco de dados de produção
    if ($pdo !== null) {
        $stmt = $pdo->prepare("SELECT * FROM usuarios WHERE usuario = ? LIMIT 1");
        $stmt->execute([$user]);
        $db_user_data = $stmt->fetch();
        $computed_hash = hash_hmac('sha256', $pass, $jwt_secret);
        
        if ($db_user_data && hash_equals((string)$db_user_data['senha_hash'], $computed_hash)) {
            $token = generateJWT($db_user_data['id'], $db_user_data['usuario'], $jwt_secret);
            sendResponse(200, [
                "success" => true,
                "msg" => "Login realizado com sucesso!",
                "username" => $db_user_data['usuario'],
                "name" => $db_user_data['nome'],
                "token" => $token
            ]);
        }

        // Sincroniza hash caso ADMIN_USER / ADMIN_PASSWORD / JWT_SECRET tenham sido alterados no .env
        $envAdminUser = trim(getEnvVar('ADMIN_USER', ''));
        $envAdminPass = getEnvVar('ADMIN_PASSWORD', '');
        if ($envAdminUser !== '' && $envAdminPass !== '' && hash_equals($envAdminUser, $user) && hash_equals($envAdminPass, $pass)) {
            if ($db_user_data) {
                $upd = $pdo->prepare("UPDATE usuarios SET senha_hash = ? WHERE id = ?");
                $upd->execute([$computed_hash, $db_user_data['id']]);
                $uid = $db_user_data['id'];
                $uname = $db_user_data['nome'];
            } else {
                $ins = $pdo->prepare("INSERT INTO usuarios (nome, usuario, senha_hash, nivel, especialidade) VALUES (?, ?, ?, ?, ?)");
                $ins->execute(['Dra. Andreia Britto', $envAdminUser, $computed_hash, 'admin', 'Neuropsicopedagoga']);
                $uid = $pdo->lastInsertId();
                $uname = 'Dra. Andreia Britto';
            }
            $token = generateJWT($uid, $envAdminUser, $jwt_secret);
            sendResponse(200, [
                "success" => true,
                "msg" => "Login realizado com sucesso!",
                "username" => $envAdminUser,
                "name" => $uname,
                "token" => $token
            ]);
        }
    }
    
    // 2. Se o banco não estiver conectado, informar claramente em vez de gerar token fantasma (id: 999)
    if ($pdo === null) {
        sendResponse(503, [
            "error" => "Banco de dados indisponível. Verifique as credenciais no arquivo .env e a liberação do MySQL.",
            "details" => $pdo_error
        ]);
    }
    
    sendResponse(401, ["error" => "Usuário ou senha inválidos."]);
}

// -------------------------------------------------------------------------
// ROTAS DO PORTFÓLIO DE PRESTADORES
// -------------------------------------------------------------------------
if ($route === '/api/providers' && $method === 'GET') {
    $stmt = $pdo->query("SELECT * FROM prestadores WHERE ativo = 1 ORDER BY nome ASC");
    sendResponse(200, $stmt->fetchAll());
}

if ($route === '/api/providers' && $method === 'POST') {
    $user_data = validateAuth($jwt_secret); // Requer Admin autenticado
    
    $input = json_decode(file_get_contents('php://input'), true);
    $nome = isset($input['nome']) ? trim($input['nome']) : '';
    $especialidade = isset($input['especialidade']) ? trim($input['especialidade']) : '';
    $descricao = isset($input['descricao']) ? trim($input['descricao']) : '';
    $crp_crn = isset($input['crp_crn']) ? trim($input['crp_crn']) : '';
    $instagram = isset($input['instagram']) ? trim($input['instagram']) : '';
    $whatsapp = isset($input['whatsapp']) ? trim($input['whatsapp']) : '';
    $foto = isset($input['foto']) ? trim($input['foto']) : NULL;
    
    if (empty($nome) || empty($especialidade)) {
        sendResponse(400, ["error" => "Nome e especialidade são campos obrigatórios."]);
    }
    
    $stmt = $pdo->prepare("INSERT INTO prestadores (nome, especialidade, crp_crn, instagram, whatsapp, descricao, foto) VALUES (?, ?, ?, ?, ?, ?, ?)");
    $stmt->execute([$nome, $especialidade, $crp_crn, $instagram, $whatsapp, $descricao, $foto]);
    
    sendResponse(201, ["success" => true, "id" => $pdo->lastInsertId(), "msg" => "Prestador cadastrado com sucesso!"]);
}

// Captura provisória para rotas de provedores individuais dinâmica baseada em Regex
if (preg_match('#^/api/providers/(\d+)$#', $route, $matches)) {
    $provider_id = intval($matches[1]);
    
    if ($method === 'GET') {
        $stmt = $pdo->prepare("SELECT * FROM prestadores WHERE id = ? LIMIT 1");
        $stmt->execute([$provider_id]);
        $provider = $stmt->fetch();
        if (!$provider) {
            sendResponse(404, ["error" => "Prestador não encontrado no sistema."]);
        }
        sendResponse(200, $provider);
    }
    
    if ($method === 'DELETE') {
        validateAuth($jwt_secret);
        $stmt = $pdo->prepare("DELETE FROM prestadores WHERE id = ?");
        $stmt->execute([$provider_id]);
        sendResponse(200, ["success" => true, "msg" => "Prestador removido com sucesso."]);
    }
}

// -------------------------------------------------------------------------
// ROTAS DE AVALIAÇÕES & FEEDBACKS (Com Filtro Antifraude)
// -------------------------------------------------------------------------
if ($route === '/api/reviews' && $method === 'GET') {
    $stmt = $pdo->query("SELECT a.*, p.nome as prestador_nome FROM avaliacoes a JOIN prestadores p ON a.prestador_id = p.id ORDER BY a.criado_em DESC");
    sendResponse(200, $stmt->fetchAll());
}

if ($route === '/api/reviews' && $method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $prestador_id = isset($input['prestador_id']) ? intval($input['prestador_id']) : 0;
    $cliente_nome = isset($input['cliente_nome']) ? trim($input['cliente_nome']) : '';
    $estrelas = isset($input['estrelas']) ? intval($input['estrelas']) : 5;
    $comentario = isset($input['comentario']) ? trim($input['comentario']) : '';
    
    if (empty($cliente_nome) || empty($comentario) || $prestador_id <= 0) {
        sendResponse(400, ["error" => "Nome, avaliação de estrelas e comentários válidos são requeridos."]);
    }
    
    // Filtro Antifraude de IP e Rate Limit
    $client_ip = getClientIp();
    
    // 1. Bloqueia duplicidade de uma mesma pessoa ao mesmo prestador
    $stmt = $pdo->prepare("SELECT id FROM avaliacoes WHERE prestador_id = ? AND ip_origem = ? LIMIT 1");
    $stmt->execute([$prestador_id, $client_ip]);
    if ($stmt->fetch()) {
        sendResponse(429, ["error" => "Você já enviou uma avaliação para este profissional a partir do seu dispositivo."]);
    }
    
    // 2. Bloqueia uso robótico excessivo (limita a no máximo 3 feedbacks acumulados diários por IP)
    $stmt = $pdo->prepare("SELECT COUNT(*) as total FROM avaliacoes WHERE ip_origem = ? AND criado_em > DATE_SUB(NOW(), INTERVAL 1 DAY)");
    $stmt->execute([$client_ip]);
    $total_hoje = $stmt->fetch()['total'];
    if ($total_hoje >= 3) {
        sendResponse(429, ["error" => "Limite de segurança atingido. Permitido apenas no máximo 3 avaliações diárias."]);
    }
    
    // 3. Filtro Sanitário de Linguagem Comercial (Moderador de Palavrões/Ofensas)
    $blacklist = ['porra', 'caralho', 'merda', 'caralhos', 'foda', 'puta', 'viado', 'corno', 'bosta', 'imbecil', 'idiota'];
    $comentario_normalizado = mb_strtolower($comentario, 'UTF-8');
    foreach ($blacklist as $badword) {
        if (strpos($comentario_normalizado, $badword) !== false) {
            sendResponse(400, ["error" => "Sua avaliação contém locuções comerciais contendo linguagem ofensiva não autorizada."]);
        }
    }
    
    // Registrar avaliação
    $dispositivo = isset($_SERVER['HTTP_USER_AGENT']) ? $_SERVER['HTTP_USER_AGENT'] : 'Desconhecido';
    $stmt = $pdo->prepare("INSERT INTO avaliacoes (prestador_id, cliente_nome, estrelas, comentario, ip_origem, dispositivo) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->execute([$prestador_id, $cliente_nome, $estrelas, $comentario, $client_ip, $dispositivo]);
    
    sendResponse(201, ["success" => true, "msg" => "Avaliação registrada com sucesso clínico!"]);
}

// -------------------------------------------------------------------------
// ROTAS DE PRODUTOS DA LOJA (Comercial / E-Com)
// -------------------------------------------------------------------------
if ($route === '/api/products' && $method === 'GET') {
    if ($pdo !== null) {
        $stmt = $pdo->query("SELECT * FROM produtos ORDER BY id ASC");
        sendResponse(200, $stmt->fetchAll());
    } else {
        sendResponse(200, loadProductsFromJson());
    }
}

if ($route === '/api/products' && $method === 'POST') {
    validateAuth($jwt_secret);
    
    $input = json_decode(file_get_contents('php://input'), true);
    $title = isset($input['titulo']) ? trim($input['titulo']) : '';
    $slug = isset($input['slug']) ? trim($input['slug']) : '';
    $category = isset($input['categoria']) ? trim($input['categoria']) : '';
    $price = isset($input['preco']) ? trim($input['preco']) : 'Grátis';
    $type = isset($input['tipo']) ? trim($input['tipo']) : 'E-book';
    $description = isset($input['descricao']) ? trim($input['descricao']) : '';
    $image = isset($input['imagem']) ? trim($input['imagem']) : '';
    $author_name = isset($input['autor_nome']) ? trim($input['autor_nome']) : 'Dra. Marina Silva';
    $author_role = isset($input['autor_cargo']) ? trim($input['autor_cargo']) : 'Neuropsicopedagoga';
    $badges = isset($input['tags']) ? trim($input['tags']) : '';
    
    // Tratamos benefits para que se for array/object vire JSON literal na gravação PDO e mantenha-se estruturado
    $benefits = isset($input['beneficios']) ? (is_string($input['beneficios']) ? $input['beneficios'] : json_encode($input['beneficios'])) : '[]';
    
    if (empty($title) || empty($slug) || empty($description)) {
        sendResponse(400, ["error" => "Parâmetros de produto insuficientes para criar registro."]);
    }
    
    if ($pdo !== null) {
        $stmt = $pdo->prepare("INSERT INTO produtos (titulo, slug, categoria, preco, tipo, descricao, imagem, autor_nome, autor_cargo, tags, beneficios) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([$title, $slug, $category, $price, $type, $description, $image, $author_name, $author_role, $badges, $benefits]);
        sendResponse(201, ["success" => true, "id" => $pdo->lastInsertId(), "msg" => "Produto adicionado com sucesso!"]);
    } else {
        $products = loadProductsFromJson();
        $next_id = count($products) > 0 ? max(array_column($products, 'id')) + 1 : 1;
        $new_prod = [
            'id' => $next_id,
            'titulo' => $title,
            'slug' => $slug,
            'categoria' => $category,
            'preco' => $price,
            'tipo' => $type,
            'descricao' => $description,
            'imagem' => $image,
            'autor_nome' => $author_name,
            'autor_cargo' => $author_role,
            'tags' => $badges,
            'beneficios' => $benefits
        ];
        $products[] = $new_prod;
        saveProductsToJson($products);
        sendResponse(201, ["success" => true, "id" => $next_id, "msg" => "Produto adicionado com sucesso (modo offline)!"]);
    }
}

// Rotas dinâmicas individuais para produtos
if (preg_match('#^/api/products/(\d+)$#', $route, $matches)) {
    $product_id = intval($matches[1]);
    
    if ($method === 'PUT') {
        validateAuth($jwt_secret);
        $input = json_decode(file_get_contents('php://input'), true);
        $title = isset($input['titulo']) ? trim($input['titulo']) : '';
        $slug = isset($input['slug']) ? trim($input['slug']) : '';
        $category = isset($input['categoria']) ? trim($input['categoria']) : '';
        $price = isset($input['preco']) ? trim($input['preco']) : 'Grátis';
        $type = isset($input['tipo']) ? trim($input['tipo']) : 'E-book';
        $description = isset($input['descricao']) ? trim($input['descricao']) : '';
        $image = isset($input['imagem']) ? trim($input['imagem']) : '';
        $author_name = isset($input['autor_nome']) ? trim($input['autor_nome']) : 'Dra. Marina Silva';
        $author_role = isset($input['autor_cargo']) ? trim($input['autor_cargo']) : 'Neuropsicopedagoga';
        $badges = isset($input['tags']) ? trim($input['tags']) : '';
        
        // Tratamos benefits para que se for array/object vire JSON literal na gravação PDO e mantenha-se estruturado
        $benefits = isset($input['beneficios']) ? (is_string($input['beneficios']) ? $input['beneficios'] : json_encode($input['beneficios'])) : '[]';
        
        if (empty($title) || empty($slug) || empty($description)) {
            sendResponse(400, ["error" => "Parâmetros de produto insuficientes para atualizar."]);
        }
        
        if ($pdo !== null) {
            $stmt = $pdo->prepare("UPDATE produtos SET titulo = ?, slug = ?, categoria = ?, preco = ?, tipo = ?, descricao = ?, imagem = ?, autor_nome = ?, autor_cargo = ?, tags = ?, beneficios = ? WHERE id = ?");
            $stmt->execute([$title, $slug, $category, $price, $type, $description, $image, $author_name, $author_role, $badges, $benefits, $product_id]);
            sendResponse(200, ["success" => true, "msg" => "Produto atualizado com sucesso!"]);
        } else {
            $products = loadProductsFromJson();
            $updated = false;
            foreach ($products as &$p) {
                if (intval($p['id']) === $product_id) {
                    $p['titulo'] = $title;
                    $p['slug'] = $slug;
                    $p['categoria'] = $category;
                    $p['preco'] = $price;
                    $p['tipo'] = $type;
                    $p['descricao'] = $description;
                    $p['imagem'] = $image;
                    $p['autor_nome'] = $author_name;
                    $p['autor_cargo'] = $author_role;
                    $p['tags'] = $badges;
                    $p['beneficios'] = $benefits;
                    $updated = true;
                    break;
                }
            }
            if ($updated) {
                saveProductsToJson($products);
                sendResponse(200, ["success" => true, "msg" => "Produto atualizado com sucesso (modo offline)!"]);
            } else {
                sendResponse(404, ["error" => "Produto não localizado no arquivo local offline."]);
            }
        }
    }
    
    if ($method === 'DELETE') {
        validateAuth($jwt_secret);
        if ($pdo !== null) {
            $stmt = $pdo->prepare("DELETE FROM produtos WHERE id = ?");
            $stmt->execute([$product_id]);
            sendResponse(200, ["success" => true, "msg" => "Produto removido com sucesso de seu catálogo!"]);
        } else {
            $products = loadProductsFromJson();
            $filtered = [];
            foreach ($products as $p) {
                if (intval($p['id']) !== $product_id) {
                    $filtered[] = $p;
                }
            }
            saveProductsToJson($filtered);
            sendResponse(200, ["success" => true, "msg" => "Produto removido com sucesso (modo offline)!"]);
        }
    }
}

// -------------------------------------------------------------------------
// ROTAS DO BLOG (Notícias / Posts)
// -------------------------------------------------------------------------
if ($route === '/api/blog' && $method === 'GET') {
    if ($pdo !== null) {
        $stmt = $pdo->query("SELECT * FROM blog_posts ORDER BY criado_em DESC");
        sendResponse(200, $stmt->fetchAll());
    } else {
        sendResponse(200, loadBlogFromJson());
    }
}

if ($route === '/api/blog' && $method === 'POST') {
    validateAuth($jwt_secret);
    
    $input = json_decode(file_get_contents('php://input'), true);
    $title = isset($input['titulo']) ? trim($input['titulo']) : '';
    $slug = isset($input['slug']) ? trim($input['slug']) : '';
    $category = isset($input['categoria']) ? trim($input['categoria']) : '';
    $readTime = isset($input['tempo_leitura']) ? trim($input['tempo_leitura']) : '5 min';
    $image = isset($input['imagem']) ? trim($input['imagem']) : '';
    $summary = isset($input['resumo']) ? trim($input['resumo']) : '';
    $conteudo = isset($input['conteudo']) ? trim($input['conteudo']) : '';
    $author_name = isset($input['autor_nome']) ? trim($input['autor_nome']) : 'Dra. Marina Silva';
    $author_role = isset($input['autor_cargo']) ? trim($input['autor_cargo']) : 'Neuropsicopedagoga';
    
    if (empty($title) || empty($slug) || empty($summary)) {
        sendResponse(400, ["error" => "Parâmetros do post incompleto."]);
    }
    
    $date = date('d M Y'); // Ex: '28 Mai 2026'
    
    if ($pdo !== null) {
        $stmt = $pdo->prepare("INSERT INTO blog_posts (titulo, slug, categoria, data_publicacao, tempo_leitura, imagem, resumo, autor_nome, autor_cargo, conteudo) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([$title, $slug, $category, $date, $readTime, $image, $summary, $author_name, $author_role, $conteudo]);
        sendResponse(201, ["success" => true, "id" => $pdo->lastInsertId(), "msg" => "Post publicado com sucesso no Blog!"]);
    } else {
        $blogs = loadBlogFromJson();
        $next_id = count($blogs) > 0 ? max(array_column($blogs, 'id')) + 1 : 1;
        $new_post = [
            'id' => $next_id,
            'titulo' => $title,
            'slug' => $slug,
            'categoria' => $category,
            'data_publicacao' => $date,
            'tempo_leitura' => $readTime,
            'imagem' => $image,
            'resumo' => $summary,
            'autor_nome' => $author_name,
            'autor_cargo' => $author_role,
            'conteudo' => $conteudo
        ];
        $blogs[] = $new_post;
        saveBlogToJson($blogs);
        sendResponse(201, ["success" => true, "id" => $next_id, "msg" => "Post publicado com sucesso (modo offline)!"]);
    }
}

// Rotas dinâmicas individuais para blog_posts
if (preg_match('#^/api/blog/(\d+)$#', $route, $matches)) {
    $post_id = intval($matches[1]);
    
    if ($method === 'PUT') {
        validateAuth($jwt_secret);
        $input = json_decode(file_get_contents('php://input'), true);
        $title = isset($input['titulo']) ? trim($input['titulo']) : '';
        $slug = isset($input['slug']) ? trim($input['slug']) : '';
        $category = isset($input['categoria']) ? trim($input['categoria']) : '';
        $readTime = isset($input['tempo_leitura']) ? trim($input['tempo_leitura']) : '5 min';
        $image = isset($input['imagem']) ? trim($input['imagem']) : '';
        $summary = isset($input['resumo']) ? trim($input['resumo']) : '';
        $conteudo = isset($input['conteudo']) ? trim($input['conteudo']) : '';
        $author_name = isset($input['autor_nome']) ? trim($input['autor_nome']) : 'Dra. Marina Silva';
        $author_role = isset($input['autor_cargo']) ? trim($input['autor_cargo']) : 'Neuropsicopedagoga';
        
        if (empty($title) || empty($slug) || empty($summary)) {
            sendResponse(400, ["error" => "Parâmetros do post incompletos para atualizar."]);
        }
        
        if ($pdo !== null) {
            $stmt = $pdo->prepare("UPDATE blog_posts SET titulo = ?, slug = ?, categoria = ?, tempo_leitura = ?, imagem = ?, resumo = ?, autor_nome = ?, autor_cargo = ?, conteudo = ? WHERE id = ?");
            $stmt->execute([$title, $slug, $category, $readTime, $image, $summary, $author_name, $author_role, $conteudo, $post_id]);
            sendResponse(200, ["success" => true, "msg" => "Artigo atualizado com sucesso no Blog!"]);
        } else {
            $blogs = loadBlogFromJson();
            $updated = false;
            foreach ($blogs as &$post) {
                if (intval($post['id']) === $post_id) {
                    $post['titulo'] = $title;
                    $post['slug'] = $slug;
                    $post['categoria'] = $category;
                    $post['tempo_leitura'] = $readTime;
                    $post['imagem'] = $image;
                    $post['resumo'] = $summary;
                    $post['conteudo'] = $conteudo;
                    $post['autor_nome'] = $author_name;
                    $post['autor_cargo'] = $author_role;
                    $updated = true;
                    break;
                }
            }
            if ($updated) {
                saveBlogToJson($blogs);
                sendResponse(200, ["success" => true, "msg" => "Artigo atualizado com sucesso (modo offline)!"]);
            } else {
                sendResponse(404, ["error" => "Artigo não localizado no arquivo local offline."]);
            }
        }
    }
    
    if ($method === 'DELETE') {
        validateAuth($jwt_secret);
        if ($pdo !== null) {
            $stmt = $pdo->prepare("DELETE FROM blog_posts WHERE id = ?");
            $stmt->execute([$post_id]);
            sendResponse(200, ["success" => true, "msg" => "Artigo removido com sucesso de seu blog!"]);
        } else {
            $blogs = loadBlogFromJson();
            $filtered = [];
            foreach ($blogs as $post) {
                if (intval($post['id']) !== $post_id) {
                    $filtered[] = $post;
                }
            }
            saveBlogToJson($filtered);
            sendResponse(200, ["success" => true, "msg" => "Artigo removido com sucesso (modo offline)!"]);
        }
    }
}

// -------------------------------------------------------------------------
// REQUISIÇÕES DE CONTATO (Leads & Mensagens de Formulário)
// -------------------------------------------------------------------------
if ($route === '/api/contact' && $method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $nome = isset($input['nome']) ? trim($input['nome']) : '';
    $email = isset($input['email']) ? trim($input['email']) : '';
    $telefone = isset($input['telefone']) ? trim($input['telefone']) : '';
    $servico = isset($input['servico']) ? trim($input['servico']) : '';
    $mensagem = isset($input['mensagem']) ? trim($input['mensagem']) : '';
    
    if (empty($nome) || empty($email) || empty($telefone) || empty($mensagem)) {
        sendResponse(400, ["error" => "Todos os campos obrigatórios devem ser preenchidos."]);
    }
    
    $stmt = $pdo->prepare("INSERT INTO mensagens (nome, email, telefone, servico, mensagem) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([$nome, $email, $telefone, $servico, $mensagem]);
    
    sendResponse(201, [
        "success" => true,
        "msg" => "Sua solicitação clínica foi recebida com pleno êxito!"
    ]);
}

// Visualizar contatos coletados na tela Administrativa
if ($route === '/api/admin/contact-requests' && $method === 'GET') {
    validateAuth($jwt_secret);
    $stmt = $pdo->query("SELECT * FROM mensagens ORDER BY criado_em DESC");
    sendResponse(200, $stmt->fetchAll());
}

if (preg_match('#^/api/admin/contact-requests/(\d+)/toggle-read$#', $route, $matches) && $method === 'POST') {
    validateAuth($jwt_secret);
    $id = intval($matches[1]);
    
    if ($pdo !== null) {
        $stmt = $pdo->prepare("SELECT lida FROM mensagens WHERE id = ?");
        $stmt->execute([$id]);
        $mensagem = $stmt->fetch();
        
        if ($mensagem) {
            $new_lida = $mensagem['lida'] ? 0 : 1;
            $stmtUpdate = $pdo->prepare("UPDATE mensagens SET lida = ? WHERE id = ?");
            $stmtUpdate->execute([$new_lida, $id]);
            sendResponse(200, ["success" => true, "msg" => "Status alterado."]);
        } else {
            sendResponse(404, ["error" => "Mensagem não encontrada."]);
        }
    }
    sendResponse(200, ["success" => true, "msg" => "Offline bypass."]);
}

if (preg_match('#^/api/admin/contact-requests/(\d+)$#', $route, $matches) && $method === 'DELETE') {
    validateAuth($jwt_secret);
    $id = intval($matches[1]);
    
    if ($pdo !== null) {
        $stmt = $pdo->prepare("DELETE FROM mensagens WHERE id = ?");
        $stmt->execute([$id]);
        sendResponse(200, ["success" => true, "msg" => "Mensagem excluída com sucesso."]);
    }
    sendResponse(200, ["success" => true, "msg" => "Offline bypass."]);
}

// -------------------------------------------------------------------------
// REQUISITO DE UPLOAD DE IMAGENS (Físico ou Paridade Base64)
// -------------------------------------------------------------------------
if ($route === '/api/upload' && $method === 'POST') {
    validateAuth($jwt_secret);
    
    // Fallback Redundante Compacto Base64 se a pasta /uploads não for gravável
    if (isset($_POST['upload_base64']) || isset($_POST['foto_base64'])) {
        $img_base64 = isset($_POST['upload_base64']) ? $_POST['upload_base64'] : $_POST['foto_base64'];
        sendResponse(200, [
            "success" => true, 
            "url" => $img_base64, 
            "msg" => "Upload realizado em formato inline de alta compatibilidade Base64."
        ]);
    }
    
    // Upload físico padrão
    if (isset($_FILES['photo']) && $_FILES['photo']['error'] === UPLOAD_ERR_OK) {
        $file_tmp = $_FILES['photo']['tmp_name'];
        $file_name = basename($_FILES['photo']['name']);
        
        // Gerar um nome único seguro contra sobrescritas
        $ext = pathinfo($file_name, PATHINFO_EXTENSION);
        $safe_name = uniqid('profile_') . '.' . $ext;
        
        // Diretório físico na Hostinger
        $upload_dir = dirname(__DIR__) . '/uploads/';
        if (!is_dir($upload_dir)) {
            mkdir($upload_dir, 0755, true);
        }
        
        $dest_path = $upload_dir . $safe_name;
        
        if (move_uploaded_file($file_tmp, $dest_path)) {
            sendResponse(200, [
                "success" => true,
                "url" => "/uploads/" . $safe_name,
                "msg" => "Upload físico realizado com sucesso!"
            ]);
        } else {
            // Se falhar o upload físico por permissão CHMOD na Hostinger, reverte automaticamente para base64
            $type = pathinfo($file_tmp, PATHINFO_EXTENSION);
            $img_data = file_get_contents($file_tmp);
            $base64_revert = 'data:image/' . $type . ';base64,' . base64_encode($img_data);
            sendResponse(200, [
                "success" => true, 
                "url" => $base64_revert, 
                "msg" => "Físico indisponível. Revertido automaticamente para codificação Base64 inline."
            ]);
        }
    }
    
    sendResponse(400, ["error" => "Nenhum arquivo físico ou Base64 detectado para upload."]);
}

// -------------------------------------------------------------------------
// Rota dedicada para Teste de Conexão e Diagnóstico de Banco de Dados
// -------------------------------------------------------------------------
if ($route === '/api/db-test') {
    if ($pdo !== null) {
        try {
            // Executa uma consulta básica rápida para confirmar funcionalidade plena
            $stmt = $pdo->query("SELECT 1");
            $test_query = $stmt->fetchColumn();
            
            // Buscar lista de tabelas presentes para enriquecer o diagnóstico
            $tables_stmt = $pdo->query("SHOW TABLES");
            $tables = $tables_stmt->fetchAll(PDO::FETCH_COLUMN);
            
            sendResponse(200, [
                "success" => true,
                "msg" => "Conexão com o banco de dados estabelecida com pleno êxito!",
                "connection" => "Ativa",
                "details" => [
                    "host" => $db_host,
                    "database" => $db_name,
                    "user" => $db_user,
                    "engine" => "MySQL / MariaDB via PDO",
                    "php_version" => phpversion(),
                    "tables_found" => count($tables),
                    "tables" => $tables
                ]
            ]);
        } catch (PDOException $e) {
            sendResponse(500, [
                "success" => false,
                "msg" => "Falha ao executar query de teste no banco de dados.",
                "error" => $e->getMessage(),
                "details" => [
                    "host" => $db_host,
                    "database" => $db_name,
                    "user" => $db_user
                ]
            ]);
        }
    } else {
        sendResponse(200, [
            "success" => false,
            "msg" => "Não foi possível conectar ao banco de dados.",
            "error" => $pdo_error,
            "details" => [
                "host" => $db_host,
                "database" => $db_name,
                "user" => $db_user
            ],
            "recommendations" => [
                "Hostinger Local" => "Se o seu site já está rodando na Hostinger, as credenciais no .env devem usar DB_HOST='localhost' e a senha correta criada para a base '$db_name'.",
                "Conexao Externa" => "Se o projeto está sendo testado de fora da Hostinger (como no AI Studio), a Hostinger frequentemente bloqueia conexões de IPs externos ao MySQL por padrão. Você precisará ir ao painel hPanel -> Bancos de Dados -> MySQL Remoto, e cadastrar o IP deste servidor, ou liberar acesso geral de qualquer IP ('%') para testes rápidos.",
                "Fichas e Tabelas" => "Você já possui o arquivo '/database_schema.sql' pronto para importações via phpMyAdmin ou MySQL Workbench para gerar todas as tabelas requeridas automaticamente!"
            ]
        ]);
    }
}

// -------------------------------------------------------------------------
// ROTA PÚBLICA DE CONFIGURAÇÕES GERAIS (USADO PELO FRONTEND E RODAPÉ)
// -------------------------------------------------------------------------
if ($route === '/api/site-settings' && $method === 'GET') {
    if ($pdo !== null) {
        $stmt = $pdo->query("SELECT * FROM site_settings WHERE id = 1 LIMIT 1");
        $settings = $stmt->fetch();
        if ($settings) {
            sendResponse(200, $settings);
        }
    }
    // Fallback vazio caso o BD não esteja rodando, o React cuidará do fallback context
    sendResponse(200, new stdClass());
}

// -------------------------------------------------------------------------
// GESTÃO DE CONFIGURAÇÕES DO SITE E PERFIL DO USUÁRIO
// -------------------------------------------------------------------------
if ($route === '/api/admin/site-settings' && $method === 'GET') {
    $user_data = validateAuth($jwt_secret);
    $stmt = $pdo->query("SELECT * FROM site_settings WHERE id = 1 LIMIT 1");
    sendResponse(200, $stmt->fetch());
}

if ($route === '/api/admin/site-settings' && $method === 'POST') {
    $user_data = validateAuth($jwt_secret);
    $input = json_decode(file_get_contents('php://input'), true);
    
    $stmt = $pdo->prepare("UPDATE site_settings SET titulo_site = ?, nome_clinica = ?, nome_responsavel = ?, telefone = ?, whatsapp = ?, email = ?, endereco = ?, instagram = ?, facebook = ? WHERE id = 1");
    $stmt->execute([
        $input['titulo_site'] ?? '', $input['nome_clinica'] ?? '', $input['nome_responsavel'] ?? '', 
        $input['telefone'] ?? '', $input['whatsapp'] ?? '', $input['email'] ?? '', 
        $input['endereco'] ?? '', $input['instagram'] ?? '', $input['facebook'] ?? ''
    ]);
    
    sendResponse(200, ["success" => true, "msg" => "Configurações do site atualizadas com sucesso!"]);
}

if ($route === '/api/admin/profile/diagnostic' && $method === 'GET') {
    $user_data = validateAuth($jwt_secret);
    checkDbConnection();
    sendResponse(200, [
        "success" => true,
        "msg" => "Banco de dados funcional para Perfil"
    ]);
}

if (preg_match('#^/api/profile/([a-zA-Z0-9_-]+)$#', $route, $matches) && $method === 'GET') {
    checkDbConnection();
    $username = $matches[1];
    $stmt = $pdo->prepare("SELECT nome, avatar, capa, telefone, bio, especialidade, instagram, linkedin FROM usuarios WHERE usuario = ? LIMIT 1");
    $stmt->execute([$username]);
    $res = $stmt->fetch();
    if ($res) {
        sendResponse(200, $res);
    } else {
        sendResponse(404, ["error" => "Perfil não encontrado"]);
    }
}

if ($route === '/api/admin/profile' && $method === 'GET') {
    $user_data = validateAuth($jwt_secret);
    
    // Fallback local caso DB não exista
    if ($pdo === null) {
        if ($user_data['id'] == 999) {
            sendResponse(200, [
                "id" => 999,
                "nome" => "Dra. Marina Silva (Local)",
                "usuario" => "admin",
                "avatar" => "https://images.unsplash.com/photo-1594608661623-aa0bd3a69d98?q=80&w=100",
                "capa" => "",
                "telefone" => "(11) 99999-8888",
                "nivel" => "admin",
                "bio" => "Profissional de desenvolvimento local.",
                "especialidade" => "Neuropsicopedagoga",
                "instagram" => "@marinasilva",
                "linkedin" => "marinasilva"
            ]);
        }
    }
    
    checkDbConnection();
    
    $stmt = $pdo->prepare("SELECT id, nome, usuario, avatar, capa, telefone, nivel, bio, especialidade, instagram, linkedin FROM usuarios WHERE id = ? LIMIT 1");
    $stmt->execute([$user_data['id']]);
    $res = $stmt->fetch();
    
    if (!$res && $user_data['id'] == 999) {
        sendResponse(200, [
            "id" => 999,
            "nome" => "Dra. Marina Silva (Local)",
            "usuario" => "admin",
            "avatar" => "https://images.unsplash.com/photo-1594608661623-aa0bd3a69d98?q=80&w=100",
            "capa" => "",
            "telefone" => "(11) 99999-8888",
            "nivel" => "admin",
            "bio" => "",
            "especialidade" => "",
            "instagram" => "",
            "linkedin" => ""
        ]);
    }
    sendResponse(200, $res);
}

if ($route === '/api/admin/profile' && $method === 'POST') {
    $user_data = validateAuth($jwt_secret);
    checkDbConnection();
    $input = json_decode(file_get_contents('php://input'), true);
    
    $fields = ["nome = ?", "avatar = ?", "capa = ?", "telefone = ?", "bio = ?", "especialidade = ?", "instagram = ?", "linkedin = ?"];
    $params = [
        $input['nome'] ?? '', 
        $input['avatar'] ?? '', 
        $input['capa'] ?? '', 
        $input['telefone'] ?? '', 
        $input['bio'] ?? '', 
        $input['especialidade'] ?? '', 
        $input['instagram'] ?? '', 
        $input['linkedin'] ?? ''
    ];
    
    if (!empty($input['password'])) {
        $fields[] = "senha_hash = ?";
        $params[] = hash_hmac('sha256', $input['password'], $jwt_secret);
    }
    
    $params[] = $user_data['id'];
    $sql = "UPDATE usuarios SET " . implode(", ", $fields) . " WHERE id = ?";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    
    sendResponse(200, ["success" => true, "msg" => "Perfil atualizado com sucesso!"]);
}

// -------------------------------------------------------------------------
// GESTÃO FINANCEIRA (VENDAS)
// -------------------------------------------------------------------------
if ($route === '/api/admin/sales' && $method === 'GET') {
    validateAuth($jwt_secret);
    $stmt = $pdo->query("SELECT * FROM vendas ORDER BY data_venda DESC");
    $vendas = $stmt->fetchAll();
    
    // Calcular estatísticas básicas
    $total_vendas = 0;
    foreach ($vendas as $v) {
        if ($v['status'] === 'Pago') {
            $total_vendas += floatval($v['valor']);
        }
    }
    
    sendResponse(200, [
        "vendas" => $vendas,
        "stats" => [
            "total_pago" => $total_vendas,
            "quantidade" => count($vendas)
        ]
    ]);
}

if ($route === '/api/admin/sales/toggle-status' && $method === 'POST') {
    validateAuth($jwt_secret);
    $input = json_decode(file_get_contents('php://input'), true);
    $id = isset($input['id']) ? intval($input['id']) : 0;
    $status = isset($input['status']) ? $input['status'] : '';
    
    if ($id > 0 && in_array($status, ['Pendente', 'Pago', 'Cancelado'])) {
        $stmt = $pdo->prepare("UPDATE vendas SET status = ? WHERE id = ?");
        $stmt->execute([$status, $id]);
        sendResponse(200, ["success" => true, "msg" => "Status do pedido atualizado!"]);
    }
    sendResponse(400, ["error" => "Dados inválidos para atualizar o pedido."]);
}

if ($route === '/api/sales' && $method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    $cliente_nome = isset($input['cliente_nome']) ? trim($input['cliente_nome']) : '';
    $cliente_email = isset($input['cliente_email']) ? trim($input['cliente_email']) : '';
    $produtos = isset($input['produtos']) && is_array($input['produtos']) ? $input['produtos'] : [];
    $metodo_pagamento = isset($input['metodo_pagamento']) ? $input['metodo_pagamento'] : 'PIX';
    
    if (empty($cliente_nome) || empty($cliente_email) || empty($produtos)) {
        sendResponse(400, ["error" => "Dados do checkout incompletos."]);
    }
    
    $inseridos = [];
    
    foreach ($produtos as $prod) {
        $rawPrice = 0;
        if (isset($prod['preco'])) {
            if (is_string($prod['preco'])) {
                $rawPrice = floatval(str_replace(',', '.', preg_replace('/[^\d.,]/', '', $prod['preco'])));
            } else if (is_numeric($prod['preco'])) {
                $rawPrice = floatval($prod['preco']);
            }
        }
        
        $produto_id = isset($prod['id']) ? intval($prod['id']) : null;
        $produto_nome = isset($prod['titulo']) ? $prod['titulo'] : (isset($prod['nome']) ? $prod['nome'] : 'Produto sem nome');
        
        if ($pdo !== null) {
            $stmt = $pdo->prepare("INSERT INTO vendas (cliente_nome, cliente_email, produto_id, produto_nome, valor, status, metodo_pagamento) VALUES (?, ?, ?, ?, ?, ?, ?)");
            $stmt->execute([
                $cliente_nome,
                $cliente_email,
                $produto_id,
                $produto_nome,
                number_format($rawPrice, 2, '.', ''),
                'Pago',
                $metodo_pagamento
            ]);
            $inserted_id = $pdo->lastInsertId();
            
            $inseridos[] = [
                'id' => $inserted_id,
                'cliente_nome' => $cliente_nome,
                'cliente_email' => $cliente_email,
                'produto_nome' => $produto_nome,
                'metodo_pagamento' => $metodo_pagamento,
                'status' => 'Pago'
            ];
        } else {
            // Em modo offline JSON fallback não há tabela de vendas, apenas ignorar por agora
            $inseridos[] = [
                'id' => time() + rand(1, 1000),
                'cliente_nome' => $cliente_nome,
                'cliente_email' => $cliente_email,
                'produto_nome' => $produto_nome,
                'metodo_pagamento' => $metodo_pagamento,
                'status' => 'Pago (Offline)'
            ];
        }
    }
    
    sendResponse(200, ["success" => true, "vendas" => $inseridos, "msg" => "Pedidos gerados com sucesso."]);
}

// -------------------------------------------------------------------------
// Rota da saúde do sistema (Health Check)
// -------------------------------------------------------------------------
if ($route === '/api/health') {
    sendResponse(200, [
        "status" => ($pdo !== null) ? "online" : "partial", 
        "engine" => "PHP " . phpversion(), 
        "database" => ($pdo !== null) ? "MySQL conectado via PDO" : "Desconectado: " . $pdo_error,
        "timestamp" => time()
    ]);
}

// Nenhuma rota encontrada
sendResponse(404, ["error" => "Rota da API não mapeada ou indisponível: " . $route]);
