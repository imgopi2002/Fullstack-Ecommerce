<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\CategoryRequest;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;

class CategoryController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(
            Category::withCount([
                'products',
                'products as active_products_count' => fn ($q) => $q->where('is_active', true),
            ])->orderBy('name')->get()
        );
    }

    public function show(Category $category): JsonResponse
    {
        return response()->json($category->loadCount('products'));
    }

    public function store(CategoryRequest $request): JsonResponse
    {
        $category = Category::create($request->validated());

        return response()->json($category->loadCount('products'), 201);
    }

    public function update(CategoryRequest $request, Category $category): JsonResponse
    {
        $category->update($request->validated());

        return response()->json($category->loadCount('products'));
    }

    public function destroy(Category $category): JsonResponse|Response
    {
        $count = $category->products()->count();

        if ($count > 0) {
            return response()->json([
                'message' => "Cannot delete \"{$category->name}\": it is used by {$count} product(s). Reassign or delete those products first.",
            ], 409);
        }

        $category->delete();

        return response()->noContent();
    }
}
