<?php

/*
| CORS: quali siti possono chiamare le API dal browser.
|
| Il portale clienti (React) gira su un'origine diversa dall'API, quindi il
| browser chiede il permesso prima di ogni chiamata. Qui si elencano SOLO le
| origini fidate (mai '*' quando supports_credentials è true: il browser lo
| rifiuterebbe e sarebbe comunque pericoloso).
|
| Le origini si scrivono in CORS_ALLOWED_ORIGINS, separate da virgola, con
| schema e porta: http://localhost:5173,https://www.esempio.it
*/

$origins = array_values(array_filter(array_map(
    'trim',
    explode(',', (string) env('CORS_ALLOWED_ORIGINS', env('FRONTEND_URL', 'http://localhost:5173'))),
)));

return [

    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],

    'allowed_origins' => $origins,

    'allowed_origins_patterns' => [],

    'allowed_headers' => [
        'Accept',
        'Accept-Language',
        'Content-Type',
        'X-Requested-With',
        'X-XSRF-TOKEN',
        'X-Request-Id',
        'Idempotency-Key',
    ],

    // Intestazioni che il JavaScript del portale può leggere nella risposta.
    'exposed_headers' => ['X-Request-Id', 'Retry-After', 'Content-Language'],

    // Il browser può ricordare l'esito del controllo preliminare per 10 minuti.
    'max_age' => 600,

    // Necessario per l'autenticazione con cookie di sessione (Sanctum SPA).
    'supports_credentials' => true,

];
