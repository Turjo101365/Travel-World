<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthThrottleTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_sixth_attempt_on_one_account_is_refused_for_a_minute(): void
    {
        User::create(['name' => 'Rahim', 'email' => 'rahim@example.com', 'password' => 'secret123']);
        $try = fn (string $email, string $password) => $this->postJson('/api/login', compact('email', 'password'));

        for ($i = 0; $i < 5; $i++) {
            $try('rahim@example.com', 'wrong')->assertUnauthorized();
        }

        $try('Rahim@example.com', 'secret123')->assertStatus(429)->assertHeader('Retry-After');
        $try('karim@example.com', 'wrong')->assertUnauthorized();

        $this->travel(61)->seconds();
        $try('rahim@example.com', 'secret123')->assertOk();
    }

    public function test_forwarded_addresses_count_only_from_a_trusted_proxy(): void
    {
        $url = fn () => $this->withHeaders(['X-Forwarded-Proto' => 'https'])->getJson('/api/destinations')->baseRequest->isSecure();

        config(['app.trusted_proxies' => null]);
        $this->assertFalse($url());

        config(['app.trusted_proxies' => '*']);
        $this->assertTrue($url());
    }
}
