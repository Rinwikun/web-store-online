/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : models/AdminSettings.js
 * Description : Admin Settings Model
 * Architecture: Enterprise Model Pattern
 * ----------------------------------------------------------------------
 */

import mongoose from "mongoose";

const { Schema } = mongoose;

const AdminSettingsSchema = new Schema(
    {
        type: {
            type: String,
            required: true,
            unique: true,
            enum: ["secretKey", "encodingFormula", "language"],
            index: true
        },
        data: {
            type: Schema.Types.Mixed,
            required: true,
            default: {}
        },
        updatedBy: {
            type: String,
            default: null
        }
    },
    {
        timestamps: true
    }
);

const AdminSettings = mongoose.model("AdminSettings", AdminSettingsSchema);

export default AdminSettings;