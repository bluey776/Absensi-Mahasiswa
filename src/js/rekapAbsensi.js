/**
 * SISTEM ABSENSI MAHASISWA
 * Backend 2 - Anggota 3
 * Modul: Rekap Absensi Mahasiswa
 */

const RekapAbsensi = (() => {
    const ABSENSI_KEY = "absensi_data";
    const MAHASISWA_KEY = "absensi_mahasiswa";

    // Mengambil data absensi yang diinput lewat modul Attendance (Anggota 2)
    function _getRawAbsensi() {
        if (typeof Attendance !== "undefined") {
            return Attendance.getAll();
        }
        return JSON.parse(localStorage.getItem(ABSENSI_KEY) || "[]");
    }

    // Mengambil data mahasiswa dari modul MasterData
    function _getRawMahasiswa() {
        if (typeof MasterData !== "undefined") {
            return MasterData.getAllMahasiswa();
        }
        return JSON.parse(localStorage.getItem(MAHASISWA_KEY) || "[]");
    }

    /**
     * Menghitung rekap jumlah Hadir, Izin, Sakit, dan persentase kehadiran
     * Mendukung filter opsional: { kelas, mataKuliah, tanggal }
     */
    function getRekap(filter = {}) {
        const { kelas, mataKuliah, tanggal } = filter;
        let dataAbsensi = _getRawAbsensi();
        let dataMahasiswa = _getRawMahasiswa();

        // Filter data absensi sesuai parameter jika diisi
        if (kelas) {
            dataAbsensi = dataAbsensi.filter(
                item => item.kelas.toLowerCase() === kelas.trim().toLowerCase()
            );
            dataMahasiswa = dataMahasiswa.filter(
                mhs => mhs.kelas.toLowerCase() === kelas.trim().toLowerCase()
            );
        }

        if (mataKuliah) {
            dataAbsensi = dataAbsensi.filter(
                item => item.mataKuliah.toLowerCase() === mataKuliah.trim().toLowerCase()
            );
        }

        if (tanggal) {
            dataAbsensi = dataAbsensi.filter(
                item => item.tanggal === tanggal
            );
        }

        // Gabungkan daftar NIM dari master mahasiswa dan catatan absensi agar tidak ada data yang terlewat
        const mapMahasiswa = new Map();

        dataMahasiswa.forEach(mhs => {
            mapMahasiswa.set(mhs.nim, {
                nim: mhs.nim,
                nama: mhs.nama,
                kelas: mhs.kelas
            });
        });

        dataAbsensi.forEach(abs => {
            if (!mapMahasiswa.has(abs.nim)) {
                mapMahasiswa.set(abs.nim, {
                    nim: abs.nim,
                    nama: abs.nama,
                    kelas: abs.kelas
                });
            }
        });

        // Hitung akumulasi status per mahasiswa
        const hasilRekap = [];

        mapMahasiswa.forEach(mhs => {
            const catatanMhs = dataAbsensi.filter(abs => abs.nim === mhs.nim);

            const hadir = catatanMhs.filter(abs => abs.status === "Hadir").length;
            const izin = catatanMhs.filter(abs => abs.status === "Izin").length;
            const sakit = catatanMhs.filter(abs => abs.status === "Sakit").length;
            const totalPertemuan = hadir + izin + sakit;

            const persentaseHadir = totalPertemuan > 0
                ? Number(((hadir / totalPertemuan) * 100).toFixed(1))
                : 0;

            hasilRekap.push({
                nim: mhs.nim,
                nama: mhs.nama,
                kelas: mhs.kelas,
                hadir,
                izin,
                sakit,
                totalPertemuan,
                persentaseHadir
            });
        });

        return hasilRekap;
    }

    // Ringkasan total keseluruhan untuk kartu statistik dashboard
    function getRingkasanTotal(filter = {}) {
        const rekap = getRekap(filter);

        return rekap.reduce(
            (acc, item) => {
                acc.totalMahasiswa += 1;
                acc.totalHadir += item.hadir;
                acc.totalIzin += item.izin;
                acc.totalSakit += item.sakit;
                return acc;
            },
            {
                totalMahasiswa: 0,
                totalHadir: 0,
                totalIzin: 0,
                totalSakit: 0
            }
        );
    }

    // Riwayat detail log absensi dengan filter
    function getRiwayatFiltered(filter = {}) {
        const { nim, kelas, mataKuliah, tanggal } = filter;
        let dataAbsensi = _getRawAbsensi();

        if (nim) {
            dataAbsensi = dataAbsensi.filter(item => item.nim === nim.trim());
        }
        if (kelas) {
            dataAbsensi = dataAbsensi.filter(
                item => item.kelas.toLowerCase() === kelas.trim().toLowerCase()
            );
        }
        if (mataKuliah) {
            dataAbsensi = dataAbsensi.filter(
                item => item.mataKuliah.toLowerCase() === mataKuliah.trim().toLowerCase()
            );
        }
        if (tanggal) {
            dataAbsensi = dataAbsensi.filter(item => item.tanggal === tanggal);
        }

        return dataAbsensi;
    }

    return {
        getRekap,
        getRingkasanTotal,
        getRiwayatFiltered
    };
})();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = RekapAbsensi;
}