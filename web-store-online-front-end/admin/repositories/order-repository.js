import { BaseRepository } from "./BaseRepository.js";
import { StorageService } from "../services/storage-service.js";

class OrderRepository extends BaseRepository {

    constructor() {

        super(StorageService);

    }

    async findAll() {

        return await this.storage.load(
            "../data/orders.json"
        );

    }

    async findById(orderId) {

        const orders = await this.findAll();

        return orders.find(order =>

            order.orderId === orderId

        );

    }

    async count() {

        const orders = await this.findAll();

        return orders.length;

    }

    async exists(orderId) {

        const orders = await this.findAll();

        return orders.some(order =>

            order.orderId === orderId

        );

    }

}

export default new OrderRepository();