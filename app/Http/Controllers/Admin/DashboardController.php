<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Helpers\Helper;
use App\Models\Course;
use App\Models\Notification;
use App\Models\Organization;
use App\Models\StudyMaterial;
use App\Models\Subject;
use App\Models\User;
use App\Services\ResponseServices;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    use Helper;

    public function getDashboardData(Request $request, ResponseServices $response)
    {
        try {
            $data = [];
            return $response->success('Dashboard stats', $data);
        } 
        catch (\Exception $e) {
            return $response->server_error('Something went wrong', $e->getMessage());
        }
    }
}
