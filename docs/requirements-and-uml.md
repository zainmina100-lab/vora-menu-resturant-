# Vora — Requirements & UML Documentation

**Course:** Network and Web Programming (CNC111), E-JUST
**Team:** Sameh Waleed (320250314), Anass Elsakka (320250317), Zain Elden Basil (320250319)

## 1. Project overview

Vora is a responsive bilingual (Arabic/English) restaurant menu and ordering website. The menu is stored in a MySQL database and loaded by JavaScript through AJAX (JSON). Visitors browse and search the menu, choose sizes and extras, build a cart, select delivery or pickup, enter their details, and send the order. The server validates the order again, saves it in the database, and the website then opens WhatsApp with the order text prepared so the restaurant can confirm it.

**Technology:** HTML5, CSS3, JavaScript (no framework), PHP 8 (PDO), MySQL/MariaDB.

## 2. Stakeholders

- **Customer:** browses the menu and places an order.
- **Restaurant staff:** receives the order (database + WhatsApp message) and confirms it manually.
- **Restaurant owner / maintainer:** updates menu items, prices, and settings in the database.
- **Development team / course instructors:** build, test, and evaluate the project.

## 3. Functional requirements

| ID | Requirement | Implementation |
|---|---|---|
| FR-01 | Display restaurant name, tagline, hours, delivery fee, and minimum order. | `settings` table, `api/menu.php`, `renderTop()` |
| FR-02 | Display menu categories and items in Arabic and English. | `categories`, `menu_items` tables, `renderBar()`, `renderMenu()` |
| FR-03 | Switch language and text direction (RTL/LTR). | Language button, `applyLang()` |
| FR-04 | Search item names and descriptions. | Search input, `matches()` |
| FR-05 | Show sizes, extras, popular tags, and sold-out state. | `item_sizes`, `item_extras` tables, `sheetHTML()` |
| FR-06 | Add items to the cart, change quantities, remove items. | `addLine()`, `lineQty()`, `quickInc()`, `quickDec()` |
| FR-07 | Calculate subtotal, delivery fee, free-delivery threshold, and total. | `subtotal()`, `fee()`, `total()` (browser) and `order.php` (server) |
| FR-08 | Support delivery and pickup. | Cart form, `cartHTML()` |
| FR-09 | Validate name, Egyptian mobile number, address, and delivery minimum on the **client**. | `NAME_RE`, `normPhone()`, `send()` |
| FR-10 | Validate the same fields again on the **server** and reject invalid or tampered orders. | `api/order.php` (regular expressions, database prices) |
| FR-11 | Support cash and InstaPay as payment choices. | Payment controls, `cartHTML()` |
| FR-12 | Load the menu from the database as JSON using AJAX. | `loadMenu()` → `api/menu.php` |
| FR-13 | Send the order to the server as JSON and store it in the database. | `send()` → `api/order.php`, `orders`, `order_items` tables |
| FR-14 | Prepare the WhatsApp message (with the order number) and open WhatsApp. | `buildMessage()`, `send()` |
| FR-15 | Keep the cart and form values between visits. | `store` wrapper, `persist()` (local storage, prefix `vora:`) |
| FR-16 | Staff log in with a password to a page that lists orders with their items. | `admin.php` (session login) |
| FR-17 | Staff change an order's status (new, confirmed, delivered, cancelled). | `admin.php` (POST with CSRF token) |

## 4. Non-functional requirements

- **Usability:** clear menu grouping, visible prices, simple cart controls, bilingual labels, friendly validation messages.
- **Responsive design:** mobile-first layout, flexible widths, scrollable category chips, viewport-aware dialogs (media queries in `styles.css`).
- **Accessibility:** semantic landmarks, form labels, visible focus, keyboard operation of menu items, Escape closes dialogs, focus stays inside dialogs.
- **Maintainability:** structure in HTML, presentation in CSS, behavior in JavaScript, data in the database, server logic in PHP. Menu changes need no code change.
- **Security:** prepared statements (PDO) against SQL injection; output escaped in the page against XSS; prices and totals are recalculated on the server, so browser values cannot change the price; input lengths limited.
- **Admin protection:** password login with a session, CSRF token on status changes, all order data escaped when displayed.
- **Reliability:** an order and its items are saved in one database transaction (all or nothing).
- **Compatibility:** standard HTML/CSS/JS, fallback colors where `color-mix()` is unsupported, no framework dependencies.
- **Privacy:** customer details are kept only in the restaurant's database and in the customer's own browser (local storage).

## 5. Use-case UML

```mermaid
flowchart LR
    Customer([Customer])
    Staff([Restaurant staff])
    subgraph Vora[ Vora Ordering Website ]
      Browse([Browse menu])
      Search([Search menu])
      Customize([Choose size and extras])
      Cart([Manage cart])
      Details([Enter order details])
      Payment([Choose payment display])
      Submit([Submit and validate order])
      Save([Save order in database])
      WhatsApp([Prepare WhatsApp order])
      Confirm([Confirm order manually])
      Admin([View orders and change status])
    end
    Customer --> Browse
    Customer --> Search
    Customer --> Customize
    Customer --> Cart
    Customer --> Details
    Customer --> Payment
    Customer --> Submit
    Submit --> Save
    Save --> WhatsApp
    WhatsApp --> Staff
    Staff --> Confirm
    Staff --> Admin
```

## 6. Database design (ERD)

```mermaid
erDiagram
  categories ||--o{ menu_items : groups
  menu_items ||--o{ item_sizes : has
  menu_items ||--o{ item_extras : has
  orders ||--|{ order_items : contains
  menu_items ||--o{ order_items : "ordered as"
  settings { string k PK
             string v }
  categories { string id PK
               string name_ar
               string name_en
               int sort_order }
  menu_items { string id PK
               string category_id FK
               string name_ar
               string name_en
               decimal price
               bool popular
               bool sold_out }
  item_sizes { int id PK
               string item_id FK
               string label_ar
               string label_en
               decimal price }
  item_extras { int id PK
                string item_id FK
                string label_ar
                string label_en
                decimal price }
  orders { int id PK
           string customer_name
           string phone
           enum order_type
           string address
           enum payment_method
           decimal subtotal
           decimal delivery_fee
           decimal total
           enum status
           timestamp created_at }
  order_items { int id PK
                int order_id FK
                string item_id FK
                string item_name
                string size_label
                string extras_text
                decimal unit_price
                int quantity
                decimal line_total }
```

The table definitions and starting data are in `database/schema.sql`. `order_items` copies the item name and price at the time of the order, so old orders stay correct if the menu changes later.

## 7. Class / data-model UML

The JavaScript is procedural, so this diagram shows the main data entities as the browser sees them (JSON returned by `api/menu.php`), not literal classes.

```mermaid
classDiagram
  class RestaurantConfig {
    +name
    +tagline
    +hours
    +whatsapp
    +instapay
    +deliveryFee
    +freeDeliveryOver
    +minOrder
  }
  class Category {
    +id
    +n_ar
    +n_en
  }
  class MenuItem {
    +id
    +cat
    +name_ar
    +name_en
    +description_ar
    +description_en
    +price
    +sizes
    +extras
    +popular
    +soldOut
  }
  class CartLine {
    +uid
    +itemId
    +sizeIndex
    +extras
    +note
    +quantity
  }
  class CustomerOrder {
    +type
    +name
    +phone
    +address
    +notes
    +payment
    +subtotal
    +deliveryFee
    +total
  }
  Category "1" --> "0..*" MenuItem : groups
  CartLine "*" --> "1" MenuItem : references
  CustomerOrder "1" o-- "1..*" CartLine : contains
  RestaurantConfig "1" --> "0..*" CustomerOrder : pricing and contact
```

## 8. Order submission sequence UML

```mermaid
sequenceDiagram
  actor Customer
  participant UI as Browser (script.js)
  participant API as PHP API
  participant DB as MySQL
  participant WA as WhatsApp
  actor Staff as Restaurant Staff
  UI->>API: GET api/menu.php (AJAX)
  API->>DB: SELECT settings, categories, items
  DB-->>API: rows
  API-->>UI: JSON menu
  Customer->>UI: Select items, enter details, press Send
  UI->>UI: Client validation (regex)
  alt Invalid on client
    UI-->>Customer: Show field errors
  else Looks valid
    UI->>API: POST api/order.php (JSON)
    API->>DB: Read real prices
    API->>API: Server validation, recalculate totals
    alt Invalid on server
      API-->>UI: 422 + error codes
      UI-->>Customer: Show field errors
    else Valid
      API->>DB: INSERT orders + order_items (transaction)
      API-->>UI: orderId and totals
      UI->>WA: Open wa.me link with the message
      Customer->>WA: Press Send
      WA->>Staff: Order message
      Staff-->>Customer: Confirms the order
    end
  end
```

## 9. Test plan and results

Tests marked "done" were run on the delivered build (PHP 8.3 and MariaDB 10.11 on Linux; the browser steps used a simulated DOM with jsdom against the real server). The others must be done by hand in real browsers.

| ID | Test | Expected result | Status |
|---|---|---|---|
| T-01 | Load the home page. | Header, categories, and 27 menu items render; no JavaScript errors. | Done |
| T-02 | Switch Arabic/English. | Text and `dir` switch (rtl/ltr). | Done |
| T-03 | Search "كبده". | Only the matching item remains. | Done |
| T-04 | Add a sized item with an extra. | Cart shows 75 EGP (Medium 65 + extra 10). | Done |
| T-05 | Submit empty/invalid details. | Name, phone, address, and minimum errors shown; nothing sent. | Done |
| T-06 | Submit a valid delivery order. | Order saved (id 1, total 175 = 150 + 25 fee); WhatsApp link contains the order number and details. | Done |
| T-07 | API: Arabic-digit phone `٠١٠١٢٣٤٥٦٧٨`. | Normalized to `01012345678`. | Done |
| T-08 | API: subtotal 350 on delivery. | Delivery fee 0 (free over 300). | Done |
| T-09 | API: bad name/phone/address. | HTTP 422 with error codes. | Done |
| T-10 | API: unknown item, bad size index, quantity 999. | HTTP 422 `items` error; nothing saved. | Done |
| T-11 | API: browser sends a fake `price`. | Ignored; the database price is used. | Done |
| T-12 | API: GET on `order.php`, non-JSON body. | 405 / 400 JSON error. | Done |
| T-13 | Reload after adding to cart. | Cart and form restored from local storage. | Done (keys `vora:*` present) |
| T-19 | Admin: wrong password. | Login refused. | Done |
| T-20 | Admin: correct password. | Orders listed with items and totals. | Done |
| T-21 | Admin: address containing `<script>`. | Shown as plain text, not executed. | Done |
| T-22 | Admin: status change with wrong / correct CSRF token. | Rejected / saved (new → delivered). | Done |
| T-14 | Phone viewport (375 px): no horizontal scroll. | Layout stays usable. | Manual |
| T-15 | Keyboard: Tab, Enter/Space on items, Escape closes dialogs. | Focus visible and contained. | Manual |
| T-16 | Chrome, Firefox, Edge, Safari. | Same behavior. | Manual |
| T-17 | W3C HTML validator on `index.html`. | No errors. | Manual |
| T-18 | Real WhatsApp opens with the message on a phone. | Message ready to send. | Manual |

## 10. Known scope limits

- WhatsApp must be available; the customer must press Send there.
- The admin page uses one shared password stored in `api/db.php`; a real service would need individual staff accounts and HTTPS.
- No online payment gateway: InstaPay transfers are not verified by the system.
- No live stock management or delivery-zone check.
- The WhatsApp number, InstaPay handle, and prices should be confirmed by the restaurant owner before a public launch.
