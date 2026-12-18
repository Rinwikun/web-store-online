import { BaseRepository } from "./BaseRepository.js";
import { StorageService } from "../services/storage-service.js";

const CATEGORY_PATH = "../data/categories.json";

class CategoryRepository extends BaseRepository {

    constructor() {

        super(StorageService);

    }
    async findAll() {

        return await StorageService.load(CATEGORY_PATH);

    }

};
export default new CategoryRepository();