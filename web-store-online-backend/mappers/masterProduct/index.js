/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : mappers/masterProduct/index.js
 * Description : Master Product Mapper Facade
 * Architecture: Enterprise Mapper Pattern
 * Sprint      : Sprint 22 - Task 22-06.3
 * ----------------------------------------------------------------------
 */

import MasterProductCreateMapper from "./MasterProductCreateMapper.js";
import MasterProductUpdateMapper from "./MasterProductUpdateMapper.js";
import MasterProductResponseMapper from "./MasterProductResponseMapper.js";

const MasterProductMappers = {

    Create: MasterProductCreateMapper,

    Update: MasterProductUpdateMapper,

    Response: MasterProductResponseMapper

};

Object.freeze(MasterProductMappers);

export default MasterProductMappers;