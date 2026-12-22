/* Replaces openCashDrawer() from pos.html: opens the drawer via the local helper, no printing */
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
