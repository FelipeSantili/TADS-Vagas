<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");

$json = file_get_contents('php://input');
$data = json_decode($json, true);

if ($data && isset($data['usuario'])) {
    date_default_timezone_set('America/Sao_Paulo');
    $hora = date('d/m/Y H:i:s');
    $linha = "[$hora] {$data['usuario']} {$data['acao']} a vaga {$data['vaga']}" . PHP_EOL;
    file_put_contents('historico.txt', $linha, FILE_APPEND);
    echo json_encode(['status' => 'sucesso']);
} else {
    echo json_encode(['status' => 'erro']);
}
?>