<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use App\Helpers\Helper;
use App\Helpers\FileHelper;
use App\Models\User;
use App\Http\Resources\UserResource;
use App\Services\ResponseServices;
use App\Services\UserPromoService;
use App\Services\UserService;

class UserController extends Controller
{
    use Helper, FileHelper;

    private $userService;
    public function __construct(UserService $userService)
    {
        $this->userService = $userService;
    }

    public function getUsers(Request $request, ResponseServices $response)
    {
        try {

            $mediaUrl = config('app.media_url');
            $perPage = $request->per_page ?? 10;

            $search_queries = [
                "CONCAT(users.first_name, ' ', COALESCE(users.last_name, ''))" => ['value' => $request->name ?? '', 'type' => ''],
                'users.first_name' => ['value' => $request->first_name ?? '', 'type' => ''],
                'users.last_name'  => ['value' => $request->last_name ?? '', 'type' => ''],
                'users.email'      => ['value' => $request->email ?? '', 'type' => ''],
                'users.phone'      => ['value' => $request->filled('phone') ? $this->normalizePhone($request->phone) : ($request->phone ?? ''), 'type' => ''],
                'roles.id'         => ['value' => $request->role_id ?? '', 'type' => 'select'],
                'roles.name'       => ['value' => $request->role ?? '', 'type' => 'select'],
            ];

            $whereData = $this->raw_encode($search_queries);

            $query = User::query()
                ->select(
                    'users.id',
                    'users.base_role',
                    'users.first_name',
                    'users.last_name',
                    'users.email',
                    'users.phone',
                    'users.gender',
                    'users.dob',
                    'users.profile_image',
                    DB::raw("CONCAT_WS(' ', users.first_name, users.last_name) as name"),
                    DB::raw("CONCAT('$mediaUrl/', profile_image) as profile_image_url"),
                    DB::raw('MAX(roles.name) as role_name')
                )
                ->leftJoin('model_has_roles', function ($join) {
                    $join->on('users.id', '=', 'model_has_roles.model_id')
                        ->where('model_has_roles.model_type', '=', User::class);
                })
                ->leftJoin('roles', 'roles.id', '=', 'model_has_roles.role_id')
                ->whereIn('users.base_role', ['user'])
                ->where('users.is_active', 1)
                ->whereNull('users.deleted_at')
                ->whereRaw($whereData['query'], $whereData['bindings'])
                ->groupBy(
                    'users.id',
                    'users.base_role',
                    'users.first_name',
                    'users.last_name',
                    'users.email',
                    'users.phone',
                    'users.profile_image'
                )
                ->orderBy('users.id', 'desc');

            if ($request->boolean('export')) {
                $filename = 'staff-' . now()->format('Y-m-d-His') . '.csv';

                return $this->streamCsvDownload(
                    $filename,
                    ['Name', 'Role', 'Email', 'Phone'],
                    $query,
                    fn ($row) => [
                        trim($row->name ?? ''),
                        $row->role_name ?? '',
                        $row->email ?? '',
                        $row->phone ?? '',
                    ]
                );
            }

            $staffs = $query->with('roles')->paginate($perPage);

            return $response->success('Staff fetched successfully', $staffs);
        } 
        catch (\Exception $e) {
            return $response->server_error('Something went wrong', $e->getMessage());
        }
    }

    public function getUserDetails($user_id, ResponseServices $response)
    {
        try {
            $userId = (int) $user_id;
            $mediaUrl = config('app.media_url');

            $user = User::query()
                ->select(
                    'users.id',
                    'users.base_role',
                    'users.first_name',
                    'users.last_name',
                    'users.email',
                    'users.phone',
                    'users.gender',
                    'users.dob',
                    'users.profile_image',
                    'users.created_at',
                    'users.updated_at',
                    DB::raw("CONCAT_WS(' ', users.first_name, users.last_name) as name"),
                    DB::raw("CONCAT('$mediaUrl/', users.profile_image) as profile_image_url"),
                    DB::raw("DATE_FORMAT(users.created_at, '%d %b %Y') as member_since"),
                )
                ->where('id', $userId)
                ->where('is_active', 1)
                ->whereNull('deleted_at')
                ->first();

            if (! $user) {
                return $response->error('User not found');
            }

            $user->load('roles');
            $role = $user->roles->first();
            $user->role_id = $role?->id;
            $user->role_name = $role?->name;

            return $response->success('User fetched successfully', $user);
        } 
        catch (\Exception $e) {
            return $response->server_error('Something went wrong', $e->getMessage());
        }
    }

    public function saveUser(Request $request, ResponseServices $response)
    {
        $passwordRule = $request->user_id
            ? 'nullable|string|min:6'
            : 'required|string|min:6';

        $validator = Validator::make($request->all(), [
            'user_id'       => 'nullable|integer',
            'first_name'    => 'required|string|max:100',
            'last_name'     => 'nullable|string|max:100',
            'role_id'       => 'required|integer|exists:roles,id',
            'email'         => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($request->user_id)->where(fn ($q) => $q->whereNull('deleted_at'))],
            'phone'         => ['required', 'integer', 'digits:10', Rule::unique('users', 'phone')->ignore($request->user_id)->where(fn ($q) => $q->whereNull('deleted_at'))],
            'gender'        => 'nullable|string|in:male,female,other',
            'dob'           => 'nullable|date',
            'password'      => $passwordRule,
            'profile_image' => 'nullable|image|max:5120|mimetypes:image/jpeg,image/png,image/webp,image/gif',
        ]);

        if ($validator->fails()) {
            return $response->error('Validation error', $response->errorParse($validator->errors()));
        }

        try {
            return $this->userService->saveUser($request, $response);
        } 
        catch (\InvalidArgumentException $e) {
            return $response->error($e->getMessage());
        } 
        catch (\Exception $e) {
            return $response->server_error('Something went wrong', $e->getMessage());
        }
    }

    public function deleteUser(Request $request, $id, ResponseServices $response)
    {
        $request->merge(['user_id' => $id]);

        try {
            return $this->userService->deleteUser($request, $response);
        }
        catch (\Exception $e) {
            return $response->server_error('Something went wrong', $e->getMessage());
        }
    }
}
