<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('demo_projects', function (Blueprint $table) {
            $table->string('id', 50)->primary();
            $table->string('name');
            $table->string('owner');
            $table->string('consultant');
            $table->string('package');
            $table->string('promise');
            $table->string('launch_by');
            $table->unsignedInteger('initial_done')->default(0);
            $table->json('steps');
            $table->json('documents');
            $table->json('messages');
            $table->timestamps();
        });

        Schema::create('demo_progress', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->unsignedInteger('done_count')->default(0);
            $table->string('selected_id')->nullable();
            $table->json('checked')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('demo_progress');
        Schema::dropIfExists('demo_projects');
    }
};
