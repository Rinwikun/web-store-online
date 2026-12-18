export const StorageService = {

    async load(path) {

        const response = await fetch(path);

        if (!response.ok) {

            throw new Error(`Gagal memuat ${path}`);

        }

        return await response.json();

    },

    async save(path, data) {

        console.warn(

            "StorageService.save() belum diimplementasikan.",

            path,

            data

        );

    },

    async remove(path) {

        console.warn(

            "StorageService.remove() belum diimplementasikan.",

            path

        );

    }

};