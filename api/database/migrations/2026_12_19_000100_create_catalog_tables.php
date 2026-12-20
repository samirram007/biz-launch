<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->string('id', 100)->primary();
            $table->string('name');
            $table->string('category', 50)->index();
            $table->string('emoji', 20);
            $table->string('price');
            $table->string('price_note')->nullable();
            $table->string('delivery');
            $table->string('image');
            $table->text('tagline');
            $table->json('includes');
            $table->decimal('rating', 2, 1)->default(0);
            $table->unsignedInteger('reviews')->default(0);
            $table->string('seller');
            $table->string('badge')->nullable();
            $table->json('requirements')->nullable();
            $table->json('delivery_steps')->nullable();
            $table->unsignedInteger('position')->default(0);
            $table->timestamps();
        });

        Schema::create('packages', function (Blueprint $table) {
            $table->string('id', 100)->primary();
            $table->string('name');
            $table->string('emoji', 20);
            $table->string('billing');
            $table->string('price');
            $table->string('price_note')->nullable();
            $table->text('summary');
            $table->json('includes');
            $table->text('best_for');
            $table->boolean('featured')->default(false);
            $table->unsignedInteger('position')->default(0);
            $table->timestamps();
        });

        Schema::create('effort_modes', function (Blueprint $table) {
            $table->string('id', 50)->primary();
            $table->string('name');
            $table->string('alias');
            $table->string('owner_hours');
            $table->text('we_do');
            $table->string('pricing');
            $table->json('includes');
            $table->text('recommended_for');
            $table->unsignedInteger('position')->default(0);
            $table->timestamps();
        });

        Schema::create('company_structures', function (Blueprint $table) {
            $table->string('id', 50)->primary();
            $table->string('name');
            $table->string('emoji', 20);
            $table->text('best_for');
            $table->string('liability');
            $table->string('compliance');
            $table->string('funding');
            $table->string('setup_time');
            $table->unsignedInteger('position')->default(0);
            $table->timestamps();
        });

        Schema::create('investment_options', function (Blueprint $table) {
            $table->string('id', 50)->primary();
            $table->string('label');
            $table->string('range');
            $table->text('note');
            $table->unsignedInteger('position')->default(0);
            $table->timestamps();
        });

        Schema::create('plan_presets', function (Blueprint $table) {
            $table->string('id', 100)->primary();
            $table->string('name');
            $table->string('emoji', 20);
            $table->text('description');
            $table->json('product_ids');
            $table->unsignedInteger('position')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('plan_presets');
        Schema::dropIfExists('investment_options');
        Schema::dropIfExists('company_structures');
        Schema::dropIfExists('effort_modes');
        Schema::dropIfExists('packages');
        Schema::dropIfExists('products');
    }
};
