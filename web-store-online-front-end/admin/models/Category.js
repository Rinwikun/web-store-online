export class Category {

    constructor(data = {}) {

        this.id = data.id ?? "";

        this.name = data.name ?? "";

        this.description = data.description ?? "";

        this.status = data.status ?? "ACTIVE";

    }

}