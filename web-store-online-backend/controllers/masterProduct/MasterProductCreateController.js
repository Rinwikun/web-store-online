/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : controllers/masterProduct/MasterProductCreateController.js
 * Description : Master Product Create Controller
 * Architecture: Enterprise Controller Pattern
 * Sprint      : Sprint 22 - Task 22-08.1
 * ----------------------------------------------------------------------
 */

import MasterProductCreateService
    from "../../services/masterProduct/MasterProductCreateService.js";

const MasterProductCreateController = {

    /**
     * Create Master Product
     *
     * POST /api/.../master-products
     */
    async create(request, response, next) {

        try {

            const result =
                await MasterProductCreateService.execute(
                    request.body
                );

            return response.status(201).json({

                success: true,

                message: "Master product created successfully.",

                data: result

            });

        } catch (error) {

            next(error);

        }

    }

};

Object.freeze(MasterProductCreateController);

export default MasterProductCreateController;