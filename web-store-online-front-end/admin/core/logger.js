export const Logger = {

    info(message, ...data) {

        console.log(

            `%cINFO`,

            "color: white; background: #1976D2; padding:2px 6px; border-radius:4px;",

            message,

            ...data

        );

    },

    warn(message, ...data) {

        console.warn(message, ...data);

    },

    error(message, ...data) {

        console.error(message, ...data);

    }

};