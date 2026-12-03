<?php

namespace Tests\Feature\Api;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class LocaleTest extends TestCase
{
    public function test_senza_lingua_risponde_in_italiano(): void
    {
        // Il client di test di Laravel invia di suo "en-us": lo si svuota.
        $this->getJson('/api/v1/health', ['Accept-Language' => ''])
            ->assertJsonPath('data.locale', 'it')
            ->assertJsonPath('data.message', 'Il servizio è raggiungibile.')
            ->assertHeader('Content-Language', 'it');
    }

    public function test_in_inglese_se_richiesto(): void
    {
        $this->getJson('/api/v1/health', ['Accept-Language' => 'en-GB,en;q=0.9'])
            ->assertJsonPath('data.locale', 'en')
            ->assertJsonPath('data.message', 'The service is reachable.')
            ->assertHeader('Content-Language', 'en');
    }

    public function test_lingua_non_gestita_porta_all_italiano(): void
    {
        $this->getJson('/api/v1/health', ['Accept-Language' => 'fr-FR'])
            ->assertJsonPath('data.locale', 'it');
    }

    public function test_gli_errori_sono_tradotti_ma_il_codice_non_cambia(): void
    {
        $this->getJson('/api/v1/non-esiste', ['Accept-Language' => 'en'])
            ->assertNotFound()
            ->assertJsonPath('error.code', 'not_found')
            ->assertJsonPath('error.message', 'Resource not found.');

        $this->getJson('/api/v1/non-esiste', ['Accept-Language' => 'it'])
            ->assertJsonPath('error.code', 'not_found')
            ->assertJsonPath('error.message', 'Risorsa non trovata.');
    }

    public function test_i_messaggi_di_validazione_seguono_la_lingua(): void
    {
        Route::middleware('api')->post('api/v1/_test/lingua', fn (Request $r) => $r->validate(['email' => ['required']]));

        $it = $this->postJson('/api/v1/_test/lingua', [], ['Accept-Language' => 'it'])->json('error.details.fields.email.0');
        $en = $this->postJson('/api/v1/_test/lingua', [], ['Accept-Language' => 'en'])->json('error.details.fields.email.0');

        $this->assertStringContainsString('richiesto', $it);
        $this->assertStringContainsString('required', $en);
    }

    public function test_la_risposta_varia_in_base_alla_lingua(): void
    {
        $vary = $this->getJson('/api/v1/health')->headers->get('Vary');

        $this->assertStringContainsString('Accept-Language', (string) $vary);
    }
}
