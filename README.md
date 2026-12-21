# Vora Restaurant Menu & Ordering

A bilingual (Arabic/English) restaurant menu and ordering website.
**Front end:** HTML, CSS, JavaScript. **Back end:** PHP + MySQL. No framework and no build step.

## Run the project (XAMPP)

1. Install and start **XAMPP** (Apache + MySQL).
2. Copy this whole folder to `C:\xampp\htdocs\vora`.
3. Open **phpMyAdmin** (http://localhost/phpmyadmin) → **Import** → choose `database/schema.sql` → **Go**.
   This creates the `vora` database with all tables and the menu.
4. Open http://localhost/vora/ in the browser.
5. Staff page: http://localhost/vora/admin.php (default password `vora2026`, change it in `api/db.php`).

If your MySQL user or password is not `root` / empty, change them at the top of `api/db.php`.

Without XAMPP: `mysql -u root < database/schema.sql`, then from this folder `php -S localhost:8080`, then open http://localhost:8080/.

> Do not open `index.html` by double-clicking. The menu comes from PHP, so the page must be opened through the web server.

## How an order works

1. The page loads the menu from `api/menu.php` (AJAX, JSON).
2. The customer fills the cart and details. JavaScript checks them first.
3. The page sends the order to `api/order.php` as JSON. PHP checks everything again, recalculates the prices from the database, and saves the order.
4. The page opens WhatsApp with the order text (including the order number). The customer presses Send. The restaurant confirms the order.

## Project files

| File | Purpose |
|---|---|
| `index.html` | Page structure |
| `styles.css` | All styling and responsive rules |
| `script.js` | Behavior: rendering, cart, validation, AJAX calls, WhatsApp message |
| `api/db.php` | Database connection and JSON helper |
| `api/menu.php` | Returns settings, categories, and items as JSON |
| `api/order.php` | Validates and saves an order (server-side) |
| `admin.php` | Staff page: password login, order list with items, change order status |
| `database/schema.sql` | Tables and starting data |
| `docs/requirements-and-uml.md` | Requirements, ERD, UML diagrams, test plan |

## Change the menu or settings

Edit the tables in phpMyAdmin: `menu_items`, `item_sizes`, `item_extras`, `categories`, and `settings` (name, hours, WhatsApp number, InstaPay, delivery fee, free-delivery limit, minimum order). The website updates on the next page load. Saved orders appear in `admin.php` (and in the `orders` and `order_items` tables).

## Limitations

There is no payment gateway, and InstaPay transfers are not verified. Orders are confirmed by the restaurant through WhatsApp.

## Team

Sameh Waleed (320250314), Anass Elsakka (320250317), Zain Elden Basil (320250319). Network and Web Programming (CNC111), E-JUST.
