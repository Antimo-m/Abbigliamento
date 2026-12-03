<?php

namespace App\Providers;

use Carbon\CarbonImmutable;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        $production = $this->app->isProduction();

        // Date immutabili: un calcolo su una data non modifica per errore l'originale.
        Date::use(CarbonImmutable::class);

        // In sviluppo Eloquent segnala subito: query N+1 (lazy loading),
        // attributi non assegnabili ignorati in silenzio, attributi inesistenti.
        Model::shouldBeStrict(! $production);

        // In produzione il lazy loading non blocca la pagina, ma si registra nei log.
        if ($production) {
            Model::handleLazyLoadingViolationUsing(function (Model $model, string $relation): void {
                Log::warning('Lazy loading rilevato', ['model' => $model::class, 'relation' => $relation]);
            });
        }

        // In produzione sono vietati i comandi distruttivi (migrate:fresh, db:wipe...).
        DB::prohibitDestructiveCommands($production);

        // In produzione tutti i link generati sono https.
        URL::forceHttps($production);

        // Regole minime per le password dei clienti e degli amministratori.
        // In produzione si rifiutano anche le password comparse in violazioni note
        // (controllo k-anonymity: la password non lascia mai il server).
        Password::defaults(fn () => $production
            ? Password::min(12)->max(128)->uncompromised()
            : Password::min(12)->max(128));

        $this->configureRateLimiting();
    }

    private function configureRateLimiting(): void
    {
        // Limite generale delle API: per utente autenticato, altrimenti per IP.
        RateLimiter::for('api', fn (Request $request) => Limit::perMinute(120)
            ->by($request->user()?->getAuthIdentifier() ?: $request->ip()));

        // Accesso, registrazione, recupero password (da applicare alle rotte di
        // autenticazione quando verranno create): contro brute force e
        // credential stuffing, limite per coppia email+IP e per IP.
        RateLimiter::for('auth', fn (Request $request) => [
            Limit::perMinute(5)->by(mb_strtolower((string) $request->input('email')).'|'.$request->ip()),
            Limit::perMinute(20)->by($request->ip()),
        ]);
    }
}
