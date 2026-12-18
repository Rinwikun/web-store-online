/**
 * ------------------------------------------------------------
 * Web Store Online Backend
 * File       : schemas/FlagsSchema.js
 * Description: Reusable product flags schema.
 * Sprint     : 20
 * ------------------------------------------------------------
 */

import mongoose from "mongoose";

const FlagsSchema = new mongoose.Schema(
    {
        isNewProduct: {
            type: Boolean,
            default: false
        },
        isBestseller: {
            type: Boolean,
            default: false
        },
        isFeatured: {
            type: Boolean,
            default: false
        },
        isPreorder: {
            type: Boolean,
            default: false
        }
    },
    {
        _id: false
    }
);

export default FlagsSchema;
