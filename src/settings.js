/* eslint-disable no-alert, no-console, require-jsdoc */
'use strict';

const fs = require('fs');

const settingsFName = 'settings.json';

/**
 * Defines the processor behavior. Setting outputDir controls where output
 * files are saved. Setting languages controls which languages' articles will
 * be saved (warning: processing the entire XML dump will create over 45 GB 
 * worth of files). Setting canonicalize controls whether similar-looking
 * initial characters will be grouped together. Setting overwriteOutputs
 * controls whether existing files will be replaced.
 */
class Settings {

    /**
     * 
     * @param {String}  outputDir        The JSON file output directory (default 'output')
     * @param {Array}   languages        The list of languages to filter articles by (default 
     *                                   English-only), or blank for no filtering
     * @param {Boolean} canonicalize     Whether to canonicalize sort prefixes (default true)
     * @param {Boolean} overwriteOutputs Whether to overwrite existing output files (default true)
     */
    constructor(outputDir, languages, canonicalize, overwriteOutputs) {
        this.outputDir = Settings.validateString(outputDir, 'output');
        this.languages = Settings.validateArray(languages, ['English']);
        this.canonicalize = Settings.validateBoolean(canonicalize, true);
        this.overwriteOutputs = Settings.validateBoolean(overwriteOutputs, true);
    }

    /**
     * Deserialize a settings object from a JSON object.
     * 
     * @param {Object} jsonData The JSON object
     * @returns The settings object.
     */
    static from(jsonData) {
        return new Settings(
            jsonData.outputDir,
            jsonData.languages,
            jsonData.canonicalize,
            jsonData.overwriteOutputs
        );
    }

    /**
     * Validate a boolean. If the valid not a boolean, the default value will
     * be used.
     * @param {*} bool A boolean
     * @param {*} defaultValue The default value
     * @returns 
     */
    static validateBoolean(bool, defaultValue) {
        if (typeof bool == 'boolean') {
            return bool;
        } else {
            return defaultValue;
        }
    }

    /**
     * Validate a string. If the value is null or undefined, the default value
     * will be used. If the value is not a string, it will be converted into a
     * string.
     * @param {*} str A string
     * @param {*} defaultValue The default value
     * @returns 
     */
    static validateString(str, defaultValue) {
        if (!str) {
            return defaultValue;
        } else if (typeof str == 'string') {
            return str;
        } else {
            return String(str);
        }
    }

    /**
     * Validate an array of strings. If the value contains non-string elements,
     * only the string elements will be kept. If the value is null or undefined,
     * the default value will be used.
     * 
     * @param {*} arr A string or array of strings
     * @param {Array} defaultValue The default value
     * @returns an array
     */
    static validateArray(arr, defaultValue) {
        if (!arr) {
            // Null or undefined
            return defaultValue;
        } else if (arr instanceof Array) {
            // Array
            const newArr = [];
            for (const elem of arr) {
                if (typeof elem == 'string') {
                    // Only take the strings
                    newArr.push(elem);
                }
            }
            return newArr;
        } else if (typeof arr == 'string') {
            // A single string
            return [arr];
        } else {
            // Some other primitive
            return [];
        }
    }

}

// Default settings
const defaultSettings = new Settings();

/**
 * Read user settings from settings.json.
 * @returns The settings object.
 */
function readSettings() {
    if (!fs.existsSync(settingsFName)) {
        return;
    }
    try {
        const text = fs.readFileSync(settingsFName);
        const jsonData = JSON.parse(text);
        const userSettings = Settings.from(jsonData);
        console.log('Read user settings from file settings.json.')
        return userSettings;
    } catch (error) {
        console.log('Could not read file settings.json; using default settings.')
    }
    return defaultSettings;
}

exports.Settings = Settings;
exports.defaultSettings = defaultSettings;
exports.readSettings = readSettings;