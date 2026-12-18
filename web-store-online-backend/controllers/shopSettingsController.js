/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : controllers/shopSettingsController.js
 * Description : Shop Settings Controller (singleton config)
 * ----------------------------------------------------------------------
 *
 * Endpoints:
 *   GET    /api/admin/shop-settings     Get shop settings
 *   PUT    /api/admin/shop-settings     Update shop settings
 * ----------------------------------------------------------------------
 */

import ShopSettings from "../models/ShopSettings.js";

// ── helpers ───────────────────────────────────────────────────────────────────

const ok = (res, data, message = "OK", status = 200) =>
    res.status(status).json({ success: true, message, data });

const fail = (res, message, status = 400) =>
    res.status(status).json({ success: false, message });

// ── get ───────────────────────────────────────────────────────────────────────

export async function get(req, res, next) {
    try {
        const settings = await ShopSettings.getSingleton().lean();
        return ok(res, settings);
    } catch (err) {
        next(err);
    }
}

// ── update ────────────────────────────────────────────────────────────────────

export async function update(req, res, next) {
    try {
        const { shopName, waNumber, address, bankName, accountNumber, accountHolder, isActive } = req.body;

        const updateData = {};
        if (shopName !== undefined)     updateData.shopName = shopName.trim() || "WEB STORE ONLINE";
        if (waNumber !== undefined)     updateData.waNumber = waNumber.trim();
        if (address !== undefined)      updateData.address = address.trim();
        if (bankName !== undefined)     updateData.bankName = bankName.trim();
        if (accountNumber !== undefined) updateData.accountNumber = accountNumber.trim();
        if (accountHolder !== undefined) updateData.accountHolder = accountHolder.trim();
        if (isActive !== undefined)     updateData.isActive = Boolean(isActive);

        const settings = await ShopSettings.getSingleton();
        Object.assign(settings, updateData);
        await settings.save();

        return ok(res, settings, "Pengaturan toko berhasil disimpan.");
    } catch (err) {
        next(err);
    }
}
