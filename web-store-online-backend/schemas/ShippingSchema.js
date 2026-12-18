/**
 * ------------------------------------------------------------
 * Web Store Online Backend
 * File       : schemas/ShippingSchema.js
 * Description: Product shipping information schema.
 * Sprint     : 20
 * ------------------------------------------------------------
 */

import mongoose from "mongoose";

const ShippingSchema = new mongoose.Schema(
    {
        weight: {
            type: Number,
            default: 0,
            min: 0
        },

        weightUnit: {
            type: String,
            default: "g"
        },

        length: {
            type: Number,
            default: 0,
            min: 0
        },

        width: {
            type: Number,
            default: 0,
            min: 0
        },

        height: {
            type: Number,
            default: 0,
            min: 0
        },

        dimensionUnit: {
            type: String,
            default: "cm"
        }
    },
    {
        _id: false
    }
);

export default ShippingSchema;