# Product Catalogue — React + Laravel

A full-stack product catalogue prototype.

```
Backend/    Laravel 12 REST API (MySQL / MariaDB)
Frontend/   React 18 + Vite + React Router + Tailwind CSS v4 + Axios
```

## Prerequisites

- **PHP 8.2+** with extensions: `pdo_mysql`, `fileinfo`, `mbstring`, `openssl`
  (on Windows, uncomment them in `php.ini`). Laravel uses PDO, not `mysqli`.
- **MySQL 5.7+ / 8.x or MariaDB 10.3+** running (XAMPP, WAMP, Laragon or MySQL Server)
- **Composer 2**
- **Node.js 18+** and npm

## 1. Backend (terminal 1)

1. Start MySQL and create the database (or run [Backend/database/schema.sql](Backend/database/schema.sql)):

   ```sql
   CREATE DATABASE woocommerce CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

2. Install and configure:

   ```bash
   cd Backend
   composer install
   cp .env.example .env      # Windows: copy .env.example .env
   ```

   Edit `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` in `.env`
   (defaults: `127.0.0.1:3306`, database `woocommerce`, user `root`, empty password, which is XAMPP's default).

3. Finish setup and start the server:

   ```bash
   composer run setup        # key:generate, migrate --seed, storage:link
   php artisan serve         # http://localhost:8000
   ```

   `composer run setup` is equivalent to:

   ```bash
   php artisan key:generate
   php artisan migrate --seed    # creates tables + demo brands/categories/products
   php artisan storage:link      # public/storage -> storage/app/public
   ```

## 2. Frontend (terminal 2)

```bash
cd Frontend
npm install
cp .env.example .env      # optional, defaults to http://localhost:8000/api
npm run dev               # http://localhost:5173
```

### Storefront (public)

| URL | Page |
|---|---|
| `/` | Home: illustrated hero carousel (auto-play, swipe, dots), category slider, new arrivals, brands |
| `/shop` | Shop: sidebar filters (category, brands, price, in stock), sorting, pagination |
| `/product/:id` | Product page: zoomable image, add to cart, description / additional info tabs, related products |
| `/cart` | Cart (stored in the browser). Checkout is not part of this prototype. |

### Admin panel (login required)

Sign in at **http://localhost:5173/admin/login**. The default login comes from `Backend/.env`:
`admin@example.com` / `password` (`ADMIN_EMAIL`, `ADMIN_PASSWORD`). After changing them, run
`php artisan db:seed --class=AdminUserSeeder`.

| URL | Page |
|---|---|
| `/admin` | Dashboard: totals, stock alerts, recently added |
| `/admin/products` | All products: search, filter by category / brand / stock / visibility, edit, delete |
| `/admin/products/new` | Add product: searchable Brand and Category dropdowns showing IDs (with inline "add new"), image upload with preview, SKU generator, storefront preview (product page and shop card at desktop / tablet / mobile width, before saving) |
| `/admin/products/:id/edit` | Edit product (replace or remove image, preview unsaved changes as customers will see them) |
| `/admin/brands` | Brands: add, rename, delete |
| `/admin/categories` | Categories: add, rename, delete |

## API reference (`/api`)

Read endpoints are public. Every write (POST/PUT/PATCH/DELETE) needs an admin token,
`Authorization: Bearer <token>`, from `POST /auth/login` (Laravel Sanctum). Without one the API returns **401**.

| Method | Endpoint | Notes |
|---|---|---|
| POST | `/auth/login` | `{ email, password }` → `{ token, user }` (rate limited to 10/min) |
| GET | `/auth/me` | Current admin |
| POST | `/auth/logout` | Revokes the token |
| GET | `/products` | Filters: `active=1`, `in_stock=1`, `category_id`, `brand_id` (comma list), `search`, `min_price`, `max_price`, `exclude`. Sort: `sort=latest`, `price_asc`, `price_desc`, `name_asc`, `name_desc`. Add `per_page` (and `page`) for a paginated response. |
| GET | `/products/{id}` | Includes `brand`, `category`, `image_url`, `in_stock` |
| POST | `/products` | `multipart/form-data`, optional `image` file |
| POST / PUT / PATCH | `/products/{id}` | Update. Send multipart **POST** (optionally with `_method=PUT`) to replace the image; `remove_image=1` clears it. Old file is deleted. |
| DELETE | `/products/{id}` | Deletes the row and its stored image |
| GET/POST | `/brands` | List (with `products_count` and `active_products_count`) / create |
| GET/PUT/PATCH/DELETE | `/brands/{id}` | Delete returns **409** while products use the brand |
| GET/POST | `/categories` | Same as brands |
| GET/PUT/PATCH/DELETE | `/categories/{id}` | Same as brands |

**Validation** (`app/Http/Requests/ProductRequest.php`): `name`, `brand_id`, `category_id`,
`price` (numeric ≥ 0), `stock` (integer ≥ 0) are required on create; `sku` is unique
(auto-generated server-side if blank); `image` must be jpeg/png/jpg/webp, max 2MB.
Errors come back as standard Laravel 422 JSON and are shown under each form field.

### Why updates use POST + `_method`

PHP only parses `multipart/form-data` bodies for POST requests, so a real `PUT` with a
file arrives empty. The frontend sends `POST /api/products/{id}` with `_method=PUT`;
Laravel's method spoofing routes it to `update()`. JSON `PUT`/`PATCH` (no file) also works.

## Design notes

- **SKU generator** (`Frontend/src/utils/sku.js`): `BRAND-CATEGORY-NAME-RANDOM`, e.g.
  `SON-AUD-AUR-7K2QF`. It updates live as you type, re-rolls if it collides with an
  existing SKU, can be regenerated or typed manually, and the DB enforces uniqueness.
- **Images** are stored on the `public` disk (`storage/app/public/products`) and returned
  as absolute `image_url`s built from `APP_URL`. If `storage:link` can't create the link,
  a fallback route in `routes/web.php` still serves `/storage/*`.
- **CORS** (`config/cors.php`) allows the origins in `FRONTEND_URL`.
- Brands/categories can't be deleted while products reference them (FK `restrict` + 409).
- **InnoDB is forced** in `config/database.php` (`DB_ENGINE`). WAMP's MySQL defaults to MyISAM,
  which silently ignores foreign keys.
- Only products marked **Active** appear on the storefront; the detail page still loads
  hidden products by direct link.

## Troubleshooting

- **`could not find driver`**: enable `extension=pdo_mysql` in `php.ini` (run `php --ini` to find it).
- **`SQLSTATE[HY000] [1045] Access denied` / `[1049] Unknown database`**: check the `DB_*` values
  in `Backend/.env` and that the database exists, then run `php artisan config:clear`.

- **`Specified key was too long; max key length is 1000 bytes`**: the tables were created as MyISAM.
  With the current config they are InnoDB; rebuild with `php artisan migrate:fresh --seed` (this deletes all data).
- **Logged out unexpectedly**: admin tokens expire after 7 days (`SANCTUM_TOKEN_EXPIRATION`, in minutes).
- **`npm.ps1 cannot be loaded because running scripts is disabled`**: run
  `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once, or use `npm.cmd` instead of `npm`.
- **"Cannot reach the API"**: make sure `php artisan serve` is running on port 8000, or set
  `VITE_API_URL` in `Frontend/.env` and restart `npm run dev`.
- **CORS error**: add your frontend origin to `FRONTEND_URL` in `Backend/.env`, then run
  `php artisan config:clear`.
- **Images don't show**: check that `APP_URL` in `Backend/.env` matches the address the API is served on.
- **Uploads under 2MB fail**: raise `upload_max_filesize` and `post_max_size` in `php.ini`
  (PHP's default `upload_max_filesize` is exactly 2M).
