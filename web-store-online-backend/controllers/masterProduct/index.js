/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : controllers/masterProduct/index.js
 * Description : Master Product Controller Facade
 * Architecture: Enterprise Controller Pattern
 * Sprint      : Sprint 22 - Task 22-07.5
 * ----------------------------------------------------------------------
 */

import MasterProductCreateController
    from "./MasterProductCreateController.js";

import MasterProductReadController
    from "./MasterProductReadController.js";

import MasterProductUpdateController
    from "./MasterProductUpdateController.js";

import MasterProductDeleteController
    from "./MasterProductDeleteController.js";

import MasterProductArchiveController
    from "./MasterProductArchiveController.js";

import MasterProductRestoreController
    from "./MasterProductRestoreController.js";

import MasterProductStatusController
    from "./MasterProductStatusController.js";

import MasterProductSearchController
    from "./MasterProductSearchController.js";

const MasterProductControllers = {

    Create:  MasterProductCreateController,

    Read:    MasterProductReadController,

    Update:  MasterProductUpdateController,

    Delete:  MasterProductDeleteController,

    Archive: MasterProductArchiveController,

    Restore: MasterProductRestoreController,

    Status: MasterProductStatusController,

    Search:  MasterProductSearchController

};

Object.freeze(MasterProductControllers);

export default MasterProductControllers;