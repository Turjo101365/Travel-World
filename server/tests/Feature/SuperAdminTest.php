<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SuperAdminTest extends TestCase
{
    use RefreshDatabase;

    private const ADMIN = 'admin@travelworld.com';

    protected function setUp(): void
    {
        parent::setUp();

        config(['admin.email' => self::ADMIN, 'admin.password' => 'a-configured-password', 'admin.name' => 'Boss']);
    }

    private function login(string $email, string $password)
    {
        return $this->postJson('/api/login', ['email' => $email, 'password' => $password]);
    }

    private function travellerToken(): string
    {
        User::create(['name' => 'Rahim', 'email' => 'rahim@example.com', 'password' => 'secret123']);

        return $this->login('rahim@example.com', 'secret123')->json('authorisation.token');
    }

    public function test_the_configured_password_signs_in_and_opens_the_dashboard(): void
    {
        $token = $this->login(self::ADMIN, 'a-configured-password')
            ->assertOk()
            ->assertJsonPath('user.is_super_admin', true)
            ->json('authorisation.token');

        $this->withToken($token)->getJson('/api/admin/users')->assertOk()->assertJsonPath('status', 'success');
    }

    public function test_nobody_can_sign_in_when_no_password_is_configured(): void
    {
        config(['admin.password' => null]);

        foreach (['', 'any-guess'] as $guess) {
            $this->assertNull($this->login(self::ADMIN, $guess)->json('authorisation.token'));
        }

        $this->assertSame(0, User::count());
    }

    public function test_visitors_cannot_register_the_admin_address(): void
    {
        foreach ([self::ADMIN, 'Admin@TravelWorld.com'] as $email) {
            $response = $this->postJson('/api/register', ['name' => 'Mallory', 'email' => $email, 'password' => 'secret123']);
            $this->assertNull($response->json('authorisation.token'));
        }

        $this->assertSame(0, User::count());
    }

    public function test_travellers_cannot_switch_to_the_admin_address(): void
    {
        $token = $this->travellerToken();

        $this->withToken($token)->putJson('/api/profile', ['name' => 'Rahim', 'email' => self::ADMIN]);

        $this->assertDatabaseHas('users', ['email' => 'rahim@example.com']);
        $this->assertDatabaseMissing('users', ['email' => self::ADMIN]);
        $this->withToken($token)->getJson('/api/admin/users')->assertForbidden();
    }

    public function test_travellers_can_still_edit_their_profile(): void
    {
        $this->withToken($this->travellerToken())
            ->putJson('/api/profile', ['name' => 'Rahim Uddin', 'email' => 'rahim.uddin@example.com'])
            ->assertOk();

        $this->assertDatabaseHas('users', ['name' => 'Rahim Uddin', 'email' => 'rahim.uddin@example.com']);
    }
}
