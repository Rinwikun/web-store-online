/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : models/MasterProduct.js
 * Description : Master Product Domain Model
 * Author      : Rinwikun Project
 * Architecture: Enterprise Repository Pattern
 * Sprint      : Sprint 20 - Task 20-04
 * ----------------------------------------------------------------------
 */

import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

// ======================================================
// Product Constants
// ======================================================

import ProductStatus from "../constants/product/ProductStatus.js";
import Visibility from "../constants/product/Visibility.js";
import Badge from "../constants/product/Badge.js";
import WeightUnit from "../constants/product/WeightUnit.js";
import DimensionUnit from "../constants/product/DimensionUnit.js";

// ======================================================
// Reusable Schemas
// ======================================================

import GallerySchema from "../schemas/GallerySchema.js";
import SpecificationSchema from "../schemas/SpecificationSchema.js";
import SecretKeySchema from "../schemas/SecretKeySchema.js";
import SeoSchema from "../schemas/SeoSchema.js";
import ShippingSchema from "../schemas/ShippingSchema.js";
import StatisticsSchema from "../schemas/StatisticsSchema.js";
import FlagsSchema from "../schemas/FlagsSchema.js";
import MetadataSchema from "../schemas/MetadataSchema.js";
import SearchSchema from "../schemas/SearchSchema.js";

const { Schema } = mongoose;

// ======================================================
// Master Product Schema
// ======================================================

const MasterProductSchema = new Schema(
{
    // ==================================================
    // Identity
    // ==================================================

    uuid: {
        type: String,
        required: true,
        unique: true,
        default: uuidv4,
        immutable: true,
    },

    productId: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        uppercase: true,
    },

    sku: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        uppercase: true,
    },

    barcode: {
        type: String,
        default: null,
        trim: true,
        unique: true,
        sparse: true,
    },

    slug: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },

    // ==================================================
    // Basic Information
    // ==================================================

    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 200,
        index: true
    },

    categoryId: {
        type: Schema.Types.Mixed,
        default: null,
    },

    category: {
        type: String,
        default: null,
        trim: true,
        index: true
    },

    categoryCode: {
        type: String,
        default: null,
        trim: true,
        uppercase: true,
    },

    brandId: {
        type: Schema.Types.Mixed,
        default: null,
    },

    brand: {
        type: String,
        default: null,
        trim: true,
    },

    supplierId: {
        type: Schema.Types.Mixed,
        default: null,
    },

    supplier: {
        type: String,
        default: null,
        trim: true,
    },

    // ==================================================
    // Pricing
    // ==================================================

    purchasePrice: {
        type: Number,
        required: true,
        default: 0,
        min: 0
    },

    sellingPrice: {
        type: Number,
        required: true,
        default: 0,
        min: 0
    },

    offerPrice: {
        type: Number,
        default: 0,
        min: 0
    },

    minimumOfferPrice: {
        type: Number,
        default: 0,
        min: 0
    },

    secretKey: {
        type: SecretKeySchema,
        default: () => ({
            encoded: "",
            algorithm: "WSO-V1",
            version: 1
        })
    },

    // ==================================================
    // Inventory
    // ==================================================

    stock: {
        type: Number,
        default: 0,
        min: 0
    },

    reservedStock: {
        type: Number,
        default: 0,
        min: 0
    },

    minimumStock: {
        type: Number,
        default: 0,
        min: 0
    },

    status: {
        type: String,
        enum: Object.values(ProductStatus),
        default: ProductStatus.DRAFT,
    },

    // ==================================================
    // Description
    // ==================================================

    shortDescription: {
        type: String,
        default: "",
        trim: true,
        maxlength: 500
    },

    description: {
        type: String,
        default: "",
        trim: true
    },

    specifications: {
        type: [SpecificationSchema],
        default: []
    },

    // ==================================================
    // Media
    // ==================================================

    thumbnail: {
        type: String,
        default: "",
        trim: true
    },

    gallery: {
        type: [GallerySchema],
        default: []
    },

    videoUrl: {
        type: String,
        default: "",
        trim: true
    },

    // ==================================================
    // Shipping
    // ==================================================

    shipping: {
        type: ShippingSchema,
        default: () => ({
            weight: 0,
            weightUnit: WeightUnit.G,
            length: 0,
            width: 0,
            height: 0,
            dimensionUnit: DimensionUnit.CM
        })
    },

    // ==================================================
    // Catalog
    // ==================================================

    featured: {
        type: Boolean,
        default: false
    },

    badges: {
        type: [
            {
                type: String,
                enum: Object.values(Badge)
            }
        ],
        default: []
    },

    visibility: {
        type: String,
        enum: Object.values(Visibility),
        default: Visibility.PUBLIC,
    },

    isPublished: {
        type: Boolean,
        default: false,
        index: true
    },

    // ==================================================
    // SEO
    // ==================================================

    seo: {
        type: SeoSchema,
        default: () => ({})
    },

    // ==================================================
    // Search
    // ==================================================

    search: {
        type: SearchSchema,
        default: () => ({})
    },

    // ==================================================
    // Statistics
    // ==================================================

    statistics: {
        type: StatisticsSchema,
        default: () => ({})
    },

    // ==================================================
    // Flags
    // ==================================================

    flags: {
        type: FlagsSchema,
        default: () => ({})
    },

    // ==================================================
    // Metadata
    // ==================================================

    metadata: {
        type: MetadataSchema,
        default: () => ({})
    },

    // ==================================================
    // Audit
    // ==================================================

    createdBy: {
        type: Schema.Types.ObjectId,
        ref: "Administrator",
        default: null
    },

    updatedBy: {
        type: Schema.Types.ObjectId,
        ref: "Administrator",
        default: null
    },

    deletedAt: {
        type: Date,
        default: null,
    },
},
{
    timestamps: true,
    versionKey: false,
    minimize: false,

    
    // ======================================================
    // JSON Transform
    // ======================================================

    toJSON:{

        virtuals:true

    },

    toObject:{

        virtuals:true

    }
}
);
// ======================================================
// Indexes
// ======================================================

MasterProductSchema.index({ categoryId: 1 });
MasterProductSchema.index({ brandId: 1 });
MasterProductSchema.index({ supplierId: 1 });

MasterProductSchema.index({ status: 1 });
MasterProductSchema.index({ visibility: 1 });

MasterProductSchema.index({ deletedAt: 1 });

MasterProductSchema.index({
    name: "text",
    shortDescription: "text",
    description: "text"
});

// ======================================================
// Virtual Properties
// ======================================================

MasterProductSchema.virtual("isLowStock").get(function () {
    return this.stock <= this.minimumStock;
});

MasterProductSchema.virtual("availableStock").get(function () {
    return Math.max(0, this.stock - this.reservedStock);
});

MasterProductSchema.virtual("discountPercentage").get(function () {

    if (this.sellingPrice <= 0) {
        return 0;
    }

    if (this.offerPrice <= 0) {
        return 0;
    }

    if (this.offerPrice >= this.sellingPrice) {
        return 0;
    }

    return Math.round(
        ((this.sellingPrice - this.offerPrice) / this.sellingPrice) * 100
    );

});

MasterProductSchema.virtual("hasDiscount").get(function () {

    return this.offerPrice > 0 &&
           this.offerPrice < this.sellingPrice;

});

// ======================================================
// Instance Methods
// ======================================================

MasterProductSchema.methods.softDelete = function () {

    this.deletedAt = new Date();

    return this.save();

};

MasterProductSchema.methods.restore = function () {

    this.deletedAt = null;

    return this.save();

};

// ======================================================
// Static Methods
// ======================================================

MasterProductSchema.statics.findActive = function () {

    return this.find({
        deletedAt: null
    });

};

MasterProductSchema.statics.findDeleted = function () {

    return this.find({
        deletedAt: {
            $ne: null
        }
    });

};

// ======================================================
// Export Model
// ======================================================

const MasterProduct =
    mongoose.models.MasterProduct ||
    mongoose.model(
        "MasterProduct",
        MasterProductSchema
    );

export default MasterProduct;