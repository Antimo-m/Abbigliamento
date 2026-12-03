<?php

namespace Tests\Feature\Api;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use RuntimeException;
use Tests\TestCase;

/**
 * Verifica che ogni errore delle API abbia la stessa forma:
 * { "error": { "code", "message", "details"?, "request_id" } }
 */
class ErrorFormatTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        // Rotte usate solo da questi test.
        Route::middleware('api')->prefix('api/v1/_test')->group(function (): void {
            Route::post('validazione', fn (Request $r) => $r->validate(['email' => ['required', 'email']]));
            Route::get('esplosione', fn () => throw new RuntimeException('dettaglio interno segreto'));
            Route::get('protetta', fn () => 'ok')->middleware('auth:sanctum');
        });
    }

    public function test_rotta_inesistente(): void
    {
        $this->getJson('/api/v1/non-esiste')
            ->assertNotFound()
            ->assertJsonPath('error.code', 'not_found')
            ->assertJsonStructure(['error' => ['code', 'message', 'request_id']]);
    }

    public function test_metodo_non_consentito(): void
    {
        $this->deleteJson('/api/v1/health')
            ->assertStatus(405)
            ->assertJsonPath('error.code', 'method_not_allowed');
    }

    public function test_errore_di_validazione_elenca_i_campi(): void
    {
        $this->postJson('/api/v1/_test/validazione', ['email' => 'non-una-email'])
            ->assertStatus(422)
            ->assertJsonPath('error.code', 'validation_failed')
            ->assertJsonStructure(['error' => ['details' => ['fields' => ['email']]]]);
    }

    public function test_utente_non_autenticato_riceve_401_json(): void
    {
        $this->getJson('/api/v1/_test/protetta')
            ->assertUnauthorized()
            ->assertJsonPath('error.code', 'unauthenticated');
    }

    public function test_errore_interno_non_rivela_dettagli_in_produzione(): void
    {
        config(['app.debug' => false]);

        $response = $this->getJson('/api/v1/_test/esplosione')
            ->assertStatus(500)
            ->assertJsonPath('error.code', 'server_error')
            ->assertJsonMissingPath('error.details');

        $this->assertStringNotContainsString('segreto', $response->getContent());
    }

    public function test_limite_di_richieste(): void
    {
        for ($i = 0; $i < 120; $i++) {
            $this->getJson('/api/v1/health')->assertOk();
        }

        $this->getJson('/api/v1/health')
            ->assertStatus(429)
            ->assertJsonPath('error.code', 'too_many_requests')
            ->assertHeader('Retry-After');
    }
}
