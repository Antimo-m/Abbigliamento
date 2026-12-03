<?php

// API messages shown to the customer (English).
return [
    'health' => [
        'ok' => 'The service is reachable.',
    ],
    'errors' => [
        'bad_request' => 'Invalid request.',
        'unauthenticated' => 'Please sign in to continue.',
        'forbidden' => 'You are not allowed to perform this action.',
        'not_found' => 'Resource not found.',
        'method_not_allowed' => 'Method not allowed.',
        'conflict' => 'The request conflicts with the current state.',
        'payload_too_large' => 'The request is too large.',
        'unsupported_media_type' => 'Unsupported format.',
        'csrf_token_mismatch' => 'Your session has expired: reload the page and try again.',
        'unprocessable' => 'The data could not be processed.',
        'too_many_requests' => 'Too many requests: please try again shortly.',
        'service_unavailable' => 'Service temporarily unavailable.',
        'validation_failed' => 'Some data is not valid.',
        'server_error' => 'Something went wrong. Please try again later.',
        'http_error' => 'Request failed.',
    ],
];
