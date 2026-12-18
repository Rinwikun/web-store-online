/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : validators/masterProduct/ShippingValidator.js
 * Description : Master Product Shipping Validator
 * Author      : Rinwikun Project
 * Architecture: Enterprise Repository Pattern
 * Sprint      : Sprint 20 - Task 20-05.7
 * ----------------------------------------------------------------------
 */

import ValidationError from "../../errors/ValidationError.js";
import ValidationMessages from "./ValidationMessages.js";

class ShippingValidator {

    /**
     * Validate shipping information.
     *
     * @param {Object} product
     */
    static validate(product = {}) {

        const shipping = product.shipping || {};
        const weight = product.weight ?? shipping.weight ?? 0;
        const length = product.length ?? shipping.length ?? 0;
        const width  = product.width  ?? shipping.width  ?? 0;
        const height = product.height ?? shipping.height ?? 0;

        // ======================================================
        // Weight
        // ======================================================

        if (typeof weight !== "number" || Number.isNaN(weight) || weight < 0) {

            throw new ValidationError(
                ValidationMessages.WEIGHT_INVALID,
                "weight",
                "WEIGHT_INVALID"
            );

        }

        // ======================================================
        // Length
        // ======================================================

        if (typeof length !== "number" || Number.isNaN(length) || length < 0) {

            throw new ValidationError(
                ValidationMessages.LENGTH_INVALID,
                "length",
                "LENGTH_INVALID"
            );

        }

        // ======================================================
        // Width
        // ======================================================

        if (typeof width !== "number" || Number.isNaN(width) || width < 0) {

            throw new ValidationError(
                ValidationMessages.WIDTH_INVALID,
                "width",
                "WIDTH_INVALID"
            );

        }

        // ======================================================
        // Height
        // ======================================================

        if (typeof height !== "number" || Number.isNaN(height) || height < 0) {

            throw new ValidationError(
                ValidationMessages.HEIGHT_INVALID,
                "height",
                "HEIGHT_INVALID"
            );

        }

    }

}

export default ShippingValidator;