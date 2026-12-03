
/**
 * SISTEM ABSENSI MAHASISWA
 * Backend 1 - Anggota 2
 * Modul: Input Absensi
 */

const Attendance = (() => {

    const STORAGE_KEY = "absensi_data";

    // Mengambil seluruh data absensi
    function getAll() {
        return JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "[]"
        );
    }

    // Menyimpan data absensi
    function save(data) {

        const {
            nim,
            nama,
            kelas,
            mataKuliah,
            tanggal,
            status
        } = data;

        // Validasi data
        if (
            !nim || !nama || !kelas ||
            !mataKuliah || !tanggal || !status
        ) {
            return {
                success: false,
                message: "Semua data wajib diisi."
            };
        }

        // Validasi status
        const statusValid = ["Hadir", "Izin", "Sakit"];

        if (!statusValid.includes(status)) {
            return {
                success: false,
                message: "Status absensi tidak valid."
            };
        }

        const absensi = getAll();

        // Mencegah absensi ganda
        const sudahAda = absensi.some(item =>
            item.nim === nim.trim() &&
            item.mataKuliah === mataKuliah &&
            item.tanggal === tanggal
        );

        if (sudahAda) {
            return {
                success: false,
                message: "Absensi mahasiswa pada mata kuliah dan tanggal tersebut sudah ada."
            };
        }

        // Membuat data baru
        const dataBaru = {
            id: Date.now(),
            nim: nim.trim(),
            nama: nama.trim(),
            kelas: kelas.trim(),
            mataKuliah: mataKuliah.trim(),
            tanggal: tanggal,
            status: status,
            createdAt: new Date().toISOString()
        };

        absensi.push(dataBaru);

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(absensi)
        );

        return {
            success: true,
            message: "Absensi berhasil disimpan.",
            data: dataBaru
        };
    }

    // Mengambil data berdasarkan NIM
    function getByNim(nim) {
        return getAll().filter(
            item => item.nim === nim
        );
    }

    // Menghapus data absensi
    function remove(id) {

        const absensi = getAll();

        const dataBaru = absensi.filter(
            item => item.id !== Number(id)
        );

        if (dataBaru.length === absensi.length) {
            return {
                success: false,
                message: "Data absensi tidak ditemukan."
            };
        }

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(dataBaru)
        );

        return {
            success: true,
            message: "Data absensi berhasil dihapus."
        };
    }

    return {
        getAll,
        save,
        getByNim,
        remove
    };

})();
