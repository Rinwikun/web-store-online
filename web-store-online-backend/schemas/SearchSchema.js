/**
 * ------------------------------------------------------------
 * Web Store Online Backend
 * File       : schemas/SearchSchema.js
 * Description: Reusable search configuration schema.
 * Sprint     : 20
 * ------------------------------------------------------------
 */

import mongoose from "mongoose";

const SearchSchema = new mongoose.Schema(
    {
        keywords: {
            type: [String],
            default: []
        },
        searchIndexBoost: {
            type: Number,
            default: 1
        }
    },
    {
        _id: false
    }
);

export default SearchSchema;
