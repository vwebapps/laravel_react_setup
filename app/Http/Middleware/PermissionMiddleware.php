<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class PermissionMiddleware
{
    /**
     * Check route-based permissions from config/route_permissions.php.
     * User must have '*' or any one of the mapped permissions.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $routeKey = $this->resolveRouteKey($request);
        if ($routeKey === null) {
            return $next($request);
        }

        $config = config('route_permissions', []);
        $authOnly = $config['_auth_only'] ?? [];

        if (in_array($routeKey, $authOnly, true)) {
            return $request->user()
                ? $next($request)
                : $this->deny('Unauthorized', 401);
        }

        $requiredPermissions = $config[$routeKey] ?? null;

        if ($requiredPermissions === null) {
            return $this->deny('You do not have permission to access this resource.');
        }

        $user = $request->user();
        if (!$user) {
            return $this->deny('Unauthorized', 401);
        }

        if ($user->can('*')) {
            return $next($request);
        }

        foreach ($requiredPermissions as $permission) {
            if ($permission === '*') {
                continue;
            }
            if ($permission && $user->can($permission)) {
                return $next($request);
            }
        }

        return $this->deny('You do not have permission to access this resource.');
    }

    private function resolveRouteKey(Request $request): ?string
    {
        $route = $request->route();
        if (!$route) {
            return null;
        }

        $uri = trim((string) $route->uri(), '/');
        if (str_starts_with($uri, 'api/')) {
            $uri = substr($uri, 4);
        }

        return $uri !== '' ? $uri : null;
    }

    private function deny(string $message, int $status = 403): Response
    {
        return response()->json([
            'status' => $status === 401 ? 'unauthorized' : 'error',
            'code' => $status,
            'message' => $message,
            'data' => [],
        ], $status);
    }
}
