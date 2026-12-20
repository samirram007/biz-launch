<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('businesses', function (Blueprint $table) {
            $table->string('id', 100)->primary();
            $table->string('name');
            $table->string('category', 50)->index();
            $table->string('category_label');
            $table->string('emoji', 20);
            $table->text('tagline');
            $table->string('investment');
            $table->string('daily_revenue');
            $table->string('owner_effort');
            $table->string('risk', 20)->index();
            $table->text('why');
            $table->text('first_step');
            $table->boolean('start_early')->default(false)->index();
            $table->string('image');
            $table->string('budget_bucket', 20)->index();
            $table->json('money');
            $table->unsignedInteger('position')->default(0);
            $table->timestamps();
        });

        Schema::create('business_playbooks', function (Blueprint $table) {
            $table->string('category', 50)->primary();
            $table->text('intro');
            $table->string('start_window');
            $table->json('licenses');
            $table->json('skills');
            $table->json('day_one_kit');
            $table->json('customers');
            $table->json('setup_steps');
            $table->json('growth');
            $table->json('risks');
            $table->json('weekly_routine');
            $table->json('success_signals');
            $table->text('working_capital_note');
            $table->timestamps();
        });

        Schema::create('business_product', function (Blueprint $table) {
            $table->string('business_id', 100);
            $table->string('product_id', 100);
            $table->primary(['business_id', 'product_id']);

            $table->foreign('business_id')->references('id')->on('businesses')->cascadeOnDelete();
            $table->foreign('product_id')->references('id')->on('products')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('business_product');
        Schema::dropIfExists('business_playbooks');
        Schema::dropIfExists('businesses');
    }
};
