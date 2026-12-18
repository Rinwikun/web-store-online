/**
 * ------------------------------------------------------------
 * Web Store Online Backend
 * File       : schemas/SecretKeySchema.js
 * Description: Secret key metadata schema.
 * Sprint     : 20
 * ------------------------------------------------------------
 */

import mongoose from "mongoose";

const SecretKeySchema = new mongoose.Schema(
    {
        encoded: {
            type: String,
            default: ""
        },

        algorithm: {
            type: String,
            default: "WSO-V1"
        },

        version: {
            type: Number,
            default: 1
        }
    },
    {
        _id: false
    }
);

export default SecretKeySchema;