/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : validators/masterProduct/ValidationMessages.js
 * Description : Master Product Validation Messages
 * Author      : Rinwikun Project
 * Architecture: Enterprise Repository Pattern
 * Sprint      : Sprint 20 - Task 20-05.2
 * ----------------------------------------------------------------------
 */

const ValidationMessages = Object.freeze({

    // ======================================================
    // Identity
    // ======================================================

    PRODUCT_NAME_REQUIRED:
        "Product name is required.",

    PRODUCT_NAME_MAX_LENGTH:
        "Product name cannot exceed 200 characters.",

    PRODUCT_ID_REQUIRED:
        "Product ID is required.",

    SKU_REQUIRED:
        "SKU is required.",

    SLUG_REQUIRED:
        "Slug is required.",

    CATEGORY_REQUIRED:
        "Category is required.",

    // ======================================================
    // Pricing
    // ======================================================

    PURCHASE_PRICE_INVALID:
        "Purchase price cannot be negative.",

    SELLING_PRICE_INVALID:
        "Selling price must be greater than or equal to purchase price.",

    OFFER_PRICE_INVALID:
        "Offer price cannot exceed selling price.",

    MINIMUM_OFFER_PRICE_INVALID:
        "Minimum offer price cannot exceed offer price.",

    // ======================================================
    // Inventory
    // ======================================================

    STOCK_INVALID:
        "Stock cannot be negative.",

    RESERVED_STOCK_INVALID:
        "Reserved stock cannot exceed available stock.",

    MINIMUM_STOCK_INVALID:
        "Minimum stock cannot be negative.",

    // ======================================================
    // Description
    // ======================================================

    SHORT_DESCRIPTION_MAX_LENGTH:
        "Short description cannot exceed 500 characters.",

    DESCRIPTION_REQUIRED:
        "Product description is required.",

    // ======================================================
    // Shipping
    // ======================================================

    WEIGHT_INVALID:
        "Weight cannot be negative.",

    LENGTH_INVALID:
        "Length cannot be negative.",

    WIDTH_INVALID:
        "Width cannot be negative.",

    HEIGHT_INVALID:
        "Height cannot be negative.",

    // ======================================================
    // Publication
    // ======================================================

    THUMBNAIL_REQUIRED:
        "Thumbnail is required before publishing.",

    PRODUCT_NOT_READY:
        "Product data is incomplete and cannot be published.",

    // ======================================================
    // SEO
    // ======================================================

    SEO_TITLE_MAX_LENGTH:
        "SEO title cannot exceed 60 characters.",

    SEO_DESCRIPTION_MAX_LENGTH:
        "SEO description cannot exceed 160 characters.",

    // ======================================================
    // Search
    // ======================================================

    SEARCH_KEYWORDS_INVALID:
        "Search keywords are invalid.",

    // ======================================================
    // Metadata
    // ======================================================

    METADATA_SOURCE_REQUIRED:
        "Metadata source is required."

});

export default ValidationMessages;