<?php

namespace Tests\Feature\Api;

use Tests\TestCase;

class HealthTest extends TestCase
{
    public function test_health_risponde_senza_database(): void
    {
        $this->getJson('/api/v1/health')
            ->assertOk()
            ->assertJsonPath('data.status', 'ok')
            ->assertJsonPath('data.api_version', 'v1')
            ->assertJsonStructure(['data' => ['status', 'api_version', 'server_time']])
            ->assertHeader('X-Request-Id');
    }

    public function test_le_risposte_hanno_le_intestazioni_di_sicurezza(): void
    {
        $this->getJson('/api/v1/health')
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('X-Frame-Options', 'DENY')
            ->assertHeader('Referrer-Policy', 'no-referrer')
            ->assertHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'; base-uri 'none'");
    }

    public function test_un_request_id_valido_ricevuto_viene_riusato(): void
    {
        $this->getJson('/api/v1/health', ['X-Request-Id' => 'prova-12345678'])
            ->assertHeader('X-Request-Id', 'prova-12345678');
    }

    public function test_un_request_id_sospetto_viene_sostituito(): void
    {
        $response = $this->getJson('/api/v1/health', ['X-Request-Id' => "x\nFINTA RIGA DI LOG"]);

        $this->assertMatchesRegularExpression('/^[0-9A-Z]{26}$/', $response->headers->get('X-Request-Id'));
    }
}
