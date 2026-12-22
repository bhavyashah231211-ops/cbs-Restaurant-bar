/* Receipt page is only as long as the writing on it */
window.printReceiptWindow = function (tx, cfg) {
  var w = window.open('', '_blank', 'width=380,height=720');
  if (!w) { toast('Allow pop-ups to print the receipt', '⚠️', 't-o'); return; }
  w.document.write('<!DOCTYPE html><html><head><title>Receipt</title><style>'
    + 'html,body{margin:0;padding:0}'
    + '#r{font-family:monospace;font-size:12px;width:72mm;box-sizing:border-box;padding:1mm 2mm;overflow:hidden}'
    + 'hr{border:none;border-top:1px dashed #000;margin:5px 0}.center{text-align:center}'
    + '.big{font-size:15px;font-weight:bold}.row{display:flex;justify-content:space-between;margin:2px 0}'
    + 'svg{display:block;margin:4px auto;max-width:100%}'
    + '</style></head><body><div id="r">' + receiptBody(tx, cfg) + '</div></body></html>');
  w.document.close();
  setTimeout(function () {
    var px = w.document.getElementById('r').getBoundingClientRect().height;
    var mm = Math.max(81, Math.ceil(px * 25.4 / 96) + 3);
    var s = w.document.createElement('style');
    s.textContent = '@page{size:80mm ' + mm + 'mm;margin:0}';
    w.document.head.appendChild(s);
    w.focus();
    w.print();
    w.close();
  }, 300);
};
