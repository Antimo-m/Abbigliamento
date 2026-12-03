<?php

use App\Exceptions\ApiExceptionRenderer;
use App\Http\Middleware\AssignRequestId;
use App\Http\Middleware\SecurityHeaders;
use App\Http\Middleware\SetLocale;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        apiPrefix: 'api',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Identificativo di richiesta e intestazioni di sicurezza su tutto.
        $middleware->prepend(AssignRequestId::class);
        $middleware->append(SecurityHeaders::class);

        // Lingua della risposta da Accept-Language (it predefinito, en).
        // Globale: vale anche per gli errori di rotte inesistenti.
        $middleware->append(SetLocale::class);

        // Sanctum SPA: le richieste che arrivano dal portale (domini in
        // SANCTUM_STATEFUL_DOMAINS) usano cookie di sessione + protezione CSRF.
        $middleware->statefulApi();

        // Limite di richieste per tutte le API (definito in AppServiceProvider).
        $middleware->throttleApi('api');

        // Dietro un proxy/bilanciatore (produzione) fidarsi solo di quelli
        // indicati in TRUSTED_PROXIES, per leggere correttamente IP e HTTPS.
        $middleware->trustProxies(at: env('TRUSTED_PROXIES') ? explode(',', (string) env('TRUSTED_PROXIES')) : null);

        // Il backend non ha pagine di login: le richieste API non autenticate
        // ricevono 401 in JSON invece di un redirect.
        $middleware->redirectGuestsTo(fn (Request $request) => $request->is('api/*') ? null : config('shop.frontend_url'));
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*', 'sanctum/*') || $request->expectsJson(),
        );

        // Forma d'errore unica per tutte le API.
        $exceptions->render(function (Throwable $e, Request $request) {
            if ($request->is('api/*', 'sanctum/*') || $request->expectsJson()) {
                return (new ApiExceptionRenderer)($e);
            }

            return null;
        });

        // Questi campi non devono mai finire nei log o nella sessione "old input".
        $exceptions->dontFlash([
            'current_password',
            'password',
            'password_confirmation',
            'token',
            'code',
            'recovery_code',
        ]);
    })->create();
