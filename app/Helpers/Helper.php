<?php
namespace App\Helpers;
use Carbon\Carbon;
use App\Models\Page;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use NumberFormatter;

trait Helper
{

    private function normalizePhone(string $phone): string
    {
        $digits = preg_replace('/\D+/', '', $phone) ?? '';

        if (strlen($digits) === 12 && str_starts_with($digits, '91')) {
            return substr($digits, 2);
        }

        return $digits;
    }

    protected function raw_encode($searchQueries){
        
        $whereRaw   = '1 = 1';
        $whereParts = [];
        $bindings   = [];

        foreach ($searchQueries as $key => $item) {

            $value = $item['value'] ?? null;
            $type  = $item['type'] ?? null;

            if ($value === null || $value === '') {
                continue;
            }

            if ($type === 'date_range') {
                $dates = array_map('trim', explode('to', $value));
                $start = $dates[0];
                $end   = $dates[1] ?? $dates[0];

                $whereParts[] = "$key BETWEEN ? AND ?";
                $bindings[]   = $start;
                $bindings[]   = $end . ' 23:59:59';
            }
            elseif ($type === 'exact') {
                $whereParts[] = "LOWER($key) = ?";
                $bindings[]   = strtolower($value);
            }
            elseif ($type === 'select') {
                $whereParts[] = "LOWER($key) = ?";
                $bindings[]   = strtolower($value);
            }
            elseif ($type === 'in') {
                if (is_array($value) && count($value) > 0) {
                    $whereParts[] = "$key IN (" . implode(',', array_fill(0, count($value), '?')) . ")";
                    $bindings = array_merge($bindings, $value);
                }
            }
            else {
                $whereParts[] = "LOWER($key) LIKE ?";
                $bindings[]   = '%' . strtolower($value) . '%';
            }
        }

        if (!empty($whereParts)) {
            $whereRaw = '(' . implode(' AND ', $whereParts) . ')';
        }

        return [
            'query'    => $whereRaw,
            'bindings' => $bindings
        ];
    }

    protected function streamCsvDownload(string $filename, array $headers, $query, callable $rowMapper, int $chunkSize = 500)
    {
        return response()->streamDownload(function () use ($headers, $query, $rowMapper, $chunkSize) {
            $handle = fopen('php://output', 'w');
            fprintf($handle, chr(0xEF) . chr(0xBB) . chr(0xBF));
            fputcsv($handle, $headers);

            $query->chunk($chunkSize, function ($rows) use ($handle, $rowMapper) {
                foreach ($rows as $row) {
                    fputcsv($handle, $rowMapper($row));
                }
            });

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    protected function currentTimeStamp(){
        return Carbon::now()->setTimezone('Asia/Kolkata');
    }

    protected function currentAcademicYear()
    {
        $now = Carbon::now();
        $year = $now->year;
        // Academic year rolls over in April — before April belongs to previous year's session
        if ($now->month < 4) {
            $year--;
        }
        return $year . '-' . ($year + 1);
    }

    public function generateRegNo($type, $tableId){
        $year = date('y');
        if($type=='student'){
            return "1$year" . str_pad($tableId, 5, '0', STR_PAD_LEFT);
        }
        else{
            return "2$year" . str_pad($tableId, 5, '0', STR_PAD_LEFT);
        }
    }

     protected function getBillingCycle()
    {
        return [
            'One Time',
            'Monthly',
            'Quarterly',
            'Half-Yearly',
            'Yearly'
        ];
    }

    function toWords($amount){
        $formatter = new NumberFormatter('en_IN', NumberFormatter::SPELLOUT);
        $rupees = floor($amount);
        $paise = round(($amount - $rupees) * 100);
        $words = ucfirst($formatter->format($rupees)) . ' rupees';
        if ($paise > 0) {
            $words .= ' and ' . $formatter->format($paise) . ' paise';
        }
        return $words . ' only';
    }

    public function getAddressLine(){
        $rawAddress = config('settings.addresses');
        $addressLine = '';
        if ($rawAddress) {
            $decoded = is_array($rawAddress) ? $rawAddress : json_decode($rawAddress, true);
            if (is_array($decoded) && count($decoded) > 0) {
                $first = $decoded[0];
                $addressLine = trim(implode(', ', array_filter([
                    $first['address'] ?? '',
                    $first['city'] ?? '',
                    $first['state'] ?? '',
                    $first['pin_code'] ?? ($first['pincode'] ?? ''),
                ])));
            } 
            else {
                $addressLine = is_string($rawAddress) ? $rawAddress : '';
            }
        }
        return $addressLine;
    }
}
