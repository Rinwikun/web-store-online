/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : models/Order.js
 * Description : Order Domain Model
 * ----------------------------------------------------------------------
 */

import mongoose from "mongoose";

const { Schema } = mongoose;

const OrderItemSchema = new Schema(
    {
        productId: { type: String, default: "" },
        name: { type: String, required: true, trim: true },
        price: { type: Number, required: true, min: 0 },
        quantity: { type: Number, required: true, min: 1 },
        subtotal: { type: Number, required: true, min: 0 },
    },
    { _id: false }
);

const OrderSchema = new Schema(
    {
        orderId: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            uppercase: true,
        },

        customerName: {
            type: String,
            required: true,
            trim: true,
        },

        customerEmail: {
            type: String,
            default: "",
            trim: true,
            lowercase: true,
        },

        customerPhone: {
            type: String,
            default: "",
            trim: true,
        },

        shippingAddress: {
            type: String,
            default: "",
            trim: true,
        },

        district: {
            type: String,
            default: "",
            trim: true,
        },

        items: {
            type: [OrderItemSchema],
            default: [],
        },

        totalAmount: {
            type: Number,
            required: true,
            min: 0,
        },

        paymentStatus: {
            type: String,
            enum: ["PENDING", "PROCESSING", "PAID", "FAILED"],
            default: "PENDING",
            index: true,
        },

        orderStatus: {
            type: String,
            enum: ["PENDING", "CHECKING", "PROCESSING", "SHIPPING", "COMPLETED", "CANCELLED"],
            default: "PENDING",
            index: true,
        },

        transferProof: {
            type: String,
            default: null,
            trim: true,
        },

        cancelReason: {
            type: String,
            default: "",
            trim: true,
        },

        notes: {
            type: String,
            default: "",
            trim: true,
        },

        deletedAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

// ── Indexes ──────────────────────────────────────────────────────────────────
OrderSchema.index({ orderStatus: 1, paymentStatus: 1 });
OrderSchema.index({ deletedAt: 1 });

// ── Statics ───────────────────────────────────────────────────────────────────
OrderSchema.statics.findActive = function (filter = {}) {
    return this.find({ deletedAt: null, ...filter }).sort({ createdAt: -1 });
};

// ── Auto-generate orderId ─────────────────────────────────────────────────────
OrderSchema.pre("validate", async function (next) {
    if (!this.orderId) {
        const count = await mongoose.model("Order").countDocuments();
        this.orderId = `TJ-${String(count + 1).padStart(5, "0")}`;
    }
    next();
});

const Order = mongoose.models.Order || mongoose.model("Order", OrderSchema);

export default Order;
