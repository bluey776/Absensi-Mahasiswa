/**
 * SISTEM ABSENSI MAHASISWA
 * Backend 1 - Anggota 2
 * Modul: Input Absensi
 */

const Attendance = (() => {

    const STORAGE_KEY = "absensi_data";

    // PERBAIKAN (integrasi frontend): Date.now() saja bisa kembar jika beberapa data
    // disimpan dalam milidetik yang sama, sehingga remove(id) menghapus data lain.
    let lastId = 0;
    function nextId() {
        lastId = Math.max(Date.now(), lastId + 1);
        return lastId;
    }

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
            !String(nim || "").trim() || !String(nama || "").trim() || !String(kelas || "").trim() ||
            !String(mataKuliah || "").trim() || !String(tanggal || "").trim() || !String(status || "").trim()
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
            item.mataKuliah.toLowerCase() === mataKuliah.trim().toLowerCase() &&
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
            id: nextId(),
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

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Attendance;
}