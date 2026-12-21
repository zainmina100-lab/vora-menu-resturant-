<?php
// POST api/order.php  (JSON body)  ->  validates the order on the server, saves it, returns totals.
// Prices are always read from the database. Prices sent by the browser are ignored.
require __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(['ok' => false, 'error' => 'method'], 405);
}

$in = json_decode(file_get_contents('php://input'), true);
if (!is_array($in)) {
    respond(['ok' => false, 'error' => 'json'], 400);
}

// ---------- helpers ----------
// Turn Arabic-Indic digits into normal digits.
function latinDigits(string $s): string
{
    return strtr($s, ['٠' => '0', '١' => '1', '٢' => '2', '٣' => '3', '٤' => '4',
                      '٥' => '5', '٦' => '6', '٧' => '7', '٨' => '8', '٩' => '9']);
}

// Egyptian mobile: 010 / 011 / 012 / 015 + 8 digits. Returns null when invalid.
function normPhone(string $s): ?string
{
    $d = preg_replace('/\D/', '', latinDigits($s));
    if (strpos($d, '0020') === 0) {
        $d = '0' . substr($d, 4);
    } elseif (strpos($d, '20') === 0 && strlen($d) === 12) {
        $d = '0' . substr($d, 2);
    }
    return preg_match('/^01[0125]\d{8}$/', $d) ? $d : null;
}

// Length in characters (works for Arabic without needing the mbstring extension).
function len(string $s): int
{
    return (int) preg_match_all('/./su', $s);
}

// Trim and cut a text value to $max characters.
function clean($v, int $max): string
{
    preg_match('/^.{0,' . $max . '}/su', trim((string) $v), $m);
    return $m[0] ?? '';
}

// ---------- 1) read and validate the customer fields ----------
$errors = [];
$type    = ($in['type'] ?? '') === 'pickup' ? 'pickup' : 'delivery';
$pay     = ($in['pay'] ?? '') === 'instapay' ? 'instapay' : 'cash';
$name    = clean($in['name'] ?? '', 60);
$address = clean($in['address'] ?? '', 300);
$notes   = clean($in['notes'] ?? '', 200);
$phone   = normPhone((string) ($in['phone'] ?? ''));

// letters (any language), spaces, dot, apostrophe, hyphen: 2 to 60 characters
if (!preg_match('/^[\p{L}\p{M} .\'-]{2,60}$/u', $name)) $errors['name'] = 'eName';
if ($phone === null) $errors['phone'] = 'ePhone';
if ($type === 'delivery' && len($address) < 6) $errors['address'] = 'eAddr';

$lines = $in['items'] ?? null;
if (!is_array($lines) || count($lines) === 0 || count($lines) > 50) {
    $errors['items'] = 'eItems';
    $lines = [];
}

// ---------- 2) price every line from the database ----------
$pdo = db();
$s = [];
foreach ($pdo->query('SELECT k, v FROM settings') as $row) $s[$row['k']] = $row['v'];

$getItem   = $pdo->prepare('SELECT * FROM menu_items WHERE id = ?');
$getSizes  = $pdo->prepare('SELECT * FROM item_sizes  WHERE item_id = ? ORDER BY sort_order');
$getExtras = $pdo->prepare('SELECT * FROM item_extras WHERE item_id = ? ORDER BY sort_order');

$rows = [];
$subtotal = 0.0;
foreach ($lines as $l) {
    $getItem->execute([(string) ($l['id'] ?? '')]);
    $it = $getItem->fetch();
    $qty = (int) ($l['qty'] ?? 0);
    if (!$it || $it['sold_out'] || $qty < 1 || $qty > 50) { $errors['items'] = 'eItems'; continue; }

    $getSizes->execute([$it['id']]);
    $sizes = $getSizes->fetchAll();
    $getExtras->execute([$it['id']]);
    $extras = $getExtras->fetchAll();

    // price and size label
    $sizeLabel = '';
    if ($sizes) {
        $si = (int) ($l['size'] ?? 0);
        if (!isset($sizes[$si])) { $errors['items'] = 'eItems'; continue; }
        $unit = (float) $sizes[$si]['price'];
        $sizeLabel = $sizes[$si]['label_ar'];
    } else {
        $unit = (float) $it['price'];
    }

    // extras (each valid index once)
    $extraNames = [];
    $picked = is_array($l['extras'] ?? null) ? array_unique(array_map('intval', $l['extras'])) : [];
    foreach ($picked as $xi) {
        if (!isset($extras[$xi])) { $errors['items'] = 'eItems'; continue 2; }
        $unit += (float) $extras[$xi]['price'];
        $extraNames[] = $extras[$xi]['label_ar'];
    }

    $rows[] = [
        'item_id' => $it['id'], 'name' => $it['name_ar'], 'size' => $sizeLabel,
        'extras' => implode(' + ', $extraNames), 'note' => clean($l['note'] ?? '', 100),
        'unit' => $unit, 'qty' => $qty, 'line' => $unit * $qty,
    ];
    $subtotal += $unit * $qty;
}

// ---------- 3) totals and delivery rules ----------
$fee = 0.0;
if ($type === 'delivery') {
    $freeOver = (float) $s['free_delivery_over'];
    $fee = ($freeOver > 0 && $subtotal >= $freeOver) ? 0.0 : (float) $s['delivery_fee'];
    if ($subtotal < (float) $s['min_order']) $errors['min'] = 'eMin';
}
$total = $subtotal + $fee;

if ($errors) {
    respond(['ok' => false, 'errors' => $errors], 422);
}

// ---------- 4) save (orders + order_items in one transaction) ----------
try {
    $pdo->beginTransaction();
    $pdo->prepare('INSERT INTO orders (customer_name, phone, order_type, address, notes, payment_method, subtotal, delivery_fee, total)
                   VALUES (?,?,?,?,?,?,?,?,?)')
        ->execute([$name, $phone, $type, $type === 'delivery' ? $address : '', $notes, $pay, $subtotal, $fee, $total]);
    $orderId = (int) $pdo->lastInsertId();

    $ins = $pdo->prepare('INSERT INTO order_items (order_id, item_id, item_name, size_label, extras_text, note, unit_price, quantity, line_total)
                          VALUES (?,?,?,?,?,?,?,?,?)');
    foreach ($rows as $r) {
        $ins->execute([$orderId, $r['item_id'], $r['name'], $r['size'], $r['extras'], $r['note'], $r['unit'], $r['qty'], $r['line']]);
    }
    $pdo->commit();
} catch (PDOException $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    respond(['ok' => false, 'error' => 'database'], 500);
}

respond(['ok' => true, 'orderId' => $orderId, 'phone' => $phone, 'subtotal' => $subtotal, 'fee' => $fee, 'total' => $total]);
