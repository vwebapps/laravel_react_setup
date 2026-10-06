<?php

namespace App\Http\Middleware;

use App\Models\ApiLog;
use Carbon\Carbon;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class ApiLogMiddleware
{
    public const STARTED_AT_KEY = 'api_log_started_at';

    public const REQUESTED_AT_KEY = 'api_log_requested_at';

    public function handle(Request $request, Closure $next): Response
    {
        $request->attributes->set(self::STARTED_AT_KEY, microtime(true));
        $request->attributes->set(self::REQUESTED_AT_KEY, Carbon::now());

        return $next($request);
    }

    public function terminate(Request $request, Response $response): void
    {
        if (!config('api_log.enabled', true)) {
            return;
        }

        if (!$request->is('api/*')) {
            return;
        }

        $apiName = $this->resolveApiName($request);
        if ($apiName === null || $this->shouldSkip($apiName)) {
            return;
        }

        $startedAt = $request->attributes->get(self::STARTED_AT_KEY);
        $durationMs = $startedAt
            ? round((microtime(true) - $startedAt) * 1000, 2)
            : 0.0;

        $requestedAt = $request->attributes->get(self::REQUESTED_AT_KEY) ?? Carbon::now();

        try {
            ApiLog::create([
                'request_id' => $request->header('X-Request-ID') ?: (string) Str::uuid(),
                'user_id' => $request->user()?->id,
                'method' => $request->getMethod(),
                'api_name' => $apiName,
                'api_url' => $request->fullUrl(),
                'status_code' => $response->getStatusCode(),
                'duration_ms' => $durationMs,
                'ip_address' => $request->ip(),
                'request_headers' => $this->safeHeaders($request),
                'request_data' => $this->safeRequestPayload($request),
                'response_data' => $this->safeResponsePayload($response),
                'datetime_request' => $requestedAt,
                'datetime_response' => Carbon::now(),
                'created_at' => Carbon::now(),
            ]);
        } 
        catch (\Throwable $e) {
            Log::warning('ApiLogMiddleware failed to persist log', [
                'api_name' => $apiName,
                'message' => $e->getMessage(),
            ]);
        }
    }

    private function resolveApiName(Request $request): ?string
    {
        $route = $request->route();
        if ($route) {
            $uri = trim((string) $route->uri(), '/');
            if (str_starts_with($uri, 'api/')) {
                $uri = substr($uri, 4);
            }

            return $uri !== '' ? $uri : null;
        }

        $path = trim($request->path(), '/');
        $normalized = preg_replace('/^api(\/v\d+)?\//', '', $path);

        return is_string($normalized) && $normalized !== '' ? $normalized : null;
    }

    private function shouldSkip(string $apiName): bool
    {
        $skip = config('api_log.skip_paths', []);

        return in_array($apiName, $skip, true);
    }

    /**
     * @return array<string, mixed>
     */
    private function safeHeaders(Request $request): array
    {
        $whitelist = array_map('strtolower', config('api_log.header_whitelist', []));
        $out = [];

        foreach ($request->headers->all() as $name => $values) {
            $key = strtolower($name);
            if (!in_array($key, $whitelist, true)) {
                continue;
            }
            $out[$key] = is_array($values) ? implode(', ', $values) : (string) $values;
        }

        return $out;
    }

    /**
     * @return array<string, mixed>
     */
    private function safeRequestPayload(Request $request): array
    {
        $payload = $request->except(array_keys($request->allFiles()));

        foreach ($request->allFiles() as $key => $file) {
            $payload[$key] = is_array($file)
                ? ['_upload' => count($file).' file(s)']
                : ['_upload' => $file->getClientOriginalName() ?? 'file'];
        }

        return $this->redact($payload);
    }

    /**
     * @return array<string, mixed>|null
     */
    private function safeResponsePayload(Response $response): ?array
    {
        $content = $response->getContent();
        if ($content === false || $content === '') {
            return null;
        }

        $maxLen = (int) config('api_log.max_body_length', 8192);
        $status = $response->getStatusCode();

        if ($this->isJsonString($content)) {
            $decoded = json_decode($content, true);
            if (!is_array($decoded)) {
                return ['_raw' => $this->truncate($content, $maxLen)];
            }

            $decoded = $this->redact($decoded);

            if ($status < 400) {
                return [
                    'status' => $decoded['status'] ?? null,
                    'code' => $decoded['code'] ?? null,
                    'message' => isset($decoded['message']) ? $this->truncate((string) $decoded['message'], 500) : null,
                ];
            }

            return $this->truncateArray($decoded, $maxLen);
        }

        return ['_raw' => $this->truncate($content, min(500, $maxLen))];
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function redact(array $data): array
    {
        $keys = array_map('strtolower', config('api_log.redact_keys', []));

        $walk = function (mixed $value, string $key = '') use (&$walk, $keys) {
            if (is_array($value)) {
                $result = [];
                foreach ($value as $k => $v) {
                    $result[$k] = $walk($v, (string) $k);
                }

                return $result;
            }

            if ($key !== '' && in_array(strtolower($key), $keys, true)) {
                return '[REDACTED]';
            }

            return $value;
        };

        $output = [];
        foreach ($data as $k => $v) {
            $output[$k] = $walk($v, (string) $k);
        }

        return $output;
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function truncateArray(array $data, int $maxLen): array
    {
        $encoded = json_encode($data);
        if ($encoded === false || strlen($encoded) <= $maxLen) {
            return $data;
        }

        return [
            '_truncated' => true,
            'preview' => $this->truncate($encoded, $maxLen),
        ];
    }

    private function truncate(string $value, int $maxLen): string
    {
        if (mb_strlen($value) <= $maxLen) {
            return $value;
        }

        return mb_substr($value, 0, $maxLen).'…';
    }

    private function isJsonString(string $value): bool
    {
        if ($value === '') {
            return false;
        }

        json_decode($value);

        return json_last_error() === JSON_ERROR_NONE;
    }
}
