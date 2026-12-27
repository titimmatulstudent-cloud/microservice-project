<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    protected $connection = 'log';

    public function up(): void
    {
        if (Schema::connection('log')->hasTable('login_logs')) {
            return;
        }

        Schema::connection('log')->create('login_logs', function (Blueprint $table) {
            $table->id();
            $table->string('user_identifier', 50)->index();
            $table->string('metode_login', 50);
            $table->string('status', 30)->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->timestamp('created_at')->nullable()->useCurrent()->index();
        });
    }

    public function down(): void
    {
        Schema::connection('log')->dropIfExists('login_logs');
    }
};
