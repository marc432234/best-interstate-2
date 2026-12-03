<?php

header('Content-Type: application/json; charset=utf-8');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

function quote_webhook_url(): ?string
{
    $fromEnv = getenv('ZAPIER_QUOTE_WEBHOOK');
    if (is_string($fromEnv) && $fromEnv !== '') {
        return $fromEnv;
    }

    $candidates = [
        dirname(__DIR__, 3) . '/zapier-quote-webhook.txt',
        dirname(__DIR__, 2) . '/.zapier-quote-webhook',
        dirname(__DIR__, 2) . '/zapier-quote-webhook.txt',
    ];

    foreach ($candidates as $file) {
        if (is_readable($file)) {
            $value = trim((string) file_get_contents($file));
            if ($value !== '') {
                return $value;
            }
        }
    }

    return null;
}

$webhook = quote_webhook_url();

if (!$webhook) {
    http_response_code(500);
    echo json_encode(['error' => 'Zapier webhook is not configured']);
    exit;
}

$body = file_get_contents('php://input');

$ch = curl_init($webhook);
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => $body,
    CURLOPT_HTTPHEADER => ['Content-Type: application/x-www-form-urlencoded'],
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 20,
]);

$response = curl_exec($ch);
$status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
$error = curl_error($ch);
curl_close($ch);

if ($response === false || $status >= 400) {
    http_response_code(502);
    echo json_encode(['error' => 'Webhook request failed', 'detail' => $error]);
    exit;
}

echo json_encode(['ok' => true]);
