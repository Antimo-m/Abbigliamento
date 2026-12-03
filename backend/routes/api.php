<?php

use App\Http\Controllers\Api\V1\HealthController;
use Illuminate\Support\Facades\Route;

/*
| API REST del portale clienti.
|
| Tutte le rotte hanno il prefisso /api (bootstrap/app.php) e la versione
| nel percorso: /api/v1/... Una futura v2 potrà convivere con la v1 senza
| rompere il portale già pubblicato.
|
| Le rotte del gestionale amministrativo avranno un gruppo separato
| (/api/v1/admin/...), con autenticazione, ruoli e 2FA obbligatori.
*/

Route::prefix('v1')->name('api.v1.')->group(function (): void {
    Route::get('health', HealthController::class)->name('health');
});
