<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\BrandRequest;
use App\Models\Brand;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;

class BrandController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(
            Brand::withCount([
                'products',
                'products as active_products_count' => fn ($q) => $q->where('is_active', true),
            ])->orderBy('name')->get()
        );
    }

    public function show(Brand $brand): JsonResponse
    {
        return response()->json($brand->loadCount('products'));
    }

    public function store(BrandRequest $request): JsonResponse
    {
        $brand = Brand::create($request->validated());

        return response()->json($brand->loadCount('products'), 201);
    }

    public function update(BrandRequest $request, Brand $brand): JsonResponse
    {
        $brand->update($request->validated());

        return response()->json($brand->loadCount('products'));
    }

    public function destroy(Brand $brand): JsonResponse|Response
    {
        $count = $brand->products()->count();

        if ($count > 0) {
            return response()->json([
                'message' => "Cannot delete \"{$brand->name}\": it is used by {$count} product(s). Reassign or delete those products first.",
            ], 409);
        }

        $brand->delete();

        return response()->noContent();
    }
}
