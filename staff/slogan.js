/* Slogan on the start screen, editable in Settings next to the venue details */
(function () {
  var DEFAULT = 'Powering Every Order, Every Pour.';

  function slogan() {
    var t = (DB.get('cfg') || {}).tagline;
    return t === undefined ? DEFAULT : t;
  }

  function refresh() {
    var shown = document.getElementById('ss-tagline');
    if (shown && shown.textContent !== slogan()) shown.textContent = slogan();

    var footer = document.getElementById('s-receiptFooter');
    if (footer && !document.getElementById('s-tagline')) {
      var box = document.createElement('div');
      box.className = 'sf';
      box.innerHTML = '<label class="sl">Start Screen Slogan</label><input class="si" id="s-tagline" maxlength="80">';
      footer.closest('.sf').after(box);
      document.getElementById('s-tagline').value = slogan();
    }
  }

  var originalSave = window.saveVenue;
  window.saveVenue = function () {
    var input = document.getElementById('s-tagline');
    var value = input ? input.value.trim() : null;
    originalSave.apply(this, arguments);
    if (value !== null) {
      var cfg = DB.get('cfg');
      cfg.tagline = value;
      DB.set('cfg', cfg);
      refresh();
    }
  };

  setInterval(refresh, 1000);
})();
