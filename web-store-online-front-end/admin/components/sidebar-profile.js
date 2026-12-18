function getStoredAdmin() {
    const raw = localStorage.getItem("adminData") || sessionStorage.getItem("adminData");
    if (!raw) return null;
    try { return JSON.parse(raw); } catch { return null; }
}

function renderSidebarProfile(admin) {
    // Jika belum ada sesi, tampilkan placeholder netral (auth-guard akan redirect ke login)
    const username = (admin && admin.username) || "Administrator";
    const email = (admin && admin.email) || "-";
    const initials = username.trim().slice(0, 2).toUpperCase() || "AD";
    document.querySelectorAll("[data-admin-avatar]").forEach((element) => { element.textContent = initials; });
    document.querySelectorAll("[data-admin-username]").forEach((element) => { element.textContent = username; });
    document.querySelectorAll("[data-admin-email]").forEach((element) => { element.textContent = email; });

    // Fallback jika elemen masih menggunakan id (misal admin.html)
    const avatarEl = document.getElementById("sidebar-avatar");
    if (avatarEl) avatarEl.textContent = initials;
    const userEl = document.getElementById("sidebar-username");
    if (userEl) userEl.textContent = username;
    const emailEl = document.getElementById("sidebar-email");
    if (emailEl) emailEl.textContent = email;
}

document.addEventListener("DOMContentLoaded", () => renderSidebarProfile(getStoredAdmin()));
