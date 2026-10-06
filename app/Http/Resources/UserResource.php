<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'first_name' => $this->first_name,
            'last_name' => $this->last_name,
            'name' => trim(($this->first_name ?? '') . ' ' . ($this->last_name ?? '')) ?: ($this->name ?? 'User'),
            'full_name' => trim(($this->first_name ?? '') . ' ' . ($this->last_name ?? '')) ?: ($this->name ?? 'User'),
            'email' => $this->email,
            'phone' => $this->phone,
            'gender' => $this->gender,
            'dob' => $this->dob,
            'profile_image' => $this->profile_image
                ? (str_starts_with($this->profile_image, 'http')
                    ? $this->profile_image
                    : rtrim(config('app.media_url', url('uploads')), '/') . '/' . ltrim($this->profile_image, '/'))
                : null,
            'role' => $this->role_name ?? (method_exists($this->resource, 'roles') ? $this->roles->first()?->name : null),
            'role_id' => $this->role_id ?? (method_exists($this->resource, 'roles') ? $this->roles->first()?->id : null),
            'is_active' => (bool) ($this->is_active ?? true),
            'base_role' => $this->base_role ?? 'admin',
            'roles' => method_exists($this->resource, 'getRoleNames') ? $this->getRoleNames() : [],
            'permissions' => method_exists($this->resource, 'getAllPermissions') ? $this->getAllPermissions()->pluck('name') : [],
        ];
    }
}
