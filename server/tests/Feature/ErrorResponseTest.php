<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use RuntimeException;
use Tests\TestCase;

class ErrorResponseTest extends TestCase
{
    use RefreshDatabase;

    public function test_validation_errors_answer_422_and_name_the_fields(): void
    {
        $this->postJson('/api/register', ['email' => 'not-an-email', 'password' => '123'])
            ->assertStatus(422)
            ->assertJsonPath('status', 'error')
            ->assertJsonValidationErrors(['name', 'email', 'password']);
    }

    public function test_a_taken_email_is_explained(): void
    {
        User::create(['name' => 'Rahim', 'email' => 'rahim@example.com', 'password' => 'secret123']);

        $this->postJson('/api/register', ['name' => 'R', 'email' => 'rahim@example.com', 'password' => 'secret123'])
            ->assertStatus(422)
            ->assertJsonPath('message', 'The email has already been taken.');
    }

    public function test_missing_records_answer_404(): void
    {
        $this->getJson('/api/tour-guides/999')->assertNotFound()->assertJsonPath('status', 'error');
        $this->getJson('/api/destinations/atlantis')->assertNotFound();
        $this->get('/api/no-such-endpoint')->assertNotFound()->assertJsonPath('status', 'error');
    }

    public function test_protected_routes_answer_401(): void
    {
        $this->getJson('/api/me')->assertUnauthorized();
        $this->get('/api/payments')->assertUnauthorized();
    }

    public function test_server_errors_do_not_reveal_details(): void
    {
        config(['app.debug' => false]);
        Route::get('/api/test-crash', fn () => throw new RuntimeException('SQLSTATE secret table'));

        $this->getJson('/api/test-crash')
            ->assertStatus(500)
            ->assertDontSee('SQLSTATE');
    }

    public function test_the_error_detail_is_shown_while_debugging(): void
    {
        config(['app.debug' => true]);
        Route::get('/api/test-crash', fn () => throw new RuntimeException('SQLSTATE secret table'));

        $this->getJson('/api/test-crash')->assertStatus(500)->assertSee('SQLSTATE');
    }
}
