<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('job_openings', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 160)->unique();
            $table->string('title');
            $table->string('department', 120);
            $table->string('location', 120);
            $table->string('work_mode', 20);
            $table->string('employment_type', 30);
            $table->unsignedSmallInteger('experience_min')->nullable();
            $table->unsignedSmallInteger('experience_max')->nullable();
            $table->unsignedInteger('salary_min')->nullable();
            $table->unsignedInteger('salary_max')->nullable();
            $table->string('salary_period', 20)->default('year');
            $table->text('summary');
            $table->text('description');
            $table->json('responsibilities')->nullable();
            $table->json('requirements')->nullable();
            $table->json('nice_to_have')->nullable();
            $table->unsignedSmallInteger('openings_count')->default(1);
            $table->string('status', 20)->default('draft')->index();
            $table->timestamp('published_at')->nullable();
            $table->timestamp('closes_at')->nullable();
            $table->timestamps();

            $table->index(['status', 'published_at']);
            $table->index('department');
            $table->index('location');
            $table->index('work_mode');
            $table->index('employment_type');
        });

        Schema::create('job_applications', function (Blueprint $table) {
            $table->id();
            $table->string('reference', 40)->unique();
            $table->foreignId('job_opening_id')->constrained('job_openings')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('name');
            $table->string('email');
            $table->string('phone', 40);
            $table->string('city', 120);
            $table->unsignedSmallInteger('experience_years');
            $table->unsignedSmallInteger('notice_period_days')->nullable();
            $table->string('portfolio_url')->nullable();
            $table->text('cover_note')->nullable();
            $table->string('resume_path');
            $table->string('resume_original_name');
            $table->string('resume_mime', 100);
            $table->unsignedBigInteger('resume_size');
            $table->string('status', 20)->default('new')->index();
            $table->timestamp('consented_at');
            $table->timestamps();

            $table->unique(['job_opening_id', 'email']);
            $table->index(['status', 'job_opening_id']);
        });

        Schema::create('job_application_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('job_application_id')->constrained('job_applications')->cascadeOnDelete();
            $table->foreignId('admin_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('type', 30);
            $table->string('old_status', 20)->nullable();
            $table->string('new_status', 20)->nullable();
            $table->text('note')->nullable();
            $table->timestamps();

            $table->index('job_application_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('job_application_events');
        Schema::dropIfExists('job_applications');
        Schema::dropIfExists('job_openings');
    }
};