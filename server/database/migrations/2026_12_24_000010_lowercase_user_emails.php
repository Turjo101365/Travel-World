<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Store every address in lower case, as new accounts are.
     *
     * An address that would collide with another account is left as it is; its
     * owner still signs in by typing it the way it was registered.
     */
    public function up(): void
    {
        foreach (DB::table('users')->orderBy('id')->get(['id', 'email']) as $user) {
            $email = mb_strtolower(trim($user->email));

            if ($email !== $user->email && !DB::table('users')->where('email', $email)->exists()) {
                DB::table('users')->where('id', $user->id)->update(['email' => $email]);
            }
        }
    }

    public function down(): void
    {
        // The original capitals are not kept.
    }
};
