export class BaseRepository {

    constructor(storageService) {

        this.storage = storageService;

    }

    async findAll() {

        throw new Error("findAll() belum diimplementasikan.");

    }

    async findById(id) {

        throw new Error("findById() belum diimplementasikan.");

    }

    async save(data) {

        throw new Error("save() belum diimplementasikan.");

    }

    async update(id, data) {

        throw new Error("update() belum diimplementasikan.");

    }

    async delete(id) {

        throw new Error("delete() belum diimplementasikan.");

    }

}