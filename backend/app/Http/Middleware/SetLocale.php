<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Symfony\Component\HttpFoundation\Response;

/**
 * Sceglie la lingua della risposta (messaggi, errori di validazione, email
 * generate durante la richiesta) dall'intestazione Accept-Language inviata
 * dal portale.
 *
 * Si accettano solo le lingue in config('shop.locales'); qualunque altro
 * valore (o nessuno) porta alla lingua predefinita, l'italiano.
 */
class SetLocale
{
    public function handle(Request $request, Closure $next): Response
    {
        /** @var list<string> $supported */
        $supported = config('shop.locales');

        $locale = $request->headers->has('Accept-Language')
            ? ($request->getPreferredLanguage($supported) ?? $supported[0])
            : $supported[0];

        App::setLocale($locale);

        $response = $next($request);

        $response->headers->set('Content-Language', $locale);
        $response->setVary(array_unique([...$response->getVary(), 'Accept-Language']));

        return $response;
    }
}
