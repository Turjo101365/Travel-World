<?php

namespace Tests\Feature;

use App\Mail\PasswordResetCodeMail;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

/** Capital letters in an email address must never decide who somebody is. */
class EmailSpellingTest extends TestCase
{
    use RefreshDatabase;

    private function register(string $email)
    {
        return $this->postJson('/api/register', ['name' => 'Rahim', 'email' => $email, 'password' => 'secret123']);
    }

    private function login(string $email, string $password = 'secret123')
    {
        return $this->postJson('/api/login', ['email' => $email, 'password' => $password]);
    }

    public function test_an_account_opens_with_any_capitals(): void
    {
        $this->register('Rahim@Example.com')->assertCreated()->assertJsonPath('user.email', 'rahim@example.com');

        foreach (['rahim@example.com', 'Rahim@example.com', 'RAHIM@EXAMPLE.COM'] as $email) {
            $this->login($email)->assertOk();
        }
    }

    public function test_the_same_address_cannot_register_twice(): void
    {
        $this->register('rahim@example.com')->assertCreated();
        $this->register('Rahim@example.com')->assertStatus(422)->assertJsonValidationErrors('email');
    }

    public function test_the_profile_cannot_take_somebody_elses_address(): void
    {
        $this->register('karim@example.com')->assertCreated();
        $token = $this->register('rahim@example.com')->json('authorisation.token');

        $this->withToken($token)
            ->putJson('/api/profile', ['name' => 'Rahim', 'email' => 'Karim@example.com'])
            ->assertStatus(422);
    }

    public function test_a_reset_code_is_sent_and_works_with_any_capitals(): void
    {
        Mail::fake();
        $this->register('rahim@example.com')->assertCreated();
        $this->postJson('/api/forgot-password', ['email' => 'Rahim@example.com'])->assertOk();

        $code = null;
        Mail::assertSent(PasswordResetCodeMail::class, function (PasswordResetCodeMail $mail) use (&$code) {
            $code = $mail->code;

            return true;
        });

        $this->postJson('/api/reset-password', [
            'email' => 'RAHIM@example.com',
            'code' => $code,
            'password' => 'a-new-secret',
            'password_confirmation' => 'a-new-secret',
        ])->assertOk();
        $this->login('rahim@example.com', 'a-new-secret')->assertOk();
    }

    public function test_old_accounts_are_brought_to_one_spelling_without_mixing_two_people(): void
    {
        foreach (['Rahim@example.com', 'Karim@example.com', 'karim@example.com'] as $email) {
            DB::table('users')->insert(['name' => $email, 'email' => $email, 'password' => bcrypt("pw-{$email}")]);
        }

        (require database_path('migrations/2026_12_24_000010_lowercase_user_emails.php'))->up();

        $this->assertSame(
            ['rahim@example.com', 'Karim@example.com', 'karim@example.com'],
            User::orderBy('id')->pluck('email')->all()
        );
        $this->login('Rahim@example.com', 'pw-Rahim@example.com')->assertOk();
        $this->login('Karim@example.com', 'pw-Karim@example.com')->assertJsonPath('user.name', 'Karim@example.com');
        $this->login('karim@example.com', 'pw-karim@example.com')->assertJsonPath('user.name', 'karim@example.com');
    }
}
