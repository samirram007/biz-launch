<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('operations_playbooks', function (Blueprint $table) {
            $table->id();
            $table->json('promise');
            $table->json('transparency');
            $table->json('research_tracks');
            $table->json('business_types');
            $table->json('operation_steps');
            $table->json('rhythms');
            $table->json('benchmarks');
            $table->timestamps();
        });

        Schema::create('roadmap_phases', function (Blueprint $table) {
            $table->string('id', 100)->primary();
            $table->unsignedInteger('position')->default(0);
            $table->string('period');
            $table->string('title');
            $table->string('emoji', 20);
            $table->text('summary');
            $table->json('focus');
            $table->json('kpis');
            $table->timestamps();
        });

        Schema::create('roadmap_milestones', function (Blueprint $table) {
            $table->id();
            $table->string('phase_id', 100);
            $table->string('milestone_key', 100);
            $table->string('label');
            $table->unsignedInteger('position')->default(0);
            $table->timestamps();

            $table->foreign('phase_id')->references('id')->on('roadmap_phases')->cascadeOnDelete();
            $table->unique(['phase_id', 'milestone_key']);
        });

        Schema::create('roadmap_progress', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('milestone_key', 150);
            $table->timestamps();

            $table->unique(['user_id', 'milestone_key']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('roadmap_progress');
        Schema::dropIfExists('roadmap_milestones');
        Schema::dropIfExists('roadmap_phases');
        Schema::dropIfExists('operations_playbooks');
    }
};
