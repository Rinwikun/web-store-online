/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : generators/secretKey/index.js
 * Description : Secret Key Generator Facade
 * Architecture: Enterprise Generator Pattern
 * Sprint      : Sprint 22 - Task 22-06
 * ----------------------------------------------------------------------
 */

import ProductSecretKeyGenerator from "./ProductSecretKeyGenerator.js";
import ProductSecretKeyCompressor from "./ProductSecretKeyCompressor.js";
import ProductSecretKeyDecompressor from "./ProductSecretKeyDecompressor.js";
import ProductSecretKeyDecoder from "./ProductSecretKeyDecoder.js";

const SecretKeyGenerators = {

    ProductSecretKeyGenerator,

    ProductSecretKeyCompressor,

    ProductSecretKeyDecompressor,

    ProductSecretKeyDecoder

};

Object.freeze(SecretKeyGenerators);

export default SecretKeyGenerators;