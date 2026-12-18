/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : controllers/masterProduct/MasterProductDeleteController.js
 * Description : Master Product Soft Delete Controller
 * Architecture: Enterprise Controller Pattern
 * Sprint      : Sprint 22 - Task 22-07.4
 * ----------------------------------------------------------------------
 */

import MasterProductDeleteService
    from "../../services/masterProduct/MasterProductDeleteService.js";

const MasterProductDeleteController = {

    /**
     * DELETE /api/admin/master-products/:id
     * Soft delete a master product by Business ID (productId).
     */
    async delete(request, response, next) {

        try {

            const result = await MasterProductDeleteService.execute(
                request.params.id
            );

            return response.status(200).json({

                success: true,

                message: result.message,

                data: {
                    productId: result.productId
                }

            });

        } catch (error) {

            next(error);

        }

    }

};

Object.freeze(MasterProductDeleteController);

export default MasterProductDeleteController;
