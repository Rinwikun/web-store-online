export function validateRepository(products) {

    if (!Array.isArray(products)) {

        throw new Error(

            "products.json harus berupa Array"

        );

    }

    return true;

}