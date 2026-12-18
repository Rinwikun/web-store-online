/**
 * ------------------------------------------------------------
 * Web Store Online Backend
 * File       : schemas/SpecificationSchema.js
 * Description: Reusable product specification schema.
 * Sprint     : 20
 * ------------------------------------------------------------
 */

import mongoose from "mongoose";

const SpecificationSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        value: {
            type: String,
            required: true,
            trim: true
        },

        unit: {
            type: String,
            default: "",
            trim: true
        }
    },
    {
        _id: false
    }
);

export default SpecificationSchema;