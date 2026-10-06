<?php
namespace Database\Seeders;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        // Reset cached roles and permissions
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        $roles = ['Super Admin', 'Admin'];

        $permissions = [

            // All permissions
            ['name' => '*', 'guard_name' => 'web'],

            // Users
            ['name' => 'users.view', 'guard_name' => 'web'],
            ['name' => 'users.create', 'guard_name' => 'web'],
            ['name' => 'users.edit', 'guard_name' => 'web'],
            ['name' => 'users.delete', 'guard_name' => 'web'],
            ['name' => 'users.role_mapping', 'guard_name' => 'web'],

            // Role & Permissions
            ['name' => 'role.view', 'guard_name' => 'web'],
            ['name' => 'role.create', 'guard_name' => 'web'],
            ['name' => 'role.edit', 'guard_name' => 'web'],
            ['name' => 'role.delete', 'guard_name' => 'web'],
            ['name' => 'role.map_permissions', 'guard_name' => 'web'],

            // App Settings
            ['name' => 'app_settings.management', 'guard_name' => 'web'],
        ];

        $roleHasPermissions = [
            'Super Admin' => ['*'],
            'Admin' => [
                'users.view', 'users.create', 'users.edit', 'users.delete', 'users.role_mapping',
                'role.view', 'role.create', 'role.edit', 'role.delete', 'role.map_permissions',
                'app_settings.management',
            ],
        ];

        foreach ($roles as $role) {
            DB::table('roles')->updateOrInsert(
                ['name' => $role, 'guard_name' => 'web'],
                ['name' => $role, 'guard_name' => 'web']
            );
        }

        foreach ($permissions as $permission) {
            DB::table('permissions')->updateOrInsert(
                ['name' => $permission['name'], 'guard_name' => $permission['guard_name']],
                $permission
            );
        }

        // Assign permissions to roles
        foreach ($roleHasPermissions as $roleName => $perms) {
            $role = DB::table('roles')->where('name', $roleName)->first();
            if (!$role) {
                continue;
            }

            $permissionIds = DB::table('permissions')->whereIn('name', $perms)->pluck('id');

            DB::table('role_has_permissions')->where('role_id', $role->id)->delete();

            $rolePerm = $permissionIds->map(fn ($permissionId) => [
                'role_id' => $role->id,
                'permission_id' => $permissionId,
            ])->toArray();

            if ($rolePerm) {
                DB::table('role_has_permissions')->insert($rolePerm);
            }
        }
    }
}
