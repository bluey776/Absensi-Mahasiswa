/**
 * SISTEM ABSENSI MAHASISWA
 * Backend 1 - Anggota 2
 * Modul: Authentication / Login
 */

const Auth = (() => {
    const STORAGE_KEY = "absensi_users";
    const SESSION_KEY = "absensi_session";

    // Membuat akun awal untuk pengujian
    function initialize() {
        if (!localStorage.getItem(STORAGE_KEY)) {
            const users = [
                {
                    id: 1,
                    username: "admin",
                    password: "admin123",
                    nama: "Administrator"
                }
            ];

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(users)
            );
        }
    }

    // Fungsi login
    function login(username, password) {
        initialize();

        if (!username || !password) {
            return {
                success: false,
                message: "Username dan password wajib diisi."
            };
        }

        const users = JSON.parse(
            localStorage.getItem(STORAGE_KEY)
        );

        const user = users.find(item =>
            item.username === username.trim() &&
            item.password === password
        );

        if (!user) {
            return {
                success: false,
                message: "Username atau password salah."
            };
        }

        const session = {
            id: user.id,
            username: user.username,
            nama: user.nama,
            loginAt: new Date().toISOString()
        };

        localStorage.setItem(
            SESSION_KEY,
            JSON.stringify(session)
        );

        return {
            success: true,
            message: "Login berhasil.",
            user: session
        };
    }

    // Mengambil pengguna yang sedang login
    function getCurrentUser() {
        const session = localStorage.getItem(SESSION_KEY);

        return session ? JSON.parse(session) : null;
    }

    // Memeriksa status login
    function isLoggedIn() {
        return getCurrentUser() !== null;
    }

    // Fungsi logout
    function logout() {
        localStorage.removeItem(SESSION_KEY);

        return {
            success: true,
            message: "Logout berhasil."
        };
    }

    initialize();

    return {
        login,
        logout,
        getCurrentUser,
        isLoggedIn
    };
})();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Auth;
}