/**
 * SISTEM ABSENSI MAHASISWA
 * Backend 2 - Anggota 3
 * Modul: Data Mahasiswa dan Kelas / Mata Kuliah
 */

const MasterData = (() => {
    const MAHASISWA_KEY = "absensi_mahasiswa";
    const KELAS_KEY = "absensi_kelas";

    // Make IDs unique when several records are created within the same millisecond.
    let lastId = 0;
    function nextId() {
        lastId = Math.max(Date.now(), lastId + 1);
        return lastId;
    }

    // ==========================================
    // BAGIAN 1: MANAJEMEN DATA MAHASISWA
    // ==========================================

    function getAllMahasiswa() {
        return JSON.parse(localStorage.getItem(MAHASISWA_KEY) || "[]");
    }

    function addMahasiswa(data) {
        const { nim, nama, kelas } = data;

        if (!nim || !nama || !kelas) {
            return {
                success: false,
                message: "NIM, nama, dan kelas wajib diisi."
            };
        }

        const listMahasiswa = getAllMahasiswa();
        const duplikat = listMahasiswa.some(
            mhs => mhs.nim === nim.trim()
        );

        if (duplikat) {
            return {
                success: false,
                message: "Mahasiswa dengan NIM tersebut sudah terdaftar."
            };
        }

        const mahasiswaBaru = {
            id: nextId(),
            nim: nim.trim(),
            nama: nama.trim(),
            kelas: kelas.trim(),
            createdAt: new Date().toISOString()
        };

        listMahasiswa.push(mahasiswaBaru);
        localStorage.setItem(MAHASISWA_KEY, JSON.stringify(listMahasiswa));

        return {
            success: true,
            message: "Data mahasiswa berhasil ditambahkan.",
            data: mahasiswaBaru
        };
    }

    function updateMahasiswa(id, dataBaru) {
        const { nim, nama, kelas } = dataBaru;

        if (!nim || !nama || !kelas) {
            return {
                success: false,
                message: "NIM, nama, dan kelas wajib diisi."
            };
        }

        const listMahasiswa = getAllMahasiswa();
        const index = listMahasiswa.findIndex(mhs => mhs.id === Number(id));

        if (index === -1) {
            return {
                success: false,
                message: "Data mahasiswa tidak ditemukan."
            };
        }

        // Cek duplikat NIM pada data selain dirinya sendiri
        const duplikat = listMahasiswa.some(
            mhs => mhs.nim === nim.trim() && mhs.id !== Number(id)
        );

        if (duplikat) {
            return {
                success: false,
                message: "NIM sudah digunakan oleh mahasiswa lain."
            };
        }

        listMahasiswa[index] = {
            ...listMahasiswa[index],
            nim: nim.trim(),
            nama: nama.trim(),
            kelas: kelas.trim(),
            updatedAt: new Date().toISOString()
        };

        localStorage.setItem(MAHASISWA_KEY, JSON.stringify(listMahasiswa));

        return {
            success: true,
            message: "Data mahasiswa berhasil diperbarui.",
            data: listMahasiswa[index]
        };
    }

    function removeMahasiswa(id) {
        const listMahasiswa = getAllMahasiswa();
        const hasilFilter = listMahasiswa.filter(mhs => mhs.id !== Number(id));

        if (hasilFilter.length === listMahasiswa.length) {
            return {
                success: false,
                message: "Data mahasiswa tidak ditemukan."
            };
        }

        localStorage.setItem(MAHASISWA_KEY, JSON.stringify(hasilFilter));

        return {
            success: true,
            message: "Data mahasiswa berhasil dihapus."
        };
    }

    function getMahasiswaByKelas(kelas) {
        const target = String(kelas || "").trim().toLowerCase();
        if (!target) return [];
        return getAllMahasiswa().filter(
            mhs => mhs.kelas.toLowerCase() === target
        );
    }

    // ==========================================
    // BAGIAN 2: MANAJEMEN DATA KELAS / MATA KULIAH
    // ==========================================

    function getAllKelas() {
        return JSON.parse(localStorage.getItem(KELAS_KEY) || "[]");
    }

    function addKelas(data) {
        const { kodeMk, namaKelas, mataKuliah, dosen } = data;

        if (!kodeMk || !namaKelas || !mataKuliah) {
            return {
                success: false,
                message: "Kode mata kuliah, nama kelas, dan mata kuliah wajib diisi."
            };
        }

        const listKelas = getAllKelas();
        const duplikat = listKelas.some(
            kls =>
                kls.kodeMk.toLowerCase() === kodeMk.trim().toLowerCase() &&
                kls.namaKelas.toLowerCase() === namaKelas.trim().toLowerCase()
        );

        if (duplikat) {
            return {
                success: false,
                message: "Kelas dengan kode mata kuliah tersebut sudah ada."
            };
        }

        const kelasBaru = {
            id: nextId(),
            kodeMk: kodeMk.trim(),
            namaKelas: namaKelas.trim(),
            mataKuliah: mataKuliah.trim(),
            dosen: dosen ? dosen.trim() : "-",
            createdAt: new Date().toISOString()
        };

        listKelas.push(kelasBaru);
        localStorage.setItem(KELAS_KEY, JSON.stringify(listKelas));

        return {
            success: true,
            message: "Data kelas dan mata kuliah berhasil ditambahkan.",
            data: kelasBaru
        };
    }

    function removeKelas(id) {
        const listKelas = getAllKelas();
        const hasilFilter = listKelas.filter(kls => kls.id !== Number(id));

        if (hasilFilter.length === listKelas.length) {
            return {
                success: false,
                message: "Data kelas tidak ditemukan."
            };
        }

        localStorage.setItem(KELAS_KEY, JSON.stringify(hasilFilter));

        return {
            success: true,
            message: "Data kelas berhasil dihapus."
        };
    }

    return {
        // Mahasiswa
        getAllMahasiswa,
        addMahasiswa,
        updateMahasiswa,
        removeMahasiswa,
        getMahasiswaByKelas,
        // Kelas & Mata Kuliah
        getAllKelas,
        addKelas,
        removeKelas
    };
})();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = MasterData;
}