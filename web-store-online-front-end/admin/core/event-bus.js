class EventBus {

    constructor() {

        this.listeners = new Map();

    }

    on(eventName, callback) {

        if (!this.listeners.has(eventName)) {

            this.listeners.set(eventName, []);

        }

        this.listeners.get(eventName).push(callback);

    }

    emit(eventName, payload = null) {

        const callbacks = this.listeners.get(eventName);

        if (!callbacks) {

            return;

        }

        callbacks.forEach(callback => callback(payload));

    }

    off(eventName, callback) {

        const callbacks = this.listeners.get(eventName);

        if (!callbacks) {

            return;

        }

        this.listeners.set(
            eventName,
            callbacks.filter(item => item !== callback)
        );

    }

}

export const eventBus = new EventBus();
export const Events = {

    PRODUCT_UPDATED:

        "product-updated"

};