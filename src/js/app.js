/* Helper UI bersama: penjaga login, navigasi, notifikasi. */
(function () {
  window.$ = function (s) { return document.querySelector(s); };
  window.esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  };
  window.App = {
    requireLogin: function () { if (!AbsensiAPI.currentUser()) location.replace('index.html'); },
    mountNav: function (aktif) {
      var u = AbsensiAPI.currentUser() || {};
      function link(id, href, t) { return '<a href="' + href + '"' + (id === aktif ? ' aria-current="page"' : '') + '>' + t + '</a>'; }
      $('#nav').innerHTML = '<div class="bar-in"><strong class="logo">Absensi Mahasiswa</strong>' +
        '<nav aria-label="Menu utama">' + link('input', 'input.html', 'Input absensi') + link('rekap', 'rekap.html', 'Rekap') + '</nav>' +
        '<span class="who">' + esc(u.nama || '') + '</span><button class="btn ghost" id="keluar" type="button">Keluar</button></div>';
      $('#keluar').onclick = function () { AbsensiAPI.logout(); location.replace('index.html'); };
    },
    fillKelas: function (sel) {
      sel.innerHTML = AbsensiAPI.getKelas().map(function (k) { return '<option value="' + esc(k.id) + '">' + esc(k.id + ' - ' + k.nama) + '</option>'; }).join('');
    },
    toast: function (msg, err) {
      var t = $('#toast'); t.textContent = msg; t.className = 'toast show' + (err ? ' err' : '');
      clearTimeout(t._h); t._h = setTimeout(function () { t.className = 'toast'; }, 3000);
    }
  };
})();
