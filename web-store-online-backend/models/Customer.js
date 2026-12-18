/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : models/Customer.js
 * Description : Customer Domain Model
 * ----------------------------------------------------------------------
 */

import mongoose from "mongoose";
import bcryptjs from "bcryptjs";

const { Schema } = mongoose;

const CustomerSchema = new Schema(
    {
        customerId: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            uppercase: true,
        },

        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
        },

        email: {
            type: String,
            default: "",
            trim: true,
            lowercase: true,
        },

        phone: {
            type: String,
            default: "",
            trim: true,
        },

        address: {
            type: String,
            default: "",
            trim: true,
        },

        district: {
            type: String,
            default: "",
            trim: true,
        },

        password: {
            type: String,
            default: "",
            minlength: [6, "Password minimal 6 karakter."],
            select: false,
        },

        status: {
            type: String,
            enum: ["ACTIVE", "INACTIVE"],
            default: "ACTIVE",
            index: true,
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
CustomerSchema.index({ name: "text" });
CustomerSchema.index({ deletedAt: 1 });

// ── Statics ───────────────────────────────────────────────────────────────────
CustomerSchema.statics.findActive = function (filter = {}) {
    return this.find({ deletedAt: null, ...filter }).sort({ createdAt: -1 });
};

// ── Auto-generate customerId ──────────────────────────────────────────────────
CustomerSchema.pre("validate", async function (next) {
    if (!this.customerId) {
        const count = await mongoose.model("Customer").countDocuments();
        this.customerId = `CUST-${String(count + 1).padStart(6, "0")}`;
    }
    next();
});

// ── Hash password before save ────────────────────────────────────────────────
CustomerSchema.pre("save", async function (next) {
    if (!this.isModified("password") || !this.password) {
        return next();
    }
    const salt = await bcryptjs.genSalt(10);
    this.password = await bcryptjs.hash(this.password, salt);
    next();
});

// ── Compare entered password with the stored hash ────────────────────────────
CustomerSchema.methods.matchPassword = async function (enteredPassword) {
    if (!this.password) return false;
    return await bcryptjs.compare(enteredPassword, this.password);
};

const Customer =
    mongoose.models.Customer ||
    mongoose.model("Customer", CustomerSchema);

export default Customer;
