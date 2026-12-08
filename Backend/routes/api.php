<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BrandController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\ProductController;
use Illuminate\Support\Facades\Route;

/*
| All routes here are prefixed with /api.
| Read endpoints are public (used by the storefront).
| Write endpoints require an admin bearer token (Sanctum).
*/

// ---- Auth --------------------------------------------------------------
Route::post('auth/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('auth/me', [AuthController::class, 'me']);
    Route::post('auth/logout', [AuthController::class, 'logout']);
});

// ---- Public catalogue --------------------------------------------------
Route::get('products', [ProductController::class, 'index']);
Route::get('products/{product}', [ProductController::class, 'show']);
Route::get('brands', [BrandController::class, 'index']);
Route::get('brands/{brand}', [BrandController::class, 'show']);
Route::get('categories', [CategoryController::class, 'index']);
Route::get('categories/{category}', [CategoryController::class, 'show']);

// ---- Admin (authenticated) ----------------------------------------------
Route::middleware('auth:sanctum')->group(function () {
    Route::post('products', [ProductController::class, 'store']);
    // PHP only parses multipart/form-data bodies for POST requests, so file
    // uploads on update are sent as POST (optionally with `_method=PUT`, which
    // Laravel's method spoofing turns into PUT). Plain JSON PUT/PATCH also work.
    Route::match(['put', 'patch', 'post'], 'products/{product}', [ProductController::class, 'update']);
    Route::delete('products/{product}', [ProductController::class, 'destroy']);

    Route::apiResource('brands', BrandController::class)->except(['index', 'show']);
    Route::apiResource('categories', CategoryController::class)->except(['index', 'show']);
});
