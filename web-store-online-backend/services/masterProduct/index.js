/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : services/masterProduct/index.js
 * Description : Master Product Service Facade
 * Architecture: Enterprise Service Pattern
 * Sprint      : Sprint 22 - Task 22-03.5
 * ----------------------------------------------------------------------
 */

import MasterProductCreateService from "./MasterProductCreateService.js";
import MasterProductReadService from "./MasterProductReadService.js";
import MasterProductUpdateService from "./MasterProductUpdateService.js";
import MasterProductDeleteService from "./MasterProductDeleteService.js";

const MasterProductServices = {

    Create: MasterProductCreateService,

    Read:   MasterProductReadService,

    Update: MasterProductUpdateService,

    Delete: MasterProductDeleteService

};

Object.freeze(MasterProductServices);

export default MasterProductServices;
