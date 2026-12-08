<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;

Route::get('/', fn () => response()->json([
    'name' => config('app.name'),
    'api' => url('/api'),
]));

/*
| Fallback for /storage/* when the `public/storage` symlink is missing
| (e.g. storage:link failed on Windows). When the link exists, the web
| server serves the file directly and this route is never reached.
*/
Route::get('/storage/{path}', function (string $path) {
    $disk = Storage::disk('public');
    abort_unless($disk->exists($path), 404);

    return $disk->response($path);
})->where('path', '.*');
