-- Vora database: schema + starting data
-- Import in phpMyAdmin (Import tab) or run:  mysql -u root < database/schema.sql

CREATE DATABASE IF NOT EXISTS vora CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE vora;

DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS item_extras;
DROP TABLE IF EXISTS item_sizes;
DROP TABLE IF EXISTS menu_items;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS settings;

-- Restaurant settings (name, hours, fees ...) so the site and the server share one source
CREATE TABLE settings (
  k VARCHAR(40) PRIMARY KEY,
  v VARCHAR(200) NOT NULL
);

CREATE TABLE categories (
  id         VARCHAR(20) PRIMARY KEY,
  name_ar    VARCHAR(80) NOT NULL,
  name_en    VARCHAR(80) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
);

-- price is NULL when the item has sizes (the price then comes from item_sizes)
CREATE TABLE menu_items (
  id          VARCHAR(20) PRIMARY KEY,
  category_id VARCHAR(20) NOT NULL,
  emoji       VARCHAR(16) NOT NULL DEFAULT '',
  name_ar     VARCHAR(100) NOT NULL,
  name_en     VARCHAR(100) NOT NULL,
  desc_ar     VARCHAR(255) NOT NULL,
  desc_en     VARCHAR(255) NOT NULL,
  price       DECIMAL(8,2) NULL,
  popular     TINYINT(1) NOT NULL DEFAULT 0,
  sold_out    TINYINT(1) NOT NULL DEFAULT 0,
  sort_order  INT NOT NULL DEFAULT 0,
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE item_sizes (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  item_id    VARCHAR(20) NOT NULL,
  label_ar   VARCHAR(60) NOT NULL,
  label_en   VARCHAR(60) NOT NULL,
  price      DECIMAL(8,2) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  FOREIGN KEY (item_id) REFERENCES menu_items(id) ON DELETE CASCADE
);

CREATE TABLE item_extras (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  item_id    VARCHAR(20) NOT NULL,
  label_ar   VARCHAR(60) NOT NULL,
  label_en   VARCHAR(60) NOT NULL,
  price      DECIMAL(8,2) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  FOREIGN KEY (item_id) REFERENCES menu_items(id) ON DELETE CASCADE
);

CREATE TABLE orders (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  customer_name  VARCHAR(80)  NOT NULL,
  phone          CHAR(11)     NOT NULL,
  order_type     ENUM('delivery','pickup') NOT NULL,
  address        VARCHAR(300) NOT NULL DEFAULT '',
  notes          VARCHAR(200) NOT NULL DEFAULT '',
  payment_method ENUM('cash','instapay') NOT NULL,
  subtotal       DECIMAL(8,2) NOT NULL,
  delivery_fee   DECIMAL(8,2) NOT NULL,
  total          DECIMAL(8,2) NOT NULL,
  status         ENUM('new','confirmed','delivered','cancelled') NOT NULL DEFAULT 'new',
  created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Names and prices are copied into the order so old orders stay correct if the menu changes
CREATE TABLE order_items (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  order_id    INT NOT NULL,
  item_id     VARCHAR(20) NOT NULL,
  item_name   VARCHAR(100) NOT NULL,
  size_label  VARCHAR(60) NOT NULL DEFAULT '',
  extras_text VARCHAR(255) NOT NULL DEFAULT '',
  note        VARCHAR(100) NOT NULL DEFAULT '',
  unit_price  DECIMAL(8,2) NOT NULL,
  quantity    INT NOT NULL,
  line_total  DECIMAL(8,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (item_id)  REFERENCES menu_items(id)
);

-- ---------- starting data ----------
INSERT INTO settings (k, v) VALUES
  ('name_ar', 'ڤورا'),
  ('name_en', 'Vora'),
  ('tagline_ar', 'أكل مصري على أصوله'),
  ('tagline_en', 'Egyptian street food, done properly'),
  ('hours_ar', '12 ظهرًا إلى 2 فجرًا'),
  ('hours_en', '12 PM to 2 AM'),
  ('whatsapp', '201159214455'),
  ('instapay', 'Vora@instapay'),
  ('delivery_fee', '25'),
  ('free_delivery_over', '300'),
  ('min_order', '80');

INSERT INTO categories (id, name_ar, name_en, sort_order) VALUES
  ('koshary', 'كشري وشوربة', 'Koshary & soup', 0),
  ('sandwiches', 'ساندوتشات', 'Sandwiches', 1),
  ('grills', 'مشويات', 'Grills', 2),
  ('sides', 'مقبلات وسلطات', 'Sides & salads', 3),
  ('sweets', 'حلويات', 'Sweets', 4),
  ('drinks', 'مشروبات', 'Drinks', 5);

INSERT INTO menu_items (id, category_id, emoji, name_ar, name_en, desc_ar, desc_en, price, popular, sold_out, sort_order) VALUES
  ('k1', 'koshary', '🍲', 'كشري كلاسيك', 'Classic koshary', 'أرز ومكرونة وعدس وحمص، بصل مقرمش وصلصة طماطم ودقة', 'Rice, pasta, lentils and chickpeas with crispy onions, tomato sauce and garlic vinegar', NULL, 1, 0, 0),
  ('k2', 'koshary', '🌶️', 'كشري حراق', 'Spicy koshary', 'نفس الكلاسيك مع شطة وصلصة حارة', 'The classic with chili and a hot tomato sauce', NULL, 0, 0, 1),
  ('k3', 'koshary', '🥣', 'شوربة عدس', 'Lentil soup', 'شوربة عدس أصفر بالكمون وعصرة ليمون', 'Yellow lentil soup with cumin and a squeeze of lemon', 25, 0, 0, 2),
  ('s1', 'sandwiches', '🌯', 'شاورما فراخ', 'Chicken shawarma', 'فراخ متبلة، ثومية، مخلل وبطاطس', 'Marinated chicken, garlic sauce, pickles and fries', 85, 1, 0, 3),
  ('s2', 'sandwiches', '🌯', 'شاورما لحمة', 'Beef shawarma', 'لحمة متبلة، طحينة، طماطم وبقدونس', 'Spiced beef, tahini, tomato and parsley', 95, 0, 0, 4),
  ('s3', 'sandwiches', '🥙', 'حواوشي', 'Hawawshi', 'عيش بلدي محشي لحمة مفرومة متبلة ومتحمّر في الفرن', 'Baladi bread stuffed with spiced minced meat, baked until crisp', 70, 0, 0, 5),
  ('s4', 'sandwiches', '🥙', 'كبدة إسكندراني', 'Alexandrian liver', 'كبدة بالفلفل والثوم والكمون على أصولها', 'Liver cooked with chili, garlic and cumin, Alexandria style', 65, 1, 0, 6),
  ('s5', 'sandwiches', '🧆', 'طعمية', 'Ta’ameya', 'طعمية فول مقرمشة بالسلطة والطحينة', 'Crisp fava-bean falafel with salad and tahini', 25, 0, 0, 7),
  ('s6', 'sandwiches', '🫘', 'فول', 'Foul', 'فول بالزيت الحار أو بالطحينة', 'Fava beans with hot oil or tahini', 20, 0, 0, 8),
  ('g1', 'grills', '🍢', 'كفتة مشوية', 'Grilled kofta', 'على الفحم مع أرز وسلطة وطحينة', 'Charcoal-grilled, with rice, salad and tahini', NULL, 0, 0, 9),
  ('g2', 'grills', '🍖', 'كباب', 'Kebab', 'كباب لحمة ضاني على الفحم مع أرز وسلطة', 'Charcoal-grilled lamb kebab with rice and salad', NULL, 0, 0, 10),
  ('g3', 'grills', '🍗', 'فراخ مشوية', 'Grilled chicken', 'متبلة ومشوية على الفحم مع أرز وثومية', 'Marinated and charcoal-grilled, with rice and garlic sauce', NULL, 1, 0, 11),
  ('g4', 'grills', '🍖', 'مشكل مشويات', 'Mixed grill', 'كفتة وكباب وريش مع أرز وسلطة، يكفي فردين', 'Kofta, kebab and lamb chops with rice and salad. Serves two', 350, 0, 0, 12),
  ('d1', 'sides', '🥗', 'سلطة بلدي', 'Baladi salad', 'طماطم وخيار وجرجير وليمون', 'Tomato, cucumber, rocket and lemon', 25, 0, 0, 13),
  ('d2', 'sides', '🍆', 'بابا غنوج', 'Baba ghanoush', 'باذنجان مشوي بالطحينة والثوم', 'Smoky grilled aubergine with tahini and garlic', 30, 0, 0, 14),
  ('d3', 'sides', '🥣', 'طحينة', 'Tahini', 'طحينة سادة بالليمون', 'Lemony tahini dip', 20, 0, 0, 15),
  ('d4', 'sides', '🍟', 'بطاطس مقلية', 'French fries', 'مقرمشة ومتبلة', 'Crisp and lightly seasoned', 35, 0, 0, 16),
  ('w1', 'sweets', '🍮', 'أم علي', 'Om Ali', 'عجينة مقرمشة بالحليب والمكسرات والزبيب', 'Baked pastry in warm milk with nuts and raisins', 50, 1, 0, 17),
  ('w2', 'sweets', '🍰', 'بسبوسة', 'Basbousa', 'سميد بالقطر وجوز الهند', 'Semolina cake soaked in syrup, with coconut', 35, 0, 0, 18),
  ('w3', 'sweets', '🍚', 'أرز بلبن', 'Rice pudding', 'بارد، بالفانيليا والقرفة', 'Served cold, with vanilla and cinnamon', 30, 0, 0, 19),
  ('w4', 'sweets', '🍯', 'كنافة بالقشطة', 'Konafa with cream', 'كنافة سخنة بالقشطة والقطر', 'Warm konafa with cream and syrup', 45, 0, 0, 20),
  ('r1', 'drinks', '🥤', 'عصير قصب', 'Sugarcane juice', 'طازج ومتساقع', 'Fresh-pressed and cold', NULL, 1, 0, 21),
  ('r2', 'drinks', '🍹', 'كركديه', 'Hibiscus', 'بارد ومتسكر', 'Chilled and lightly sweet', 20, 0, 0, 22),
  ('r3', 'drinks', '🥤', 'تمر هندي', 'Tamarind', 'بارد ومنعش', 'Cold and tangy', 20, 0, 0, 23),
  ('r4', 'drinks', '🍋', 'ليمون بالنعناع', 'Lemon & mint', 'ليمون طازج ونعناع', 'Fresh lemon and mint', 35, 0, 0, 24),
  ('r5', 'drinks', '🥫', 'مشروب غازي', 'Soft drink', 'علبة', 'Can', 20, 0, 0, 25),
  ('r6', 'drinks', '💧', 'مياه', 'Water', 'زجاجة', 'Bottle', 10, 0, 0, 26);

INSERT INTO item_sizes (item_id, label_ar, label_en, price, sort_order) VALUES
  ('k1', 'صغير', 'Small', 45, 0),
  ('k1', 'وسط', 'Medium', 65, 1),
  ('k1', 'كبير', 'Large', 85, 2),
  ('k2', 'صغير', 'Small', 50, 0),
  ('k2', 'وسط', 'Medium', 70, 1),
  ('k2', 'كبير', 'Large', 90, 2),
  ('g1', 'ربع كيلو', '1/4 kg', 150, 0),
  ('g1', 'نصف كيلو', '1/2 kg', 290, 1),
  ('g2', 'ربع كيلو', '1/4 kg', 190, 0),
  ('g2', 'نصف كيلو', '1/2 kg', 370, 1),
  ('g3', 'نص فرخة', 'Half', 130, 0),
  ('g3', 'فرخة', 'Whole', 240, 1),
  ('r1', 'وسط', 'Medium', 30, 0),
  ('r1', 'كبير', 'Large', 40, 1);

INSERT INTO item_extras (item_id, label_ar, label_en, price, sort_order) VALUES
  ('k1', 'بصل مقرمش زيادة', 'Extra crispy onions', 10, 0),
  ('k1', 'صلصة زيادة', 'Extra sauce', 5, 1),
  ('k2', 'بصل مقرمش زيادة', 'Extra crispy onions', 10, 0),
  ('s1', 'موتزاريلا', 'Mozzarella', 15, 0),
  ('s1', 'بطاطس زيادة', 'Extra fries', 15, 1),
  ('s3', 'جبنة رومي', 'Roomy cheese', 15, 0);

