import { ProductService } from "../../services/product-service.js";
import { renderStatistics } from "../components/statistics.js";
import { renderDatabaseHealth } from "../components/database-health.js";
import { Debug } from "../../core/debug.js";

export async function refreshDashboard(catalogProducts = []) {
    const products = Array.isArray(catalogProducts) ? catalogProducts : [];
    let healthData = {};

    try {
        const result = await ProductService.getDatabaseHealth();
        healthData = result?.data || {};
        Debug.success("Dashboard Health Loaded", healthData);
    } catch (error) {
        Debug.error("Dashboard Health Failed", error);
    }

    renderStatistics(healthData, products);
    renderDatabaseHealth(healthData, products);
    return healthData;
}
