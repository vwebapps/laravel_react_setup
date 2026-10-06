<?php
namespace Database\Seeders;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use App\Helpers\Helper;
use App\Models\{User};

class UserSeeder extends Seeder
{
    use Helper;

    public function run(): void
    {
        $currentTime = $this->currentTimeStamp();

        $users = [
            [
                'first_name'  => 'Super',
                'last_name'   => 'Admin',
                'email'       => 'superadmin@gmail.com',
                'phone'       => '1234567890',
                'role' => 'Super Admin',
                'base_role'   => 'admin',
                'password'    => Hash::make('pass123'),
                'is_active'   => 1,
                'created_at'  => $currentTime,
                'created_by'  => 1,
                'updated_at'  => $currentTime,
                'updated_by'  => 1,
            ],
        ];

        foreach ($users as $userData) {

            $user = User::updateOrCreate(
                ['email' => $userData['email']],
                [
                    'first_name'  => $userData['first_name'],
                    'last_name'   => $userData['last_name'],
                    'phone'       => $userData['phone'],
                    'base_role'   => $userData['base_role'] ?? 'admin',
                    'password'    => $userData['password'] ?? Hash::make('pass123'),
                    'is_active'   => $userData['is_active'] ?? 1,
                    'created_at'  => $userData['created_at'] ?? $currentTime,
                    'created_by'  => $userData['created_by'] ?? 1,
                    'updated_at'  => $userData['updated_at'] ?? $currentTime,
                    'updated_by'  => $userData['updated_by'] ?? 1,
                ]
            );

            // Assign role
            $role = DB::table('roles')->where('name', $userData['role'])->first();
            if ($role) {
                DB::table('model_has_roles')->updateOrInsert([
                    'role_id'    => $role->id,
                    'model_type' => 'App\\Models\\User',
                    'model_id'   => $user->id,
                ]);
            }
        }
    }
}
