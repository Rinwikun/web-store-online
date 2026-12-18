/**
 * ------------------------------------------------------------
 * Web Store Online Backend
 * File       : schemas/GallerySchema.js
 * Description: Reusable gallery image schema.
 * Sprint     : 20
 * ------------------------------------------------------------
 */

import mongoose from "mongoose";

const GallerySchema = new mongoose.Schema(
    {
        imageUrl: {
            type: String,
            required: true,
            trim: true
        },

        alt: {
            type: String,
            default: "",
            trim: true
        },

        sortOrder: {
            type: Number,
            default: 0,
            min: 0
        }
    },
    {
        _id: false
    }
);

export default GallerySchema;