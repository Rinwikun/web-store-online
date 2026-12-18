/**
 * ------------------------------------------------------------
 * Web Store Online Backend
 * File       : schemas/StatisticsSchema.js
 * Description: Reusable product statistics schema.
 * Sprint     : 20
 * ------------------------------------------------------------
 */

import mongoose from "mongoose";

const StatisticsSchema = new mongoose.Schema(
    {
        viewsCount: {
            type: Number,
            default: 0,
            min: 0
        },
        salesCount: {
            type: Number,
            default: 0,
            min: 0
        },
        ratingAverage: {
            type: Number,
            default: 0,
            min: 0,
            max: 5
        },
        ratingCount: {
            type: Number,
            default: 0,
            min: 0
        }
    },
    {
        _id: false
    }
);

export default StatisticsSchema;
