<?php

$frontendOrigins = array_filter(
    array_map('trim', explode(',', (string) env('FRONTEND_URLS', '')))
);

$frontendOriginPatterns = array_filter(
    array_map('trim', explode(',', (string) env('FRONTEND_URL_PATTERNS', '')))
);

$defaultOrigins = [
    env('FRONTEND_URL', 'http://localhost:5173'),
    'http://127.0.0.1:5173',
    'http://localhost:4173',
    'http://127.0.0.1:4173',
];

$defaultOriginPatterns = [
    '^https?://([a-z0-9-]+\.)?vercel\.app$',
    '^https?://([a-z0-9-]+\.)?onrender\.com$',
];

return [

    /*
    |--------------------------------------------------------------------------
    | Cross-Origin Resource Sharing (CORS) Configuration
    |--------------------------------------------------------------------------
    |
    | Here you may configure your settings for cross-origin resource sharing
    | or "CORS". This determines what cross-origin operations may execute
    | in web browsers. You are free to adjust these settings as needed.
    |
    | To learn more: https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS
    |
    */

    'paths' => ['*'],

    'allowed_methods' => ['*'],

    'allowed_origins' => array_values(
        array_unique(
            array_filter(
                array_merge($defaultOrigins, $frontendOrigins)
            )
        )
    ),

    // preg_match() needs delimiters: wrap each pattern unless it already has them.
    'allowed_origins_patterns' => array_values(
        array_unique(
            array_map(
                static fn (string $pattern) => preg_match('/^([#~\/]).*\1[a-z]*$/i', $pattern) ? $pattern : '#' . $pattern . '#i',
                array_filter(
                    array_merge($defaultOriginPatterns, $frontendOriginPatterns)
                )
            )
        )
    ),

    'allowed_headers' => ['*', 'Authorization'],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => true,

];
