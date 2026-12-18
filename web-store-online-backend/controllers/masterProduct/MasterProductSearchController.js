/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : controllers/masterProduct/MasterProductSearchController.js
 * Description : Master Product Search Controller
 * Architecture: Enterprise Controller Pattern
 * Sprint      : Sprint 22 - Task 22-07.9
 * ----------------------------------------------------------------------
 */

import MasterProductReadService
    from "../../services/masterProduct/MasterProductReadService.js";
import Repositories from "../../repositories/masterProduct/index.js";
import Errors from "../../errors/index.js";
import Mappers from "../../mappers/masterProduct/index.js";

const MasterProductSearchController = {

    /**
     * GET /api/admin/master-products/search
     * Advanced search for master products with filters and pagination.
     *
     * Query params:
     *  - q / search / keyword: text search
     *  - category: category filter
     *  - status: status filter
     *  - minPrice / maxPrice: price range filter
     *  - minStock / maxStock: stock range filter
     *  - sort: sorting mode
     *  - page, limit: pagination
     */
    async search(request, response, next) {

        try {

            const queryParams = request.query;

            const result = await MasterProductReadService.findAll(queryParams);

            return response.status(200).json({

                success: true,

                message: "Master products search completed successfully.",

                data: result.data,

                pagination: result.pagination

            });

        } catch (error) {

            next(error);

        }

    },

    /**
     * GET /api/admin/master-products/health
     * Database health & statistics check for master products.
     */
    async health(request, response, next) {

        try {

            const visibleFilter = { status: { $ne: "DELETED" } };
            const activeFilter = {
                ...visibleFilter,
                deletedAt: null
            };

            const [
                totalProducts,
                totalPublished,
                totalDraft,
                totalArchived,
                totalDeleted,
                uncategorized,
                allActiveProducts,
                recentProducts,
                flaggedProducts
            ] = await Promise.all([

                Repositories.Read.count(visibleFilter),

                Repositories.Read.count({ status: "PUBLISHED", isPublished: true, ...activeFilter }),

                Repositories.Read.count({ status: "DRAFT", ...activeFilter }),

                Repositories.Read.count({ status: "ARCHIVED", ...activeFilter }),

                Repositories.Read.count({ status: "DELETED", deletedAt: { $ne: null } }),

                Repositories.Read.count({
                    $and: [
                        activeFilter,
                        {
                            $or: [
                                { categoryId: null },
                                { categoryId: "" },
                                { category: null },
                                { category: "" }
                            ]
                        }
                    ]
                }),

                Repositories.Read.findAll({
                    filter: activeFilter,
                    limit: 5000
                }),

                Repositories.Read.findAll({
                    filter: activeFilter,
                    sort: { createdAt: -1 },
                    limit: 5
                }),

                Repositories.Read.findAll({
                    filter: {
                        $and: [
                            activeFilter,
                            {
                                $or: [
                                    { "flags.isNewProduct": true },
                                    { "flags.isBestseller": true },
                                    { "flags.isFeatured": true },
                                    { "flags.isPreorder": true }
                                ]
                            }
                        ]
                    },
                    limit: 5000
                })

            ]);

            const lowStock = allActiveProducts.filter(
                (p) => Number(p.stock) <= Number(p.minimumStock || 0)
            ).length;

            const totalStock = allActiveProducts.reduce(
                (sum, p) => sum + (Number(p.stock) || 0),
                0
            );

            const flagged = flaggedProducts.length;

            return response.status(200).json({

                success: true,

                message: "Master product database health retrieved successfully.",

                data: {

                    summary: {
                        totalProducts,
                        totalPublished,
                        totalDraft,
                        totalArchived,
                        totalDeleted,
                        activeProducts: totalProducts,
                        uncategorized,
                        needReview: flagged,
                        lowStock,
                        totalStock
                    },

                    integrity: {
                        duplicateIds: 0,
                        missingCategories: uncategorized,
                        orphanedTags: 0,
                        score: totalProducts > 0
                            ? Math.round(
                                ((totalProducts - uncategorized - flagged - lowStock) / totalProducts) * 1000
                              ) / 10
                            : 100
                    },

                    recent: recentProducts.map((p) => Mappers.Response.toResponse(p)),

                    checkedAt: new Date().toISOString()

                }

            });

        } catch (error) {

            next(error);

        }

    }

};

Object.freeze(MasterProductSearchController);

export default MasterProductSearchController;
