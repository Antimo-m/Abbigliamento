<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Responses\ApiResponse;
use Illuminate\Http\JsonResponse;

/**
 * Endpoint tecnico: conferma che l'API risponde.
 *
 * Non tocca il database, non richiede autenticazione e non rivela
 * informazioni sull'ambiente (versioni, percorsi, configurazione).
 * Serve al portale per verificare il collegamento (anche della lingua:
 * `message` arriva tradotto) e, in produzione, al monitoraggio.
 */
class HealthController extends Controller
{
    public function __invoke(): JsonResponse
    {
        return ApiResponse::success([
            'status' => 'ok',
            'message' => __('api.health.ok'),
            'locale' => app()->getLocale(),
            'api_version' => 'v1',
            'server_time' => now()->toIso8601String(),
        ]);
    }
}
