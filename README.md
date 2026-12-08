# Sobhanwhach

Starter storefront for a luxury watch shop.

## Files
- `index.html`: the only HTML page in this starter.
- `css/style.css`: all styles in one stylesheet.
- `js/main.js`: navigation, empty product renderer, search shell and local cart shell.

## Product area
The product grid is intentionally empty. No demo products are included. After Supabase is configured, load rows from the `products` table and call `renderProducts(rows)`.

Expected product fields:
- `id`
- `name`
- `brand`
- `price`
- `image_url`
- `created_at` (optional)

## Important
- This is a frontend starter, not a finished production checkout.
- No payment provider is integrated.
- No order is recorded yet.
- Do not put Supabase service-role keys in browser code.
- Configure database access policies before connecting real customer data.

Open `index.html` locally or publish the folder using GitHub Pages.
