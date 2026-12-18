/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : repositories/masterProduct/MasterProductReadRepository.js
 * Description : Master Product Read Repository
 * Author      : Rinwikun Project
 * Architecture: Enterprise Repository Pattern
 * Sprint      : Sprint 21 - Task 21-02
 * ----------------------------------------------------------------------
 */

import MasterProduct from "../../models/MasterProduct.js";

const MasterProductReadRepository = {

    /**
     * Find all products.
     *
     * @param {Object} queryOptions
     * @returns {Promise<Object[]>}
     */
    async findAll(queryOptions = {}) {

        const {

            filter = {},
            projection = null,
            sort = { createdAt: -1 },
            skip = 0,
            limit = 20,
            populate = []

        } = queryOptions;

        let query = MasterProduct
            .find(filter, projection)
            .sort(sort)
            .skip(skip)
            .limit(limit);

        if (Array.isArray(populate)) {

            populate.forEach((field) => {

                query = query.populate(field);

            });

        }

        return await query.exec();

    },

    /**
     * Find product by MongoDB ObjectId.
     *
     * @param {String} id
     * @returns {Promise<Object|null>}
     */
    async findById(id) {

        return await MasterProduct.findById(id);

    },

    /**
     * Find product by UUID.
     *
     * @param {String} uuid
     * @returns {Promise<Object|null>}
     */
    async findByUuid(uuid) {

        return await MasterProduct.findOne({ uuid });

    },

    /**
     * Find product by Product ID.
     *
     * @param {String} productId
     * @returns {Promise<Object|null>}
     */
    async findByProductId(productId) {

        return await MasterProduct.findOne({ productId });

    },

    /**
     * Find product by SKU.
     *
     * @param {String} sku
     * @returns {Promise<Object|null>}
     */
    async findBySku(sku) {

        return await MasterProduct.findOne({ sku });

    },

    /**
     * Find product by Slug.
     *
     * @param {String} slug
     * @returns {Promise<Object|null>}
     */
    async findBySlug(slug) {

        return await MasterProduct.findOne({ slug });

    },

    /**
     * Find product by Barcode.
     *
     * @param {String} barcode
     * @returns {Promise<Object|null>}
     */
    async findByBarcode(barcode) {

        return await MasterProduct.findOne({ barcode });

    },

    /**
     * Check product existence by Product ID.
     *
     * @param {String} productId
     * @returns {Promise<Boolean>}
     */
    async existsByProductId(productId) {

        return await MasterProduct.exists({ productId });

    },

    /**
     * Check product existence by SKU.
     *
     * @param {String} sku
     * @returns {Promise<Boolean>}
     */
    async existsBySku(sku) {

        return await MasterProduct.exists({ sku });

    },

    /**
     * Check product existence by Slug.
     *
     * @param {String} slug
     * @returns {Promise<Boolean>}
     */
    async existsBySlug(slug) {

        return await MasterProduct.exists({ slug });

    },

    /**
     * Count products.
     *
     * @param {Object} filter
     * @returns {Promise<Number>}
     */
    async count(filter = {}) {

        return await MasterProduct.countDocuments(filter);

    }

};

export default MasterProductReadRepository;