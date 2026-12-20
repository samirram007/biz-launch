<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('faqs', function (Blueprint $table) {
            $table->string('id', 100)->primary();
            $table->string('category', 50)->index();
            $table->text('question');
            $table->text('answer');
            $table->json('tags')->nullable();
            $table->unsignedInteger('position')->default(0);
            $table->timestamps();
        });

        Schema::create('community_spaces', function (Blueprint $table) {
            $table->string('id', 100)->primary();
            $table->string('emoji', 20);
            $table->string('name');
            $table->string('meta');
            $table->text('description');
            $table->unsignedInteger('position')->default(0);
            $table->timestamps();
        });

        Schema::create('community_threads', function (Blueprint $table) {
            $table->string('id', 100)->primary();
            $table->text('title');
            $table->text('body');
            $table->string('author');
            $table->string('tag', 100);
            $table->unsignedInteger('answers')->default(0);
            $table->unsignedInteger('votes')->default(0);
            $table->string('answered_by')->nullable();
            $table->unsignedInteger('position')->default(0);
            $table->timestamps();
        });

        Schema::create('support_channels', function (Blueprint $table) {
            $table->string('id', 100)->primary();
            $table->string('emoji', 20);
            $table->string('name');
            $table->text('detail');
            $table->string('availability');
            $table->unsignedInteger('position')->default(0);
            $table->timestamps();
        });

        Schema::create('support_requests', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->index();
            $table->string('topic', 50);
            $table->text('message');
            $table->string('status', 20)->default('new')->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('support_requests');
        Schema::dropIfExists('support_channels');
        Schema::dropIfExists('community_threads');
        Schema::dropIfExists('community_spaces');
        Schema::dropIfExists('faqs');
    }
};
