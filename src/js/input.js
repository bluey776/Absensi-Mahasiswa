(function () {
  App.requireLogin(); App.mountNav('input');
  var kelas = $('#kelas'), tgl = $('#tanggal'), daftar = $('#daftar'), ringkas = $('#ringkas');
  var LABEL = { hadir: 'Hadir', izin: 'Izin', sakit: 'Sakit' };
  var d = new Date(); tgl.value = new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  App.fillKelas(kelas);

  function render() {
    var mhs = AbsensiAPI.getMahasiswa(kelas.value), tersimpan = AbsensiAPI.getAbsensi(kelas.value, tgl.value);
    $('#status-simpan').textContent = Object.keys(tersimpan).length ? 'Absensi tanggal ini sudah tersimpan, perubahan akan menimpanya.' : 'Belum ada absensi untuk tanggal ini. Semua mahasiswa diawali Hadir.';
    daftar.innerHTML = mhs.map(function (m) {
      var cur = tersimpan[m.nim] || 'hadir';
      return '<li class="baris"><div><span class="nm">' + esc(m.nama) + '</span><span class="nim">' + esc(m.nim) + '</span></div>' +
        '<div class="seg" role="radiogroup" aria-label="Status ' + esc(m.nama) + '">' + AbsensiAPI.STATUS.map(function (s) {
          return '<label><input type="radio" name="s-' + esc(m.nim) + '" value="' + s + '"' + (s === cur ? ' checked' : '') + '><span class="' + s + '">' + LABEL[s] + '</span></label>';
        }).join('') + '</div></li>';
    }).join('');
    hitung();
  }
  function ambil() {
    var data = {};
    daftar.querySelectorAll('input:checked').forEach(function (i) { data[i.name.slice(2)] = i.value; });
    return data;
  }
  function hitung() {
    var c = { hadir: 0, izin: 0, sakit: 0 }, data = ambil();
    Object.keys(data).forEach(function (n) { c[data[n]]++; });
    ringkas.innerHTML = AbsensiAPI.STATUS.map(function (s) { return '<span class="chip ' + s + '">' + LABEL[s] + ' ' + c[s] + '</span>'; }).join('');
  }
  kelas.onchange = tgl.onchange = render;
  daftar.addEventListener('change', hitung);
  $('#form-absen').addEventListener('submit', function (e) {
    e.preventDefault();
    var r = AbsensiAPI.simpanAbsensi(kelas.value, tgl.value, ambil());
    if (r.ok) { App.toast('Absensi tersimpan untuk ' + r.jumlah + ' mahasiswa.'); render(); } else App.toast(r.error, true);
  });
  render();
})();
