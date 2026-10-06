<?php
namespace App\Helpers;
use Illuminate\Support\Facades\File;

trait FileHelper
{
    protected function mediaStorageRoot(): string
    {
        if (app()->environment('local')) {
            return public_path('uploads');
        }

        return public_path('uploads');

        $staticRoot = config('app.static_media_path');

        return rtrim($staticRoot, '/\\');
    }

    protected function saveMediaFile($file, $prefix = 'file', ?string $path = 'content'): array
    {
        $mimeType = null;
        $fileSize = 0;

        $ext = $file->getClientOriginalExtension();

        $originalName = $file->getClientOriginalName();

        $fileName = $prefix . '_' . time() . '.' . $ext;

        $mediaType = $this->getKind($ext);

        $mediaStoragePath = $this->getMediaStoragePath($mediaType);

        $path = $path . '/' . $mediaStoragePath;

        $uploadDir = $this->mediaStorageRoot(). '/' . trim($path, '/');

        if (! File::isDirectory($uploadDir)) {
            File::makeDirectory($uploadDir, 0755, true);
        }

        try {
            $mimeType = $file->getClientMimeType();
        } catch (\Throwable $e) {}

        try {
            $fileSize = $file->getSize();
        } catch (\Throwable $e) {}

        $file->move($uploadDir, $fileName);

        return [
            'original_name' => $originalName,
            'name' => $fileName,
            'path' => $path.'/'.$fileName,
            'type' => $ext,
            'mime_type' => $mimeType,
            'media_type' => $mediaType,
            'size' => $fileSize,
        ];
    }


    protected function deleteMediaFile(?string $relativePath): bool
    {
        if (empty($relativePath) || str_starts_with($relativePath, 'http')) {
            return false;
        }

        $fullPath = $this->mediaStorageRoot() . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, ltrim($relativePath, '/'));

        if (File::exists($fullPath)) {
            return File::delete($fullPath);
        }

        return false;
    }

    protected function getKind(?string $extension, ?string $default = null): ?string
    {
        $extension = strtolower($extension ?? '');

        if (in_array($extension, ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'])) {
            return 'image';
        }

        if (in_array($extension, ['mp4', 'webm', 'ogg', 'mov', 'avi'])) {
            return 'video';
        }

        if (in_array($extension, ['mp3', 'wav', 'aac', 'ogg', 'm4a'])) {
            return 'audio';
        }

        if (in_array($extension, ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'csv'])) {
            return 'document';
        }

        return $default;
    }

    protected function getMediaStoragePath(?string $mediaType): string
    {
        $folder = match ($mediaType) {
            'video' => 'videos',
            'image' => 'images',
            'audio' => 'audios',
            'document' => 'documents',
            default => 'files',
        };

        return $folder . '/' . date('Y/m');
    }

    protected function getMaxSize(?string $kind): int
    {
        $sizes = [
            'image' => 5 * 1024 * 1024,
            'video' => 2 * 1024 * 1024 * 1024,
            'audio' => 20 * 1024 * 1024,
            'document' => 20 * 1024 * 1024,
        ];

        return $sizes[$kind] ?? 0;
    }

    protected function getMime(?string $kind, ?string $extension): string
    {
        if ($kind == 'image') {
            return $extension == 'svg' ? 'image/svg+xml' : 'image/' . ($extension == 'jpg' ? 'jpeg' : $extension);
        }

        if ($kind == 'video') {
            return 'video/' . ($extension == 'mov' ? 'quicktime' : $extension);
        }

        if ($kind == 'audio') {
            return 'audio/' . $extension;
        }

        if ($extension == 'pdf') {
            return 'application/pdf';
        }

        return 'application/octet-stream';
    }

    protected function formatSize($bytes): string
    {
        $bytes = (int) $bytes;

        if ($bytes < 1024) {
            return $bytes . ' B';
        }

        if ($bytes < 1024 * 1024) {
            return round($bytes / 1024, 1) . ' KB';
        }

        if ($bytes < 1024 * 1024 * 1024) {
            return round($bytes / (1024 * 1024), 1) . ' MB';
        }

        return round($bytes / (1024 * 1024 * 1024), 2) . ' GB';
    }
}