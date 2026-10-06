<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Helpers\FileHelper;
use App\Helpers\Helper;
use App\Models\AppSetting;
use App\Services\ResponseServices;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;

class AppSettingController extends Controller
{
    use Helper, FileHelper;

    /** @var list<string> */
    private array $textKeys = [
        'site_name',
        'email',
        'primary_phone',
        'secondary_phone',
        'whatsapp_number',
        'bank_name',
        'account_number',
        'ifsc_code',
        'upi_id',
        'cin_number',
        'pan_number',
        'reg_80G',
        'valid_from',
        'valid_till',
        'user_paid_leave_applicable',
    ];

    /** @var list<string> */
    private array $jsonKeys = [
        'addresses',
        'social_accounts',
    ];

    /** @var list<string> */
    private array $fileKeys = [
        'site_logo',
        'site_favicon',
        'scanner',
        'signature',
        'app_apk',
    ];

    public function getAppSettings(ResponseServices $response)
    {
        try {
            $mediaUrl = config('app.media_url');
            $rows = AppSetting::query()
                ->where('is_active', 1)
                ->pluck('value', 'key');

            $data = [
                'site_name' => $rows['site_name'] ?? '',
                'email' => $rows['email'] ?? '',
                'primary_phone' => $rows['primary_phone'] ?? '',
                'secondary_phone' => $rows['secondary_phone'] ?? '',
                'whatsapp_number' => $rows['whatsapp_number'] ?? '',
                'bank_name' => $rows['bank_name'] ?? '',
                'account_number' => $rows['account_number'] ?? '',
                'ifsc_code' => $rows['ifsc_code'] ?? '',
                'upi_id' => $rows['upi_id'] ?? '',
                'cin_number' => $rows['cin_number'] ?? '',
                'pan_number' => $rows['pan_number'] ?? '',
                'reg_80G' => $rows['reg_80G'] ?? '',
                'valid_from' => $rows['valid_from'] ?? '',
                'valid_till' => $rows['valid_till'] ?? '',
                'user_paid_leave_applicable' => $rows['user_paid_leave_applicable'] ?? '0',
                'addresses' => $rows['addresses'] ?? json_encode([$this->defaultAddress()]),
                'social_accounts' => $rows['social_accounts'] ?? json_encode($this->defaultSocialAccounts()),
            ];

            foreach ($this->fileKeys as $key) {
                $path = $rows[$key] ?? '';
                if ($key === 'app_apk') {
                    $data['app_apk'] = $path;
                    $data['app_apk_uploaded'] = (bool) $path;
                    $data['app_apk_download_url'] = $path ? url('/download-app') : '';
                    $data['app_apk_landing_url'] = url('/app-download');
                    $data['app_apk_filename'] = $path ? basename($path) : '';
                } else {
                    $data[$key] = $path ? "{$mediaUrl}/{$path}" : '';
                }
            }

            return $response->success('App settings fetched successfully', $data);
        } catch (\Exception $e) {
            return $response->server_error('Something went wrong', $e->getMessage());
        }
    }

    public function saveAppSettings(Request $request, ResponseServices $response)
    {
        $validator = Validator::make($request->all(), [
            'site_name' => 'required|string|max:255',
            'email' => 'nullable|email|max:255',
            'primary_phone' => 'nullable|string|max:20',
            'secondary_phone' => 'nullable|string|max:20',
            'whatsapp_number' => 'nullable|string|max:20',
            'bank_name' => 'nullable|string|max:255',
            'account_number' => 'nullable|string|max:50',
            'ifsc_code' => 'nullable|string|max:20',
            'upi_id' => 'nullable|string|max:100',
            'cin_number' => 'nullable|string|max:50',
            'pan_number' => 'nullable|string|max:20',
            'reg_80G' => 'nullable|string|max:100',
            'valid_from' => 'nullable|date',
            'valid_till' => 'nullable|date',
            'user_paid_leave_applicable' => 'nullable|in:0,1',
            'addresses' => 'nullable|string',
            'social_accounts' => 'nullable|string',
            'site_logo' => ['nullable', 'file', 'mimes:jpeg,png,jpg,webp,svg', 'max:1024'],
            'site_favicon' => ['nullable', 'file', 'mimes:jpeg,png,jpg,webp,ico,svg', 'max:1024'],
            'scanner' => ['nullable', 'file', 'mimes:jpeg,png,jpg,webp,svg', 'max:1024'],
            'signature' => ['nullable', 'file', 'mimes:jpeg,png,jpg,webp,pdf', 'max:1024'],
        ]);

        if ($validator->fails()) {
            return $response->error('Validation error', $response->errorParse($validator->errors()));
        }

        try {
            $userId = Auth::id();

            foreach ($this->textKeys as $key) {
                if ($request->has($key)) {
                    $this->upsertSetting($key, (string) $request->input($key, ''), 'text', $userId);
                }
            }

            foreach ($this->jsonKeys as $key) {
                if ($request->has($key)) {
                    $this->upsertSetting($key, (string) $request->input($key, ''), 'json', $userId);
                }
            }

            foreach ($this->fileKeys as $key) {
                $flagKey = str_replace('site_', '', $key);
                $flagKey = match ($key) {
                    'site_logo' => 'is_logo_updated',
                    'site_favicon' => 'is_favicon_updated',
                    'scanner' => 'is_scanner_updated',
                    'signature' => 'is_signature_updated',
                    'app_apk' => 'is_app_apk_updated',
                    default => "is_{$flagKey}_updated",
                };

                if ($request->boolean($flagKey) && $request->hasFile($key)) {
                    if ($key === 'app_apk') {
                        $previous = AppSetting::where('key', 'app_apk')->value('value');
                        if ($previous) {
                            $this->deleteMediaFile($previous);
                        }
                    }

                    $saved = $this->saveMediaFile($request->file($key), "app_{$key}", 'app');
                    $this->upsertSetting($key, $saved['path'], 'file', $userId);
                }
            }

            return $response->success('App settings updated successfully');
        } catch (\Exception $e) {
            return $response->server_error('Something went wrong', $e->getMessage());
        }
    }

    public function clearCache(ResponseServices $response)
    {
        try {
            Artisan::call('cache:clear');
            Artisan::call('config:clear');

            return $response->success('Cache cleared successfully');
        } catch (\Exception $e) {
            return $response->server_error('Something went wrong', $e->getMessage());
        }
    }

    private function upsertSetting(string $key, ?string $value, string $type, ?int $userId): void
    {
        $setting = AppSetting::firstOrNew(['key' => $key]);
        $setting->fill([
            'value' => $value,
            'type' => $type,
            'is_active' => 1,
            'updated_at' => $this->currentTimeStamp(),
            'updated_by' => $userId,
        ]);

        if (! $setting->exists) {
            $setting->created_at = $this->currentTimeStamp();
            $setting->created_by = $userId;
        }

        $setting->save();
    }

    public function getAppSettingsFromCache(Request $request, ResponseServices $response)
    {
        $appSettings = cache()->get('app_settings') ?? [];

        $mediaUrl = config('app.media_url');

        $settings=[
            'site_name' => $appSettings['site_name'] ?? '',
            'site_tagline' => $appSettings['site_tagline'] ?? $appSettings['tagline'] ?? '',
            'tagline' =>$appSettings['site_tagline'] ?? $appSettings['tagline'] ?? '',
            'site_logo' => !empty($appSettings['site_logo']) ? $mediaUrl . '/' . $appSettings['site_logo'] : '',
            'signature' => !empty($appSettings['signature']) ? $mediaUrl . '/' . $appSettings['signature'] : '',
            'primary_phone' => $appSettings['primary_phone'] ?? '',
            'secondary_phone' => $appSettings['secondary_phone'] ?? '',
            'email' => $appSettings['email'] ?? '',
            'address' => $this->getAddressLine(),
            'website' => $appSettings['website'] ?? config('app.url'),
            'app_download_url' => ! empty($appSettings['app_apk'])
                ? url('/download-app')
                : '',
            'app_download_page_url' => url('/app-download'),
        ];

        return $response->success("App settings fetched successfully", $settings);
    }


    /** @return array<string, string> */
    private function defaultAddress(): array
    {
        return [
            'country' => 'India',
            'state' => '',
            'district' => '',
            'city' => '',
            'address' => '',
            'pin_code' => '',
        ];
    }

    /** @return array<string, string> */
    private function defaultSocialAccounts(): array
    {
        return [
            'instagram' => '',
            'facebook' => '',
            'twitter' => '',
            'linkedin' => '',
            'youtube' => '',
        ];
    }
}
