<?php

namespace App\Exceptions;

use App\Http\Responses\ApiResponse;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Throwable;

/**
 * Trasforma ogni eccezione delle API nella forma d'errore unica
 * (vedi App\Http\Responses\ApiResponse).
 *
 * - `code` è stabile e uguale in ogni lingua; `message` è tradotto nella
 *   lingua della richiesta (lang/{it,en}/api.php).
 * - Al client non arrivano mai messaggi interni, nomi di classi, query SQL
 *   o percorsi di file. In locale, con APP_DEBUG attivo, si aggiunge un
 *   blocco "debug" per aiutare lo sviluppo.
 */
final class ApiExceptionRenderer
{
    /** Codice stabile per gli stati HTTP più comuni. */
    private const HTTP_CODES = [
        400 => 'bad_request',
        401 => 'unauthenticated',
        403 => 'forbidden',
        404 => 'not_found',
        405 => 'method_not_allowed',
        409 => 'conflict',
        413 => 'payload_too_large',
        415 => 'unsupported_media_type',
        419 => 'csrf_token_mismatch',
        422 => 'unprocessable',
        429 => 'too_many_requests',
        503 => 'service_unavailable',
    ];

    public function __invoke(Throwable $e): JsonResponse
    {
        if ($e instanceof ValidationException) {
            return ApiResponse::error(
                'validation_failed',
                $this->message('validation_failed'),
                $e->status,
                ['fields' => $e->errors()],
            );
        }

        if ($e instanceof AuthenticationException) {
            return ApiResponse::error('unauthenticated', $this->message('unauthenticated'), 401);
        }

        if ($e instanceof HttpExceptionInterface) {
            $status = $e->getStatusCode();
            $code = self::HTTP_CODES[$status] ?? ($status >= 500 ? 'server_error' : 'http_error');

            return ApiResponse::error($code, $this->message($code), $status, $this->debug($e), $e->getHeaders());
        }

        return ApiResponse::error('server_error', $this->message('server_error'), 500, $this->debug($e));
    }

    private function message(string $code): string
    {
        return __('api.errors.'.$code);
    }

    /**
     * @return array<string, mixed>
     */
    private function debug(Throwable $e): array
    {
        if (! config('app.debug')) {
            return [];
        }

        return ['debug' => [
            'exception' => $e::class,
            'message' => $e->getMessage(),
            'file' => $e->getFile().':'.$e->getLine(),
        ]];
    }
}
