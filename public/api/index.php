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
// API de mesma origem: nenhum cabeçalho Access-Control-Allow-Origin é enviado.
ini_set('display_errors', '0');
set_exception_handler(function ($e) {
    error_log('[api] ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(["error" => "Erro interno no servidor."]);
});
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, PATCH, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

// Tratar requisição de pré-voo OPTIONS do navegador para máxima velocidade
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// -------------------------------------------------------------------------
// 2. Leitor de Variáveis de Ambiente (.env) Compatível de Alta Resiliência
// -------------------------------------------------------------------------
function loadEnv() {
    // Busca em duas localizações (raiz do public_html ou raiz da pasta api)
    $paths = [
        dirname(__DIR__, 2) . '/.env',
        dirname(__DIR__) . '/.env',
        __DIR__ . '/.env'
    ];
    
    foreach ($paths as $path) {
        if (file_exists($path)) {
            $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
            foreach ($lines as $line) {
                if (strpos(trim($line), '#') === 0) continue;
                list($name, $value) = explode('=', $line, 2) + [NULL, NULL];
                if ($name !== NULL) {
                    $name = trim($name);
                    $value = trim($value);
                    // Sanitização simples para remover aspas repetidas das strings
                    $value = trim($value, "\"'");
                    $_ENV[$name] = $value;
                    putenv("$name=$value");
                }
            }
            break; // Primeira ocorrência válida interrompe a busca
        }
    }
}
loadEnv();

$db_host = $_ENV['DB_HOST'] ?? 'localhost';
$db_name = $_ENV['DB_NAME'] ?? '';
$db_user = $_ENV['DB_USER'] ?? '';
$db_pass = $_ENV['DB_PASS'] ?? '';
// Sem valor padrão: a chave precisa existir no .env do servidor.
$jwt_secret = $_ENV['JWT_SECRET'] ?? '';
define('MIN_PASSWORD_LENGTH', 12);

function requireJwtSecret($secret) {
    if (strlen($secret) < 32 || $secret === 'secret_key_neuro_2026_jwt!') {
        sendResponse(503, ["error" => "Autenticação não configurada no servidor."]);
    }
}

function sendResponse($code, $data) {
    http_response_code($code);
    echo json_encode($data);
    exit();
}

// -------------------------------------------------------------------------
// 3. Banco de dados
// -------------------------------------------------------------------------
function installDatabase($pdo) {
    $pdo->exec(file_get_contents(__DIR__ . '/schema.sql'));

    // Catálogo e artigos iniciais, somente com a tabela vazia
    $conteudo = require __DIR__ . '/conteudo_inicial.php';
    foreach ($conteudo as $tabela => $linhas) {
        if ($pdo->query("SELECT COUNT(*) FROM `$tabela`")->fetchColumn() > 0) continue;
        foreach ($linhas as $linha) {
            $colunas = implode(', ', array_keys($linha));
            $marcas = implode(', ', array_fill(0, count($linha), '?'));
            $pdo->prepare("INSERT IGNORE INTO `$tabela` ($colunas) VALUES ($marcas)")->execute(array_values($linha));
        }
    }

    // O primeiro administrador só é criado com uma senha definida no .env
    $senha = $_ENV['ADMIN_PASSWORD'] ?? '';
    if ($pdo->query("SELECT COUNT(*) FROM usuarios")->fetchColumn() == 0 && strlen($senha) >= MIN_PASSWORD_LENGTH) {
        $usuario = !empty($_ENV['ADMIN_USER']) ? $_ENV['ADMIN_USER'] : 'admin';
        $pdo->prepare("INSERT INTO usuarios (nome, usuario, senha_hash, especialidade) VALUES (?, ?, ?, ?)")
            ->execute(['Dra. Andreia Britto', $usuario, password_hash($senha, PASSWORD_BCRYPT), 'Neuropsicopedagoga']);
    }
}

$pdo = null;
try {
    $options = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ];
    $pdo = new PDO("mysql:host=$db_host;dbname=$db_name;charset=utf8mb4", $db_user, $db_pass, $options);
} catch (PDOException $e) {
    error_log('[api] ' . $e->getMessage());
}

if ($pdo !== null) {
    // Instala enquanto não houver administrador (ou as tabelas não existirem)
    try {
        $instalado = $pdo->query("SELECT 1 FROM usuarios LIMIT 1")->fetchColumn();
    } catch (PDOException $e) {
        $instalado = false;
    }
    if (!$instalado) installDatabase($pdo);
    $pdo->setAttribute(PDO::ATTR_EMULATE_PREPARES, false);
}

// -------------------------------------------------------------------------
// 4. Utilitários
// -------------------------------------------------------------------------
function input() {
    $data = json_decode(file_get_contents('php://input'), true);
    return is_array($data) ? $data : [];
}

function field($data, $key, $default = '') {
    return isset($data[$key]) && is_scalar($data[$key]) ? trim((string)$data[$key]) : $default;
}

function run($sql, $params = []) {
    global $pdo;
    try {
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        return $stmt;
    } catch (PDOException $e) {
        if ($e->getCode() === '23000') {
            sendResponse(409, ["error" => "Já existe um registro com esses dados."]);
        }
        throw $e;
    }
}

// -------------------------------------------------------------------------
// 5. Autenticação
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
    requireJwtSecret($secret);
    $headers = getallheaders();
    $authHeader = isset($headers['Authorization']) ? $headers['Authorization'] : '';
    if (empty($authHeader) && isset($headers['authorization'])) {
        $authHeader = $headers['authorization'];
    }
    
    if (empty($authHeader)) {
        // Hospedagens com PHP via CGI/FastCGI repassam o cabeçalho por variável de ambiente
        $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    }
    
    if (empty($authHeader) || strpos($authHeader, 'Bearer ') !== 0) {
        sendResponse(401, ["error" => "Token de autenticação ausente ou inválido."]);
    }
    
    $token = substr($authHeader, 7);
    $parts = explode('.', $token);
    if (count($parts) !== 3) {
        sendResponse(401, ["error" => "Formato do token inválido."]);
    }
    
    list($header, $payload, $signature) = $parts;
    
    // Validar assinatura
    $validSignature = hash_hmac('sha256', $header . "." . $payload, $secret, true);
    $base64UrlSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($validSignature));
    
    if (!hash_equals($base64UrlSignature, $signature)) {
        sendResponse(403, ["error" => "Assinatura do token inválida."]);
    }
    
    $data = json_decode(base64_decode(strtr($payload, '-_', '+/')), true);
    if (!isset($data['id'], $data['exp']) || $data['exp'] < time()) {
        sendResponse(401, ["error" => "Token de autenticação expirado."]);
    }
    
    return $data; // Retorna os dados decodificados do usuário
}

// -------------------------------------------------------------------------
// 6. Rotas
// -------------------------------------------------------------------------
$route = strtok($_SERVER['REQUEST_URI'], '?');
$api_pos = strpos($route, '/api/');
if ($api_pos !== false) {
    $route = substr($route, $api_pos);
}
$method = $_SERVER['REQUEST_METHOD'];

if ($route === '/api/health') {
    sendResponse(200, ["status" => $pdo !== null ? "online" : "partial", "timestamp" => time()]);
}

// Sem integração de pagamento, nenhuma venda pode ser registrada pelo site
if ($route === '/api/sales' && $method === 'POST') {
    sendResponse(503, ["error" => "Pagamento online ainda não disponível."]);
}

if ($pdo === null) {
    sendResponse(503, ["error" => "Banco de dados indisponível no momento."]);
}

// --- Login ---------------------------------------------------------------
if ($route === '/api/auth/login' && $method === 'POST') {
    $data = input();
    $user = field($data, 'username');
    $pass = isset($data['password']) ? (string)$data['password'] : '';
    if ($user === '' || $pass === '') {
        sendResponse(400, ["error" => "Usuário e senha são obrigatórios."]);
    }
    requireJwtSecret($jwt_secret);

    // Limite: 5 falhas por IP a cada 15 minutos
    $ip = $_SERVER['REMOTE_ADDR'];
    $falhas = run("SELECT COUNT(*) FROM login_tentativas WHERE ip = ? AND criado_em > DATE_SUB(NOW(), INTERVAL 15 MINUTE)", [$ip])->fetchColumn();
    if ($falhas >= 5) {
        sendResponse(429, ["error" => "Muitas tentativas. Aguarde 15 minutos."]);
    }

    $conta = run("SELECT * FROM usuarios WHERE usuario = ? LIMIT 1", [$user])->fetch();
    if ($conta && password_verify($pass, $conta['senha_hash'])) {
        run("DELETE FROM login_tentativas WHERE ip = ?", [$ip]);
        sendResponse(200, [
            "success" => true,
            "msg" => "Login realizado com sucesso!",
            "username" => $conta['usuario'],
            "name" => $conta['nome'],
            "token" => generateJWT($conta['id'], $conta['usuario'], $jwt_secret)
        ]);
    }
    run("INSERT INTO login_tentativas (ip) VALUES (?)", [$ip]);
    sendResponse(401, ["error" => "Usuário ou senha inválidos."]);
}

// --- Rotas públicas ------------------------------------------------------
if ($route === '/api/products' && $method === 'GET') {
    sendResponse(200, run("SELECT * FROM produtos ORDER BY id DESC")->fetchAll());
}
if ($route === '/api/blog' && $method === 'GET') {
    sendResponse(200, run("SELECT * FROM blog_posts ORDER BY id DESC")->fetchAll());
}
if ($route === '/api/site-settings' && $method === 'GET') {
    sendResponse(200, run("SELECT * FROM site_settings WHERE id = 1")->fetch() ?: new stdClass());
}
if (preg_match('#^/api/profile/([^/]+)$#', $route, $m) && $method === 'GET') {
    $perfil = run("SELECT nome, avatar, capa, telefone, bio, especialidade, instagram, linkedin FROM usuarios WHERE usuario = ? LIMIT 1", [rawurldecode($m[1])])->fetch();
    $perfil ? sendResponse(200, $perfil) : sendResponse(404, ["error" => "Perfil não encontrado."]);
}
if ($route === '/api/contact' && $method === 'POST') {
    $data = input();
    $nome = field($data, 'nome');
    $email = field($data, 'email');
    $telefone = field($data, 'telefone');
    $mensagem = field($data, 'mensagem');
    if ($nome === '' || $email === '' || $telefone === '' || $mensagem === '') {
        sendResponse(400, ["error" => "Todos os campos obrigatórios devem ser preenchidos."]);
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($mensagem) > 5000) {
        sendResponse(400, ["error" => "Verifique o e-mail e o tamanho da mensagem."]);
    }
    run("INSERT INTO mensagens (nome, email, telefone, servico, mensagem) VALUES (?, ?, ?, ?, ?)", [$nome, $email, $telefone, field($data, 'servico'), $mensagem]);
    sendResponse(201, ["success" => true, "msg" => "Mensagem recebida."]);
}
if ($route === '/api/newsletter' && $method === 'POST') {
    $email = strtolower(field(input(), 'email'));
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        sendResponse(400, ["error" => "Por favor, forneça um e-mail válido."]);
    }
    $novo = run("INSERT IGNORE INTO newsletter (email) VALUES (?)", [$email])->rowCount() > 0;
    sendResponse($novo ? 201 : 200, ["success" => true, "msg" => $novo ? "E-mail cadastrado com sucesso na nossa newsletter!" : "Este e-mail já está cadastrado em nossa newsletter!"]);
}

// --- Daqui em diante, somente administrador autenticado ------------------
$rotas_admin = '#^/api/(admin/|upload$|db-test$|products(/\d+)?$|blog(/\d+)?$)#';
if (!preg_match($rotas_admin, $route)) {
    sendResponse(404, ["error" => "Rota não encontrada."]);
}
$sessao = validateAuth($jwt_secret);

// Produtos e artigos
$recursos = [
    'products' => ['produtos', ['titulo', 'slug', 'categoria', 'preco', 'tipo', 'descricao', 'imagem', 'autor_nome', 'autor_cargo', 'tags', 'beneficios'], ['titulo', 'slug', 'descricao']],
    'blog' => ['blog_posts', ['titulo', 'slug', 'categoria', 'data_publicacao', 'tempo_leitura', 'imagem', 'resumo', 'autor_nome', 'autor_cargo', 'conteudo'], ['titulo', 'slug', 'resumo']],
];
if (preg_match('#^/api/(products|blog)(?:/(\d+))?$#', $route, $m)) {
    list($tabela, $colunas, $obrigatorias) = $recursos[$m[1]];
    $id = isset($m[2]) ? intval($m[2]) : null;

    if ($method === 'DELETE' && $id) {
        run("DELETE FROM $tabela WHERE id = ?", [$id]);
        sendResponse(200, ["success" => true, "msg" => "Registro removido."]);
    }
    if (($method === 'POST' && !$id) || ($method === 'PUT' && $id)) {
        $data = input();
        if (isset($data['beneficios']) && is_array($data['beneficios'])) {
            $data['beneficios'] = json_encode($data['beneficios'], JSON_UNESCAPED_UNICODE);
        }
        $padroes = ['preco' => 'Grátis', 'tipo' => 'E-book', 'tempo_leitura' => '5 min', 'beneficios' => '[]',
                    'autor_nome' => 'Dra. Andreia Britto', 'autor_cargo' => 'Neuropsicopedagoga'];
        $valores = [];
        foreach ($colunas as $c) {
            $valores[] = field($data, $c, $padroes[$c] ?? '');
        }
        foreach ($obrigatorias as $c) {
            if (field($data, $c) === '') sendResponse(400, ["error" => "Campo obrigatório: $c."]);
        }
        $i = array_search('data_publicacao', $colunas);
        if ($i !== false && $valores[$i] === '') {
            $meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
            $valores[$i] = date('d ') . $meses[date('n') - 1] . date(' Y');
        }
        if ($method === 'POST') {
            run("INSERT INTO $tabela (" . implode(', ', $colunas) . ") VALUES (" . implode(', ', array_fill(0, count($colunas), '?')) . ")", $valores);
            sendResponse(201, ["success" => true, "id" => $pdo->lastInsertId(), "msg" => "Registro criado."]);
        }
        $valores[] = $id;
        run("UPDATE $tabela SET " . implode(' = ?, ', $colunas) . " = ? WHERE id = ?", $valores);
        sendResponse(200, ["success" => true, "msg" => "Registro atualizado."]);
    }
}

// Mensagens e newsletter
if ($route === '/api/admin/contact-requests' && $method === 'GET') {
    sendResponse(200, run("SELECT * FROM mensagens ORDER BY criado_em DESC")->fetchAll());
}
if (preg_match('#^/api/admin/contact-requests/(\d+)/toggle-read$#', $route, $m) && $method === 'POST') {
    $alterados = run("UPDATE mensagens SET lida = 1 - lida WHERE id = ?", [$m[1]])->rowCount();
    $alterados ? sendResponse(200, ["success" => true, "msg" => "Status alterado."]) : sendResponse(404, ["error" => "Mensagem não encontrada."]);
}
if (preg_match('#^/api/admin/contact-requests/(\d+)$#', $route, $m) && $method === 'DELETE') {
    run("DELETE FROM mensagens WHERE id = ?", [$m[1]]);
    sendResponse(200, ["success" => true, "msg" => "Mensagem excluída."]);
}
if ($route === '/api/admin/newsletter' && $method === 'GET') {
    sendResponse(200, run("SELECT * FROM newsletter ORDER BY criado_em DESC")->fetchAll());
}
if (preg_match('#^/api/admin/newsletter/(\d+)$#', $route, $m) && $method === 'DELETE') {
    run("DELETE FROM newsletter WHERE id = ?", [$m[1]]);
    sendResponse(200, ["success" => true, "msg" => "Assinante removido."]);
}

// Configurações do site
$campos_site = ['titulo_site', 'nome_clinica', 'nome_responsavel', 'telefone', 'whatsapp', 'email', 'endereco', 'instagram', 'facebook', 'horario_funcionamento'];
if ($route === '/api/admin/site-settings' && $method === 'GET') {
    sendResponse(200, run("SELECT * FROM site_settings WHERE id = 1")->fetch() ?: new stdClass());
}
if ($route === '/api/admin/site-settings' && $method === 'POST') {
    $data = input();
    $valores = array_map(function ($c) use ($data) { return field($data, $c); }, $campos_site);
    run("UPDATE site_settings SET " . implode(' = ?, ', $campos_site) . " = ? WHERE id = 1", $valores);
    sendResponse(200, ["success" => true, "msg" => "Configurações do site atualizadas com sucesso!"]);
}

// Perfil
if ($route === '/api/admin/profile' && $method === 'GET') {
    $perfil = run("SELECT id, nome, usuario, avatar, capa, telefone, nivel, bio, especialidade, instagram, linkedin FROM usuarios WHERE id = ?", [$sessao['id']])->fetch();
    $perfil ? sendResponse(200, $perfil) : sendResponse(404, ["error" => "Usuário não encontrado."]);
}
if ($route === '/api/admin/profile' && $method === 'POST') {
    $data = input();
    $campos = [];
    $valores = [];
    foreach (['nome', 'avatar', 'capa', 'telefone', 'bio', 'especialidade', 'instagram', 'linkedin'] as $c) {
        if (array_key_exists($c, $data)) {
            $campos[] = "$c = ?";
            $valores[] = $data[$c] === null ? null : field($data, $c);
        }
    }
    if (array_key_exists('nome', $data) && field($data, 'nome') === '') {
        sendResponse(400, ["error" => "O nome é obrigatório."]);
    }
    if (!empty($data['password'])) {
        if (strlen($data['password']) < MIN_PASSWORD_LENGTH) {
            sendResponse(400, ["error" => "A senha deve ter pelo menos " . MIN_PASSWORD_LENGTH . " caracteres."]);
        }
        $campos[] = "senha_hash = ?";
        $valores[] = password_hash($data['password'], PASSWORD_BCRYPT);
    }
    if (!$campos) sendResponse(400, ["error" => "Nenhum campo para atualizar."]);
    $valores[] = $sessao['id'];
    run("UPDATE usuarios SET " . implode(', ', $campos) . " WHERE id = ?", $valores);
    sendResponse(200, ["success" => true, "msg" => "Perfil atualizado com sucesso!"]);
}

// Vendas
if ($route === '/api/admin/sales' && $method === 'GET') {
    $vendas = run("SELECT * FROM vendas ORDER BY id DESC")->fetchAll();
    $total = 0;
    foreach ($vendas as $v) {
        if ($v['status'] === 'Pago' || $v['status'] === 'Concluído') $total += floatval($v['valor']);
    }
    sendResponse(200, ["vendas" => $vendas, "stats" => ["total_pago" => $total, "quantidade" => count($vendas)]]);
}
if ($route === '/api/admin/sales/toggle-status' && $method === 'POST') {
    $data = input();
    $id = intval($data['id'] ?? 0);
    $status = field($data, 'status');
    if ($id > 0 && in_array($status, ['Pendente', 'Pago', 'Cancelado'])) {
        run("UPDATE vendas SET status = ? WHERE id = ?", [$status, $id]);
        sendResponse(200, ["success" => true, "msg" => "Status do pedido atualizado!"]);
    }
    sendResponse(400, ["error" => "Dados inválidos para atualizar o pedido."]);
}

// Upload de imagens
if ($route === '/api/upload' && $method === 'POST') {
    validateAuth($jwt_secret);
    
    // Somente imagens: o tipo é determinado pelo conteúdo, nunca pelo nome enviado
    $allowed = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif'];
    $max_bytes = 5 * 1024 * 1024;
    
    if (!isset($_FILES['photo']) || $_FILES['photo']['error'] !== UPLOAD_ERR_OK) {
        sendResponse(400, ["error" => "Nenhum arquivo recebido."]);
    }
    $file_tmp = $_FILES['photo']['tmp_name'];
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($file_tmp);
    if ($_FILES['photo']['size'] > $max_bytes || !isset($allowed[$mime]) || getimagesize($file_tmp) === false) {
        sendResponse(400, ["error" => "Envie uma imagem JPG, PNG, WEBP ou GIF de até 5 MB."]);
    }
    
    $safe_name = bin2hex(random_bytes(16)) . '.' . $allowed[$mime];
    $upload_dir = dirname(__DIR__) . '/uploads/';
    if (!is_dir($upload_dir)) {
        mkdir($upload_dir, 0755, true);
    }
    if (!move_uploaded_file($file_tmp, $upload_dir . $safe_name)) {
        sendResponse(500, ["error" => "Não foi possível gravar o arquivo no servidor."]);
    }
    sendResponse(200, ["success" => true, "url" => "/uploads/" . $safe_name, "msg" => "Upload realizado com sucesso!"]);
}

// Diagnóstico
if ($route === '/api/db-test') {
    $tables = run("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);
    sendResponse(200, [
        "success" => true,
        "msg" => "Conexão com o banco de dados estabelecida.",
        "connection" => "Ativa",
        "details" => ["host" => $db_host, "database" => $db_name, "user" => $db_user, "engine" => "MySQL / MariaDB via PDO",
                      "php_version" => phpversion(), "tables_found" => count($tables), "tables" => $tables]
    ]);
}

sendResponse(404, ["error" => "Rota não encontrada."]);
