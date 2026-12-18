/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : repositories/masterProduct/index.js
 * Description : Master Product Repository Facade
 * Author      : Rinwikun Project
 * Architecture: Enterprise Repository Pattern
 * Sprint      : Sprint 21 - Task 21-05
 * ----------------------------------------------------------------------
 */

import MasterProductCreateRepository from "./MasterProductCreateRepository.js";
import MasterProductReadRepository from "./MasterProductReadRepository.js";
import MasterProductUpdateRepository from "./MasterProductUpdateRepository.js";
import MasterProductDeleteRepository from "./MasterProductDeleteRepository.js";

const MasterProductRepository = {

    Create: MasterProductCreateRepository,

    Read: MasterProductReadRepository,

    Update: MasterProductUpdateRepository,

    Delete: MasterProductDeleteRepository,

    ...MasterProductCreateRepository,

    ...MasterProductReadRepository,

    ...MasterProductUpdateRepository,

    ...MasterProductDeleteRepository

};

Object.freeze(MasterProductRepository);

export default MasterProductRepository;