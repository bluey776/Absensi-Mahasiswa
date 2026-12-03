
(function () {
  App.requireLogin();
  App.mountNav('rekap');

  var kelas = $('#kelas');
  var body = $('#isi');

  App.fillKelas(kelas);

  function render() {
    var rows = AbsensiAPI.getRekap(kelas.value);
    var p = rows.length ? rows[0].pertemuan : 0;

    $('#info').textContent = p
      ? p + ' pertemuan tercatat. Merah berarti kehadiran di bawah 75%.'
      : 'Belum ada absensi tercatat untuk kelas ini.';

    $('#kosong').hidden = !!p;
    $('#tabel').hidden = !p;

    body.innerHTML = rows.map(function (r) {
      return '<tr><td>' + esc(r.nim) +
        '</td><th scope="row">' + esc(r.nama) +
        '</th><td class="n">' + r.hadir +
        '</td><td class="n">' + r.izin +
        '</td><td class="n">' + r.sakit +
        '</td><td><div class="pct' +
        (r.persen < 75 ? ' low' : '') +
        '"><span class="track"><i style="width:' +
        r.persen + '%"></i></span><b>' +
        r.persen + '%</b></div></td></tr>';
    }).join('');
  }

  kelas.onchange = render;
  render();
})();
