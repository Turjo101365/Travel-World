<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Super admin account
    |--------------------------------------------------------------------------
    |
    | One fixed account that can open the admin dashboard. There is no default
    | password on purpose: without SUPER_ADMIN_PASSWORD nobody can sign in as
    | the super admin.
    |
    */

    'email' => env('SUPER_ADMIN_EMAIL', 'admin@travelworld.com'),

    'password' => env('SUPER_ADMIN_PASSWORD'),

    'name' => env('SUPER_ADMIN_NAME', 'Travel World Super Admin'),

];
