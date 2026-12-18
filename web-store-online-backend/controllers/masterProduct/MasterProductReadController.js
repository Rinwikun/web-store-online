/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : controllers/masterProduct/MasterProductReadController.js
 * Description : Master Product Read Controller (List + Single)
 * Architecture: Enterprise Controller Pattern
 * Sprint      : Sprint 22 - Task 22-07.2
 * ----------------------------------------------------------------------
 */

import MasterProductReadService
    from "../../services/masterProduct/MasterProductReadService.js";

const MasterProductReadController = {

    /**
     * GET /api/admin/master-products
     * List all master products with pagination.
     */
    async findAll(request, response, next) {

        try {

            const result = await MasterProductReadService.findAll(
                request.query
            );

            return response.status(200).json({

                success: true,

                message: "Master products retrieved successfully.",

                data: result.data,

                pagination: result.pagination

            });

        } catch (error) {

            next(error);

        }

    },

    /**
     * GET /api/admin/master-products/:id
     * Get a single master product by Business ID (productId).
     */
    async findByProductId(request, response, next) {

        try {

            const result = await MasterProductReadService.findByProductId(
                request.params.id
            );

            return response.status(200).json({

                success: true,

                message: "Master product retrieved successfully.",

                data: result

            });

        } catch (error) {

            next(error);

        }

    }

};

Object.freeze(MasterProductReadController);

export default MasterProductReadController;
