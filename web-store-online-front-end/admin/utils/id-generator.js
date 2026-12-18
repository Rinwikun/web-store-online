export const IdGenerator = {

    generate(prefix, products) {

        const total = products.length + 1;

        return `${prefix}-${String(total).padStart(6, "0")}`;

    }

};