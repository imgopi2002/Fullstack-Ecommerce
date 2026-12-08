<?php

namespace App\Http\Requests;

use App\Models\Product;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Used for both create (POST /products) and update (PUT/PATCH/POST /products/{id}).
 * On update every field is optional ("sometimes"), but if present it must be valid.
 */
class ProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('sku')) {
            $sku = trim((string) $this->input('sku'));
            $this->merge(['sku' => $sku === '' ? null : strtoupper($sku)]);
        }
    }

    public function rules(): array
    {
        /** @var Product|null $product */
        $product = $this->route('product');
        $required = $product ? ['sometimes', 'required'] : ['required'];

        return [
            'name' => [...$required, 'string', 'max:255'],
            'sku' => [
                'nullable', 'string', 'max:64', 'regex:/^[A-Z0-9-]+$/',
                Rule::unique('products', 'sku')->ignore($product?->id),
            ],
            'brand_id' => [...$required, 'integer', 'exists:brands,id'],
            'category_id' => [...$required, 'integer', 'exists:categories,id'],
            'price' => [...$required, 'numeric', 'min:0', 'max:99999999.99'],
            'stock' => [...$required, 'integer', 'min:0'],
            'description' => ['nullable', 'string', 'max:5000'],
            'is_active' => ['sometimes', 'boolean'],
            'image' => ['nullable', 'file', 'image', 'mimes:jpeg,png,jpg,webp', 'max:2048'],
            'remove_image' => ['sometimes', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'sku.regex' => 'The SKU may only contain letters, numbers and dashes.',
            'sku.unique' => 'This SKU is already used by another product. Generate a new one.',
            'image.mimes' => 'The image must be a JPEG, PNG or WEBP file.',
            'image.max' => 'The image must not be larger than 2MB.',
            'brand_id.required' => 'Please choose a brand.',
            'category_id.required' => 'Please choose a category.',
        ];
    }
}
