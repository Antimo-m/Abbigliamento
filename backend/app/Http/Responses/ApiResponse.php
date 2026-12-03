<?php

namespace App\Http\Responses;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Context;

/**
 * Forma unica delle risposte JSON dell'API.
 *
 * Successo:  { "data": ..., "meta": { ... } }
 * Errore:    { "error": { "code": "...", "message": "...", "details": { ... }, "request_id": "..." } }
 *
 * - `code` è stabile e leggibile da una macchina: il portale decide cosa fare
 *   guardando il codice, non il testo del messaggio.
 * - `message` è pensato per essere mostrato all'utente (in italiano).
 * - `request_id` permette di ritrovare la richiesta nei log.
 *
 * Per elenchi e singole risorse si useranno le API Resource di Laravel, che
 * producono già la stessa forma ("data", "links", "meta").
 */
final class ApiResponse
{
    /**
     * @param  array<string, mixed>  $meta
     */
    public static function success(mixed $data = null, int $status = 200, array $meta = []): JsonResponse
    {
        $body = ['data' => $data];

        if ($meta !== []) {
            $body['meta'] = $meta;
        }

        return new JsonResponse($body, $status);
    }

    /**
     * @param  array<string, mixed>  $details
     * @param  array<string, string>  $headers
     */
    public static function error(
        string $code,
        string $message,
        int $status,
        array $details = [],
        array $headers = [],
    ): JsonResponse {
        $error = [
            'code' => $code,
            'message' => $message,
        ];

        if ($details !== []) {
            $error['details'] = $details;
        }

        $error['request_id'] = Context::get('request_id');

        return new JsonResponse(['error' => $error], $status, $headers);
    }
}
