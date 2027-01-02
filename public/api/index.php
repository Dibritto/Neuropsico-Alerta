<?php
/**
 * =========================================================================
 * NeuropsicoAlerta - Concentrador de API PHP (Arquitetura de Produção Hostinger)
 * Caminho do deploy: public_html/api/index.php
 * =========================================================================
 * Autor: AI Studio - Portabilidade Integrada
 */

// -------------------------------------------------------------------------
// 1. Cabeçalhos de Segurança, Controle de Acesso e CORS Restrito
// -------------------------------------------------------------------------
$reqOrigin = isset($_SERVER['HTTP_ORIGIN']) ? $_SERVER['HTTP_ORIGIN'] : '';
$hostHeader = isset($_SERVER['HTTP_HOST']) ? $_SERVER['HTTP_HOST'] : '';
if ($reqOrigin !== '' && $hostHeader !== '') {
    $parsedOriginHost = parse_url($reqOrigin, PHP_URL_HOST);
    $expectedHost = explode(':', $hostHeader)[0];
    if ($parsedOriginHost && strcasecmp($parsedOriginHost, $expectedHost) === 0) {
        header("Access-Control-Allow-Origin: " . $reqOrigin);
        header("Vary: Origin");
    }
}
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
$db_name = getEnvVar('DB_NAME', '');
$db_user = getEnvVar('DB_USER', '');
$db_pass = getEnvVar('DB_PASS', '');
$jwt_secret = getEnvVar('JWT_SECRET', '');
$has_jwt_secret = ($jwt_secret !== '');

function verifyPasswordHash($password, $storedHash, $jwt_secret) {
    if (!is_string($storedHash) || $storedHash === '') {
        return ['ok' => false, 'needs_rehash' => false];
    }
    if (preg_match('/^\$2[aby]\$/', $storedHash)) {
        return ['ok' => password_verify($password, $storedHash), 'needs_rehash' => false];
    }
    // Compatibilidade transitória com hash HMAC-SHA256 legado (atualizado para bcrypt no login)
    if ($jwt_secret !== '') {
        $legacy = hash_hmac('sha256', $password, $jwt_secret);
        if (hash_equals($storedHash, $legacy)) {
            return ['ok' => true, 'needs_rehash' => true];
        }
    }
    return ['ok' => false, 'needs_rehash' => false];
}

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
          `imagem` LONGTEXT NOT NULL,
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
          `imagem` LONGTEXT NOT NULL,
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
          `horario_funcionamento` VARCHAR(255) DEFAULT NULL,
          `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;");

        $pdo->exec("CREATE TABLE IF NOT EXISTS `site_content` (
          `section_key` VARCHAR(64) PRIMARY KEY,
          `content_json` LONGTEXT NOT NULL,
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

        // --- AUTO schema migrations (verifica colunas reais antes de alterar, sem depender de AFTER) ---
        $ensureColumn = function($table, $column, $definition) use ($pdo) {
            try {
                $stmt = $pdo->prepare("SHOW COLUMNS FROM `{$table}` LIKE ?");
                $stmt->execute([$column]);
                if (!$stmt->fetch()) {
                    $pdo->exec("ALTER TABLE `{$table}` ADD COLUMN `{$column}` {$definition}");
                }
            } catch (Exception $e) { /* ignore */ }
        };

        $ensureLongText = function($table, $column, $nullable = true) use ($pdo) {
            try {
                $stmt = $pdo->prepare("SHOW COLUMNS FROM `{$table}` LIKE ?");
                $stmt->execute([$column]);
                $col = $stmt->fetch();
                if ($col && stripos((string)($col['Type'] ?? ''), 'longtext') === false) {
                    $nullSql = $nullable ? 'DEFAULT NULL' : 'NOT NULL';
                    $pdo->exec("ALTER TABLE `{$table}` MODIFY COLUMN `{$column}` LONGTEXT {$nullSql}");
                }
            } catch (Exception $e) { /* ignore */ }
        };

        $ensureColumn('produtos', 'categoria', 'VARCHAR(100) NOT NULL');
        $ensureColumn('blog_posts', 'categoria', 'VARCHAR(150) NOT NULL');

        $ensureColumn('usuarios', 'avatar', 'LONGTEXT DEFAULT NULL');
        $ensureColumn('usuarios', 'capa', 'LONGTEXT DEFAULT NULL');
        $ensureColumn('usuarios', 'telefone', 'VARCHAR(30) DEFAULT NULL');
        $ensureColumn('usuarios', 'nivel', "VARCHAR(20) DEFAULT 'admin'");
        $ensureColumn('usuarios', 'bio', 'TEXT DEFAULT NULL');
        $ensureColumn('usuarios', 'especialidade', 'VARCHAR(150) DEFAULT NULL');
        $ensureColumn('usuarios', 'instagram', 'VARCHAR(150) DEFAULT NULL');
        $ensureColumn('usuarios', 'linkedin', 'VARCHAR(150) DEFAULT NULL');

        $ensureLongText('usuarios', 'avatar', true);
        $ensureLongText('usuarios', 'capa', true);
        $ensureLongText('produtos', 'imagem', false);
        $ensureLongText('blog_posts', 'imagem', false);

        try {
            $colPass = $pdo->query("SHOW COLUMNS FROM `usuarios` LIKE 'senha_hash'")->fetch();
            if ($colPass && preg_match('/varchar\((\d+)\)/i', (string)($colPass['Type'] ?? ''), $m) && intval($m[1]) < 255) {
                $pdo->exec("ALTER TABLE `usuarios` MODIFY COLUMN `senha_hash` VARCHAR(255) NOT NULL");
            }
        } catch (Exception $e) { /* ignore */ }

        try {
            $hasRespondida = $pdo->query("SHOW COLUMNS FROM `mensagens` LIKE 'respondida'")->fetch();
            $hasLida = $pdo->query("SHOW COLUMNS FROM `mensagens` LIKE 'lida'")->fetch();
            if ($hasRespondida && !$hasLida) {
                $pdo->exec("ALTER TABLE `mensagens` CHANGE COLUMN `respondida` `lida` TINYINT(1) DEFAULT 0");
            } elseif (!$hasLida) {
                $pdo->exec("ALTER TABLE `mensagens` ADD COLUMN `lida` TINYINT(1) DEFAULT 0");
            }
        } catch (Exception $e) { /* ignore */ }

        $ensureColumn('site_settings', 'horario_funcionamento', 'VARCHAR(255) DEFAULT NULL');

        // 0. Popular usuário admin somente se vazio e se ADMIN_USER/ADMIN_PASSWORD estiverem configurados
        $stmtUsers = $pdo->query("SELECT COUNT(*) FROM usuarios");
        if ($stmtUsers->fetchColumn() == 0) {
            $seedUser = trim(getEnvVar('ADMIN_USER', ''));
            $seedPass = getEnvVar('ADMIN_PASSWORD', '');
            if ($seedUser !== '' && $seedPass !== '') {
                $pass_hash = password_hash($seedPass, PASSWORD_BCRYPT);
                $pdo->prepare("INSERT INTO usuarios (nome, usuario, senha_hash, nivel) VALUES (?, ?, ?, ?)")
                    ->execute([$seedUser, $seedUser, $pass_hash, 'admin']);
            }
        }

        // Sem seed de dados fictícios: todo conteúdo deve vir exclusivamente do banco real.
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
        sendResponse(503, [
            "error" => "Conexão com o banco de dados indisponível no momento.",
            "tip" => "Verifique se as variáveis DB_HOST, DB_NAME, DB_USER e DB_PASS estão configuradas corretamente no servidor."
        ]);
    }
}

// Contingência JSON offline e dados fictícios removidos: todos os dados vêm exclusivamente do MySQL.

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
    if ($secret === '') {
        sendResponse(503, ["error" => "JWT_SECRET não configurado no servidor."]);
    }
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
if ($route !== '/api/') {
    $route = rtrim($route, '/');
}

$method = $_SERVER['REQUEST_METHOD'];

// -------------------------------------------------------------------------
// ROTAS DE AUTENTICAÇÃO (Login de Administração)
// -------------------------------------------------------------------------
if ($route === '/api/auth/login' && $method === 'POST') {
    if (!$has_jwt_secret) {
        sendResponse(503, ["error" => "JWT_SECRET não configurado no servidor."]);
    }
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
        
        if ($db_user_data) {
            $verification = verifyPasswordHash($pass, (string)$db_user_data['senha_hash'], $jwt_secret);
            if ($verification['ok']) {
                if ($verification['needs_rehash']) {
                    $rehash = password_hash($pass, PASSWORD_BCRYPT);
                    $pdo->prepare("UPDATE usuarios SET senha_hash = ? WHERE id = ?")->execute([$rehash, $db_user_data['id']]);
                }
                $token = generateJWT($db_user_data['id'], $db_user_data['usuario'], $jwt_secret);
                sendResponse(200, [
                    "success" => true,
                    "msg" => "Login realizado com sucesso!",
                    "username" => $db_user_data['usuario'],
                    "name" => $db_user_data['nome'],
                    "token" => $token
                ]);
            }
        }

        // Sincroniza hash bcrypt caso ADMIN_USER / ADMIN_PASSWORD estejam configurados no servidor
        $envAdminUser = trim(getEnvVar('ADMIN_USER', ''));
        $envAdminPass = getEnvVar('ADMIN_PASSWORD', '');
        if ($envAdminUser !== '' && $envAdminPass !== '' && hash_equals($envAdminUser, $user) && hash_equals($envAdminPass, $pass)) {
            $newHash = password_hash($pass, PASSWORD_BCRYPT);
            if ($db_user_data) {
                $upd = $pdo->prepare("UPDATE usuarios SET senha_hash = ? WHERE id = ?");
                $upd->execute([$newHash, $db_user_data['id']]);
                $uid = $db_user_data['id'];
                $uname = $db_user_data['nome'];
            } else {
                $ins = $pdo->prepare("INSERT INTO usuarios (nome, usuario, senha_hash, nivel) VALUES (?, ?, ?, ?)");
                $ins->execute([$envAdminUser, $envAdminUser, $newHash, 'admin']);
                $uid = $pdo->lastInsertId();
                $uname = $envAdminUser;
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
    
    // 2. Se o banco não estiver conectado, informar claramente
    if ($pdo === null) {
        sendResponse(503, [
            "error" => "Banco de dados indisponível. Verifique as credenciais no arquivo .env e a liberação do MySQL."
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
    checkDbConnection();
    $stmt = $pdo->query("SELECT * FROM produtos ORDER BY id DESC");
    sendResponse(200, $stmt->fetchAll());
}

if ($route === '/api/products' && $method === 'POST') {
    validateAuth($jwt_secret);
    checkDbConnection();

    $input = json_decode(file_get_contents('php://input'), true);
    $title = isset($input['titulo']) ? trim($input['titulo']) : '';
    $slug = isset($input['slug']) ? trim($input['slug']) : '';
    $category = isset($input['categoria']) ? trim($input['categoria']) : '';
    $price = isset($input['preco']) ? trim($input['preco']) : '';
    $type = (isset($input['tipo']) && $input['tipo'] === 'Jogo') ? 'Jogo' : 'E-book';
    $description = isset($input['descricao']) ? trim($input['descricao']) : '';
    $image = isset($input['imagem']) ? trim($input['imagem']) : '';
    $author_name = isset($input['autor_nome']) ? trim($input['autor_nome']) : '';
    $author_role = isset($input['autor_cargo']) ? trim($input['autor_cargo']) : '';
    $badges = isset($input['tags']) ? (is_array($input['tags']) ? implode(',', $input['tags']) : trim((string)$input['tags'])) : '';
    $benefits = isset($input['beneficios']) ? (is_string($input['beneficios']) ? $input['beneficios'] : json_encode($input['beneficios'])) : '[]';

    if (empty($title) || empty($slug) || empty($description)) {
        sendResponse(400, ["error" => "Título, slug e descrição do produto são obrigatórios."]);
    }

    try {
        $stmt = $pdo->prepare("INSERT INTO produtos (titulo, slug, categoria, preco, tipo, descricao, imagem, autor_nome, autor_cargo, tags, beneficios) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([$title, $slug, $category, $price, $type, $description, $image, $author_name, $author_role, $badges, $benefits]);
        sendResponse(201, ["success" => true, "id" => $pdo->lastInsertId(), "msg" => "Produto adicionado com sucesso!"]);
    } catch (PDOException $e) {
        if ($e->getCode() === '23000') {
            sendResponse(409, ["error" => "Já existe um produto cadastrado com este slug/título."]);
        }
        sendResponse(500, ["error" => "Erro de banco de dados ao criar produto."]);
    }
}

// Rotas dinâmicas individuais para produtos
if (preg_match('#^/api/products/(\d+)$#', $route, $matches)) {
    $product_id = intval($matches[1]);

    if ($method === 'PUT') {
        validateAuth($jwt_secret);
        checkDbConnection();
        $input = json_decode(file_get_contents('php://input'), true);
        $title = isset($input['titulo']) ? trim($input['titulo']) : '';
        $slug = isset($input['slug']) ? trim($input['slug']) : '';
        $category = isset($input['categoria']) ? trim($input['categoria']) : '';
        $price = isset($input['preco']) ? trim($input['preco']) : '';
        $type = (isset($input['tipo']) && $input['tipo'] === 'Jogo') ? 'Jogo' : 'E-book';
        $description = isset($input['descricao']) ? trim($input['descricao']) : '';
        $image = isset($input['imagem']) ? trim($input['imagem']) : '';
        $author_name = isset($input['autor_nome']) ? trim($input['autor_nome']) : '';
        $author_role = isset($input['autor_cargo']) ? trim($input['autor_cargo']) : '';
        $badges = isset($input['tags']) ? (is_array($input['tags']) ? implode(',', $input['tags']) : trim((string)$input['tags'])) : '';
        $benefits = isset($input['beneficios']) ? (is_string($input['beneficios']) ? $input['beneficios'] : json_encode($input['beneficios'])) : '[]';

        if (empty($title) || empty($slug) || empty($description)) {
            sendResponse(400, ["error" => "Título, slug e descrição do produto são obrigatórios."]);
        }

        try {
            $check = $pdo->prepare("SELECT id FROM produtos WHERE id = ? LIMIT 1");
            $check->execute([$product_id]);
            if (!$check->fetch()) {
                sendResponse(404, ["error" => "Produto não encontrado no banco de dados."]);
            }
            $stmt = $pdo->prepare("UPDATE produtos SET titulo = ?, slug = ?, categoria = ?, preco = ?, tipo = ?, descricao = ?, imagem = ?, autor_nome = ?, autor_cargo = ?, tags = ?, beneficios = ? WHERE id = ?");
            $stmt->execute([$title, $slug, $category, $price, $type, $description, $image, $author_name, $author_role, $badges, $benefits, $product_id]);
            sendResponse(200, ["success" => true, "msg" => "Produto atualizado com sucesso!"]);
        } catch (PDOException $e) {
            if ($e->getCode() === '23000') {
                sendResponse(409, ["error" => "Já existe outro produto usando este slug."]);
            }
            sendResponse(500, ["error" => "Erro de banco de dados ao atualizar produto."]);
        }
    }

    if ($method === 'DELETE') {
        validateAuth($jwt_secret);
        checkDbConnection();
        $stmt = $pdo->prepare("DELETE FROM produtos WHERE id = ?");
        $stmt->execute([$product_id]);
        if ($stmt->rowCount() === 0) {
            sendResponse(404, ["error" => "Produto não encontrado no banco de dados."]);
        }
        sendResponse(200, ["success" => true, "msg" => "Produto removido com sucesso do catálogo!"]);
    }
}

// -------------------------------------------------------------------------
// ROTAS DO BLOG (Notícias / Posts)
// -------------------------------------------------------------------------
if ($route === '/api/blog' && $method === 'GET') {
    checkDbConnection();
    $stmt = $pdo->query("SELECT * FROM blog_posts ORDER BY id DESC");
    sendResponse(200, $stmt->fetchAll());
}

if ($route === '/api/blog' && $method === 'POST') {
    validateAuth($jwt_secret);
    checkDbConnection();

    $input = json_decode(file_get_contents('php://input'), true);
    $title = isset($input['titulo']) ? trim($input['titulo']) : '';
    $slug = isset($input['slug']) ? trim($input['slug']) : '';
    $category = isset($input['categoria']) ? trim($input['categoria']) : '';
    $readTime = isset($input['tempo_leitura']) ? trim($input['tempo_leitura']) : '5 min';
    $image = isset($input['imagem']) ? trim($input['imagem']) : '';
    $summary = isset($input['resumo']) ? trim($input['resumo']) : '';
    $conteudo = isset($input['conteudo']) ? trim($input['conteudo']) : '';
    $author_name = isset($input['autor_nome']) ? trim($input['autor_nome']) : '';
    $author_role = isset($input['autor_cargo']) ? trim($input['autor_cargo']) : '';
    $date = (!empty($input['data_publicacao'])) ? trim($input['data_publicacao']) : date('d M Y');

    if (empty($title) || empty($slug) || empty($summary)) {
        sendResponse(400, ["error" => "Título, slug e resumo do artigo são obrigatórios."]);
    }

    try {
        $stmt = $pdo->prepare("INSERT INTO blog_posts (titulo, slug, categoria, data_publicacao, tempo_leitura, imagem, resumo, autor_nome, autor_cargo, conteudo) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([$title, $slug, $category, $date, $readTime, $image, $summary, $author_name, $author_role, $conteudo]);
        sendResponse(201, ["success" => true, "id" => $pdo->lastInsertId(), "msg" => "Post publicado com sucesso no Blog!"]);
    } catch (PDOException $e) {
        if ($e->getCode() === '23000') {
            sendResponse(409, ["error" => "Já existe um artigo cadastrado com este slug/título."]);
        }
        sendResponse(500, ["error" => "Erro de banco de dados ao criar artigo."]);
    }
}

// Rotas dinâmicas individuais para blog_posts
if (preg_match('#^/api/blog/(\d+)$#', $route, $matches)) {
    $post_id = intval($matches[1]);

    if ($method === 'PUT') {
        validateAuth($jwt_secret);
        checkDbConnection();
        $input = json_decode(file_get_contents('php://input'), true);
        $title = isset($input['titulo']) ? trim($input['titulo']) : '';
        $slug = isset($input['slug']) ? trim($input['slug']) : '';
        $category = isset($input['categoria']) ? trim($input['categoria']) : '';
        $date = isset($input['data_publicacao']) ? trim($input['data_publicacao']) : '';
        $readTime = isset($input['tempo_leitura']) ? trim($input['tempo_leitura']) : '5 min';
        $image = isset($input['imagem']) ? trim($input['imagem']) : '';
        $summary = isset($input['resumo']) ? trim($input['resumo']) : '';
        $conteudo = isset($input['conteudo']) ? trim($input['conteudo']) : '';
        $author_name = isset($input['autor_nome']) ? trim($input['autor_nome']) : '';
        $author_role = isset($input['autor_cargo']) ? trim($input['autor_cargo']) : '';

        if (empty($title) || empty($slug) || empty($summary)) {
            sendResponse(400, ["error" => "Título, slug e resumo do artigo são obrigatórios."]);
        }

        try {
            $check = $pdo->prepare("SELECT id FROM blog_posts WHERE id = ? LIMIT 1");
            $check->execute([$post_id]);
            if (!$check->fetch()) {
                sendResponse(404, ["error" => "Artigo não encontrado no banco de dados."]);
            }
            $stmt = $pdo->prepare("UPDATE blog_posts SET titulo = ?, slug = ?, categoria = ?, data_publicacao = ?, tempo_leitura = ?, imagem = ?, resumo = ?, autor_nome = ?, autor_cargo = ?, conteudo = ? WHERE id = ?");
            $stmt->execute([$title, $slug, $category, $date, $readTime, $image, $summary, $author_name, $author_role, $conteudo, $post_id]);
            sendResponse(200, ["success" => true, "msg" => "Artigo atualizado com sucesso no Blog!"]);
        } catch (PDOException $e) {
            if ($e->getCode() === '23000') {
                sendResponse(409, ["error" => "Já existe outro artigo usando este slug."]);
            }
            sendResponse(500, ["error" => "Erro de banco de dados ao atualizar artigo."]);
        }
    }

    if ($method === 'DELETE') {
        validateAuth($jwt_secret);
        checkDbConnection();
        $stmt = $pdo->prepare("DELETE FROM blog_posts WHERE id = ?");
        $stmt->execute([$post_id]);
        if ($stmt->rowCount() === 0) {
            sendResponse(404, ["error" => "Artigo não encontrado no banco de dados."]);
        }
        sendResponse(200, ["success" => true, "msg" => "Artigo removido com sucesso do blog!"]);
    }
}

// -------------------------------------------------------------------------
// REQUISIÇÕES DE CONTATO (Leads & Mensagens de Formulário)
// -------------------------------------------------------------------------
if ($route === '/api/contact' && $method === 'POST') {
    checkDbConnection();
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
    checkDbConnection();
    $stmt = $pdo->query("SELECT * FROM mensagens ORDER BY criado_em DESC");
    sendResponse(200, $stmt->fetchAll());
}

if (preg_match('#^/api/admin/contact-requests/(\d+)/toggle-read$#', $route, $matches) && $method === 'POST') {
    validateAuth($jwt_secret);
    checkDbConnection();
    $id = intval($matches[1]);
    
    $stmt = $pdo->prepare("SELECT lida FROM mensagens WHERE id = ?");
    $stmt->execute([$id]);
    $mensagem = $stmt->fetch();
    
    if ($mensagem) {
        $new_lida = $mensagem['lida'] ? 0 : 1;
        $stmtUpdate = $pdo->prepare("UPDATE mensagens SET lida = ? WHERE id = ?");
        $stmtUpdate->execute([$new_lida, $id]);
        sendResponse(200, ["success" => true, "msg" => "Status alterado."]);
    }
    sendResponse(404, ["error" => "Mensagem não encontrada."]);
}

if (preg_match('#^/api/admin/contact-requests/(\d+)$#', $route, $matches) && $method === 'DELETE') {
    validateAuth($jwt_secret);
    checkDbConnection();
    $id = intval($matches[1]);
    
    $stmt = $pdo->prepare("DELETE FROM mensagens WHERE id = ?");
    $stmt->execute([$id]);
    sendResponse(200, ["success" => true, "msg" => "Mensagem excluída com sucesso."]);
}

// -------------------------------------------------------------------------
// NEWSLETTER (Paridade com backend Node)
// -------------------------------------------------------------------------
if ($route === '/api/newsletter' && $method === 'POST') {
    checkDbConnection();
    $input = json_decode(file_get_contents('php://input'), true);
    $email = isset($input['email']) ? strtolower(trim($input['email'])) : '';
    if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        sendResponse(400, ["error" => "Por favor, forneça um e-mail válido."]);
    }
    try {
        $stmt = $pdo->prepare("INSERT INTO newsletter (email) VALUES (?)");
        $stmt->execute([$email]);
        sendResponse(201, ["success" => true, "msg" => "E-mail cadastrado com sucesso na nossa newsletter!"]);
    } catch (PDOException $e) {
        if ($e->getCode() === '23000') {
            sendResponse(200, ["success" => true, "msg" => "Este e-mail já está cadastrado em nossa newsletter!"]);
        }
        sendResponse(500, ["error" => "Erro de banco de dados ao salvar assinatura."]);
    }
}

if ($route === '/api/admin/newsletter' && $method === 'GET') {
    validateAuth($jwt_secret);
    checkDbConnection();
    $stmt = $pdo->query("SELECT * FROM newsletter ORDER BY criado_em DESC");
    sendResponse(200, $stmt->fetchAll());
}

if (preg_match('#^/api/admin/newsletter/(\d+)$#', $route, $matches) && $method === 'DELETE') {
    validateAuth($jwt_secret);
    checkDbConnection();
    $id = intval($matches[1]);
    $stmt = $pdo->prepare("DELETE FROM newsletter WHERE id = ?");
    $stmt->execute([$id]);
    sendResponse(200, ["success" => true, "msg" => "Assinante removido!"]);
}

// -------------------------------------------------------------------------
// REQUISITO DE UPLOAD DE IMAGENS (Validação Estrita de Tipo, Extensão e Tamanho)
// -------------------------------------------------------------------------
if ($route === '/api/upload' && $method === 'POST') {
    validateAuth($jwt_secret);
    $max_bytes = 5 * 1024 * 1024; // 5 MB
    $allowed_mimes = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
        'image/gif' => 'gif'
    ];
    
    // Upload Base64 validado (apenas imagens permitidas)
    if (isset($_POST['upload_base64']) || isset($_POST['foto_base64'])) {
        $img_base64 = isset($_POST['upload_base64']) ? $_POST['upload_base64'] : $_POST['foto_base64'];
        if (!is_string($img_base64) || !preg_match('#^data:image/(jpeg|jpg|png|webp|gif);base64,([A-Za-z0-9+/=]+)$#', $img_base64, $m)) {
            sendResponse(400, ["error" => "Formato Base64 inválido. Envie apenas imagens JPG, PNG, WEBP ou GIF."]);
        }
        $decoded = base64_decode($m[2], true);
        if ($decoded === false || strlen($decoded) === 0 || strlen($decoded) > $max_bytes) {
            sendResponse(400, ["error" => "Imagem Base64 inválida ou excede o limite de 5 MB."]);
        }
        if (function_exists('finfo_open')) {
            $finfo = finfo_open(FILEINFO_MIME_TYPE);
            $detected = finfo_buffer($finfo, $decoded);
            finfo_close($finfo);
            if (!isset($allowed_mimes[$detected])) {
                sendResponse(400, ["error" => "Conteúdo do arquivo não é uma imagem válida."]);
            }
        }
        sendResponse(200, [
            "success" => true,
            "url" => $img_base64,
            "msg" => "Imagem validada e armazenada em formato Base64."
        ]);
    }
    
    // Upload físico validado
    if (isset($_FILES['photo']) && $_FILES['photo']['error'] === UPLOAD_ERR_OK) {
        if ($_FILES['photo']['size'] > $max_bytes) {
            sendResponse(400, ["error" => "A imagem excede o limite máximo de 5 MB."]);
        }
        $file_tmp = $_FILES['photo']['tmp_name'];
        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        $detected_mime = finfo_file($finfo, $file_tmp);
        finfo_close($finfo);

        if (!isset($allowed_mimes[$detected_mime]) || @getimagesize($file_tmp) === false) {
            sendResponse(400, ["error" => "Arquivo não permitido. Envie apenas imagens JPG, PNG, WEBP ou GIF."]);
        }
        
        $safe_ext = $allowed_mimes[$detected_mime];
        $safe_name = 'img_' . bin2hex(random_bytes(16)) . '.' . $safe_ext;
        $upload_dir = dirname(__DIR__) . '/uploads/';
        if (!is_dir($upload_dir)) {
            mkdir($upload_dir, 0755, true);
        }
        $dest_path = $upload_dir . $safe_name;
        
        if (move_uploaded_file($file_tmp, $dest_path)) {
            sendResponse(200, [
                "success" => true,
                "url" => "/uploads/" . $safe_name,
                "msg" => "Upload realizado com sucesso!"
            ]);
        } else {
            $img_data = file_get_contents($file_tmp);
            $base64_revert = 'data:' . $detected_mime . ';base64,' . base64_encode($img_data);
            sendResponse(200, [
                "success" => true,
                "url" => $base64_revert,
                "msg" => "Armazenamento físico indisponível; imagem convertida em Base64."
            ]);
        }
    }
    
    sendResponse(400, ["error" => "Nenhuma imagem válida enviada para upload."]);
}

// -------------------------------------------------------------------------
// Rota protegida para Teste de Conexão de Banco de Dados (somente Admin)
// -------------------------------------------------------------------------
if ($route === '/api/db-test') {
    validateAuth($jwt_secret);
    if ($pdo !== null) {
        try {
            $pdo->query("SELECT 1");
            $tables_stmt = $pdo->query("SHOW TABLES");
            $tables = $tables_stmt->fetchAll(PDO::FETCH_COLUMN);
            
            sendResponse(200, [
                "success" => true,
                "msg" => "Conexão com o banco de dados estabelecida com pleno êxito!",
                "connection" => "Ativa",
                "details" => [
                    "status" => "Conectado",
                    "engine" => "MySQL / MariaDB via PDO",
                    "tables_found" => count($tables)
                ]
            ]);
        } catch (PDOException $e) {
            sendResponse(500, [
                "success" => false,
                "msg" => "Falha ao executar query de teste no banco de dados."
            ]);
        }
    } else {
        sendResponse(503, [
            "success" => false,
            "msg" => "Não foi possível conectar ao banco de dados."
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
if ($route === '/api/admin/schema' && $method === 'GET') {
    validateAuth($jwt_secret);
    checkDbConnection();
    $tableRows = $pdo->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);
    $tables = [];
    foreach ($tableRows as $tblName) {
        if (!preg_match('/^[a-zA-Z0-9_]+$/', $tblName)) continue;
        $cols = $pdo->query("SHOW COLUMNS FROM `{$tblName}`")->fetchAll();
        $mappedCols = [];
        foreach ($cols as $c) {
            $mappedCols[] = [
                'name' => $c['Field'],
                'type' => $c['Type'],
                'nullable' => ($c['Null'] === 'YES'),
                'key' => $c['Key'] ?? '',
                'defaultValue' => $c['Default'] ?? null,
                'extra' => $c['Extra'] ?? ''
            ];
        }
        $tables[] = [
            'name' => $tblName,
            'columns' => $mappedCols
        ];
    }
    sendResponse(200, ["success" => true, "tables" => $tables]);
}

if ($route === '/api/admin/site-settings' && $method === 'GET') {
    $user_data = validateAuth($jwt_secret);
    checkDbConnection();
    $stmt = $pdo->query("SELECT * FROM site_settings WHERE id = 1 LIMIT 1");
    $row = $stmt->fetch();
    if (!$row) {
        sendResponse(200, [
            "id" => 1,
            "titulo_site" => "",
            "nome_clinica" => "",
            "nome_responsavel" => "",
            "telefone" => "",
            "whatsapp" => "",
            "email" => "",
            "endereco" => "",
            "instagram" => "",
            "facebook" => "",
            "horario_funcionamento" => ""
        ]);
    }
    sendResponse(200, $row);
}

if ($route === '/api/admin/site-settings' && $method === 'POST') {
    $user_data = validateAuth($jwt_secret);
    checkDbConnection();
    $rawBody = file_get_contents('php://input');
    $input = json_decode($rawBody, true);
    if (!is_array($input)) {
        sendResponse(400, ["error" => "Dados inválidos enviados para configurações."]);
    }

    try {
        $stmt = $pdo->prepare(
            "INSERT INTO site_settings (id, titulo_site, nome_clinica, nome_responsavel, telefone, whatsapp, email, endereco, instagram, facebook, horario_funcionamento)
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
               horario_funcionamento = VALUES(horario_funcionamento)"
        );
        $stmt->execute([
            trim((string)($input['titulo_site'] ?? '')),
            trim((string)($input['nome_clinica'] ?? '')),
            trim((string)($input['nome_responsavel'] ?? '')),
            trim((string)($input['telefone'] ?? '')),
            trim((string)($input['whatsapp'] ?? '')),
            trim((string)($input['email'] ?? '')),
            trim((string)($input['endereco'] ?? '')),
            trim((string)($input['instagram'] ?? '')),
            trim((string)($input['facebook'] ?? '')),
            trim((string)($input['horario_funcionamento'] ?? ''))
        ]);
        sendResponse(200, ["success" => true, "msg" => "Configurações do site atualizadas com sucesso!"]);
    } catch (PDOException $e) {
        if ($e->getCode() === '42S22') {
            sendResponse(500, ["error" => "Coluna ausente na tabela site_settings. Execute o schema.sql atualizado no banco de dados."]);
        }
        sendResponse(500, ["error" => "Erro de banco de dados ao salvar as configurações."]);
    }
}

// -------------------------------------------------------------------------
// PERSONALIZAÇÃO DE CONTEÚDO, IMAGENS E DESIGN SYSTEM (site_content)
// -------------------------------------------------------------------------
$allowedSiteContentSections = ['hero', 'services', 'about', 'values', 'contact', 'theme'];
$themeColorKeys = ['primary', 'primaryDark', 'secondary', 'accent', 'pageBg', 'surfaceBg', 'headingText', 'bodyText', 'footerBg'];

function isSafeSiteImageSrc($val) {
    if (!is_string($val)) return false;
    $trimmed = trim($val);
    if ($trimmed === '') return true;
    if (preg_match('/^https?:\/\/[^\s"\'<>]+$/i', $trimmed)) return true;
    if (preg_match('/^\/uploads\/[a-zA-Z0-9._\/-]+$/i', $trimmed)) return true;
    if (preg_match('/^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+\/=]+$/i', $trimmed)) return true;
    return false;
}

if ($route === '/api/site-content' && $method === 'GET') {
    header('Cache-Control: no-store');
    $sections = new stdClass();
    if ($pdo !== null) {
        try {
            $stmt = $pdo->query("SELECT section_key, content_json FROM site_content");
            $map = [];
            while ($row = $stmt->fetch()) {
                $key = (string)($row['section_key'] ?? '');
                if (!in_array($key, $allowedSiteContentSections, true)) continue;
                $decoded = json_decode((string)($row['content_json'] ?? ''), true);
                if (is_array($decoded)) {
                    $map[$key] = $decoded;
                }
            }
            $sections = empty($map) ? new stdClass() : $map;
        } catch (Exception $e) {
            $sections = new stdClass();
        }
    }
    sendResponse(200, ["sections" => $sections]);
}

if ($route === '/api/admin/site-content' && $method === 'GET') {
    validateAuth($jwt_secret);
    checkDbConnection();
    header('Cache-Control: no-store');
    try {
        $stmt = $pdo->query("SELECT section_key, content_json, updated_at FROM site_content");
        $map = [];
        $updatedAt = [];
        while ($row = $stmt->fetch()) {
            $key = (string)($row['section_key'] ?? '');
            if (!in_array($key, $allowedSiteContentSections, true)) continue;
            $decoded = json_decode((string)($row['content_json'] ?? ''), true);
            if (is_array($decoded)) {
                $map[$key] = $decoded;
                if (!empty($row['updated_at'])) {
                    $updatedAt[$key] = (string)$row['updated_at'];
                }
            }
        }
        sendResponse(200, [
            "sections" => empty($map) ? new stdClass() : $map,
            "updatedAt" => empty($updatedAt) ? new stdClass() : $updatedAt
        ]);
    } catch (Exception $e) {
        sendResponse(500, ["error" => "Erro de banco de dados ao carregar personalização do site."]);
    }
}

if (preg_match('/^\/api\/admin\/site-content\/([a-zA-Z0-9_-]+)$/', $route, $m) && $method === 'POST') {
    validateAuth($jwt_secret);
    checkDbConnection();
    $section = trim($m[1]);
    if (!in_array($section, $allowedSiteContentSections, true)) {
        sendResponse(400, ["error" => "Seção inválida para personalização."]);
    }
    $rawBody = file_get_contents('php://input');
    $body = json_decode($rawBody, true);
    $payload = isset($body['content']) && is_array($body['content']) ? $body['content'] : null;
    if ($payload === null) {
        sendResponse(400, ["error" => "Dados inválidos enviados para a seção."]);
    }

    if ($section === 'theme') {
        $sanitizedTheme = [];
        foreach ($themeColorKeys as $key) {
            $val = isset($payload[$key]) && is_string($payload[$key]) ? trim($payload[$key]) : '';
            if (!preg_match('/^#[0-9a-fA-F]{6}$/', $val)) {
                sendResponse(400, ["error" => "Cor inválida para \"{$key}\". Use o formato hexadecimal #RRGGBB."]);
            }
            $sanitizedTheme[$key] = strtolower($val);
        }
        $payload = $sanitizedTheme;
    }

    if ($section === 'hero') {
        if (!isSafeSiteImageSrc($payload['mainImage'] ?? '')) {
            sendResponse(400, ["error" => "Imagem principal inválida. Envie JPG/PNG/WebP/GIF ou URL http(s)."]);
        }
        if (!isSafeSiteImageSrc($payload['bgImage'] ?? '')) {
            sendResponse(400, ["error" => "Imagem de fundo inválida. Envie JPG/PNG/WebP/GIF ou URL http(s)."]);
        }
    }

    $json = json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($json === false) {
        sendResponse(400, ["error" => "Não foi possível serializar o conteúdo da seção."]);
    }
    if (strlen($json) > 15 * 1024 * 1024) {
        sendResponse(413, ["error" => "O conteúdo desta seção excedeu o limite máximo permitido."]);
    }

    try {
        $stmt = $pdo->prepare(
            "INSERT INTO site_content (section_key, content_json)
             VALUES (?, ?)
             ON DUPLICATE KEY UPDATE content_json = VALUES(content_json)"
        );
        $stmt->execute([$section, $json]);
        sendResponse(200, [
            "success" => true,
            "section" => $section,
            "content" => $payload,
            "msg" => $section === 'theme' ? "Paleta de cores salva com sucesso!" : "Seção salva com sucesso!"
        ]);
    } catch (PDOException $e) {
        $msg = $e->getMessage();
        if (stripos($msg, 'max_allowed_packet') !== false || $e->getCode() === '22001') {
            sendResponse(413, ["error" => "A imagem enviada é muito grande para o banco de dados. Reduza o tamanho ou use uma URL."]);
        }
        sendResponse(500, ["error" => "Erro de banco de dados ao salvar o conteúdo da seção."]);
    }
}

if (preg_match('/^\/api\/admin\/site-content\/([a-zA-Z0-9_-]+)$/', $route, $m) && $method === 'DELETE') {
    validateAuth($jwt_secret);
    checkDbConnection();
    $section = trim($m[1]);
    if (!in_array($section, $allowedSiteContentSections, true)) {
        sendResponse(400, ["error" => "Seção inválida."]);
    }
    try {
        $stmt = $pdo->prepare("DELETE FROM site_content WHERE section_key = ?");
        $stmt->execute([$section]);
        sendResponse(200, ["success" => true, "section" => $section, "msg" => "Seção restaurada para o padrão."]);
    } catch (Exception $e) {
        sendResponse(500, ["error" => "Erro de banco de dados ao restaurar seção."]);
    }
}

if ($route === '/api/admin/profile/diagnostic' && $method === 'GET') {
    $user_data = validateAuth($jwt_secret);
    checkDbConnection();
    $userId = isset($user_data['id']) ? intval($user_data['id']) : 0;
    try {
        $cols = $pdo->query("SHOW COLUMNS FROM usuarios")->fetchAll();
        $stmt = $pdo->prepare("SELECT id, nome, usuario, telefone, nivel, bio, especialidade, instagram, linkedin, (avatar IS NOT NULL AND avatar <> '') AS tem_avatar, (capa IS NOT NULL AND capa <> '') AS tem_capa FROM usuarios WHERE id = ? LIMIT 1");
        $stmt->execute([$userId]);
        sendResponse(200, [
            "success" => true,
            "user_id" => $userId,
            "database_user_record" => $stmt->fetch() ?: null,
            "table_columns" => $cols
        ]);
    } catch (PDOException $e) {
        sendResponse(500, [
            "error" => "Erro ao diagnosticar tabela usuarios.",
            "code" => $e->getCode()
        ]);
    }
}

if (preg_match('#^/api/profile/([a-zA-Z0-9_.-]+)$#', $route, $matches) && $method === 'GET') {
    checkDbConnection();
    $username = $matches[1];
    if (strpos($username, '..') !== false) {
        sendResponse(400, ["error" => "Perfil inválido."]);
    }
    try {
        header("Cache-Control: no-store, no-cache, must-revalidate");
        $res = false;
        $completenessExpr = "((avatar IS NOT NULL AND avatar <> '') + (capa IS NOT NULL AND capa <> '') + (telefone IS NOT NULL AND telefone <> '') + (bio IS NOT NULL AND bio <> '') + (especialidade IS NOT NULL AND especialidade <> '') + (instagram IS NOT NULL AND instagram <> '') + (linkedin IS NOT NULL AND linkedin <> ''))";

        if ($username === 'admin') {
            $configuredAdmin = trim(getEnvVar('ADMIN_USER', ''));
            if ($configuredAdmin !== '') {
                $stmtAdmin = $pdo->prepare("SELECT nome, avatar, capa, telefone, bio, especialidade, instagram, linkedin FROM usuarios WHERE usuario = ? LIMIT 1");
                $stmtAdmin->execute([$configuredAdmin]);
                $res = $stmtAdmin->fetch();
            }
            if (!$res) {
                $stmtFallback = $pdo->query("SELECT nome, avatar, capa, telefone, bio, especialidade, instagram, linkedin FROM usuarios WHERE nivel = 'admin' ORDER BY {$completenessExpr} DESC, id DESC LIMIT 1");
                $res = $stmtFallback->fetch();
            }
            if (!$res) {
                $stmtAny = $pdo->query("SELECT nome, avatar, capa, telefone, bio, especialidade, instagram, linkedin FROM usuarios ORDER BY {$completenessExpr} DESC, id DESC LIMIT 1");
                $res = $stmtAny->fetch();
            }
        } else {
            $stmt = $pdo->prepare("SELECT nome, avatar, capa, telefone, bio, especialidade, instagram, linkedin FROM usuarios WHERE usuario = ? LIMIT 1");
            $stmt->execute([$username]);
            $res = $stmt->fetch();
        }

        if ($res) {
            sendResponse(200, $res);
        } else {
            sendResponse(404, ["error" => "Perfil não encontrado"]);
        }
    } catch (PDOException $e) {
        $sqlState = $e->getCode();
        if ($sqlState === '42S22') {
            sendResponse(500, [
                "error" => "Coluna ausente na tabela usuarios. Execute o schema.sql atualizado no banco de dados.",
                "unavailable" => true,
                "code" => $sqlState
            ]);
        }
        sendResponse(500, [
            "error" => "Erro de banco de dados ao carregar perfil.",
            "unavailable" => true,
            "code" => $sqlState
        ]);
    }
}

if ($route === '/api/admin/profile' && $method === 'GET') {
    $user_data = validateAuth($jwt_secret);
    checkDbConnection();
    $userId = isset($user_data['id']) ? intval($user_data['id']) : 0;
    if ($userId <= 0) {
        sendResponse(401, ["error" => "Sessão inválida. Faça login novamente."]);
    }

    try {
        $stmt = $pdo->prepare("SELECT id, nome, usuario, avatar, capa, telefone, nivel, bio, especialidade, instagram, linkedin FROM usuarios WHERE id = ? LIMIT 1");
        $stmt->execute([$userId]);
        $res = $stmt->fetch();
        if (!$res) {
            sendResponse(404, ["error" => "Usuário não encontrado no banco de dados."]);
        }
        sendResponse(200, $res);
    } catch (PDOException $e) {
        $sqlState = $e->getCode();
        if ($sqlState === '42S22') {
            sendResponse(500, [
                "error" => "Coluna ausente na tabela usuarios. Execute o schema.sql atualizado no banco de dados.",
                "code" => $sqlState
            ]);
        }
        sendResponse(500, [
            "error" => "Erro de banco de dados ao carregar perfil.",
            "code" => $sqlState
        ]);
    }
}

if ($route === '/api/admin/profile' && $method === 'POST') {
    $user_data = validateAuth($jwt_secret);
    checkDbConnection();
    $userId = isset($user_data['id']) ? intval($user_data['id']) : 0;
    if ($userId <= 0) {
        sendResponse(401, ["error" => "Sessão inválida. Faça login novamente."]);
    }

    $rawBody = file_get_contents('php://input');
    if ($rawBody === false || trim($rawBody) === '') {
        sendResponse(413, ["error" => "Corpo da requisição vazio ou excedeu o limite do servidor (post_max_size). Reduza o tamanho das imagens e tente novamente."]);
    }

    $input = json_decode($rawBody, true);
    if (!is_array($input)) {
        sendResponse(400, ["error" => "Dados JSON inválidos ao atualizar perfil."]);
    }

    try {
        $oldStmt = $pdo->prepare("SELECT id, nome, especialidade FROM usuarios WHERE id = ? LIMIT 1");
        $oldStmt->execute([$userId]);
        $oldRow = $oldStmt->fetch();
        if (!$oldRow) {
            sendResponse(404, ["error" => "Perfil não encontrado no banco de dados."]);
        }
        $oldName = trim((string)($oldRow['nome'] ?? ''));
        $oldCargo = trim((string)($oldRow['especialidade'] ?? ''));

        if (array_key_exists('nome', $input) && trim((string)($input['nome'] ?? '')) === '') {
            sendResponse(400, ["error" => "O nome completo é obrigatório."]);
        }

        $allowedFields = ['nome', 'avatar', 'capa', 'telefone', 'bio', 'especialidade', 'instagram', 'linkedin'];
        $fields = [];
        $params = [];

        foreach ($allowedFields as $field) {
            if (array_key_exists($field, $input)) {
                $val = $input[$field] === null ? '' : trim((string)$input[$field]);
                if (($field === 'avatar' || $field === 'capa') && $val !== '') {
                    if (strpos($val, 'uploads/') === 0) {
                        $val = '/' . $val;
                    }
                    $isValidImg = (bool)preg_match('#^(data:image/(jpeg|jpg|png|webp|gif);base64,|https?://|/uploads/)#i', $val);
                    if (!$isValidImg) {
                        sendResponse(400, ["error" => "URL ou formato de imagem inválido para o campo {$field}."]);
                    }
                }
                $fields[] = "`{$field}` = ?";
                $params[] = $val;
            }
        }

        if (isset($input['password']) && is_string($input['password']) && $input['password'] !== '') {
            if (strlen($input['password']) < 6) {
                sendResponse(400, ["error" => "A nova senha deve ter pelo menos 6 caracteres."]);
            }
            $fields[] = "`senha_hash` = ?";
            $params[] = password_hash($input['password'], PASSWORD_BCRYPT);
        }

        if (empty($fields)) {
            sendResponse(400, ["error" => "Nenhum campo para atualizar."]);
        }

        $params[] = $userId;
        $sql = "UPDATE usuarios SET " . implode(", ", $fields) . " WHERE id = ?";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);

        // Sincroniza autor_nome / autor_cargo apenas com os valores reais anteriores do banco (sem impedir o salvamento do perfil)
        try {
            $nextName = array_key_exists('nome', $input) ? trim((string)($input['nome'] ?? '')) : $oldName;
            $nextCargo = array_key_exists('especialidade', $input) ? trim((string)($input['especialidade'] ?? '')) : $oldCargo;

            if ($nextName !== '' && $oldName !== '' && $nextName !== $oldName) {
                $pdo->prepare("UPDATE produtos SET autor_nome = ? WHERE autor_nome = ?")->execute([$nextName, $oldName]);
                $pdo->prepare("UPDATE blog_posts SET autor_nome = ? WHERE autor_nome = ?")->execute([$nextName, $oldName]);
            }
            if ($nextCargo !== '' && $oldCargo !== '' && $nextCargo !== $oldCargo) {
                $pdo->prepare("UPDATE produtos SET autor_cargo = ? WHERE autor_cargo = ?")->execute([$nextCargo, $oldCargo]);
                $pdo->prepare("UPDATE blog_posts SET autor_cargo = ? WHERE autor_cargo = ?")->execute([$nextCargo, $oldCargo]);
            }
        } catch (PDOException $syncErr) {
            // Não invalida a atualização já gravada em usuarios
        }

        $refetch = $pdo->prepare("SELECT id, nome, usuario, avatar, capa, telefone, nivel, bio, especialidade, instagram, linkedin FROM usuarios WHERE id = ? LIMIT 1");
        $refetch->execute([$userId]);
        $updatedProfile = $refetch->fetch();

        sendResponse(200, [
            "success" => true,
            "msg" => "Perfil atualizado com sucesso!",
            "profile" => $updatedProfile ?: null
        ]);
    } catch (PDOException $e) {
        $sqlState = $e->getCode();
        $msg = $e->getMessage();
        if ($sqlState === '22001' || stripos($msg, 'max_allowed_packet') !== false || stripos($msg, 'packet too large') !== false) {
            sendResponse(413, ["error" => "A imagem enviada é muito grande para o banco de dados. Reduza a imagem ou use uma URL externa.", "code" => $sqlState]);
        }
        if ($sqlState === '42S22') {
            sendResponse(500, ["error" => "Coluna ausente na tabela usuarios. Execute o schema.sql atualizado no banco de dados.", "code" => $sqlState]);
        }
        sendResponse(500, ["error" => "Erro de banco de dados ao salvar o perfil (código {$sqlState}).", "code" => $sqlState]);
    }
}

// -------------------------------------------------------------------------
// GESTÃO FINANCEIRA (VENDAS)
// -------------------------------------------------------------------------
if ($route === '/api/admin/sales' && $method === 'GET') {
    validateAuth($jwt_secret);
    checkDbConnection();
    $stmt = $pdo->query("SELECT * FROM vendas ORDER BY id DESC");
    $vendas = $stmt->fetchAll();
    
    $total_vendas = 0;
    foreach ($vendas as &$v) {
        if (!isset($v['data_venda']) && isset($v['criado_em'])) $v['data_venda'] = $v['criado_em'];
        if (!isset($v['produto_nome']) && isset($v['produto_titulo'])) $v['produto_nome'] = $v['produto_titulo'];
        if ($v['status'] === 'Pago' || $v['status'] === 'Concluído') {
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
    checkDbConnection();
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
    checkDbConnection();
    $input = json_decode(file_get_contents('php://input'), true);
    
    $cliente_nome = isset($input['cliente_nome']) ? trim($input['cliente_nome']) : '';
    $cliente_email = isset($input['cliente_email']) ? trim($input['cliente_email']) : '';
    $produtos = isset($input['produtos']) && is_array($input['produtos']) ? $input['produtos'] : [];
    $allowed_methods = ['PIX', 'Cartão', 'Boleto', 'A combinar'];
    $metodo_pagamento = (isset($input['metodo_pagamento']) && in_array($input['metodo_pagamento'], $allowed_methods, true))
        ? $input['metodo_pagamento']
        : 'A combinar';
    
    if ($cliente_nome === '' || $cliente_email === '' || empty($produtos)) {
        sendResponse(400, ["error" => "Dados do pedido incompletos."]);
    }
    
    $inseridos = [];
    foreach ($produtos as $prod) {
        $produto_id = isset($prod['id']) ? intval($prod['id']) : 0;
        if ($produto_id <= 0) {
            sendResponse(400, ["error" => "Produto inválido no pedido."]);
        }
        // Preço e título sempre obtidos do banco de dados (nunca do navegador)
        $pStmt = $pdo->prepare("SELECT id, titulo, preco FROM produtos WHERE id = ? LIMIT 1");
        $pStmt->execute([$produto_id]);
        $dbProd = $pStmt->fetch();
        if (!$dbProd) {
            sendResponse(404, ["error" => "Produto #$produto_id não encontrado."]);
        }
        $qty = isset($prod['quantity']) ? max(1, min(50, intval($prod['quantity']))) : 1;
        $unitPrice = floatval(str_replace(',', '.', preg_replace('/[^\d.,]/', '', (string)$dbProd['preco'])));
        $totalPrice = $unitPrice * $qty;
        $pedido_id = '#' . substr((string)time(), -4) . random_int(10, 99);
        
        $stmt = $pdo->prepare("INSERT INTO vendas (pedido_id, cliente_nome, cliente_email, produto_id, produto_nome, produto_titulo, valor, status, metodo_pagamento) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([
            $pedido_id,
            $cliente_nome,
            $cliente_email,
            $dbProd['id'],
            $dbProd['titulo'],
            $dbProd['titulo'],
            number_format($totalPrice, 2, '.', ''),
            'Pendente',
            $metodo_pagamento
        ]);
        $inserted_id = $pdo->lastInsertId();
        
        $inseridos[] = [
            'id' => $inserted_id,
            'pedido_id' => $pedido_id,
            'cliente_nome' => $cliente_nome,
            'cliente_email' => $cliente_email,
            'produto_nome' => $dbProd['titulo'],
            'valor' => number_format($totalPrice, 2, '.', ''),
            'metodo_pagamento' => $metodo_pagamento,
            'status' => 'Pendente'
        ];
    }
    
    sendResponse(201, ["success" => true, "vendas" => $inseridos, "msg" => "Pedido registrado como pendente."]);
}

// -------------------------------------------------------------------------
// Rota da saúde do sistema (Health Check)
// -------------------------------------------------------------------------
if ($route === '/api/health') {
    sendResponse(200, [
        "status" => ($pdo !== null) ? "online" : "partial", 
        "engine" => "PHP " . phpversion(), 
        "database" => ($pdo !== null) ? "connected" : "disconnected",
        "timestamp" => time()
    ]);
}

// Nenhuma rota encontrada
sendResponse(404, ["error" => "Rota da API não mapeada ou indisponível: " . $route]);
