/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : repositories/masterProduct/MasterProductCreateRepository.js
 * Description : Master Product Create Repository
 * Author      : Rinwikun Project
 * Architecture: Enterprise Repository Pattern
 * Sprint      : Sprint 21 - Task 21-01
 * ----------------------------------------------------------------------
 */

import MasterProduct from "../../models/MasterProduct.js";

const MasterProductCreateRepository = {

    /**
     * Create a new master product.
     *
     * @param {Object} productData
     * @returns {Promise<Object>}
     */
    async create(productData) {

        const product = await MasterProduct.create(productData);

        return product;

    },

    /**
     * Create multiple master products.
     *
     * @param {Object[]} products
     * @returns {Promise<Object[]>}
     */
    async createMany(products = []) {

        if (!Array.isArray(products) || products.length === 0) {
            return [];
        }

        return await MasterProduct.insertMany(products);

    }

};

export default MasterProductCreateRepository;