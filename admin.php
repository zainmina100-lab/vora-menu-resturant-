<?php
// Simple admin page: log in, see the orders, change an order's status.
session_start();
require __DIR__ . '/api/db.php';   // db.php sends a JSON header, so we switch back to HTML below
header('Content-Type: text/html; charset=utf-8');

function h($s): string { return htmlspecialchars((string) $s, ENT_QUOTES, 'UTF-8'); }

// ---------- login / logout ----------
if (isset($_GET['logout'])) {
    session_destroy();
    header('Location: admin.php');
    exit;
}
$loginError = false;
if (isset($_POST['password'])) {
    if (hash_equals(ADMIN_PASS, (string) $_POST['password'])) {
        session_regenerate_id(true);
        $_SESSION['admin'] = true;
        $_SESSION['csrf'] = bin2hex(random_bytes(16));
        header('Location: admin.php');
        exit;
    }
    $loginError = true;
}
$in = !empty($_SESSION['admin']);

// ---------- change status (logged in + CSRF token) ----------
if ($in && isset($_POST['status'], $_POST['id'])) {
    $ok = ['new', 'confirmed', 'delivered', 'cancelled'];
    if (hash_equals($_SESSION['csrf'], (string) ($_POST['csrf'] ?? '')) && in_array($_POST['status'], $ok, true)) {
        db()->prepare('UPDATE orders SET status = ? WHERE id = ?')->execute([$_POST['status'], (int) $_POST['id']]);
    }
    header('Location: admin.php' . (isset($_GET['f']) ? '?f=' . urlencode($_GET['f']) : ''));
    exit;
}
?><!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Vora — Orders</title>
  <style>
    body { font-family: system-ui, "Segoe UI", Tahoma, sans-serif; margin: 0; background: #f2f5f4; color: #1c2b27; }
    .wrap { max-width: 900px; margin: 0 auto; padding: 16px; }
    h1 { font-size: 1.4rem; margin: 0; }
    .top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
    .filters a { display: inline-block; padding: 6px 12px; margin: 0 4px 6px 0; border-radius: 99px; background: #fff; color: inherit; text-decoration: none; border: 1px solid #cfd9d5; }
    .filters a.on { background: #1c2b27; color: #fff; }
    .card { background: #fff; border-radius: 10px; padding: 14px; margin-bottom: 12px; border: 1px solid #dde5e1; }
    .row { display: flex; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
    .badge { padding: 2px 10px; border-radius: 99px; font-size: .85rem; background: #e3ecf8; }
    .badge.confirmed { background: #fff0c9; } .badge.delivered { background: #d6f2de; } .badge.cancelled { background: #f9d6d6; }
    table { width: 100%; border-collapse: collapse; margin: 8px 0; font-size: .95rem; }
    td, th { text-align: start; padding: 4px 6px; border-bottom: 1px solid #eef2f0; }
    input, button, select { font: inherit; padding: 8px 10px; }
    button { cursor: pointer; }
    .err { color: #b00020; }
    .small { color: #5d6e68; font-size: .9rem; }
  </style>
</head>
<body>
<div class="wrap">
<?php if (!$in): ?>
  <h1>Vora admin</h1>
  <form method="post" class="card" style="max-width:320px;margin-top:16px">
    <label for="pw">Password</label><br />
    <input id="pw" type="password" name="password" required="required" autofocus="autofocus" />
    <button type="submit">Log in</button>
    <?php if ($loginError): ?><p class="err">Wrong password.</p><?php endif; ?>
  </form>
<?php else:
    $filter = $_GET['f'] ?? 'all';
    $valid = ['new', 'confirmed', 'delivered', 'cancelled'];
    $pdo = db();
    if (in_array($filter, $valid, true)) {
        $st = $pdo->prepare('SELECT * FROM orders WHERE status = ? ORDER BY id DESC LIMIT 100');
        $st->execute([$filter]);
    } else {
        $filter = 'all';
        $st = $pdo->query('SELECT * FROM orders ORDER BY id DESC LIMIT 100');
    }
    $orders = $st->fetchAll();
    $itemsStmt = $pdo->prepare('SELECT * FROM order_items WHERE order_id = ?');
?>
  <div class="top"><h1>Vora — Orders</h1><a href="admin.php?logout=1">Log out</a></div>
  <div class="filters">
    <?php foreach (array_merge(['all'], $valid) as $f): ?>
      <a href="admin.php?f=<?= h($f) ?>" class="<?= $f === $filter ? 'on' : '' ?>"><?= h(ucfirst($f)) ?></a>
    <?php endforeach; ?>
  </div>
  <?php if (!$orders): ?><p class="small">No orders yet.</p><?php endif; ?>
  <?php foreach ($orders as $o): ?>
    <div class="card">
      <div class="row">
        <strong>#<?= (int) $o['id'] ?> — <span dir="auto"><?= h($o['customer_name']) ?></span></strong>
        <span class="badge <?= h($o['status']) ?>"><?= h($o['status']) ?></span>
      </div>
      <p class="small">
        <?= h($o['created_at']) ?> · <?= h($o['phone']) ?> · <?= h($o['order_type']) ?> · <?= h($o['payment_method']) ?>
        <?php if ($o['address'] !== ''): ?><br />Address: <span dir="auto"><?= h($o['address']) ?></span><?php endif; ?>
        <?php if ($o['notes'] !== ''): ?><br />Notes: <span dir="auto"><?= h($o['notes']) ?></span><?php endif; ?>
      </p>
      <table>
        <tr><th>Item</th><th>Qty</th><th>Price</th></tr>
        <?php $itemsStmt->execute([$o['id']]); foreach ($itemsStmt as $it): ?>
          <tr>
            <td dir="auto"><?= h($it['item_name']) ?>
              <?= $it['size_label'] !== '' ? ' (' . h($it['size_label']) . ')' : '' ?>
              <?= $it['extras_text'] !== '' ? ' + ' . h($it['extras_text']) : '' ?>
              <?= $it['note'] !== '' ? '<br /><span class="small">' . h($it['note']) . '</span>' : '' ?></td>
            <td><?= (int) $it['quantity'] ?></td>
            <td><?= h(number_format((float) $it['line_total'], 2)) ?></td>
          </tr>
        <?php endforeach; ?>
      </table>
      <div class="row">
        <span>Subtotal <?= h($o['subtotal']) ?> + delivery <?= h($o['delivery_fee']) ?> = <strong><?= h($o['total']) ?> EGP</strong></span>
        <form method="post" action="admin.php?f=<?= h($filter) ?>">
          <input type="hidden" name="id" value="<?= (int) $o['id'] ?>" />
          <input type="hidden" name="csrf" value="<?= h($_SESSION['csrf']) ?>" />
          <select name="status" aria-label="Order status">
            <?php foreach ($valid as $v): ?><option value="<?= h($v) ?>"<?= $v === $o['status'] ? ' selected="selected"' : '' ?>><?= h($v) ?></option><?php endforeach; ?>
          </select>
          <button type="submit">Save</button>
        </form>
      </div>
    </div>
  <?php endforeach; ?>
<?php endif; ?>
</div>
</body>
</html>
