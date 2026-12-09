/* ITU CheckInn - popup loading/selesai + riak butang. API: FX.busy(t,s) FX.set(t,s) FX.idle() FX.done(t,s,ok) */
(function(){
  var ov, card, n = 0, tm = null, showT = null, wd = null;
  function build(){
    if (ov) return;
    ov = document.createElement('div'); ov.id = 'fx-ov'; ov.setAttribute('role', 'alertdialog'); ov.setAttribute('aria-live', 'assertive');
    ov.innerHTML = '<div id="fx-card"></div>';
    document.body.appendChild(ov); card = ov.firstChild;
    ov.addEventListener('click', function(){ if (card.className) close(); });
  }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]; }); }
  function paintBusy(t, s){
    card.className = '';
    card.innerHTML = '<div id="fx-orb"><i></i><i></i><i></i><i></i></div><div><strong>' + esc(t) + '</strong><p>' + esc(s) + '</p></div><div id="fx-bar"></div>';
  }
  function close(){ clearTimeout(wd); clearTimeout(tm); clearTimeout(showT); ov && ov.classList.remove('on'); }
  window.FX = {
    busy: function(t, s){
      build(); n++;
      if (n === 1) { clearTimeout(tm); paintBusy(t, s); showT = setTimeout(function(){ ov.classList.add('on'); }, 150); clearTimeout(wd); wd = setTimeout(function(){ n = 0; close(); }, 90000); }
      else if (card.className === '') paintBusy(t, s);
    },
    set: function(t, s){ if (ov && n > 0) paintBusy(t, s); },
    idle: function(){ n = Math.max(0, n - 1); if (n === 0) { clearTimeout(showT); if (card && card.className === '') close(); } },
    done: function(t, s, ok){
      build(); ok = ok !== false; n = 0; clearTimeout(showT); clearTimeout(tm);
      card.className = ok ? 'ok' : 'bad';
      card.innerHTML = '<svg id="fx-res" viewBox="0 0 84 84"><circle cx="42" cy="42" r="36"/>' +
        (ok ? '<path d="M26 43l11 11 21-24"/>' : '<path d="M30 30l24 24M54 30L30 54"/>') + '</svg>' +
        '<div><strong>' + esc(t) + '</strong><p>' + esc(s) + '</p></div>' + (ok ? '' : '<div id="fx-hint">Tekan untuk tutup</div>');
      ov.classList.add('on');
      try { navigator.vibrate && navigator.vibrate(ok ? [14, 40, 14] : [70]); } catch (e) {}
      tm = setTimeout(close, ok ? 1900 : 7000);
    }
  };
  // riak dan getaran ringan pada butang
  document.addEventListener('pointerdown', function(e){
    var b = e.target.closest && e.target.closest('button,.btn,#adm');
    if (!b || b.disabled) return;
    try { navigator.vibrate && navigator.vibrate(8); } catch (x) {}
    var r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2, s = document.createElement('span');
    s.className = 'fx-rip'; s.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px';
    b.appendChild(s); setTimeout(function(){ s.remove(); }, 600);
  }, {passive: true});
  document.addEventListener('DOMContentLoaded', function(){
    document.querySelectorAll('#tabs button').forEach(function(b, i){ b.style.setProperty('--i', i); });
  });
})();
