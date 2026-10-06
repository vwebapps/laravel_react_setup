<?php

namespace App\Services;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Throwable;

class ErrorLogService
{
    public static function log(?Request $request, Throwable $e): void
    {
        try {
            [$api, $method, $requestData, $createdBy] = self::resolveContext($request);

            DB::table('error_logs')->insert([
                'api' => $api,
                'method' => $method,
                'request_data' => $requestData,
                'error' => self::formatError($e),
                'created_at' => now(),
                'created_by' => $createdBy,
            ]);
        } catch (Throwable $logEx) {
            Log::error('Failed to write error_logs: '.$logEx->getMessage());
        }
    }

    private static function resolveContext(?Request $request): array
    {
        if ($request === null || app()->runningInConsole()) {
            $command = $_SERVER['argv'][1] ?? 'unknown';

            return [
                substr('console:'.$command, 0, 500),
                'CLI',
                null,
                null,
            ];
        }

        $createdBy = null;
        $user = $request->user();
        if ($user !== null) {
            $createdBy = $user->id;
        } else {
            $employee = $request->header('Employee');
            if ($employee !== null && $employee !== '' && is_numeric($employee)) {
                $createdBy = (int) $employee;
            }
        }

        $requestPayload = $request->except([
            'current_password',
            'password',
            'password_confirmation',
        ]);

        return [
            substr($request->fullUrl(), 0, 500),
            substr($request->method(), 0, 10),
            json_encode($requestPayload),
            $createdBy,
        ];
    }

    private static function formatError(Throwable $e): string
    {
        return $e->getMessage()."\n".$e->getTraceAsString();
    }
}
