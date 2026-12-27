<?php

namespace App\Traits;

use App\Models\LoginLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Throwable;

trait RecordsLoginLog
{
    protected function recordLoginLog(
        string $userIdentifier,
        string $metodeLogin,
        string $status,
        ?Request $request = null,
    ): ?LoginLog {
        $data = [
            'user_identifier' => $userIdentifier,
            'metode_login' => $metodeLogin,
            'status' => $status,
            'ip_address' => $request?->ip(),
            'user_agent' => $request?->userAgent(),
            'created_at' => now(),
        ];

        try {
            $loginLog = LoginLog::create($data);

            Log::channel('login')->info('Login', [
                'id' => $loginLog->getKey(),
                'user_identifier' => $data['user_identifier'],
                'metode_login' => $data['metode_login'],
                'status' => $data['status'],
                'ip_address' => $data['ip_address'],
                'user_agent' => $data['user_agent'],
            ]);

            return $loginLog;
        } catch (Throwable $exception) {
            report($exception);

            return null;
        }
    }
}
