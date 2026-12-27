<?php

namespace Tests\Feature;

use App\Models\LoginLog;
use App\Models\SsoRoleMapping;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class LoginLogTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config()->set('logging.channels.login.path', storage_path('logs/login-test.log'));

        $this->artisan('migrate', ['--path' => 'database/migrations/log'])->assertExitCode(0);

        LoginLog::on('log')->delete();

        if (! Schema::hasTable('sso_role_mappings')) {
            Schema::create('sso_role_mappings', function (Blueprint $table) {
                $table->id();
                $table->string('identifier');
                $table->string('role');
                $table->string('id_sms')->nullable();
                $table->boolean('is_active')->default(true);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('mahasiswas')) {
            Schema::create('mahasiswas', function (Blueprint $table) {
                $table->string('nim')->primary();
            });
        }

        if (! Schema::hasTable('dosens')) {
            Schema::create('dosens', function (Blueprint $table) {
                $table->string('id_penduduk')->primary();
            });
        }

        if (! Schema::hasTable('karyawans')) {
            Schema::create('karyawans', function (Blueprint $table) {
                $table->string('id_penduduk')->primary();
            });
        }
    }

    protected function tearDown(): void
    {
        File::delete(storage_path('logs/login-test.log'));

        parent::tearDown();
    }

    public function test_resolve_mencatat_login_berhasil_ke_database_dan_file_log(): void
    {
        SsoRoleMapping::create([
            'identifier' => '2321500008',
            'role' => 'admin',
            'is_active' => true,
        ]);

        $response = $this->get('/api/v1/sso/users/2321500008', [
            'User-Agent' => 'PHPUnit/LoginLogTest',
        ]);

        $response->assertOk();

        $this->assertDatabaseHas('login_logs', [
            'user_identifier' => '2321500008',
            'metode_login' => 'sso',
            'status' => 'berhasil',
            'user_agent' => 'PHPUnit/LoginLogTest',
        ], 'log');

        $this->assertStringContainsString('2321500008', File::get(storage_path('logs/login-test.log')));
    }

    public function test_resolve_mencatat_login_gagal_untuk_pengguna_tidak_ditemukan(): void
    {
        $response = $this->get('/api/v1/sso/users/tidak-ada');

        $response->assertNotFound();

        $this->assertDatabaseHas('login_logs', [
            'user_identifier' => 'tidak-ada',
            'metode_login' => 'sso',
            'status' => 'gagal',
        ], 'log');
    }

    public function test_endpoint_login_logs_membaca_data_dari_koneksi_log(): void
    {
        LoginLog::on('log')->create([
            'user_identifier' => '2321500134',
            'metode_login' => 'sso',
            'status' => 'berhasil',
            'ip_address' => '127.0.0.1',
            'created_at' => now(),
        ]);

        $this->getJson('/api/v1/login-logs')
            ->assertOk()
            ->assertJsonPath('data.0.user_identifier', '2321500134')
            ->assertJsonPath('data.0.status', 'berhasil');
    }
}
