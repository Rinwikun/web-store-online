/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : validators/masterProduct/PricingValidator.js
 * Description : Master Product Pricing Validator
 * Author      : Rinwikun Project
 * Architecture: Enterprise Repository Pattern
 * Sprint      : Sprint 20 - Task 20-05.4
 * ----------------------------------------------------------------------
 */

import ValidationError from "../../errors/ValidationError.js";
import ValidationMessages from "./ValidationMessages.js";

class PricingValidator {

    /**
     * Validate master product pricing.
     *
     * @param {Object} product
     */
    static validate(product = {}) {

        const {
            purchasePrice = 0,
            sellingPrice = 0,
            offerPrice = 0,
            minimumOfferPrice = 0
        } = product;

        // ======================================================
        // Purchase Price
        // ======================================================

        if (purchasePrice < 0) {

            throw new ValidationError(
                ValidationMessages.PURCHASE_PRICE_INVALID,
                "purchasePrice",
                "PURCHASE_PRICE_INVALID"
            );

        }

        // ======================================================
        // Selling Price
        // ======================================================

        if (sellingPrice < purchasePrice) {

            throw new ValidationError(
                ValidationMessages.SELLING_PRICE_INVALID,
                "sellingPrice",
                "SELLING_PRICE_INVALID"
            );

        }

        // ======================================================
        // Offer Price
        // ======================================================

        if (offerPrice < 0) {

            throw new ValidationError(
                ValidationMessages.OFFER_PRICE_INVALID,
                "offerPrice",
                "OFFER_PRICE_INVALID"
            );

        }

        if (offerPrice > sellingPrice) {

            throw new ValidationError(
                ValidationMessages.OFFER_PRICE_INVALID,
                "offerPrice",
                "OFFER_PRICE_INVALID"
            );

        }

        // ======================================================
        // Minimum Offer Price
        // ======================================================

        if (minimumOfferPrice < 0) {

            throw new ValidationError(
                ValidationMessages.MINIMUM_OFFER_PRICE_INVALID,
                "minimumOfferPrice",
                "MINIMUM_OFFER_PRICE_INVALID"
            );

        }

        if (
            offerPrice > 0 &&
            minimumOfferPrice > offerPrice
        ) {

            throw new ValidationError(
                ValidationMessages.MINIMUM_OFFER_PRICE_INVALID,
                "minimumOfferPrice",
                "MINIMUM_OFFER_PRICE_INVALID"
            );

        }

    }

}

export default PricingValidator;