export const Debug = {

    enabled: true,

    info(title, data = null) {

        if (!this.enabled) return;

        console.groupCollapsed(
            `%cINFO%c ${title}`,
            "background:#2196F3;color:white;padding:2px 6px;border-radius:4px;",
            ""
        );

        if (data !== null) {

            console.log(data);

        }

        console.groupEnd();

    },

    success(title, data = null) {

        if (!this.enabled) return;

        console.groupCollapsed(
            `%cSUCCESS%c ${title}`,
            "background:#4CAF50;color:white;padding:2px 6px;border-radius:4px;",
            ""
        );

        if (data !== null) {

            console.log(data);

        }

        console.groupEnd();

    },

    warning(title, data = null) {

        if (!this.enabled) return;

        console.groupCollapsed(
            `%cWARNING%c ${title}`,
            "background:#FF9800;color:black;padding:2px 6px;border-radius:4px;",
            ""
        );

        if (data !== null) {

            console.warn(data);

        }

        console.groupEnd();

    },

    error(title, data = null) {

        if (!this.enabled) return;

        console.groupCollapsed(
            `%cERROR%c ${title}`,
            "background:#F44336;color:white;padding:2px 6px;border-radius:4px;",
            ""
        );

        if (data !== null) {

            console.error(data);

        }

        console.groupEnd();

    },

    binding(title, expected, actual) {

        if (!this.enabled) {

            return;

        }

        if (expected === actual) {

            this.success(title);

        }

        else {

            this.error(

                title,

                {

                    expected,

                    actual

                }

            );

        }

    }

};
