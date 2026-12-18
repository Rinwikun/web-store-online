/**
 * ------------------------------------------------------------
 * Web Store Online Backend
 * File       : schemas/MetadataSchema.js
 * Description: Reusable metadata schema.
 * Sprint     : 20
 * ------------------------------------------------------------
 */

import mongoose from "mongoose";

const MetadataSchema = new mongoose.Schema(
    {
        customFields: {
            type: Map,
            of: String,
            default: {}
        },
        tags: {
            type: [String],
            default: []
        }
    },
    {
        _id: false
    }
);

export default MetadataSchema;
