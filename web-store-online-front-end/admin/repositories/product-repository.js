import { BaseRepository } from "./BaseRepository.js";
import { StorageService } from "../services/storage-service.js";
import { Debug } from "../core/debug.js";

const PRODUCT_PATH = "../data/products.json";

class ProductRepository extends BaseRepository {

    constructor() {

        super(StorageService);

    }

    async findAll() {

        return await StorageService.load(PRODUCT_PATH);
        Debug.info(

            "Repository",

            "Loading products.json"

        );
        Debug.success(

            "Repository",

            data.length + " Products Loaded"

        );

    }
    async count() {

        const products =
            await this.findAll();

        return products.length;

    }
    async exists(productId) {

        const products =
            await this.findAll();

        return products.some(product =>

            product.productId === productId

        );

    }
    async findById(productId) {

        const products =
            await this.findAll();

        return products.find(product =>

            product.productId === productId

        );

    }
    async save(product) {

        console.log(
            "[Repository] Save Product",
            product
        );

        return product;

    }

};
export default new ProductRepository();