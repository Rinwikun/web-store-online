/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : controllers/adminSettingsController.js
 * Description : Admin Settings Controller
 * Architecture: Enterprise Controller Pattern
 * ----------------------------------------------------------------------
 */

import AdminSettings from "../models/AdminSettings.js";

const ok = (res, data, message = "OK", status = 200) =>
    res.status(status).json({ success: true, message, data });

const fail = (res, message, status = 400) =>
    res.status(status).json({ success: false, message });

// Get SecretKey settings
export async function getSecretKey(req, res, next) {
    try {
        let settings = await AdminSettings.findOne({ type: "secretKey" });
        
        if (!settings) {
            // Create default settings
            settings = new AdminSettings({
                type: "secretKey",
                data: {
                    encoded: "NT^2",
                    algorithm: "WSO-V1",
                    version: 1
                }
            });
            await settings.save();
        }

        return ok(res, settings.data, "SecretKey settings retrieved.");
    } catch (err) {
        next(err);
    }
}

// Update SecretKey settings
export async function updateSecretKey(req, res, next) {
    try {
        const { encoded, algorithm, version } = req.body;

        let settings = await AdminSettings.findOne({ type: "secretKey" });
        
        if (!settings) {
            settings = new AdminSettings({ type: "secretKey" });
        }

        settings.data = {
            encoded: encoded || "NT^2",
            algorithm: algorithm || "WSO-V1",
            version: version || 1
        };

        await settings.save();
        return ok(res, settings.data, "SecretKey settings updated.");
    } catch (err) {
        next(err);
    }
}

// Get Encoding Formula settings
export async function getEncodingFormula(req, res, next) {
    try {
        let settings = await AdminSettings.findOne({ type: "encodingFormula" });
        
        if (!settings) {
            // Create default settings based on SecretKeyMap
            settings = new AdminSettings({
                type: "encodingFormula",
                data: {
                    charMap: {
                        "0": "T",
                        "1": "U",
                        "2": "N",
                        "3": "A",
                        "4": "S",
                        "5": "J",
                        "6": "Y",
                        "7": "B",
                        "8": "C",
                        "9": "D"
                    }
                }
            });
            await settings.save();
        }

        return ok(res, settings.data, "Encoding formula settings retrieved.");
    } catch (err) {
        next(err);
    }
}

// Update Encoding Formula settings
export async function updateEncodingFormula(req, res, next) {
    try {
        const { charMap } = req.body;

        if (!charMap || typeof charMap !== 'object') {
            return fail(res, "Invalid character map provided.");
        }

        // Validate charMap has all digits 0-9
        for (let i = 0; i <= 9; i++) {
            if (!charMap[i.toString()] || charMap[i.toString()].length !== 1) {
                return fail(res, `Invalid mapping for digit ${i}. Each digit must map to exactly one character.`);
            }
        }

        let settings = await AdminSettings.findOne({ type: "encodingFormula" });
        
        if (!settings) {
            settings = new AdminSettings({ type: "encodingFormula" });
        }

        settings.data = { charMap };
        await settings.save();

        // Update the SecretKeyMap constant file
        await updateSecretKeyMapFile(charMap);

        return ok(res, settings.data, "Encoding formula settings updated.");
    } catch (err) {
        next(err);
    }
}

// Get Language settings
export async function getLanguage(req, res, next) {
    try {
        let settings = await AdminSettings.findOne({ type: "language" });
        
        if (!settings) {
            // Create default settings
            settings = new AdminSettings({
                type: "language",
                data: {
                    language: "id"
                }
            });
            await settings.save();
        }

        return ok(res, settings.data, "Language settings retrieved.");
    } catch (err) {
        next(err);
    }
}

// Update Language settings
export async function updateLanguage(req, res, next) {
    try {
        const { language } = req.body;

        if (!language || !['id', 'en'].includes(language)) {
            return fail(res, "Invalid language. Must be 'id' or 'en'.");
        }

        let settings = await AdminSettings.findOne({ type: "language" });
        
        if (!settings) {
            settings = new AdminSettings({ type: "language" });
        }

        settings.data = { language };
        await settings.save();

        return ok(res, settings.data, "Language settings updated.");
    } catch (err) {
        next(err);
    }
}

// Helper function to update SecretKeyMap.js file
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function updateSecretKeyMapFile(charMap) {
    try {
        const secretKeyMapPath = path.join(__dirname, '../constants/product/SecretKeyMap.js');
        
        const fileContent = `/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : constants/product/SecretKeyMap.js
 * Description : Product Secret Key Character Map
 * Architecture: Enterprise Constant Pattern
 * Sprint      : Sprint 22 - Task 22-04
 * ----------------------------------------------------------------------
 */

const SecretKeyMap = Object.freeze({
${Object.entries(charMap).map(([key, value]) => `    "${key}": "${value}"`).join(',\n')}
});

export default SecretKeyMap;
`;

        fs.writeFileSync(secretKeyMapPath, fileContent, 'utf8');
    } catch (error) {
        console.error('Error updating SecretKeyMap.js:', error);
        // Don't throw error, as the database update was successful
    }
}