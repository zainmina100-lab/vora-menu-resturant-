(function () {
  'use strict';

  /* ================================================================
     1) Restaurant details and menu
     They are NOT written here any more: they are loaded from the
     database through api/menu.php (see loadMenu() below).
     ================================================================ */
  let CONFIG = null;   // name, hours, fees, WhatsApp number, InstaPay
  let CATS = [];       // menu categories
  let ITEMS = [];      // menu items (with sizes and extras)


  /* ================================================================
     2) Screen text (Arabic / English)
     ================================================================ */
  const I = {
    ar: {
      titleSuffix: 'منيو وطلبات', egp: 'ج.م', hours: 'مواعيد العمل', deliveryLbl: 'التوصيل', minLbl: 'أقل طلب للتوصيل',
      freeOver: 'مجاني فوق {n}', search: 'ابحث في المنيو', none: 'مفيش نتايج لـ "{q}". جرّب كلمة تانية.',
      popular: 'الأكثر طلبًا', soldout: 'خلص', from: 'من', add: 'أضف', viewOrder: 'عرض الطلب', yourOrder: 'طلبك', close: 'إغلاق',
      size: 'الحجم', extras: 'إضافات', note: 'ملاحظة للمطبخ (اختياري)', notePh: 'مثلًا: من غير بصل', addToOrder: 'أضف للطلب',
      emptyCart: 'طلبك فاضي. اختار من المنيو وابدأ.', browse: 'شوف المنيو',
      delivery: 'توصيل', pickup: 'استلام من المطعم', details: 'بياناتك', name: 'الاسم', phone: 'رقم الموبايل',
      address: 'العنوان بالتفصيل', addressHint: 'الشارع، رقم العمارة، الدور، وعلامة مميزة', orderNotes: 'ملاحظات على الطلب (اختياري)',
      payment: 'الدفع', cash: 'كاش عند الاستلام', cashD: 'ادفع للمندوب لما الطلب يوصل', cashP: 'ادفع في المطعم وقت الاستلام',
      instapay: 'إنستا باي', instapayD: 'حوّل الإجمالي وابعت صورة التحويل',
      instaTo: 'حوّل {n} على العنوان ده:', copy: 'نسخ', copied: 'اتنسخ', instaAfter: 'بعد التحويل، ابعت صورة الإيصال في نفس محادثة واتساب.',
      subtotal: 'المجموع', fee: 'التوصيل', free: 'مجاني', total: 'الإجمالي',
      send: 'ابعت الطلب على واتساب', sendNote: 'هتفتح واتساب والطلب مكتوب جاهز. المطعم هيأكده معاك هناك.',
      eName: 'اكتب اسمك بالحروف (حرفين على الأقل)', ePhone: 'اكتب رقم موبايل صحيح، مثلًا 01012345678', eAddr: 'اكتب العنوان بالتفصيل عشان المندوب يوصلك',
      eMin: 'أقل طلب للتوصيل {n}. زوّد حاجة على طلبك أو اختار الاستلام من المطعم.',
      sentTitle: 'خطوة أخيرة: اضغط إرسال في واتساب', sentBody: 'طلبك مكتوب جاهز في المحادثة. المطعم هيأكده معاك هناك.',
      sentInsta: 'وابعت صورة تحويل إنستا باي في نفس المحادثة.', reopen: 'افتح واتساب تاني', edit: 'عدّل الطلب', fresh: 'طلب جديد',
      eItems: 'في أصناف في طلبك اتغيرت أو خلصت. راجع طلبك وجرّب تاني.', eServer: 'حصلت مشكلة في الاتصال بالسيرفر. جرّب تاني.',
      sending: 'جاري إرسال الطلب...', orderNo: 'رقم الطلب', loading: 'جاري تحميل المنيو...', loadFail: 'مقدرناش نحمّل المنيو. اتأكد إن السيرفر شغال.', retry: 'حاول تاني',
      remove: 'حذف', qty: 'الكمية', langBtn: 'English'
    },
    en: {
      titleSuffix: 'Menu & orders', egp: 'EGP', hours: 'Open', deliveryLbl: 'Delivery', minLbl: 'Delivery minimum',
      freeOver: 'Free over {n}', search: 'Search the menu', none: 'Nothing matches "{q}". Try another word.',
      popular: 'Popular', soldout: 'Sold out', from: 'from', add: 'Add', viewOrder: 'View order', yourOrder: 'Your order', close: 'Close',
      size: 'Size', extras: 'Extras', note: 'Note for the kitchen (optional)', notePh: 'e.g. no onions', addToOrder: 'Add to order',
      emptyCart: 'Your order is empty. Pick something from the menu.', browse: 'Browse the menu',
      delivery: 'Delivery', pickup: 'Pickup', details: 'Your details', name: 'Name', phone: 'Mobile number',
      address: 'Full address', addressHint: 'Street, building number, floor and a landmark', orderNotes: 'Order notes (optional)',
      payment: 'Payment', cash: 'Cash on delivery', cashD: 'Pay the courier when it arrives', cashP: 'Pay at the restaurant when you collect',
      instapay: 'InstaPay', instapayD: 'Transfer the total and send the receipt',
      instaTo: 'Transfer {n} to this address:', copy: 'Copy', copied: 'Copied', instaAfter: 'After transferring, send the receipt in the same WhatsApp chat.',
      subtotal: 'Subtotal', fee: 'Delivery', free: 'Free', total: 'Total',
      send: 'Send order on WhatsApp', sendNote: 'WhatsApp opens with your order already written. The restaurant confirms it there.',
      eName: 'Enter your name using letters only (2 or more)', ePhone: 'Enter a valid mobile number, like 01012345678', eAddr: 'Enter your full address so the courier can find you',
      eMin: 'The delivery minimum is {n}. Add something to your order or choose pickup.',
      sentTitle: 'One last step: press Send in WhatsApp', sentBody: 'Your order is written out in the chat. The restaurant will confirm it there.',
      sentInsta: 'Also send your InstaPay receipt in the same chat.', reopen: 'Open WhatsApp again', edit: 'Edit order', fresh: 'Start a new order',
      eItems: 'Some items in your order changed or sold out. Check your order and try again.', eServer: 'We could not reach the server. Please try again.',
      sending: 'Sending your order...', orderNo: 'Order number', loading: 'Loading the menu...', loadFail: 'We could not load the menu. Make sure the server is running.', retry: 'Try again',
      remove: 'Remove', qty: 'Quantity', langBtn: 'عربي'
    }
  };

  /* ================================================================
     3) App
     ================================================================ */
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem('vora:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('vora:' + k, JSON.stringify(v)); } catch (e) { } }
  };
  const item = id => ITEMS.find(i => i.id === id);
  const catIndex = id => CATS.findIndex(c => c.id === id);

  const state = {
    lang: store.get('lang', 'ar') === 'en' ? 'en' : 'ar',
    cat: '', q: '', cart: [], modal: null, sel: null, errors: {}, sent: false, sentUrl: '', sending: false, lock: 0, uid: 1,
    form: Object.assign({ type: 'delivery', name: '', phone: '', address: '', notes: '', pay: 'cash' }, store.get('form', {}))
  };
  if (!['delivery', 'pickup'].includes(state.form.type)) state.form.type = 'delivery';
  if (!['cash', 'instapay'].includes(state.form.pay)) state.form.pay = 'cash';

  // Put back the cart saved in this browser (runs after the menu is loaded)
  function restoreCart() {
    (store.get('cart', []) || []).forEach(l => {
      const it = item(l.id); if (!it) return;
      const size = it.sizes ? (it.sizes[l.size] ? l.size : 0) : 0;
      const extras = (l.extras || []).filter(i => it.extras && it.extras[i]);
      if (it.out) return;
      state.cart.push({ uid: state.uid++, id: l.id, size, extras, note: String(l.note || ''), qty: Math.max(1, Math.min(50, +l.qty || 1)) });
    });
  }

  const t = k => I[state.lang][k];
  const L = o => o[state.lang];
  const money = n => `${n} ${t('egp')}`;
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const norm = s => String(s).toLowerCase().replace(/[\u064B-\u065F]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  const digits = s => String(s).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));

  const unit = l => { const it = item(l.id); let p = it.sizes ? it.sizes[l.size].price : it.price; l.extras.forEach(x => p += it.extras[x].price); return p; };
  const subtotal = () => state.cart.reduce((s, l) => s + unit(l) * l.qty, 0);
  const count = () => state.cart.reduce((s, l) => s + l.qty, 0);
  const fee = () => state.form.type === 'delivery' ? ((CONFIG.freeDeliveryOver > 0 && subtotal() >= CONFIG.freeDeliveryOver) ? 0 : CONFIG.deliveryFee) : 0;
  const total = () => subtotal() + fee();
  const persist = () => { store.set('cart', state.cart); store.set('form', state.form); };
  const matches = it => !state.q.trim() || norm([it.n.ar, it.n.en, it.d.ar, it.d.en].join(' ')).includes(norm(state.q.trim()));
  const isSimple = it => !it.sizes && !it.extras;

  const ICON_SEARCH = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';

  /* ---------- rendering ---------- */
  function renderTop() {
    $('#top').innerHTML = `
  <div class="awning" aria-hidden="true"></div>
  <div class="wrap">
    <div class="head-row">
      <div>
        <h1>${esc(L(CONFIG.name))}</h1>
        <p class="tag">${esc(L(CONFIG.tagline))}</p>
      </div>
      <button class="lang" data-a="lang" lang="${state.lang === 'ar' ? 'en' : 'ar'}">${t('langBtn')}</button>
    </div>
    <dl class="facts">
      <div><dt>${t('hours')}</dt><dd>${esc(L(CONFIG.hours))}</dd></div>
      <div><dt>${t('deliveryLbl')}</dt><dd>${money(CONFIG.deliveryFee)}</dd>${CONFIG.freeDeliveryOver > 0 ? `<dd class="sub">${t('freeOver').replace('{n}', money(CONFIG.freeDeliveryOver))}</dd>` : ''}</div>
      <div><dt>${t('minLbl')}</dt><dd>${money(CONFIG.minOrder)}</dd></div>
    </dl>
    <label class="search"><span class="vh">${t('search')}</span>${ICON_SEARCH}<input type="search" id="q" placeholder="${esc(t('search'))}" value="${esc(state.q)}" autocomplete="off" enterkeyhint="search"></label>
  </div>`;
  }

  function renderBar() {
    const cats = CATS.filter(c => ITEMS.some(i => i.cat === c.id && matches(i)));
    $('#bar').hidden = !cats.length;
    $('#bar').innerHTML = `<div class="chips">${cats.map(c => `<button class="chip" data-a="chip" data-id="${c.id}" aria-current="${c.id === state.cat}">${esc(L(c.n))}</button>`).join('')}</div>`;
  }

  function markChip(scroll) {
    document.querySelectorAll('.chip').forEach(c => {
      const on = c.dataset.id === state.cat;
      c.setAttribute('aria-current', on);
      if (on && scroll) c.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduce() ? 'auto' : 'smooth' });
    });
  }

  function rowHTML(it) {
    const inCart = state.cart.filter(l => l.id === it.id).reduce((s, l) => s + l.qty, 0);
    const simple = isSimple(it);
    const price = it.sizes ? `${t('from')} ${money(it.sizes[0].price)}` : money(it.price);
    const nm = esc(L(it.n));
    let ctl;
    if (it.out) ctl = `<span class="out">${t('soldout')}</span>`;
    else if (simple && inCart > 0) ctl = `<div class="step" role="group" aria-label="${nm}"><button data-a="dec" data-id="${it.id}" aria-label="${t('remove')} ${nm}">\u2212</button><b>${inCart}</b><button data-a="inc" data-id="${it.id}" aria-label="${t('add')} ${nm}">+</button></div>`;
    else ctl = `<button class="add" data-a="${simple ? 'inc' : 'open'}" data-id="${it.id}" aria-label="${t('add')} ${nm}">+${inCart > 0 ? `<span class="badge">${inCart}</span>` : ''}</button>`;
    return `<article class="item${it.out ? ' is-out' : ''}" data-a="${it.out ? '' : 'open'}" data-id="${it.id}"${it.out ? '' : ' tabindex="0" role="group"'}>
    <div>
      <h3>${nm}${it.pop && !it.out ? `<span class="pop">${t('popular')}</span>` : ''}</h3>
      <p class="desc">${esc(L(it.d))}</p>
      <div class="price">${price}</div>
    </div>
    <div class="pic"><div class="tile">${it.img ? `<img src="${esc(it.img)}" alt="" loading="lazy">` : ''}<span aria-hidden="true">${it.e}</span></div><div class="ctl">${ctl}</div></div>
  </article>`;
  }

  function renderMenu() {
    const html = CATS.map(c => {
      const items = ITEMS.filter(i => i.cat === c.id && matches(i));
      if (!items.length) return '';
      return `<section class="sec t${catIndex(c.id) % 3}" id="sec-${c.id}"><h2>${esc(L(c.n))}</h2>${items.map(rowHTML).join('')}</section>`;
    }).join('');
    $('#menu').innerHTML = html || `<p class="none">${esc(t('none').replace('{q}', state.q.trim()))}</p>`;
  }

  function refreshMenu() {
    const a = document.activeElement;
    const key = a && a.closest && a.closest('#menu') && a.dataset ? { a: a.dataset.a, id: a.dataset.id } : null;
    renderMenu();
    if (key && key.id) {
      const el = document.querySelector(`#menu button[data-a="${key.a}"][data-id="${key.id}"]`) || document.querySelector(`#menu button[data-id="${key.id}"]`);
      if (el) el.focus({ preventScroll: true });
    }
  }

  let lastCount = 0;
  function renderCartBar() {
    const n = count(), bar = $('#cartbar');
    bar.classList.toggle('on', n > 0 && !state.modal);
    bar.innerHTML = n ? `<button class="btn" data-a="cart"><span class="cnt${n !== lastCount ? ' bump' : ''}">${n}</span><span>${t('viewOrder')}</span><span>${money(subtotal())}</span></button>` : '';
    lastCount = n;
  }

  function stepperHTML(qty, minus, plus, label) {
    return `<div class="step" role="group" aria-label="${label}"><button data-a="${minus.a}" ${minus.attr || ''} aria-label="\u2212">\u2212</button><b>${qty}</b><button data-a="${plus.a}" ${plus.attr || ''} aria-label="+">+</button></div>`;
  }

  function sheetHTML() {
    const s = state.sel, it = item(s.id);
    const unitP = (it.sizes ? it.sizes[s.size].price : it.price) + s.extras.reduce((a, i) => a + it.extras[i].price, 0);
    return `
  <div class="hero t${catIndex(it.cat) % 3}">${it.img ? `<img src="${esc(it.img)}" alt="">` : ''}<span class="hero-e" aria-hidden="true">${it.e}</span>
    <button class="x" data-a="close" aria-label="${t('close')}">\u00d7</button></div>
  <div class="panel-body">
    <h2 class="p-title" id="ptitle">${esc(L(it.n))}</h2>
    <p class="p-desc">${esc(L(it.d))}</p>
    ${it.sizes ? `<fieldset class="grp"><legend>${t('size')}</legend>${it.sizes.map((z, i) => `<label class="opt-row${i === s.size ? ' is-checked' : ''}"><input type="radio" name="size" data-s="size" value="${i}" ${i === s.size ? 'checked' : ''}><span>${esc(L(z))}</span><span class="opt-p">${money(z.price)}</span></label>`).join('')}</fieldset>` : ''}
    ${it.extras ? `<fieldset class="grp"><legend>${t('extras')}</legend>${it.extras.map((z, i) => `<label class="opt-row${s.extras.includes(i) ? ' is-checked' : ''}"><input type="checkbox" data-s="extra" value="${i}" ${s.extras.includes(i) ? 'checked' : ''}><span>${esc(L(z))}</span><span class="opt-p">+${money(z.price)}</span></label>`).join('')}</fieldset>` : ''}
    <label class="grp"><span class="lg">${t('note')}</span><textarea data-s="note" rows="2" maxlength="140" placeholder="${esc(t('notePh'))}">${esc(s.note)}</textarea></label>
  </div>
  <div class="panel-foot foot-row">
    ${stepperHTML(s.qty, { a: 'qminus' }, { a: 'qplus' }, t('qty'))}
    <button class="btn grow" data-a="sadd"><span>${t('addToOrder')}</span><span>${money(unitP * s.qty)}</span></button>
  </div>`;
  }

  function lineHTML(l) {
    const it = item(l.id);
    const opts = [];
    if (it.sizes) opts.push(L(it.sizes[l.size]));
    l.extras.forEach(i => opts.push('+ ' + L(it.extras[i])));
    return `<div class="line">
    <div class="info">
      <div class="nm">${esc(L(it.n))}</div>
      ${opts.length ? `<div class="op">${esc(opts.join(' \u00b7 '))}</div>` : ''}
      ${l.note ? `<div class="op">\u201c${esc(l.note)}\u201d</div>` : ''}
      <div class="lp">${money(unit(l) * l.qty)}</div>
    </div>
    ${stepperHTML(l.qty, { a: 'ldec', attr: `data-uid="${l.uid}"` }, { a: 'linc', attr: `data-uid="${l.uid}"` }, esc(L(it.n)))}
  </div>`;
  }

  function fieldHTML(key, label, inner, hint) {
    const e = state.errors[key];
    return `<div class="field"><label for="f-${key}">${label}</label>${inner}${hint && !e ? `<p class="hint">${hint}</p>` : ''}${e ? `<p class="err" id="e-${key}">${esc(e)}</p>` : ''}</div>`;
  }

  function cartHTML() {
    const head = `<div class="dhead"><h2 id="ptitle">${t('yourOrder')}</h2><button class="x" data-a="close" aria-label="${t('close')}">\u00d7</button></div>`;
    if (state.sent) {
      return head + `<div class="panel-body"><div class="sent">
      <div class="big" aria-hidden="true">\ud83d\udcac</div>
      <h3>${t('sentTitle')}</h3>
      <p>${t('sentBody')}</p>
      ${state.form.pay === 'instapay' ? `<p>${t('sentInsta')}</p>` : ''}
      <a class="btn ghost" href="${esc(state.sentUrl)}" target="_blank" rel="noopener">${t('reopen')}</a>
      <button class="btn ghost" data-a="edit">${t('edit')}</button>
      <button class="btn" data-a="fresh" style="justify-content:center">${t('fresh')}</button>
    </div></div>`;
    }
    if (!state.cart.length) {
      return head + `<div class="panel-body"><div class="empty"><p>${t('emptyCart')}</p><button class="btn" data-a="close" style="justify-content:center">${t('browse')}</button></div></div>`;
    }
    const f = state.form, del = f.type === 'delivery', fe = fee();
    const bad = k => state.errors[k] ? ' aria-invalid="true" aria-describedby="e-' + k + '"' : '';
    return head + `
  <div class="panel-body">
    ${state.cart.map(lineHTML).join('')}

    <div class="blk">
      <div class="seg" role="radiogroup">
        <label><input type="radio" name="type" data-f="type" value="delivery" ${del ? 'checked' : ''}><span>${t('delivery')}</span></label>
        <label><input type="radio" name="type" data-f="type" value="pickup" ${!del ? 'checked' : ''}><span>${t('pickup')}</span></label>
      </div>
    </div>

    <div class="blk">
      <h3 class="blk-t">${t('details')}</h3>
      ${fieldHTML('name', t('name'), `<input id="f-name" data-f="name" value="${esc(f.name)}" autocomplete="name"${bad('name')}>`)}
      ${fieldHTML('phone', t('phone'), `<input id="f-phone" data-f="phone" value="${esc(f.phone)}" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" style="text-align:start"${bad('phone')}>`)}
      ${del ? fieldHTML('address', t('address'), `<textarea id="f-address" data-f="address" rows="2" autocomplete="street-address"${bad('address')}>${esc(f.address)}</textarea>`, t('addressHint')) : ''}
      ${fieldHTML('notes', t('orderNotes'), `<textarea id="f-notes" data-f="notes" rows="2" maxlength="200">${esc(f.notes)}</textarea>`)}
    </div>

    <div class="blk pay">
      <h3 class="blk-t">${t('payment')}</h3>
      <label class="opt-row${f.pay === 'cash' ? ' is-checked' : ''}"><input type="radio" name="pay" data-f="pay" value="cash" ${f.pay === 'cash' ? 'checked' : ''}><span><b>${t('cash')}</b><small>${del ? t('cashD') : t('cashP')}</small></span></label>
      <label class="opt-row${f.pay === 'instapay' ? ' is-checked' : ''}"><input type="radio" name="pay" data-f="pay" value="instapay" ${f.pay === 'instapay' ? 'checked' : ''}><span><b>${t('instapay')}</b><small>${t('instapayD')}</small></span></label>
      ${f.pay === 'instapay' ? `<div class="insta"><div>${t('instaTo').replace('{n}', `<b>${money(total())}</b>`)}</div><div class="h"><code id="handle">${esc(CONFIG.instapay)}</code><button class="copy" data-a="copy">${t('copy')}</button></div><div>${t('instaAfter')}</div></div>` : ''}
    </div>

    <div class="sum">
      <div><span>${t('subtotal')}</span><span>${money(subtotal())}</span></div>
      ${del ? `<div><span>${t('fee')}</span><span>${fe ? money(fe) : t('free')}</span></div>` : ''}
      <div class="tot"><span>${t('total')}</span><span>${money(total())}</span></div>
    </div>
    ${state.errors.min ? `<p class="err" id="e-min" role="alert">${esc(state.errors.min)}</p>` : ''}
  </div>
  <div class="panel-foot">
    <button class="btn" data-a="send"${state.sending ? ' disabled' : ''}><span>${state.sending ? t('sending') : t('send')}</span><span>${money(total())}</span></button>
    <p class="fine">${t('sendNote')}</p>
  </div>`;
  }

  let wasOpen = false;
  function renderLayer() {
    const layer = $('#layer');
    if (!state.modal) {
      layer.hidden = true; layer.innerHTML = ''; wasOpen = false;
      document.documentElement.classList.remove('lock');
      return;
    }
    const prev = layer.querySelector('.panel-body');
    const st = prev ? prev.scrollTop : 0;
    const active = document.activeElement;
    const focusKey = active && active.dataset ? {
      s: active.dataset.s, f: active.dataset.f, value: active.value, a: active.dataset.a, uid: active.dataset.uid
    } : null;
    layer.innerHTML = `<div class="scrim" data-a="close"></div><div class="panel${wasOpen ? '' : ' enter'}" role="dialog" aria-modal="true" aria-labelledby="ptitle" tabindex="-1">${state.modal === 'item' ? sheetHTML() : cartHTML()}</div>`;
    layer.hidden = false;
    document.documentElement.classList.add('lock');
    const body = layer.querySelector('.panel-body');
    if (body) body.scrollTop = st;
    if (!wasOpen) layer.querySelector('.panel').focus({ preventScroll: true });
    else if (focusKey) {
      let selector = null;
      if (focusKey.s) selector = `[data-s="${focusKey.s}"]${focusKey.value !== undefined ? `[value="${focusKey.value}"]` : ''}`;
      else if (focusKey.f) selector = `[data-f="${focusKey.f}"]${focusKey.value !== undefined && (focusKey.f === 'type' || focusKey.f === 'pay') ? `[value="${focusKey.value}"]` : ''}`;
      else if (focusKey.uid) selector = `[data-uid="${focusKey.uid}"][data-a="${focusKey.a}"]`;
      const target = selector && layer.querySelector(selector);
      if (target) target.focus({ preventScroll: true });
    }
    wasOpen = true;
  }

  function refreshAll() { renderCartBar(); refreshMenu(); }

  function applyLang() {
    const h = document.documentElement;
    h.lang = state.lang; h.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
    document.title = `${L(CONFIG.name)} \u2014 ${t('titleSuffix')}`;
    renderTop(); renderBar(); renderMenu(); renderCartBar(); renderLayer();
  }

  /* ---------- actions ---------- */
  let returnFocus = null;
  function openItem(id) {
    const it = item(id); if (!it || it.out) return;
    returnFocus = document.activeElement;
    state.sel = { id, size: 0, extras: [], qty: 1, note: '' };
    state.modal = 'item'; renderLayer(); renderCartBar();
  }
  function openCart() {
    returnFocus = document.activeElement;
    state.modal = 'cart'; state.sent = false; state.errors = {};
    renderLayer(); renderCartBar();
  }
  function closeModal() {
    state.modal = null; state.sel = null;
    renderLayer(); refreshAll();
    if (returnFocus && document.contains(returnFocus)) returnFocus.focus({ preventScroll: true });
    returnFocus = null;
  }
  function addLine(id, size, extras, note, qty) {
    extras = [...extras].sort((a, b) => a - b);
    const f = state.cart.find(l => l.id === id && l.size === size && l.note === note && l.extras.join() === extras.join());
    if (f) f.qty = Math.min(50, f.qty + qty); else state.cart.push({ uid: state.uid++, id, size, extras, note, qty });
    persist();
  }
  function quickInc(id) { addLine(id, 0, [], '', 1); refreshAll(); }
  function quickDec(id) {
    const ls = state.cart.filter(l => l.id === id); const l = ls[ls.length - 1]; if (!l) return;
    l.qty--; if (l.qty <= 0) state.cart.splice(state.cart.indexOf(l), 1);
    persist(); refreshAll();
  }
  function lineQty(uid, d) {
    const l = state.cart.find(x => x.uid === uid); if (!l) return;
    l.qty = Math.min(50, l.qty + d);
    if (l.qty <= 0) state.cart.splice(state.cart.indexOf(l), 1);
    persist(); renderLayer(); renderCartBar();
  }
  function commitSel() {
    const s = state.sel;
    addLine(s.id, s.size, s.extras, s.note.trim(), s.qty);
    closeModal();
  }
  function goto(id) {
    const el = document.getElementById('sec-' + id); if (!el) return;
    state.cat = id; markChip(true); state.lock = Date.now() + 900;
    el.scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth', block: 'start' });
  }
  function spy() {
    if (Date.now() < state.lock || state.modal) return;
    const bar = $('#bar'); const off = bar.getBoundingClientRect().bottom + 24;
    let cur = null;
    document.querySelectorAll('.sec').forEach(s => { if (s.getBoundingClientRect().top <= off) cur = s.id.slice(4); });
    if (!cur) { const first = document.querySelector('.sec'); if (first) cur = first.id.slice(4); }
    if (cur && cur !== state.cat) { state.cat = cur; markChip(true); }
  }

  // Name: letters (any language), spaces, dot, apostrophe, hyphen. 2 to 60 characters.
  const NAME_RE = /^[\p{L}\p{M} .'-]{2,60}$/u;

  function normPhone(s) {
    let d = digits(s).replace(/\D/g, '');
    if (d.startsWith('0020')) d = '0' + d.slice(4);
    else if (d.startsWith('20') && d.length === 12) d = '0' + d.slice(2);
    return /^01[0125]\d{8}$/.test(d) ? d : null;
  }

  function buildMessage(ph, res) {
    const f = state.form, del = f.type === 'delivery', fe = res.fee;
    const out = ['*طلب جديد من الموقع*', `رقم الطلب: #${res.orderId}`, `الاسم: ${f.name.trim()}`, `الموبايل: ${ph}`, `النوع: ${del ? 'توصيل' : 'استلام من المطعم'}`];
    if (del) out.push(`العنوان: ${f.address.trim()}`);
    out.push('', '*الأصناف*');
    state.cart.forEach(l => {
      const it = item(l.id);
      let name = it.n.ar;
      if (it.sizes) name += ` (${it.sizes[l.size].ar})`;
      if (l.extras.length) name += ' + ' + l.extras.map(i => it.extras[i].ar).join(' + ');
      out.push(`${l.qty} × ${name} = ${unit(l) * l.qty} ج.م`);
      if (l.note) out.push(`   ملاحظة: ${l.note}`);
    });
    out.push('', `المجموع: ${res.subtotal} ج.م`);
    if (del) out.push(`التوصيل: ${fe ? fe + ' ج.م' : 'مجاني'}`);
    out.push(`*الإجمالي: ${res.total} ج.م*`);
    out.push(`الدفع: ${f.pay === 'cash' ? 'كاش عند الاستلام' : 'إنستا باي (هبعت صورة التحويل)'}`);
    if (f.notes.trim()) out.push('', `ملاحظات: ${f.notes.trim()}`);
    return out.join('\n');
  }

  // Client-side check, then send the order to the server (AJAX + JSON), then open WhatsApp.
  async function send() {
    if (!state.cart.length || state.sending) return;
    const f = state.form, errs = {};
    if (!NAME_RE.test(f.name.trim())) errs.name = t('eName');
    const ph = normPhone(f.phone);
    if (!ph) errs.phone = t('ePhone');
    if (f.type === 'delivery') {
      if (f.address.trim().length < 6) errs.address = t('eAddr');
      if (subtotal() < CONFIG.minOrder) errs.min = t('eMin').replace('{n}', money(CONFIG.minOrder));
    }
    state.errors = errs;
    if (Object.keys(errs).length) { showErrors(); return; }

    const payload = {
      type: f.type, name: f.name.trim(), phone: ph, address: f.address.trim(), notes: f.notes.trim(), pay: f.pay,
      items: state.cart.map(l => ({ id: l.id, size: l.size, extras: l.extras, note: l.note, qty: l.qty }))
    };
    state.sending = true; renderLayer();
    let res;
    try {
      const r = await fetch('api/order.php', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
      });
      res = await r.json();
    } catch (e) {
      res = { ok: false, error: 'network' };
    }
    state.sending = false;

    if (!res.ok) {
      // the server found problems (it re-checks everything) or could not be reached
      if (res.errors) {
        Object.keys(res.errors).forEach(k => {
          const code = res.errors[k];
          state.errors[k] = k === 'min' ? t('eMin').replace('{n}', money(CONFIG.minOrder)) : t(code);
        });
        if (state.errors.items) state.errors.min = state.errors.items;
      } else {
        state.errors.min = t('eServer');
      }
      showErrors(); return;
    }

    const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(buildMessage(ph, res))}`;
    state.sentUrl = url; state.sent = true; renderLayer();
    const a = document.createElement('a');
    a.href = url; a.target = '_blank'; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
  }

  function showErrors() {
    renderLayer();
    const first = document.querySelector('#layer [aria-invalid="true"]');
    if (first) first.focus(); else { const m = $('#e-min'); if (m) m.scrollIntoView({ block: 'center' }); }
  }

  async function copyHandle(btn) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(CONFIG.instapay);
      } else {
        const field = document.createElement('textarea');
        field.value = CONFIG.instapay;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.appendChild(field);
        field.select();
        const copied = document.execCommand('copy');
        field.remove();
        if (!copied) throw new Error('Clipboard copy was not available');
      }
      btn.textContent = t('copied');
      setTimeout(() => { if (btn.isConnected) btn.textContent = t('copy'); }, 1600);
    } catch (e) {
      const h = $('#handle');
      if (h) {
        const r = document.createRange(); r.selectNodeContents(h);
        const selection = getSelection(); selection.removeAllRanges(); selection.addRange(r);
      }
    }
  }

  /* ---------- events ---------- */
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-a]'); if (!el || !el.dataset.a) return;
    const id = el.dataset.id;
    switch (el.dataset.a) {
      case 'lang': state.lang = state.lang === 'ar' ? 'en' : 'ar'; store.set('lang', state.lang); applyLang(); break;
      case 'chip': goto(id); break;
      case 'open': openItem(id); break;
      case 'inc': quickInc(id); break;
      case 'dec': quickDec(id); break;
      case 'cart': openCart(); break;
      case 'close': closeModal(); break;
      case 'qplus': state.sel.qty = Math.min(20, state.sel.qty + 1); renderLayer(); break;
      case 'qminus': state.sel.qty = Math.max(1, state.sel.qty - 1); renderLayer(); break;
      case 'sadd': commitSel(); break;
      case 'linc': lineQty(+el.dataset.uid, 1); break;
      case 'ldec': lineQty(+el.dataset.uid, -1); break;
      case 'copy': copyHandle(el); break;
      case 'send': send(); break;
      case 'retry': start(); break;
      case 'edit': state.sent = false; renderLayer(); break;
      case 'fresh': state.cart = []; state.sent = false; persist(); closeModal(); break;
    }
  });

  document.addEventListener('input', e => {
    const el = e.target;
    if (el.id === 'q') { state.q = el.value; renderBar(); renderMenu(); return; }
    if (el.dataset.s === 'note') { state.sel.note = el.value; return; }
    const k = el.dataset.f;
    if (k && el.type !== 'radio') {
      state.form[k] = el.value; persist();
      if (state.errors[k]) { delete state.errors[k]; el.removeAttribute('aria-invalid'); const m = $('#e-' + k); if (m) m.remove(); }
    }
  });

  document.addEventListener('change', e => {
    const el = e.target;
    if (el.dataset.s === 'size') { state.sel.size = +el.value; renderLayer(); }
    else if (el.dataset.s === 'extra') {
      const i = +el.value, x = state.sel.extras;
      state.sel.extras = el.checked ? [...x, i] : x.filter(v => v !== i); renderLayer();
    }
    else if (el.dataset.f === 'type' || el.dataset.f === 'pay') {
      state.form[el.dataset.f] = el.value; state.errors = {}; persist(); renderLayer(); renderCartBar();
    }
  });

  document.addEventListener('keydown', e => {
    if (state.modal && e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
    if (state.modal && e.key === 'Tab') {
      const panel = $('#layer .panel');
      if (!panel) return;
      const focusable = [...panel.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')]
        .filter(el => el.getClientRects().length > 0);
      if (!focusable.length) { e.preventDefault(); panel.focus(); return; }
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    if (e.key === 'Enter' && e.target.id === 'q') { e.preventDefault(); e.target.blur(); }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('item')) { e.preventDefault(); openItem(e.target.dataset.id); }
  });

  document.addEventListener('error', e => { if (e.target && e.target.tagName === 'IMG') e.target.remove(); }, true);

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => { spy(); ticking = false; });
  }, { passive: true });

  /* ---------- loading the menu from the server (AJAX + JSON) ---------- */
  async function loadMenu() {
    const r = await fetch('api/menu.php');
    const data = await r.json();
    if (!data.ok) throw new Error('menu');
    CONFIG = data.config; CATS = data.cats; ITEMS = data.items;
  }

  async function start() {
    $('#menu').innerHTML = `<p class="empty">${t('loading')}</p>`;
    try {
      await loadMenu();
    } catch (e) {
      $('#menu').innerHTML = `<div class="empty"><p>${t('loadFail')}</p><button class="btn" data-a="retry" style="justify-content:center">${t('retry')}</button></div>`;
      return;
    }
    state.cat = CATS[0].id;
    if (!state.cart.length) restoreCart();
    applyLang();
    markChip(false);
    lastCount = count();
  }

  start();
})();