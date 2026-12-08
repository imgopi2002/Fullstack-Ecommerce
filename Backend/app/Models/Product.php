<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class Product extends Model
{
    protected $fillable = [
        'name',
        'sku',
        'brand_id',
        'category_id',
        'price',
        'stock',
        'description',
        'image_path',
        'is_active',
    ];

    protected $appends = ['image_url', 'in_stock'];

    protected function casts(): array
    {
        return [
            'brand_id' => 'integer',
            'category_id' => 'integer',
            'price' => 'float',
            'stock' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function brand(): BelongsTo
    {
        return $this->belongsTo(Brand::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /** Absolute URL React can use directly in <img src>. */
    protected function imageUrl(): Attribute
    {
        return Attribute::get(
            fn () => $this->image_path ? Storage::disk('public')->url($this->image_path) : null
        );
    }

    protected function inStock(): Attribute
    {
        return Attribute::get(fn () => $this->stock > 0);
    }

    /**
     * Server-side fallback used when the client does not send a SKU.
     * Mirrors the frontend format: BRA-CAT-NAM-XXXXX.
     */
    public static function generateUniqueSku(?string $brand, ?string $category, ?string $name): string
    {
        $prefix = fn (?string $value, string $fallback) => str_pad(
            substr(preg_replace('/[^A-Z0-9]/', '', Str::upper(Str::ascii((string) $value))), 0, 3) ?: $fallback,
            3,
            'X'
        );

        $base = implode('-', [$prefix($brand, 'GEN'), $prefix($category, 'GEN'), $prefix($name, 'PRD')]);

        do {
            $sku = $base.'-'.Str::upper(Str::random(5));
        } while (static::where('sku', $sku)->exists());

        return $sku;
    }
}
