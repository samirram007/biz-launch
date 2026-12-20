<?php

return [
    'cache' => [
        'store' => env('API_CACHE_STORE', env('CACHE_STORE', 'file')),
        'prefix' => env('API_CACHE_PREFIX', 'bizlaunch_api'),
        'ttl' => (int) env('API_CACHE_TTL', 3600),
        'progress_ttl' => (int) env('API_CACHE_PROGRESS_TTL', 300),
    ],
];
