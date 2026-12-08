<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ProductRequest;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Storage;
use Throwable;

class ProductController extends Controller
{
    private const RELATIONS = ['brand:id,name', 'category:id,name'];

    private const IMAGE_DIR = 'products';

    private const SORTS = [
        'latest' => ['id', 'desc'],
        'oldest' => ['id', 'asc'],
        'price_asc' => ['price', 'asc'],
        'price_desc' => ['price', 'desc'],
        'name_asc' => ['name', 'asc'],
        'name_desc' => ['name', 'desc'],
    ];

    /**
     * GET /api/products
     *
     * Filters:   active=1, in_stock=1, category_id, brand_id (single id or comma list),
     *            search, min_price, max_price, exclude (product id)
     * Sorting:   sort=latest|oldest|price_asc|price_desc|name_asc|name_desc
     * Paging:    per_page (1-60) & page → Laravel paginator JSON
     *            (without per_page the full list is returned as an array)
     */
    public function index(Request $request): JsonResponse
    {
        $request->validate([
            'sort' => ['nullable', 'in:'.implode(',', array_keys(self::SORTS))],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:60'],
            'min_price' => ['nullable', 'numeric', 'min:0'],
            'max_price' => ['nullable', 'numeric', 'min:0'],
        ]);

        $ids = fn (string $key) => array_filter(array_map('intval', explode(',', (string) $request->input($key))));

        [$column, $direction] = self::SORTS[$request->input('sort', 'latest')];

        $query = Product::query()
            ->with(self::RELATIONS)
            ->when($request->boolean('active'), fn ($q) => $q->where('is_active', true))
            ->when($request->boolean('in_stock'), fn ($q) => $q->where('stock', '>', 0))
            ->when($request->filled('category_id'), fn ($q) => $q->whereIn('category_id', $ids('category_id')))
            ->when($request->filled('brand_id'), fn ($q) => $q->whereIn('brand_id', $ids('brand_id')))
            ->when($request->filled('min_price'), fn ($q) => $q->where('price', '>=', $request->input('min_price')))
            ->when($request->filled('max_price'), fn ($q) => $q->where('price', '<=', $request->input('max_price')))
            ->when($request->filled('exclude'), fn ($q) => $q->whereKeyNot($request->integer('exclude')))
            ->when($request->filled('search'), function ($q) use ($request) {
                $term = '%'.$request->string('search')->trim().'%';
                $q->where(fn ($w) => $w->where('name', 'like', $term)
                    ->orWhere('sku', 'like', $term)
                    ->orWhere('description', 'like', $term));
            })
            ->orderBy($column, $direction)
            ->orderBy('id', 'desc');

        if ($request->filled('per_page')) {
            return response()->json($query->paginate($request->integer('per_page'))->withQueryString());
        }

        return response()->json($query->get());
    }

    /** GET /api/products/{id} */
    public function show(Product $product): JsonResponse
    {
        return response()->json($product->load(self::RELATIONS));
    }

    /** POST /api/products (multipart/form-data, optional `image` file) */
    public function store(ProductRequest $request): JsonResponse
    {
        $data = Arr::except($request->validated(), ['image', 'remove_image']);

        if (empty($data['sku'])) {
            $data['sku'] = Product::generateUniqueSku(
                Brand::find($data['brand_id'])?->name,
                Category::find($data['category_id'])?->name,
                $data['name'],
            );
        }

        if ($request->hasFile('image')) {
            $data['image_path'] = $request->file('image')->store(self::IMAGE_DIR, 'public');
        }

        try {
            $product = Product::create($data);
        } catch (Throwable $e) {
            // Don't leave an orphaned file behind if the insert fails.
            $this->deleteImage($data['image_path'] ?? null);
            throw $e;
        }

        return response()->json($product->load(self::RELATIONS), 201);
    }

    /**
     * PUT/PATCH/POST /api/products/{id}
     * Send multipart POST (optionally with _method=PUT) to replace the image,
     * or `remove_image=1` to clear it. Omitting `image` keeps the current one.
     */
    public function update(ProductRequest $request, Product $product): JsonResponse
    {
        $data = Arr::except($request->validated(), ['image', 'remove_image']);

        // A blank SKU on update means "keep the existing one".
        if (array_key_exists('sku', $data) && $data['sku'] === null) {
            unset($data['sku']);
        }

        $oldImage = $product->image_path;
        $newImage = null;

        if ($request->hasFile('image')) {
            $newImage = $request->file('image')->store(self::IMAGE_DIR, 'public');
            $data['image_path'] = $newImage;
        } elseif ($request->boolean('remove_image')) {
            $data['image_path'] = null;
        }

        try {
            $product->update($data);
        } catch (Throwable $e) {
            $this->deleteImage($newImage);
            throw $e;
        }

        // Remove the previous file only after the DB update succeeded.
        if ($oldImage && $oldImage !== $product->image_path) {
            $this->deleteImage($oldImage);
        }

        return response()->json($product->load(self::RELATIONS));
    }

    /** DELETE /api/products/{id} — also removes the stored image. */
    public function destroy(Product $product): Response
    {
        $image = $product->image_path;

        $product->delete();
        $this->deleteImage($image);

        return response()->noContent();
    }

    private function deleteImage(?string $path): void
    {
        if ($path && Storage::disk('public')->exists($path)) {
            Storage::disk('public')->delete($path);
        }
    }
}
