<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('documents', function (Blueprint $table) {
            $table->boolean('is_community')->default(false)->after('description');
            $table->timestamp('community_shared_at')->nullable()->after('is_community');
            $table->index(['is_community', 'community_shared_at']);
        });
    }

    public function down(): void
    {
        Schema::table('documents', function (Blueprint $table) {
            $table->dropIndex(['is_community', 'community_shared_at']);
            $table->dropColumn(['is_community', 'community_shared_at']);
        });
    }
};
