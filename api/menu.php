<?php
// GET api/menu.php  ->  JSON with restaurant settings, categories and menu items.
require __DIR__ . '/db.php';

$pdo = db();

// Settings table -> one flat array
$s = [];
foreach ($pdo->query('SELECT k, v FROM settings') as $row) {
    $s[$row['k']] = $row['v'];
}

$config = [
    'name'             => ['ar' => $s['name_ar'],    'en' => $s['name_en']],
    'tagline'          => ['ar' => $s['tagline_ar'], 'en' => $s['tagline_en']],
    'hours'            => ['ar' => $s['hours_ar'],   'en' => $s['hours_en']],
    'whatsapp'         => $s['whatsapp'],
    'instapay'         => $s['instapay'],
    'deliveryFee'      => (float) $s['delivery_fee'],
    'freeDeliveryOver' => (float) $s['free_delivery_over'],
    'minOrder'         => (float) $s['min_order'],
];

// Categories
$cats = [];
foreach ($pdo->query('SELECT * FROM categories ORDER BY sort_order') as $c) {
    $cats[] = ['id' => $c['id'], 'n' => ['ar' => $c['name_ar'], 'en' => $c['name_en']]];
}

// Sizes and extras grouped by item id
function options(PDO $pdo, string $table): array
{
    $out = [];
    foreach ($pdo->query("SELECT * FROM $table ORDER BY sort_order") as $r) {
        $out[$r['item_id']][] = ['ar' => $r['label_ar'], 'en' => $r['label_en'], 'price' => (float) $r['price']];
    }
    return $out;
}
$sizes  = options($pdo, 'item_sizes');
$extras = options($pdo, 'item_extras');

// Items (same shape the front-end already used)
$items = [];
foreach ($pdo->query('SELECT * FROM menu_items ORDER BY sort_order') as $r) {
    $it = [
        'id'  => $r['id'],
        'cat' => $r['category_id'],
        'e'   => $r['emoji'],
        'n'   => ['ar' => $r['name_ar'], 'en' => $r['name_en']],
        'd'   => ['ar' => $r['desc_ar'], 'en' => $r['desc_en']],
    ];
    if ($r['popular']) $it['pop'] = true;
    if ($r['sold_out']) $it['out'] = true;
    if ($r['price'] !== null) $it['price'] = (float) $r['price'];
    if (isset($sizes[$r['id']]))  $it['sizes']  = $sizes[$r['id']];
    if (isset($extras[$r['id']])) $it['extras'] = $extras[$r['id']];
    $items[] = $it;
}

respond(['ok' => true, 'config' => $config, 'cats' => $cats, 'items' => $items]);
