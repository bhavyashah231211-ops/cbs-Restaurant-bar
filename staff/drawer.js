/* Drawer: opens via the local helper, no printing */
window.openCashDrawer = function () {
  fetch('http://localhost:17890/open', { method: 'POST' })
    .then(function (r) {
      if (!r.ok) throw new Error('failed');
      toast('💰 Drawer opened', '✅', 't-g');
      logDrawerOpen();
    })
    .catch(function () {
      toast('Drawer helper not running or printer not found', '⚠️', 't-o');
    });
};

/* Cash payment: each tap adds one note or coin. All sums are done in pence. */
(function () {
  var NOTES = [5000, 2000, 1000, 500, 200, 100, 50];
  var CHANGE = NOTES.concat([20, 10, 5, 2, 1]);
  var originalOpenPay = window.openPay;

  function label(p) { return p < 100 ? p + 'p' : '£' + p / 100; }
  function money(p) { return fmt(p / 100); }

  function setPayButton(enabled) {
    var b = document.getElementById('pay-btn');
    if (b) { b.disabled = !enabled; b.style.opacity = enabled ? '1' : '0.4'; }
  }

  function buildCashPad() {
    var order = DB.get('tOrders')[S.selTable];
    var total = Math.round(Number(calcTotal(order.items, order.discPct || 0).grand.toFixed(2)) * 100);
    var given = 0, counts = {};
    var pad = document.querySelector('#pd .cash-g');
    if (!pad) return;

    var info = document.createElement('div');
    info.style.cssText = 'font-size:0.72rem;line-height:1.6;color:var(--text2)';
    pad.parentNode.appendChild(info);

    function update() {
      var change = given - total;
      document.getElementById('ctnd').textContent = money(given);
      document.getElementById('cchng').textContent = money(Math.max(0, change));

      var got = NOTES.filter(function (p) { return counts[p]; })
        .map(function (p) { return counts[p] + ' × ' + label(p); }).join(', ');
      var give = [], left = Math.max(0, change);
      CHANGE.forEach(function (p) {
        var n = Math.floor(left / p);
        if (n) { give.push(n + ' × ' + label(p)); left -= n * p; }
      });

      var text = got ? 'Received: ' + got : 'Tap the notes and coins received';
      if (given && change < 0) text += '<br>Still to pay: <b>' + money(-change) + '</b>';
      if (give.length) text += '<br>Give back: <b>' + give.join(', ') + '</b>';
      info.innerHTML = text;
      setPayButton(change >= 0);
    }

    function button(text, onTap, wide) {
      var b = document.createElement('button');
      b.className = 'ck';
      b.textContent = text;
      if (wide) b.style.cssText = 'grid-column:span 4;color:var(--accent)';
      b.onclick = onTap;
      pad.appendChild(b);
    }

    pad.innerHTML = '';
    NOTES.slice().reverse().forEach(function (p) {
      button(label(p), function () { given += p; counts[p] = (counts[p] || 0) + 1; update(); });
    });
    button('Clear', function () { given = 0; counts = {}; update(); });
    button('Exact ' + money(total), function () { given = total; counts = {}; update(); }, true);
    update();
  }

  window.openPay = function () {
    originalOpenPay.apply(this, arguments);
    var originalSelect = window.selPM;
    if (!originalSelect || !document.getElementById('pm-cash')) return;
    window.selPM = function (method) {
      originalSelect(method);
      setPayButton(true);
      if (method === 'cash') buildCashPad();
    };
  };
})();
