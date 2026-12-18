import { PATHS } from '../constants/pathserver.js';
import { eventBus } from '../core/event-bus.js';
import { EVENTS } from '../core/events.js';

// Toast notification function
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    if (!toast) return;

    toast.textContent = message;
    toast.className = `fixed bottom-4 right-4 px-6 py-3 rounded-lg shadow-lg z-50 transition-all duration-300 ${
        type === 'success' ? 'bg-primary text-on-primary' : 'bg-error text-on-error'
    }`;
    toast.classList.remove('hidden');

    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}

// Navigation handling
function setupNavigation() {
    const navItems = {
        'nav-dashboard': '../admin/admin.html',
        'nav-product': '../productmanagement/manajemenproduk.html',
        'nav-order': '../listorder/order.html',
        'nav-category': '../category/kategori.html',
        'nav-user': '../userlist/userlist.html',
        'nav-shop-settings': '../shopsettings/settingsstore.html',
        'nav-master-data': '../masterdata/masterdata.html',
        'nav-admin-settings': './adminsettings.html'
    };

    Object.entries(navItems).forEach(([id, path]) => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('click', (e) => {
                e.preventDefault();
                window.location.href = path;
            });
        }
    });
}

// SecretKey form handling
function setupSecretKeyForm() {
    const form = document.getElementById('secretKeyForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = {
            encoded: document.getElementById('encodedSecretKey').value,
            algorithm: document.getElementById('algorithm').value,
            version: parseInt(document.getElementById('version').value)
        };

        try {
            const response = await fetch(`${PATHS.API_BASE_URL}/admin/settings/secretkey`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();
            
            if (response.ok) {
                showToast('SecretKey berhasil disimpan!', 'success');
                eventBus.emit(EVENTS.ADMIN_SETTINGS_CHANGED, { type: 'secretkey' });
            } else {
                showToast(result.message || 'Gagal menyimpan SecretKey', 'error');
            }
        } catch (error) {
            console.error('Error saving secret key:', error);
            showToast('Terjadi kesalahan saat menyimpan SecretKey', 'error');
        }
    });
}

// Encoding Formula form handling
function setupEncodingFormulaForm() {
    const form = document.getElementById('encodingFormulaForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const charMap = {};
        for (let i = 0; i <= 9; i++) {
            const charInput = document.getElementById(`char${i}`);
            if (charInput && charInput.value) {
                charMap[i.toString()] = charInput.value.toUpperCase();
            }
        }

        try {
            const response = await fetch(`${PATHS.API_BASE_URL}/admin/settings/encoding-formula`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ charMap })
            });

            const result = await response.json();
            
            if (response.ok) {
                showToast('Rumus encoding berhasil disimpan!', 'success');
                eventBus.emit(EVENTS.ADMIN_SETTINGS_CHANGED, { type: 'encoding-formula' });
            } else {
                showToast(result.message || 'Gagal menyimpan rumus encoding', 'error');
            }
        } catch (error) {
            console.error('Error saving encoding formula:', error);
            showToast('Terjadi kesalahan saat menyimpan rumus encoding', 'error');
        }
    });
}

// Language form handling
function setupLanguageForm() {
    const form = document.getElementById('languageForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const language = document.getElementById('languageSelect').value;

        try {
            const response = await fetch(`${PATHS.API_BASE_URL}/admin/settings/language`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ language })
            });

            const result = await response.json();
            
            if (response.ok) {
                showToast('Bahasa berhasil disimpan!', 'success');
                eventBus.emit(EVENTS.LANGUAGE_CHANGED, { language });
                // Save to localStorage for immediate effect
                localStorage.setItem('adminLanguage', language);
                // Reload page to apply language changes
                setTimeout(() => {
                    window.location.reload();
                }, 1000);
            } else {
                showToast(result.message || 'Gagal menyimpan bahasa', 'error');
            }
        } catch (error) {
            console.error('Error saving language:', error);
            showToast('Terjadi kesalahan saat menyimpan bahasa', 'error');
        }
    });

    // Load current language setting
    loadCurrentLanguage();
}

async function loadCurrentLanguage() {
    try {
        const response = await fetch(`${PATHS.API_BASE_URL}/admin/settings/language`, {
            method: 'GET',
            credentials: 'include',
            headers: {
                'Accept': 'application/json'
            }
        });

        const result = await response.json();
        
        if (response.ok && result.data) {
            const languageSelect = document.getElementById('languageSelect');
            if (languageSelect) {
                languageSelect.value = result.data.language || 'id';
            }
        }
    } catch (error) {
        console.error('Error loading language:', error);
    }
}

// Load current SecretKey settings
async function loadCurrentSecretKey() {
    try {
        const response = await fetch(`${PATHS.API_BASE_URL}/admin/settings/secretkey`, {
            method: 'GET',
            credentials: 'include',
            headers: {
                'Accept': 'application/json'
            }
        });

        const result = await response.json();
        
        if (response.ok && result.data) {
            const encodedInput = document.getElementById('encodedSecretKey');
            const algorithmInput = document.getElementById('algorithm');
            const versionInput = document.getElementById('version');
            
            if (encodedInput) encodedInput.value = result.data.encoded || 'NT^2';
            if (algorithmInput) algorithmInput.value = result.data.algorithm || 'WSO-V1';
            if (versionInput) versionInput.value = result.data.version || 1;
        }
    } catch (error) {
        console.error('Error loading secret key:', error);
    }
}

// Load current encoding formula
async function loadCurrentEncodingFormula() {
    try {
        const response = await fetch(`${PATHS.API_BASE_URL}/admin/settings/encoding-formula`, {
            method: 'GET',
            credentials: 'include',
            headers: {
                'Accept': 'application/json'
            }
        });

        const result = await response.json();
        
        if (response.ok && result.data) {
            const charMap = result.data.charMap || {};
            for (let i = 0; i <= 9; i++) {
                const charInput = document.getElementById(`char${i}`);
                if (charInput && charMap[i.toString()]) {
                    charInput.value = charMap[i.toString()];
                }
            }
        }
    } catch (error) {
        console.error('Error loading encoding formula:', error);
    }
}

// Initialize the page
function initialize() {
    setupNavigation();
    setupSecretKeyForm();
    setupEncodingFormulaForm();
    setupLanguageForm();
    loadCurrentSecretKey();
    loadCurrentEncodingFormula();
    
    // Load language strings
    if (typeof loadLanguageStrings === 'function') {
        loadLanguageStrings();
    }
}

// Wait for DOM to be ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize);
} else {
    initialize();
}