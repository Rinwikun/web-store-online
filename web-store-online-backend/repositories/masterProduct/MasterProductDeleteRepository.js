/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : repositories/masterProduct/MasterProductDeleteRepository.js
 * Description : Master Product Delete Repository
 * Author      : Rinwikun Project
 * Architecture: Enterprise Repository Pattern
 * Sprint      : Sprint 21 - Task 21-04
 * ----------------------------------------------------------------------
 */

import MasterProduct from "../../models/MasterProduct.js";

const MasterProductDeleteRepository = {

    /**
     * Soft delete product.
     *
     * @param {String} id
     * @returns {Promise<Object|null>}
     */
    async softDelete(id) {

        return await MasterProduct.findByIdAndUpdate(
            id,
            {
                $set: {
                    status: "DELETED",
                    deletedAt: new Date()
                }
            },
            {
                new: true
            }
        );

    },

    /**
     * Restore soft deleted product.
     *
     * @param {String} id
     * @returns {Promise<Object|null>}
     */
    async restore(id) {

        return await MasterProduct.findByIdAndUpdate(
            id,
            {
                $set: {
                    status: "DRAFT"
                },
                $unset: {
                    deletedAt: ""
                }
            },
            {
                new: true
            }
        );

    },

    /**
     * Permanently delete product.
     *
     * @param {String} id
     * @returns {Promise<Object|null>}
     */
    async deletePermanent(id) {

        return await MasterProduct.findByIdAndDelete(id);

    }

};

export default MasterProductDeleteRepository;