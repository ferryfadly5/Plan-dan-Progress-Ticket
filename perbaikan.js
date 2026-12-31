// Perbaikan form. Dipasang paling bawah index.html.
// Aturan: tiket tersimpan & belum Closed tetap tampil; belum disimpan / Closed tidak tampil.
(function () {
  var KUNCI = 'tt_aktif';
  var errorKml = '';

  function simpanTT(tt) {
    try { if (tt) localStorage.setItem(KUNCI, tt); else localStorage.removeItem(KUNCI); } catch (e) {}
  }

  // isi tiket diambil dari spreadsheet, bukan dari draft
  window.restoreState = function () {
    try {
      $('ttId').value = localStorage.getItem(KUNCI) || '';
      $('inputBy').value = (JSON.parse(localStorage.getItem(LS_KEY)) || {}).inputBy || '';
    } catch (e) {}
    return true;
  };

  function kosongkanForm() {
    unlockAll(true);
    $('ttId').value = '';
    $('restoredTime').value = '';
    $('status').value = 'Open';
    loadedTT = ''; ticketClosed = false; nextStart = null; restoredAuto = false;
    detectedKmlUrl = ''; detectedKmlName = '';
    renderKmlPreview('', '', 0);
    $('actions').innerHTML = '';
    photos = []; renderThumbs();
    addRow(); recalc(); updateSaveBtn();
    clearTimeout(saveStateDebounced._t);
    try { if (typeof clearState === 'function') clearState(); } catch (e) {}
    try { localStorage.removeItem('tt_aktif'); } catch (e) {}
  }

  // Maksimal lama form boleh ditinggal tanpa terhapus.
  var BATAS_MENIT = 60;
  var pergi = 0;

  function sudahTersimpan() {
    var tt = $('ttId').value.trim();
    var aktif = '';
    try { aktif = localStorage.getItem(KUNCI) || ''; } catch (e) {}
    return !!tt && (tt === loadedTT || tt === aktif);
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { pergi = Date.now(); return; }
    var lama = pergi && Date.now() - pergi > BATAS_MENIT * 60000;
    pergi = 0;
    if (lama && !saving && !sudahTersimpan()) {
      var ya = confirm('Form belum disimpan lebih dari ' + BATAS_MENIT + ' menit.\n\nKosongkan form dan draft sekarang? Klik Batal kalau mau tetap isi.');
      if (!ya) return;
      kosongkanForm();
      $('msg').style.display = 'none';
    }
  });

  var apiAsli = window.api;
  window.api = function (action, payload) {
    return apiAsli(action, payload).then(function (res) {
      if (action === 'submitForm' && res && res.ok) {
        if (res.status === 'Closed') { simpanTT(''); setTimeout(kosongkanForm, 0); }
        else simpanTT(res.ttId);
      }
      // tiket ditutup dari HP lain
      if (action === 'getTicketData' && res && res.status === 'Closed') simpanTT('');
      if (action === 'previewKmlBySubject') errorKml = '';
      return res;
    }, function (err) {
      if (action === 'previewKmlBySubject') errorKml = err.message;
      throw err;
    });
  };

  // tampilkan pesan error asli, bukan hanya "belum ketemu"
  var renderAsli = window.renderKmlPreview;
  window.renderKmlPreview = function (state, name, pct) {
    renderAsli(state, name, pct);
    if (state === 'notfound' && errorKml) $('kmlPreview').textContent = '❌ Error server: ' + errorKml;
  };
})();
// daftar PIC, Issue, dan Action bisa digeser di HP
document.addEventListener('touchstart', function (e) {
  if (e.target.closest('.custom-options')) e.stopPropagation();
}, true);
var gayaGeser = document.createElement('style');
gayaGeser.textContent = '.custom-options{overscroll-behavior:contain;-webkit-overflow-scrolling:touch}';
document.head.appendChild(gayaGeser);