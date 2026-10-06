<?php
namespace App\Http\Controllers\Admin;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Services\ResponseServices;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\{Role, Permission};
use App\Models\User;
use App\Helpers\Helper;

class RoleAndPermissionsController extends Controller
{
    use Helper;

    public function getRoles(Request $request, ResponseServices $response)
    {
        $paginate=$request->paginate;

        try {
            $roles = Role::with('permissions:id,name')->select('id', 'name')->where('is_active', 1);
            
            if($paginate!='false'){
                $roles = $roles->paginate(10);
            }
            else{
                $roles = $roles->get();
            }

            return $response->success('', $roles);
        } 
        catch (\Exception $e) {
            return $response->error($e->getMessage());
        }
    }

    public function getRoleOptions(Request $request, ResponseServices $response)
    {
        try {
            $roles = Role::select('id', 'name')->get();
            return $response->success('', $roles);
        } 
        catch (\Exception $e) {
            return $response->error($e->getMessage());
        }
    }

    public function saveRole(Request $request, ResponseServices $response){
        try{

            $validator = Validator::make($request->all(), [
                'role_name' => 'required',
            ]);

            if ($validator->fails()) {
                return $response->error('Validation error', $response->errorParse($validator->errors()));
            }

            $authUser=$request->user();
            $id=$request->id;
            $roleName=$request->role_name;
            $currentTimeStamp=$this->currentTimeStamp();

            $role = Role::where('name', $roleName)->first();
            if($role && $role->id != $id){
                $validator->errors()->add('role_name', 'Role already exists');
                return $response->error('Validation error', $response->errorParse($validator->errors()));
            }

            if($id){
                $role = Role::where('id', $id)->first();
                if(!$role){
                    return $response->error('Role not found');
                }
                $role->update([
                    'name' => $roleName,
                    'updated_at' => $currentTimeStamp,
                    'updated_by' => $authUser->id
                ]);
            }
            else{
                $role = Role::create([
                    'name' => $roleName,
                    'guard_name' => 'web',
                    'is_active' => 1,
                    'created_at' => $currentTimeStamp,
                    'created_by' => $authUser->id
                ]);
            }

            if ($request->permissions && count($request->permissions) > 0) {
                $role->syncPermissions($request->permissions);
            }

            return $response->success('Role saved successfully', $role);
        }
        catch(\Exception $e){
            return $response->error($e->getMessage());
        }
    }

    public function deleteRole(Request $request, ResponseServices $response){
        try{

            $authUser=$request->user();
            $currentTimeStamp=$this->currentTimeStamp();

            $id=$request->id;
            
            $role = Role::where('id', $id)->first();
            
            if(!$role){
                return $response->error('Role not found');
            }
            
            $role->update([
                'is_active' => 0,
                'updated_at' => $currentTimeStamp,
                'updated_by' => $authUser->id
            ]);

            return $response->success('Role deleted successfully', $role);
        }
        catch(\Exception $e){
            return $response->error($e->getMessage());
        }
    }

    public function getPermissions(Request $request, ResponseServices $response){
        try{
            $permissions = Permission::paginate(10);
            return $response->success('', $permissions);
        }
        catch(\Exception $e){
            return $response->error($e->getMessage());
        }
    }

    public function getRoleAndPermissions(Request $request, ResponseServices $response){
        try{
            $roles = Role::with('permissions:id,name')->where('is_active', 1)->get();
            $permissions = Permission::all();
            return $response->success('', ['roles' => $roles, 'permissions' => $permissions]);
        }
        catch(\Exception $e){
            return $response->error($e->getMessage());
        }
    }

    public function assignRoles(Request $request, ResponseServices $response){
        try{

            $validator = Validator::make($request->all(), [
                'role_ids' => 'required',
                'user_id' => 'required',
            ]);

            if ($validator->fails()) {
                return $response->error('Validation error', $response->errorParse($validator->errors()));
            }

            $user=User::query()->where('id', $request->user_id)->first();
            if(!$user){
                return $response->error('User not found');
            }

            $roleIds=$request->role_ids;

            $roles = Role::whereIn('id', $roleIds)->pluck('name');
            $user->syncRoles($roles);

            return $response->success('Role saved successfully', $user);
        }
        catch(\Exception $e){
            return $response->error($e->getMessage());
        }
    }
}
