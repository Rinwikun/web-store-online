import { PATHS } from '../constants/pathserver.js';

/**
 * Handles authentication and admin profile operations.
 */
export class AuthService {
    /**
     * Get the current logged-in admin's profile.
     * Uses credentials to automatically send the JWT cookie.
     */
    static async getProfile() {
        const endpoint = `${PATHS.API_BASE_URL}/admin/profile`;
        
        const adminData = JSON.parse(localStorage.getItem('adminData') || sessionStorage.getItem('adminData') || '{}');
        const token = adminData.token || '';

        const response = await fetch(endpoint, {
            method: 'GET',
            credentials: 'include',
            headers: {
                'Accept': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Gagal mengambil data profil');
        }
        
        return data.data;
    }

    /**
     * Update the admin's profile.
     * @param {Object} profileData - { email, username, password (optional) }
     */
    static async updateProfile(profileData) {
        const endpoint = `${PATHS.API_BASE_URL}/admin/profile`;
        
        const adminData = JSON.parse(localStorage.getItem('adminData') || sessionStorage.getItem('adminData') || '{}');
        const token = adminData.token || '';

        const response = await fetch(endpoint, {
            method: 'PUT',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(profileData)
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Gagal menyimpan data profil');
        }
        
        return data;
    }
}
