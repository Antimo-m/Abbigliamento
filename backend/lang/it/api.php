<?php

// Messaggi dell'API mostrati al cliente (italiano, lingua predefinita).
return [
    'health' => [
        'ok' => 'Il servizio è raggiungibile.',
    ],
    'errors' => [
        'bad_request' => 'Richiesta non valida.',
        'unauthenticated' => 'Devi accedere per continuare.',
        'forbidden' => 'Non hai i permessi per questa operazione.',
        'not_found' => 'Risorsa non trovata.',
        'method_not_allowed' => 'Metodo non consentito.',
        'conflict' => 'La richiesta è in conflitto con lo stato attuale.',
        'payload_too_large' => 'La richiesta è troppo grande.',
        'unsupported_media_type' => 'Formato non supportato.',
        'csrf_token_mismatch' => 'La sessione è scaduta: ricarica la pagina e riprova.',
        'unprocessable' => 'Dati non elaborabili.',
        'too_many_requests' => 'Troppe richieste: riprova tra poco.',
        'service_unavailable' => 'Servizio temporaneamente non disponibile.',
        'validation_failed' => 'Alcuni dati non sono validi.',
        'server_error' => 'Si è verificato un errore. Riprova più tardi.',
        'http_error' => 'Richiesta non riuscita.',
    ],
];
