/* Prints the receipt straight to the printer through the local helper:
   no print window, and the paper stops where the writing ends. */
(function () {
  var browserPrint = window.printReceiptWindow;
  var W = 48; /* characters across 80mm paper */

  function build(tx, cfg) {
    var out = [];
    function cmd() { out.push.apply(out, arguments); }
    function text(s) {
      s = String(s).replace(/€/g, 'EUR ');
      for (var i = 0; i < s.length; i++) {
        var c = s.charCodeAt(i);
        out.push(c === 163 ? 0x9C : c === 183 ? 0x2D : c === 10 || (c >= 32 && c < 127) ? c : 63);
      }
    }
    function line(s) { text((s || '') + '\n'); }
    function rule() { line(new Array(W + 1).join('-')); }
    function row(a, b) {
      var room = W - b.length - 1;
      while (a.length > room) { line(a.slice(0, room)); a = a.slice(room); }
      line(a + new Array(W - a.length - b.length + 1).join(' ') + b);
    }
    function centre(on) { cmd(0x1B, 0x61, on ? 1 : 0); }
    function big(on) { cmd(0x1B, 0x45, on ? 1 : 0, 0x1D, 0x21, on ? 0x01 : 0); }

    var items = tx.items || [], disc = tx.discPct || 0;
    var cur = cfg.currency || '£';
    var vat = cfg.vatRate || 20;
    var svcRate = cfg.serviceCharge ? (cfg.serviceChargeRate || 10) : 0;
    var sub = items.reduce(function (s, i) { return s + i.price * i.qty; }, 0);
    var net = sub * (1 - disc / 100);
    var grand = net * (1 + vat / 100 + svcRate / 100);
    var refund = (tx.amount || 0) < 0;
    var t = tx.table || '';
    var where = t.charAt(0) === 'B' ? 'Bar ' + t.slice(1) : t.charAt(0) === 'T' ? 'Table ' + t.slice(1) : 'Counter';
    function money(n) { return cur + n.toFixed(2); }

    cmd(0x1B, 0x40, 0x1C, 0x2E, 0x1B, 0x74, 0x00); /* reset, UK pound sign */
    centre(true);
    big(true); line(cfg.venueName || 'CBSystem PRO'); big(false);
    if (cfg.venueAddr) line(cfg.venueAddr);
    if (cfg.venueTel) line('Tel: ' + cfg.venueTel);
    rule();
    if (refund) { big(true); line('*** REFUND ***'); big(false); rule(); }
    line(where + ' - ' + new Date(tx.time).toLocaleString('en-GB'));
    line('Staff: ' + (tx.staff || '-'));
    rule();
    centre(false);
    items.forEach(function (i) { row(i.qty + 'x ' + i.name, money(i.price * i.qty)); });
    rule();
    if (disc) row('Discount (' + disc + '%)', '-' + money(sub - net));
    row('Subtotal', money(net));
    row('VAT (' + vat + '%)', money(net * vat / 100));
    if (svcRate) row('Service (' + svcRate + '%)', money(net * svcRate / 100));
    big(true); row(refund ? 'REFUND' : 'TOTAL', (refund ? '-' : '') + money(Math.abs(grand))); big(false);
    rule();
    centre(true);
    big(true); line((tx.method || 'PAID').toUpperCase()); big(false);
    rule();
    var no = String(tx.rcpt || tx.id);
    line('RECEIPT No. ' + no);
    var code = '{B' + no;
    cmd(0x1D, 0x68, 60, 0x1D, 0x77, 2, 0x1D, 0x6B, 73, code.length);
    text(code);
    line('');
    line(cfg.receiptFooter || 'Thank you for visiting!');
    cmd(0x1D, 0x56, 66, 0); /* feed to the cutter and cut */
    return new Uint8Array(out);
  }

  window.printReceiptWindow = function (tx, cfg) {
    fetch('http://localhost:17890/print', { method: 'POST', body: build(tx, cfg) })
      .then(function (r) { if (!r.ok) throw new Error('failed'); })
      .catch(function () {
        toast('Printer helper not available, using browser print', '⚠️', 't-o');
        browserPrint(tx, cfg);
      });
  };
})();
