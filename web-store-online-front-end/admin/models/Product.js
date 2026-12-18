export class Product {

    constructor(data = {}) {

        this.id = data.id ?? null;

        this.productId = data.productId ?? "";

        this.name = data.name ?? "";

        this.category = data.category ?? "";

        this.purchasePrice = data.purchasePrice ?? 0;

        this.sellingPrice = data.sellingPrice ?? 0;

        this.offerPrice = data.offerPrice ?? 0;

        this.minimumOfferPrice = data.minimumOfferPrice ?? 0;

        this.stock = data.stock ?? 0;

        this.status = data.status ?? "ACTIVE";

        this.image = data.image ?? "";

        this.createdAt = data.createdAt ?? "";

        this.updatedAt = data.updatedAt ?? "";

    }

    toJSON() {

        return {

            id: this.id,

            productId: this.productId,

            name: this.name,

            category: this.category,

            purchasePrice: this.purchasePrice,

            sellingPrice: this.sellingPrice,

            offerPrice: this.offerPrice,

            minimumOfferPrice: this.minimumOfferPrice,

            stock: this.stock,

            status: this.status,

            image: this.image,

            createdAt: this.createdAt,

            updatedAt: this.updatedAt

        };

    }

}