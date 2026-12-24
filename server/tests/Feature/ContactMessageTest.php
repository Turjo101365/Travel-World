<?php

namespace Tests\Feature;

use App\Models\ContactMessage;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Tests\TestCase;

/** What a visitor writes in the contact form has to reach somebody. */
class ContactMessageTest extends TestCase
{
    use RefreshDatabase;

    private function send(string $message)
    {
        return $this->postJson('/api/contact-messages', [
            'name' => 'Rahim', 'email' => 'rahim@example.com', 'message' => $message,
        ]);
    }

    private function tokenFor(string $email): string
    {
        config(['admin.email' => 'admin@travelworld.com']);

        return Auth::login(User::create(['name' => 'Someone', 'email' => $email, 'password' => 'secret123']));
    }

    public function test_the_admin_reads_the_messages_newest_first(): void
    {
        $this->send('Is the Sundarbans tour open in July?')->assertCreated();
        $this->send('Second question')->assertCreated();

        $this->withToken($this->tokenFor('admin@travelworld.com'))
            ->getJson('/api/admin/messages')
            ->assertOk()
            ->assertJsonPath('data.0.message', 'Second question')
            ->assertJsonPath('data.1.message', 'Is the Sundarbans tour open in July?')
            ->assertJsonPath('data.1.email', 'rahim@example.com')
            ->assertJsonMissingPath('data.0.ip_address');
    }

    public function test_nobody_else_can_read_them(): void
    {
        $this->getJson('/api/admin/messages')->assertUnauthorized();
        $this->withToken($this->tokenFor('rahim@example.com'))->getJson('/api/admin/messages')->assertForbidden();
    }

    public function test_the_form_cannot_be_flooded(): void
    {
        for ($i = 0; $i < 10; $i++) {
            $this->send("Message {$i}")->assertCreated();
        }

        $this->send('One too many')->assertStatus(429);
        $this->assertSame(10, ContactMessage::count());
    }
}
