<?php
namespace App\Http\Controllers\V1;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Services\ResponseServices;
use App\Models\{Organization, Course, Notification};
use App\Services\StudentService;
use Auth;

class HomeController extends Controller
{
    public function index(Request $request, ResponseServices $response)
    {
        $auth_id = Auth::id();

        $data['app_settings'] = [
            'whatsapp_number' => config('settings.whatsapp_number'),
            'email' => config('settings.email'),
            'qr_code' => config('app.media_url') . '/' . config('settings.scanner'),
        ];

        $data['notifications'] = Notification::select(
                'id','title','description','category',
                DB::raw("DATE_FORMAT(publish_at,'%d %b') as publish_at"),
                DB::raw("
                    CASE
                        WHEN TIMESTAMPDIFF(DAY, publish_at, NOW()) = 0 THEN 'Today'
                        WHEN TIMESTAMPDIFF(DAY, publish_at, NOW()) = 1 THEN '1 day ago'
                        ELSE CONCAT(TIMESTAMPDIFF(DAY, publish_at, NOW()), ' days ago')
                    END as publish_days
                ")
            )
            ->where('status', 'published')
            ->where('publish_at', '<=', now())
            ->where(function ($query) {
                $query->whereNull('expire_at')
                    ->orWhere('expire_at', '>=', now());
            })
            ->orderBy('publish_at', 'desc')
            ->limit(3)
            ->get();

        return $response->success('Home Data Fetched Successfully.', $data);
    }
}
