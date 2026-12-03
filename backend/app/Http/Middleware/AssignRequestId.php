<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Context;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

/**
 * Dà a ogni richiesta un identificativo univoco.
 *
 * L'identificativo finisce in tutti i log della richiesta (tramite Context),
 * nelle risposte di errore e nell'intestazione X-Request-Id: quando un
 * cliente segnala un problema, si ritrova subito la richiesta nei log.
 *
 * Un identificativo ricevuto dall'esterno (es. dal proxy) si accetta solo se
 * ha un formato innocuo, per evitare che testo arbitrario finisca nei log.
 */
class AssignRequestId
{
    public function handle(Request $request, Closure $next): Response
    {
        $incoming = (string) $request->headers->get('X-Request-Id', '');

        $requestId = preg_match('/^[A-Za-z0-9\-]{8,64}$/', $incoming) === 1
            ? $incoming
            : (string) Str::ulid();

        Context::add('request_id', $requestId);

        $response = $next($request);
        $response->headers->set('X-Request-Id', $requestId);

        return $response;
    }
}
