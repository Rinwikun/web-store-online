/**
 * ------------------------------------------------------------
 * Web Store Online Backend
 * File       : schemas/SeoSchema.js
 * Description: SEO metadata schema.
 * Sprint     : 20
 * ------------------------------------------------------------
 */

import mongoose from "mongoose";

const SeoSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            default: "",
            trim: true
        },

        description: {
            type: String,
            default: "",
            trim: true
        },

        keywords: {
            type: [String],
            default: []
        }
    },
    {
        _id: false
    }
);

export default SeoSchema;