import { eventBus } from '../core/event-bus.js';
import { EVENTS } from '../core/events.js';

/**
 * Auto-refresh utility for admin pages
 * Monitors data changes and automatically refreshes page content
 */

class AutoRefreshManager {
    constructor() {
        this.refreshIntervals = new Map();
        this.lastDataTimestamps = new Map();
        this.isPolling = false;
        this.pollInterval = 5000; // 5 seconds default
        this.currentPage = null;
    }

    /**
     * Initialize auto-refresh for the current page
     * @param {string} pageType - Type of page (products, orders, categories, users, etc.)
     * @param {Function} refreshCallback - Function to call when refresh is needed
     * @param {Object} options - Configuration options
     */
    initialize(pageType, refreshCallback, options = {}) {
        this.currentPage = pageType;
        this.refreshCallback = refreshCallback;
        this.pollInterval = options.pollInterval || 5000;
        this.enabled = options.enabled !== false; // Default to true

        if (!this.enabled) {
            console.log('[AutoRefresh] Disabled for page:', pageType);
            return;
        }

        console.log('[AutoRefresh] Initialized for page:', pageType);

        // Set up event listeners for data changes
        this.setupEventListeners();

        // Start polling for data changes
        this.startPolling();

        // Store initial data timestamp
        this.updateDataTimestamp(pageType);
    }

    /**
     * Set up event listeners for data change events
     */
    setupEventListeners() {
        // Product-related events
        eventBus.on(EVENTS.PRODUCT_CREATED, () => this.triggerRefresh('products'));
        eventBus.on(EVENTS.PRODUCT_UPDATED, () => this.triggerRefresh('products'));
        eventBus.on(EVENTS.PRODUCT_DELETED, () => this.triggerRefresh('products'));

        // Category-related events
        eventBus.on(EVENTS.CATEGORY_CREATED, () => this.triggerRefresh('categories'));
        eventBus.on(EVENTS.CATEGORY_UPDATED, () => this.triggerRefresh('categories'));
        eventBus.on(EVENTS.CATEGORY_DELETED, () => this.triggerRefresh('categories'));

        // Order-related events
        eventBus.on(EVENTS.ORDER_CREATED, () => this.triggerRefresh('orders'));
        eventBus.on(EVENTS.ORDER_UPDATED, () => this.triggerRefresh('orders'));
        eventBus.on(EVENTS.ORDER_STATUS_CHANGED, () => this.triggerRefresh('orders'));

        // User-related events
        eventBus.on(EVENTS.USER_CREATED, () => this.triggerRefresh('users'));
        eventBus.on(EVENTS.USER_UPDATED, () => this.triggerRefresh('users'));
        eventBus.on(EVENTS.USER_DELETED, () => this.triggerRefresh('users'));

        // Settings-related events
        eventBus.on(EVENTS.SETTINGS_CHANGED, () => this.triggerRefresh('settings'));
        eventBus.on(EVENTS.LANGUAGE_CHANGED, () => this.triggerRefresh('language'));
        eventBus.on(EVENTS.ADMIN_SETTINGS_CHANGED, () => this.triggerRefresh('admin-settings'));

        // General data refresh event
        eventBus.on(EVENTS.DATA_REFRESH_REQUIRED, (data) => {
            if (data && data.pageType === this.currentPage) {
                this.performRefresh();
            }
        });
    }

    /**
     * Start polling for data changes
     */
    startPolling() {
        if (this.isPolling) return;

        this.isPolling = true;
        this.poll();
    }

    /**
     * Poll for data changes
     */
    async poll() {
        if (!this.isPolling) return;

        try {
            const hasChanges = await this.checkForChanges();
            if (hasChanges) {
                this.performRefresh();
            }
        } catch (error) {
            console.error('[AutoRefresh] Error during polling:', error);
        }

        // Schedule next poll
        if (this.isPolling) {
            setTimeout(() => this.poll(), this.pollInterval);
        }
    }

    /**
     * Check for data changes by comparing timestamps
     */
    async checkForChanges() {
        // This is a simplified implementation
        // In a real application, you would check last modified timestamps from the API
        const currentTimestamp = Date.now();
        const lastTimestamp = this.lastDataTimestamps.get(this.currentPage) || 0;
        
        // Simulate data change detection
        // In production, this would make API calls to check for actual changes
        const timeSinceLastCheck = currentTimestamp - lastTimestamp;
        
        // For demo purposes, we'll consider it a change if more than 30 seconds have passed
        // In production, this should be based on actual API data
        return timeSinceLastCheck > 30000;
    }

    /**
     * Update data timestamp for a page type
     */
    updateDataTimestamp(pageType) {
        this.lastDataTimestamps.set(pageType, Date.now());
    }

    /**
     * Trigger refresh for a specific page type
     */
    triggerRefresh(pageType) {
        console.log('[AutoRefresh] Trigger refresh for:', pageType);
        
        if (pageType === this.currentPage || pageType === 'all') {
            this.performRefresh();
        }
    }

    /**
     * Perform the actual refresh
     */
    async performRefresh() {
        if (this.refreshCallback && typeof this.refreshCallback === 'function') {
            try {
                console.log('[AutoRefresh] Performing refresh for:', this.currentPage);
                await this.refreshCallback();
                this.updateDataTimestamp(this.currentPage);
            } catch (error) {
                console.error('[AutoRefresh] Error during refresh:', error);
            }
        }
    }

    /**
     * Stop polling for the current page
     */
    stop() {
        this.isPolling = false;
        console.log('[AutoRefresh] Stopped for page:', this.currentPage);
    }

    /**
     * Update poll interval
     */
    setPollInterval(interval) {
        this.pollInterval = interval;
        console.log('[AutoRefresh] Poll interval updated to:', interval);
    }

    /**
     * Enable/disable auto-refresh
     */
    setEnabled(enabled) {
        this.enabled = enabled;
        if (enabled) {
            this.startPolling();
        } else {
            this.stop();
        }
    }
}

// Global singleton instance
const autoRefreshManager = new AutoRefreshManager();

export default autoRefreshManager;