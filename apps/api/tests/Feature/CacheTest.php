<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\File;
use Tests\TestCase;

class CacheTest extends TestCase
{
    use RefreshDatabase;

    private string $cachePath;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();

        $this->cachePath = storage_path('framework/testing/cache');
        File::deleteDirectory($this->cachePath);
        config([
            'api.cache.store' => 'file',
            'cache.stores.file.path' => $this->cachePath,
        ]);
    }

    protected function tearDown(): void
    {
        File::deleteDirectory($this->cachePath);
        parent::tearDown();
    }

    public function test_file_cache_serves_cached_content_on_repeat_requests(): void
    {
        foreach (['/ideas', '/products', '/businesses', '/packages', '/roadmap', '/demo', '/answers'] as $endpoint) {
            $this->getJson('/api/v1'.$endpoint)->assertOk();
            $this->getJson('/api/v1'.$endpoint)->assertOk();
        }

        $this->getJson('/api/v1/businesses?q=tiffin')->assertOk();
        $this->getJson('/api/v1/businesses?q=tiffin')->assertOk();

        $this->assertTrue(File::isDirectory($this->cachePath));
        $this->assertNotEmpty(File::allFiles($this->cachePath));
    }
}
