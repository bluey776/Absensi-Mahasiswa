// Mock localStorage untuk lingkungan Node.js (Jest)
const localStorageMock = (() => {
  let store = {};
  return {
    getItem: (key) => (Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null),
    setItem: (key, value) => { store[key] = String(value); },
    removeItem: (key) => { delete store[key]; },
    clear: () => { store = {}; }
  };
})();
global.localStorage = localStorageMock;

const Auth = require('../src/js/auth.js');
const Attendance = require('../src/js/attendance.js');
const MasterData = require('../src/js/masterData.js');
const RekapAbsensi = require('../src/js/rekapAbsensi.js');
const { createAPI } = require('../src/js/api.js');

beforeEach(() => {
  localStorage.clear();
});

describe('Auth (Login & Sesi)', () => {
  test('login berhasil dengan akun default admin / admin123', () => {
    const res = Auth.login('admin', 'admin123');
    expect(res.success).toBe(true);
    expect(res.user.username).toBe('admin');
    expect(Auth.isLoggedIn()).toBe(true);
  });

  test('login ditolak jika password salah', () => {
    const res = Auth.login('admin', 'salah');
    expect(res.success).toBe(false);
    expect(Auth.isLoggedIn()).toBe(false);
  });

  test('login ditolak jika username atau password kosong', () => {
    const res = Auth.login('', '');
    expect(res.success).toBe(false);
  });

  test('logout menghapus sesi pengguna', () => {
    Auth.login('admin', 'admin123');
    expect(Auth.isLoggedIn()).toBe(true);
    Auth.logout();
    expect(Auth.isLoggedIn()).toBe(false);
    expect(Auth.getCurrentUser()).toBeNull();
  });
});

describe('Attendance (Simpan, Duplikat, Hapus)', () => {
  test('absensi valid berhasil disimpan', () => {
    const res = Attendance.save({
      nim: 'F5212520040',
      nama: 'Aulia Rahmah',
      kelas: 'A',
      mataKuliah: 'Rekayasa Perangkat Lunak',
      tanggal: '2026-12-01',
      status: 'Hadir'
    });
    expect(res.success).toBe(true);
    expect(Attendance.getAll().length).toBe(1);
  });

  test('data kosong ditolak', () => {
    const res = Attendance.save({
      nim: 'F5212520040',
      nama: '',
      kelas: 'A',
      mataKuliah: 'Rekayasa Perangkat Lunak',
      tanggal: '2026-12-01',
      status: 'Hadir'
    });
    expect(res.success).toBe(false);
    expect(Attendance.getAll().length).toBe(0);
  });

  test('status tidak valid ditolak', () => {
    const res = Attendance.save({
      nim: 'F5212520040',
      nama: 'Aulia Rahmah',
      kelas: 'A',
      mataKuliah: 'Rekayasa Perangkat Lunak',
      tanggal: '2026-12-01',
      status: 'Bolos'
    });
    expect(res.success).toBe(false);
  });

  test('absensi ganda pada NIM, mata kuliah, dan tanggal yang sama ditolak', () => {
    const payload = {
      nim: 'F5212520040',
      nama: 'Aulia Rahmah',
      kelas: 'A',
      mataKuliah: 'Rekayasa Perangkat Lunak',
      tanggal: '2026-12-01',
      status: 'Hadir'
    };
    Attendance.save(payload);
    const kedua = Attendance.save(payload);
    expect(kedua.success).toBe(false);
    expect(Attendance.getAll().length).toBe(1);
  });

  test('hapus absensi berdasarkan ID berhasil', () => {
    const saved = Attendance.save({
      nim: 'F5212520040',
      nama: 'Aulia Rahmah',
      kelas: 'A',
      mataKuliah: 'Rekayasa Perangkat Lunak',
      tanggal: '2026-12-01',
      status: 'Izin'
    });
    const del = Attendance.remove(saved.data.id);
    expect(del.success).toBe(true);
    expect(Attendance.getAll().length).toBe(0);
  });

  // --- Tes kasus bug yang ditemukan ---
  test('BUG-1: input spasi saja pada Attendance.save harus ditolak', () => {
    const res = Attendance.save({
      nim: '   ',
      nama: '   ',
      kelas: 'A',
      mataKuliah: 'Rekayasa Perangkat Lunak',
      tanggal: '2026-12-01',
      status: 'Hadir'
    });
    expect(res.success).toBe(false);
    expect(Attendance.getAll().length).toBe(0);
  });

  test('BUG-2: absensi ganda dengan spasi di mataKuliah harus ditolak', () => {
    Attendance.save({
      nim: 'F5212520040',
      nama: 'Aulia Rahmah',
      kelas: 'A',
      mataKuliah: 'Basis Data',
      tanggal: '2026-12-01',
      status: 'Hadir'
    });
    const kedua = Attendance.save({
      nim: 'F5212520040',
      nama: 'Aulia Rahmah',
      kelas: 'A',
      mataKuliah: 'Basis Data ',
      tanggal: '2026-12-01',
      status: 'Hadir'
    });
    expect(kedua.success).toBe(false);
    expect(Attendance.getAll().length).toBe(1);
  });
});

describe('MasterData (Mahasiswa & Kelas)', () => {
  test('tambah mahasiswa valid dan cegah NIM duplikat', () => {
    const r1 = MasterData.addMahasiswa({ nim: 'F5212520040', nama: 'Aulia Rahmah', kelas: 'A' });
    const r2 = MasterData.addMahasiswa({ nim: 'F5212520040', nama: 'Aulia Lain', kelas: 'A' });
    expect(r1.success).toBe(true);
    expect(r2.success).toBe(false);
    expect(MasterData.getAllMahasiswa().length).toBe(1);
  });

  test('BUG-3: getMahasiswaByKelas dengan parameter kosong/undefined tidak error', () => {
    MasterData.addMahasiswa({ nim: 'F5212520040', nama: 'Aulia Rahmah', kelas: 'A' });
    expect(() => MasterData.getMahasiswaByKelas()).not.toThrow();
    expect(MasterData.getMahasiswaByKelas()).toEqual([]);
  });
});

describe('RekapAbsensi & AbsensiAPI', () => {
  test('menghitung rekap hadir, izin, sakit, dan persentase kehadiran', () => {
    MasterData.addMahasiswa({ nim: 'F5212520040', nama: 'Aulia Rahmah', kelas: 'A' });
    Attendance.save({
      nim: 'F5212520040', nama: 'Aulia Rahmah', kelas: 'A',
      mataKuliah: 'Rekayasa Perangkat Lunak', tanggal: '2026-12-01', status: 'Hadir'
    });
    Attendance.save({
      nim: 'F5212520040', nama: 'Aulia Rahmah', kelas: 'A',
      mataKuliah: 'Rekayasa Perangkat Lunak', tanggal: '2026-12-02', status: 'Sakit'
    });

    const rekap = RekapAbsensi.getRekap({ kelas: 'A' });
    expect(rekap.length).toBe(1);
    expect(rekap[0].hadir).toBe(1);
    expect(rekap[0].sakit).toBe(1);
    expect(rekap[0].izin).toBe(0);
    expect(rekap[0].totalPertemuan).toBe(2);
    expect(rekap[0].persentaseHadir).toBe(50);
  });

  test('AbsensiAPI.simpanAbsensi menolak tanggal tidak valid', () => {
    const api = createAPI(Auth, Attendance, MasterData, RekapAbsensi);
    const res = api.simpanAbsensi('RPL-A', '01-12-2026', { F5212520040: 'hadir' });
    expect(res.ok).toBe(false);
  });
});