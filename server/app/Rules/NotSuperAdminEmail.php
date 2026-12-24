<?php

namespace App\Rules;

use App\Models\User;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

/**
 * The super admin is recognised by email address, so nobody else may take that address.
 */
class NotSuperAdminEmail implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (User::isSuperAdminEmail((string) $value)) {
            $fail('This email address cannot be used.');
        }
    }
}
