<?php

namespace Tests\Feature\Api;

use Illuminate\Testing\TestResponse;
use Tests\TestCase;

class CorsTest extends TestCase
{
    private function preflight(string $origin): TestResponse
    {
        return $this->call('OPTIONS', '/api/v1/health', server: [
            'HTTP_ORIGIN' => $origin,
            'HTTP_ACCESS_CONTROL_REQUEST_METHOD' => 'GET',
        ]);
    }

    public function test_il_portale_clienti_e_ammesso_con_credenziali(): void
    {
        $this->preflight('http://localhost:5173')
            ->assertHeader('Access-Control-Allow-Origin', 'http://localhost:5173')
            ->assertHeader('Access-Control-Allow-Credentials', 'true');
    }

    public function test_un_sito_estraneo_non_e_ammesso(): void
    {
        // Con una sola origine configurata il server la ripete sempre:
        // il browser blocca perché non coincide con quella del sito estraneo.
        $allowed = $this->preflight('https://sito-malevolo.example')
            ->headers->get('Access-Control-Allow-Origin');

        $this->assertNotSame('https://sito-malevolo.example', $allowed);
        $this->assertNotSame('*', $allowed);
    }

    public function test_il_cookie_csrf_viene_rilasciato_al_portale(): void
    {
        $this->get('/sanctum/csrf-cookie', ['Origin' => 'http://localhost:5173', 'Referer' => 'http://localhost:5173/'])
            ->assertNoContent()
            ->assertCookie('XSRF-TOKEN');
    }
}
