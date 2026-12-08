<?php

namespace Database\Seeders;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

/**
 * Seeds the admin user plus a demo catalogue (brands, categories, products)
 * so the storefront isn't empty on first run. Demo images are neutral,
 * generated SVG placeholders (no GD needed) — replace them with real photos
 * from the admin panel. Safe to re-run: records are matched by name / SKU.
 */
class DatabaseSeeder extends Seeder
{
    /** Line icons (24×24 viewBox) used for each category's placeholder image. */
    private const ICONS = [
        'Audio' => '<path d="M3 14v-2a9 9 0 0 1 18 0v2"/><path d="M3 14h3v6H4.5A1.5 1.5 0 0 1 3 18.5z"/><path d="M21 14h-3v6h1.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
        'Wearables' => '<circle cx="12" cy="12" r="6"/><path d="M12 9.5V12l1.5 1.5"/><path d="M9 6.5 9.6 3h4.8l.6 3.5"/><path d="M9 17.5l.6 3.5h4.8l.6-3.5"/>',
        'Outdoor' => '<path d="M6 10a6 6 0 0 1 12 0v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"/><path d="M9.5 4.5V3h5v1.5"/><path d="M9 14h6v4H9z"/>',
        'Home & Kitchen' => '<path d="M4 8h12v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/><path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 2.5v3M12 2.5v3"/>',
        'Accessories' => '<path d="M5 8h14l-1 12H6z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/>',
    ];

    private const BACKGROUNDS = ['#f1f1ef', '#eef0f2', '#f3efea', '#edf1ee', '#f0eef2', '#eef2f3'];

    public function run(): void
    {
        $this->call(AdminUserSeeder::class);

        $brands = collect(['Sonora', 'Nimbus', 'Northpeak', 'Halden', 'Fieldwork'])
            ->mapWithKeys(fn ($name) => [$name => Brand::firstOrCreate(['name' => $name])]);

        $categories = collect(array_keys(self::ICONS))
            ->mapWithKeys(fn ($name) => [$name => Category::firstOrCreate(['name' => $name])]);

        // [name, sku, brand, category, price, stock, description]
        $products = [
            ['Aurora Wireless Headphones', 'SON-AUD-AUR-DEMO1', 'Sonora', 'Audio', 129.99, 24,
                "Over-ear wireless headphones with adaptive noise cancelling and up to 30 hours of battery life.\n\nMemory-foam ear cushions and a lightweight headband keep them comfortable through long listening sessions. Fold-flat design with a hard-shell travel case included."],
            ['Echo Mini Speaker', 'SON-AUD-ECH-DEMO2', 'Sonora', 'Audio', 49.99, 57,
                "Pocket-sized Bluetooth speaker with a surprisingly full sound and IP67 dust and water resistance.\n\nUp to 12 hours of playback, a built-in strap, and stereo pairing with a second speaker."],
            ['Pulse Buds Pro', 'NIM-AUD-PUL-DEMO5', 'Nimbus', 'Audio', 89.00, 4,
                "True wireless earbuds with active noise cancelling, transparency mode and a pocketable charging case.\n\nSweat resistant for workouts, with three sizes of silicone tips in the box."],
            ['Studio Monitor S2', 'HAL-AUD-STU-DEMO6', 'Halden', 'Audio', 249.00, 12,
                "Compact powered bookshelf speakers with a balanced, accurate sound for music and desk setups.\n\nBluetooth, optical and RCA inputs. Sold as a pair."],
            ['Pulse Smartwatch', 'NIM-WEA-PUL-DEMO3', 'Nimbus', 'Wearables', 199.00, 3,
                "Heart-rate, sleep and GPS tracking in a slim aluminium case with an always-on display.\n\nUp to 7 days per charge and water resistant to 50 metres."],
            ['Stride Fitness Band', 'NIM-WEA-STR-DEMO7', 'Nimbus', 'Wearables', 59.99, 40,
                "A lightweight activity tracker for steps, heart rate and sleep, with smartphone notifications.\n\nTwo-week battery life and a soft, adjustable strap."],
            ['Meridian Classic Watch', 'HAL-WEA-MER-DEMO8', 'Halden', 'Wearables', 279.00, 0,
                "A minimalist automatic watch with a sapphire crystal, stainless steel case and Italian leather strap.\n\n40 mm case, 5 ATM water resistance."],
            ['Terra Trail Backpack', 'NOR-OUT-TER-DEMO4', 'Northpeak', 'Outdoor', 89.50, 0,
                "A 28-litre hiking pack with a ventilated back panel, hip-belt pockets and an integrated rain cover.\n\nHydration-sleeve compatible, with external attachment points for poles."],
            ['Summit Insulated Bottle', 'NOR-OUT-SUM-DEMO9', 'Northpeak', 'Outdoor', 29.95, 120,
                "Double-walled stainless steel bottle that keeps drinks cold for 24 hours or hot for 12.\n\n750 ml capacity, leak-proof lid, dishwasher safe."],
            ['Ridge Trekking Poles', 'NOR-OUT-RID-DEMO10', 'Northpeak', 'Outdoor', 74.00, 18,
                "Collapsible carbon trekking poles with cork grips and quick-lock length adjustment.\n\nIncludes trekking and snow baskets. Sold as a pair."],
            ['Basecamp 2P Tent', 'FIE-OUT-BAS-DEMO11', 'Fieldwork', 'Outdoor', 319.00, 6,
                "A freestanding two-person, three-season tent with two doors and two vestibules.\n\nPacked weight 1.8 kg. Fast-pitch frame and colour-coded clips."],
            ['Ember Ceramic Mug Set', 'HAL-HOM-EMB-DEMO12', 'Halden', 'Home & Kitchen', 34.00, 60,
                "A set of four stoneware mugs with a reactive glaze finish. Each mug holds 350 ml.\n\nMicrowave and dishwasher safe."],
            ['Brew Pour-Over Kettle', 'HAL-HOM-BRE-DEMO13', 'Halden', 'Home & Kitchen', 64.99, 15,
                "A gooseneck electric kettle with precise temperature control for pour-over coffee and tea.\n\n0.9 litre capacity, keep-warm mode and a stainless steel body."],
            ['Linen Table Runner', 'FIE-HOM-LIN-DEMO14', 'Fieldwork', 'Home & Kitchen', 24.50, 33,
                "A stonewashed linen table runner with hemmed edges, 40 × 180 cm.\n\nMachine washable and softer with every wash."],
            ['Atlas Leather Wallet', 'FIE-ACC-ATL-DEMO15', 'Fieldwork', 'Accessories', 45.00, 50,
                "A slim bifold wallet in full-grain leather with six card slots and a note compartment.\n\nRFID-blocking lining."],
            ['Commuter Tote', 'FIE-ACC-COM-DEMO16', 'Fieldwork', 'Accessories', 79.00, 9,
                "A water-resistant canvas tote with a padded 15-inch laptop sleeve and zip top closure.\n\nInternal organiser pockets and leather handles."],
        ];

        foreach ($products as $i => [$name, $sku, $brand, $category, $price, $stock, $description]) {
            $path = 'products/demo-'.strtolower($sku).'.svg';
            Storage::disk('public')->put($path, $this->svg($category, self::BACKGROUNDS[$i % count(self::BACKGROUNDS)]));

            Product::updateOrCreate(['sku' => $sku], [
                'name' => $name,
                'brand_id' => $brands[$brand]->id,
                'category_id' => $categories[$category]->id,
                'price' => $price,
                'stock' => $stock,
                'description' => $description,
                'image_path' => $path,
                'is_active' => true,
            ]);
        }
    }

    /** A clean studio-style placeholder: neutral backdrop, soft shadow, category line icon. */
    private function svg(string $category, string $background): string
    {
        $icon = self::ICONS[$category];

        return <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
  <rect width="800" height="800" fill="{$background}"/>
  <ellipse cx="400" cy="610" rx="190" ry="22" fill="#000" fill-opacity="0.06"/>
  <g transform="translate(220 200) scale(15)" fill="none" stroke="#3f3f46" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round">
    {$icon}
  </g>
</svg>
SVG;
    }
}
