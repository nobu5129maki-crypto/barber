<?php

declare(strict_types=1);

require __DIR__ . '/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    barber_json_response(['ok' => false, 'error' => 'POSTのみ'], 405);
}

$raw = file_get_contents('php://input');
$data = json_decode($raw ?: '', true);
if (!is_array($data)) {
    $data = $_POST;
}

$loginId = trim((string)($data['login_id'] ?? ''));
$password = (string)($data['password'] ?? '');

if ($loginId === '' || $password === '') {
    barber_json_response(['ok' => false, 'error' => '入力が不足しています'], 400);
}

if (!barber_verify_credentials($loginId, $password)) {
    barber_json_response(['ok' => false, 'error' => '認証に失敗しました'], 401);
}

barber_json_response(['ok' => true]);