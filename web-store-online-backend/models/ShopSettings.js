/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : models/ShopSettings.js
 * Description : Shop Settings Domain Model (singleton config document)
 * ----------------------------------------------------------------------
 */

import mongoose from "mongoose";

const { Schema } = mongoose;

const ShopSettingsSchema = new Schema(
    {
        // Singleton key — ensures only one document exists
        singleton: {
            type: String,
            default: "SHOP_SETTINGS",
            unique: true,
            immutable: true,
        },

        shopName: {
            type: String,
            required: true,
            default: "WEB STORE ONLINE",
            trim: true,
        },

        waNumber: {
            type: String,
            default: "",
            trim: true,
        },

        address: {
            type: String,
            default: "",
            trim: true,
        },

        bankName: {
            type: String,
            default: "",
            trim: true,
        },

        accountNumber: {
            type: String,
            default: "",
            trim: true,
        },

        accountHolder: {
            type: String,
            default: "",
            trim: true,
        },

        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

// ── Statics ───────────────────────────────────────────────────────────────────
ShopSettingsSchema.statics.getSingleton = function () {
    return this.findOneAndUpdate(
        { singleton: "SHOP_SETTINGS" },
        { $setOnInsert: { singleton: "SHOP_SETTINGS" } },
        { new: true, upsert: true, setDefaultsOnInsert: true }
    );
};

const ShopSettings =
    mongoose.models.ShopSettings ||
    mongoose.model("ShopSettings", ShopSettingsSchema);

export default ShopSettings;
