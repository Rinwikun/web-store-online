/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : controllers/masterProduct/MasterProductUpdateController.js
 * Description : Master Product Update Controller (Full Update / PUT)
 * Architecture: Enterprise Controller Pattern
 * Sprint      : Sprint 22 - Task 22-07.3
 * ----------------------------------------------------------------------
 */

import MasterProductUpdateService
    from "../../services/masterProduct/MasterProductUpdateService.js";

const MasterProductUpdateController = {

    /**
     * PUT /api/admin/master-products/:id
     * Fully update a master product by Business ID (productId).
     */
    async update(request, response, next) {

        try {

            console.log("🔍 [DEBUG SPEC] ==> MasterProductUpdateController.update() DIPANGGIL");
            console.log("🔍 [DEBUG SPEC] req.body.specifications (mentah):", request.body.specifications);
            console.log("🔍 [DEBUG SPEC] tipe datanya:", typeof request.body.specifications);

            const result = await MasterProductUpdateService.execute(
                request.params.id,
                request.body
            );

            return response.status(200).json({

                success: true,

                message: "Master product updated successfully.",

                data: result

            });

        } catch (error) {

            next(error);

        }

    }

};

Object.freeze(MasterProductUpdateController);

export default MasterProductUpdateController;
