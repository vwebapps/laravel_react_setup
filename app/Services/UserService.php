<?php

namespace App\Services;

use App\Helpers\Helper;
use App\Helpers\FileHelper;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class UserService
{
    use Helper, FileHelper;

    public function saveUser($request, $response)
    {
        try {

            $auth_id = auth()->id();

            $userId = $request->user_id;
            $baseRole = $request->base_role ?? 'user';
            $password = $request->password ?? null;

            $payload = [
                'base_role'   => $baseRole,
                'first_name'  => trim($request->first_name),
                'last_name'   => $request->last_name ? trim($request->last_name) : null,
                'email'       => trim(strtolower($request->email)),
                'phone'       => $request->phone ? $this->normalizePhone($request->phone) : null,
                'gender'      => $request->gender ?? null,
                'dob'         => $request->dob ?? null,
                'updated_at'  => $this->currentTimeStamp(),
                'updated_by'  => auth()->id(),
            ];

            if (!empty($userId)) {

                $user = User::find($userId);

                if (!$user) {
                    return $response->not_found('User not found');
                }

                if ($password) {
                    $payload['password'] = Hash::make($password);
                }
                
                $user->update($payload);
            } 
            else {
                $payload['created_at'] = $this->currentTimeStamp();
                $payload['created_by'] = auth()->id();
                $payload['password'] = Hash::make($password);
                $user = User::create($payload);
                $userId = $user->id;
                $user->update([
                    'reg_no' => $this->generateRegNo('user', $userId)
                ]);
            }

            $user->syncRoles([(int) $request->role_id]);

            if ($request->hasFile('profile_image')) {
                if ($user && $user->profile_image) {
                    $this->deleteMediaFile($user->profile_image);
                }
                $saved = $this->saveMediaFile($request->file('profile_image'), "user_profile$userId", 'users');
                $user->update(['profile_image' => $saved['path']]);
            }

            return $response->success('Data saved successfully', ['id' => $userId, 'user' => $user]);
        } 
        catch (\Exception $e) {
            return $response->server_error('Something went wrong', $e->getMessage());
        }
    }

    public function deleteUser($request, $response)
    {
        $userId = $request->user_id;

        if (auth()->id() == $userId) {
            return $response->error('You cannot delete your own account.');
        }

        $user = User::where('id', $userId)->where('is_active', 1)->first();

        if (! $user) {
            return $response->error('Data not found');
        }

        $user->update([
            'is_active'  => 0,
            'deleted_at' => $this->currentTimeStamp(),
            'deleted_by' => auth()->id(),
        ]);

        return $response->success('User deleted successfully');
    }
}
