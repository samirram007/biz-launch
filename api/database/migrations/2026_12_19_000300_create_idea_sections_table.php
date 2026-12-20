<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('idea_sections', function (Blueprint $table) {
            $table->string('id', 100)->primary();
            $table->unsignedInteger('number');
            $table->string('title');
            $table->string('emoji', 20);
            $table->text('tagline');
            $table->string('category', 50)->index();
            $table->json('blocks');
            $table->longText('search_text');
            $table->unsignedInteger('reading_minutes')->default(1);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('idea_sections');
    }
};
