import { BaseRepository } from "./BaseRepository.js";
import { StorageService } from "../services/storage-service.js";

class UserRepository extends BaseRepository {

    constructor() {

        super(StorageService);

    }

    async findAll() {

        return await this.storage.load(
            "../data/users.json"
        );

    }

    async findById(userId) {

        const users = await this.findAll();

        return users.find(user =>

            user.userId === userId

        );

    }

    async count() {

        const users = await this.findAll();

        return users.length;

    }

    async exists(userId) {

        const users = await this.findAll();

        return users.some(user =>

            user.userId === userId

        );

    }

}

export default new UserRepository();