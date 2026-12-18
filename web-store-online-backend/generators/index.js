/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : generators/index.js
 * Description : Generator Module Facade
 * Architecture: Enterprise Generator Pattern
 * Sprint      : Sprint 22 - Task 22-07
 * ----------------------------------------------------------------------
 */

import Product from "./product/index.js";
import SecretKey from "./secretKey/index.js";

const Generators = {

    Product,

    SecretKey

};

Object.freeze(Generators);

export default Generators;