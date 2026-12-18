/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : repositories/masterProduct/MasterProductUpdateRepository.js
 * Description : Master Product Update Repository
 * Author      : Rinwikun Project
 * Architecture: Enterprise Repository Pattern
 * Sprint      : Sprint 21 - Task 21-03
 * ----------------------------------------------------------------------
 */

import MasterProduct from "../../models/MasterProduct.js";

const MasterProductUpdateRepository = {

    /**
     * Update product by MongoDB ObjectId.
     *
     * @param {String} id
     * @param {Object} updateData
     * @returns {Promise<Object|null>}
     */
    async updateById(id, updateData = {}) {

        console.log("🔍 [DEBUG SPEC] Repository.updateById -> $set.specifications yang dikirim ke MongoDB:", updateData.specifications);

        return await MasterProduct.findByIdAndUpdate(
            id,
            {
                $set: updateData
            },
            {
                new: true,
                runValidators: false
            }
        );

    },

    /**
     * Update product stock.
     *
     * @param {String} id
     * @param {Number} stock
     * @returns {Promise<Object|null>}
     */
    async updateStock(id, stock) {

        return await MasterProduct.findByIdAndUpdate(
            id,
            {
                $set: {
                    stock
                }
            },
            {
                new: true
            }
        );

    },

    /**
     * Update product status.
     *
     * @param {String} id
     * @param {String} status
     * @returns {Promise<Object|null>}
     */
    async updateStatus(id, status) {

        return await MasterProduct.findByIdAndUpdate(
            id,
            {
                $set: {
                    status
                }
            },
            {
                new: true
            }
        );

    },

    /**
     * Increase product stock.
     *
     * @param {String} id
     * @param {Number} quantity
     * @returns {Promise<Object|null>}
     */
    async increaseStock(id, quantity = 0) {

        return await MasterProduct.findByIdAndUpdate(
            id,
            {
                $inc: {
                    stock: quantity
                }
            },
            {
                new: true
            }
        );

    },

    /**
     * Decrease product stock.
     *
     * @param {String} id
     * @param {Number} quantity
     * @returns {Promise<Object|null>}
     */
    async decreaseStock(id, quantity = 0) {

        return await MasterProduct.findByIdAndUpdate(
            id,
            {
                $inc: {
                    stock: -quantity
                }
            },
            {
                new: true
            }
        );

    }

};

export default MasterProductUpdateRepository;