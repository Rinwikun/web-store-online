/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : services/masterProduct/MasterProductCreateService.js
 * Description : Create Master Product Service
 * Architecture: Enterprise Service Pattern
 * Sprint      : Sprint 22 - Task 22-07.1
 * ----------------------------------------------------------------------
 */

import Validators from "../../validators/masterProduct/index.js";
import Mappers from "../../mappers/masterProduct/index.js";
import Repositories from "../../repositories/masterProduct/index.js";
import Generators from "../../generators/index.js";
import Errors from "../../errors/index.js";

const MasterProductCreateService = {

    /**
     * Create new master product.
     *
     * @param {Object} payload
     * @returns {Promise<Object>}
     */
    async execute(payload = {}) {

        /*
        |--------------------------------------------------------------------------
        | Stage 1
        | Request Mapping
        |--------------------------------------------------------------------------
        */

        const data = Mappers.Create.toDomain(payload);

        /*
        |--------------------------------------------------------------------------
        | Stage 2
        | Identity Generation
        |--------------------------------------------------------------------------
        */

        Generators.Product.ProductIdentityPipeline.generate(data);

        /*
        |--------------------------------------------------------------------------
        | Stage 3
        | Validation
        |--------------------------------------------------------------------------
        */

        Validators.Pipeline.validate(data);

        /*
        |--------------------------------------------------------------------------
        | Stage 5
        | Duplicate Checking
        |--------------------------------------------------------------------------
        */

        const existingProduct =
            await Repositories.Read.findByProductId(data.productId);

        if (existingProduct) {

            throw new Errors.ConflictError(
                "Generated Product ID already exists."
            );

        }

        // Check for duplicate barcode if provided
        if (data.barcode) {
            const existingBarcode =
                await Repositories.Read.findByBarcode(data.barcode);

            if (existingBarcode) {

                throw new Errors.ConflictError(
                    "Data with duplicate barcode already exists."
                );

            }
        }

        /*
        |--------------------------------------------------------------------------
        | Stage 6
        | Persistence
        |--------------------------------------------------------------------------
        */

        const createdProduct =
            await Repositories.Create.create(data);

        /*
        |--------------------------------------------------------------------------
        | Stage 7
        | Response Mapping
        |--------------------------------------------------------------------------
        */

        return Mappers.Response.toResponse(createdProduct);

    }

};

Object.freeze(MasterProductCreateService);

export default MasterProductCreateService;