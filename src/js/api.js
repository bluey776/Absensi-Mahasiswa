/* Adapter shared by the UI and the member modules. */
(function (root) {
  var STATUS = ['hadir', 'izin', 'sakit'];
  var LABEL = { hadir: 'Hadir', izin: 'Izin', sakit: 'Sakit' };
  var MASTER_SEED_KEY = 'absensi_masterdata_seeded_v1';
  var KELAS_AWAL = [
    { kodeMk: 'RPL', namaKelas: 'A', mataKuliah: 'Rekayasa Perangkat Lunak' },
    { kodeMk: 'BD', namaKelas: 'B', mataKuliah: 'Basis Data' }
  ];
  var NAMA_AWAL = ['Aulia Rahmah', 'Bima Saputra', 'Citra Lestari', 'Dimas Pratama', 'Eka Wulandari',
                   'Fajar Nugraha', 'Gita Maharani', 'Hendra Kurniawan', 'Intan Permata', 'Joko Susilo'];

  function keyKelas(k) { return String(k.kodeMk) + '-' + String(k.namaKelas); }
  function gagal(error) { return { ok: false, error: error }; }

  function createAPI(auth, attendance, masterData, rekapAbsensi) {
    var memakaiMasterData = !!(masterData && masterData.getAllKelas && masterData.getAllMahasiswa);

    // Add the example data once on first use, while preserving existing user data.
    function siapkanDataAwal() {
      if (!memakaiMasterData || typeof localStorage === 'undefined' || localStorage.getItem(MASTER_SEED_KEY)) return;
      var kelasAda = masterData.getAllKelas();
      var mahasiswaAda = masterData.getAllMahasiswa();
      if (!kelasAda.length && !mahasiswaAda.length) {
        KELAS_AWAL.forEach(function (k) {
          masterData.addKelas({ kodeMk: k.kodeMk, namaKelas: k.namaKelas, mataKuliah: k.mataKuliah });
        });
        NAMA_AWAL.forEach(function (nama, i) {
          masterData.addMahasiswa({
            nim: 'F52125' + (20040 + i),
            nama: nama,
            kelas: i < 5 ? 'A' : 'B'
          });
        });
      }
      localStorage.setItem(MASTER_SEED_KEY, '1');
    }
    siapkanDataAwal();

    function listKelas() {
      if (!memakaiMasterData) return KELAS_AWAL.map(function (k) {
        return { id: keyKelas(k), kodeMk: k.kodeMk, kelas: k.namaKelas, mataKuliah: k.mataKuliah };
      });
      return masterData.getAllKelas().map(function (k) {
        return { id: keyKelas(k), kodeMk: k.kodeMk, kelas: k.namaKelas, mataKuliah: k.mataKuliah };
      });
    }
    function kelasById(id) {
      return listKelas().filter(function (k) { return k.id === id; })[0];
    }
    function mahasiswaUntuk(kelasId) {
      var k = kelasById(kelasId);
      if (!k) return [];
      if (!memakaiMasterData) {
        var contoh = [];
        NAMA_AWAL.forEach(function (nama, i) {
          if ((i < 5 ? 'A' : 'B') === k.kelas) contoh.push({ nim: 'F52125' + (20040 + i), nama: nama });
        });
        return contoh;
      }
      return masterData.getAllMahasiswa().filter(function (m) {
        return String(m.kelas).trim().toLowerCase() === String(k.kelas).trim().toLowerCase();
      }).map(function (m) { return { nim: m.nim, nama: m.nama }; });
    }
    function recordsOf(k, tanggal) {
      return attendance.getAll().filter(function (r) {
        return r.kelas === k.kelas && r.mataKuliah === k.mataKuliah && (!tanggal || r.tanggal === tanggal);
      });
    }
    function rekapDetail(k) {
      return rekapAbsensi && k
        ? rekapAbsensi.getRekap({ kelas: k.kelas, mataKuliah: k.mataKuliah })
        : [];
    }

    return {
      STATUS: STATUS,
      login: function (username, password) {
        var r = auth.login(username, password);
        return r.success ? { ok: true, user: r.user } : gagal(r.message);
      },
      logout: function () { auth.logout(); },
      currentUser: function () { return auth.isLoggedIn() ? auth.getCurrentUser() : null; },
      getKelas: function () {
        return listKelas().map(function (k) {
          return { id: k.id, nama: k.mataKuliah + ' ' + k.kelas };
        });
      },
      getMahasiswa: mahasiswaUntuk,
      getAbsensi: function (kelasId, tanggal) {
        var k = kelasById(kelasId), out = {};
        if (k) recordsOf(k, tanggal).forEach(function (r) { out[r.nim] = String(r.status).toLowerCase(); });
        return out;
      },
      simpanAbsensi: function (kelasId, tanggal, data) {
        var k = kelasById(kelasId);
        if (!k) return gagal('Kelas tidak ditemukan.');
        if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal || '')) return gagal('Tanggal tidak valid.');
        var mhs = mahasiswaUntuk(kelasId), ids = Object.keys(data || {});
        if (!ids.length) return gagal('Tidak ada data absensi untuk disimpan.');
        var nama = {}; mhs.forEach(function (m) { nama[m.nim] = m.nama; });
        for (var i = 0; i < ids.length; i++) {
          if (!nama[ids[i]] || STATUS.indexOf(data[ids[i]]) < 0) return gagal('Data absensi tidak valid.');
        }
        var lama = {}; recordsOf(k, tanggal).forEach(function (r) { lama[r.nim] = r; });
        for (var j = 0; j < ids.length; j++) {
          var nim = ids[j], baru = LABEL[data[nim]], ada = lama[nim];
          if (ada && ada.status === baru) continue;
          if (ada) {
            var del = attendance.remove(ada.id);
            if (!del.success) return gagal(del.message);
          }
          var res = attendance.save({ nim: nim, nama: nama[nim], kelas: k.kelas, mataKuliah: k.mataKuliah, tanggal: tanggal, status: baru });
          if (!res.success) return gagal(res.message);
        }
        return { ok: true, jumlah: ids.length };
      },
      getRekap: function (kelasId) {
        var k = kelasById(kelasId);
        if (!k) return [];
        var rec = recordsOf(k), tanggal = {}, jumlah = {};
        rec.forEach(function (r) { tanggal[r.tanggal] = 1; });
        rekapDetail(k).forEach(function (r) { jumlah[r.nim] = r; });
        var pertemuan = Object.keys(tanggal).length;
        return mahasiswaUntuk(kelasId).map(function (m) {
          var sumber = jumlah[m.nim], row = { nim: m.nim, nama: m.nama, hadir: 0, izin: 0, sakit: 0, pertemuan: pertemuan };
          if (sumber) {
            row.hadir = Number(sumber.hadir) || 0;
            row.izin = Number(sumber.izin) || 0;
            row.sakit = Number(sumber.sakit) || 0;
          } else {
            rec.forEach(function (r) { if (r.nim === m.nim) row[String(r.status).toLowerCase()]++; });
          }
          row.persen = pertemuan ? Math.round(row.hadir / pertemuan * 100) : 0;
          return row;
        });
      },
      // Extra member-module operations for future screens that need richer reports.
      getRekapDetail: function (kelasId) { return rekapDetail(kelasById(kelasId)); },
      getRingkasanTotal: function (kelasId) {
        var k = kelasById(kelasId);
        if (rekapAbsensi && k) return rekapAbsensi.getRingkasanTotal({ kelas: k.kelas, mataKuliah: k.mataKuliah });
        return this.getRekap(kelasId).reduce(function (acc, r) {
          acc.totalMahasiswa++;
          acc.totalHadir += r.hadir;
          acc.totalIzin += r.izin;
          acc.totalSakit += r.sakit;
          return acc;
        }, { totalMahasiswa: 0, totalHadir: 0, totalIzin: 0, totalSakit: 0 });
      },
      getRiwayatFiltered: function (filter) {
        filter = filter || {};
        var k = filter.kelasId ? kelasById(filter.kelasId) : null;
        if (filter.kelasId && !k) return [];
        if (rekapAbsensi) return rekapAbsensi.getRiwayatFiltered({
          nim: filter.nim,
          kelas: k ? k.kelas : filter.kelas,
          mataKuliah: k ? k.mataKuliah : filter.mataKuliah,
          tanggal: filter.tanggal
        });
        return attendance.getAll().filter(function (r) {
          return (!filter.nim || r.nim === filter.nim) &&
            (!k || (r.kelas === k.kelas && r.mataKuliah === k.mataKuliah)) &&
            (!filter.kelas || r.kelas === filter.kelas) &&
            (!filter.mataKuliah || r.mataKuliah === filter.mataKuliah) &&
            (!filter.tanggal || r.tanggal === filter.tanggal);
        });
      }
    };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { createAPI: createAPI };
  else root.AbsensiAPI = createAPI(Auth, Attendance, typeof MasterData !== 'undefined' ? MasterData : null,
    typeof RekapAbsensi !== 'undefined' ? RekapAbsensi : null);
})(typeof window !== 'undefined' ? window : this);
