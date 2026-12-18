/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : validators/masterProduct/InventoryValidator.js
 * Description : Master Product Inventory Validator
 * Author      : Rinwikun Project
 * Architecture: Enterprise Repository Pattern
 * Sprint      : Sprint 20 - Task 20-05.5
 * ----------------------------------------------------------------------
 */

import ValidationError from "../../errors/ValidationError.js";
import ValidationMessages from "./ValidationMessages.js";

class InventoryValidator {

    /**
     * Validate master product inventory.
     *
     * @param {Object} product
     */
    static validate(product = {}) {

        const {
            stock = 0,
            reservedStock = 0,
            minimumStock = 0
        } = product;

        // ======================================================
        // Stock
        // ======================================================

        if (stock < 0) {

            throw new ValidationError(
                ValidationMessages.STOCK_INVALID,
                "stock",
                "STOCK_INVALID"
            );

        }

        // ======================================================
        // Reserved Stock
        // ======================================================

        if (reservedStock < 0) {

            throw new ValidationError(
                ValidationMessages.RESERVED_STOCK_INVALID,
                "reservedStock",
                "RESERVED_STOCK_INVALID"
            );

        }

        if (reservedStock > stock) {

            throw new ValidationError(
                ValidationMessages.RESERVED_STOCK_INVALID,
                "reservedStock",
                "RESERVED_STOCK_INVALID"
            );

        }

        // ======================================================
        // Minimum Stock
        // ======================================================

        if (minimumStock < 0) {

            throw new ValidationError(
                ValidationMessages.MINIMUM_STOCK_INVALID,
                "minimumStock",
                "MINIMUM_STOCK_INVALID"
            );

        }

    }

}

export default InventoryValidator;