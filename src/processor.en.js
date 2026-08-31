/* eslint-disable no-alert, no-console, require-jsdoc */
'use strict';

const json = require('./json');
const fsUtils = require('./file');

const fs = require('fs');
const deburr = require('lodash').deburr;

const outputDir = fsUtils.getOutputDir();
const overwriteOutputs = false;

/**
 * Validate an array of strings.
 * @param {*} arr A string or array of strings
 * @returns an array
 */
function validateArray(arr) {
    if (arr instanceof Array) {
        return arr;
    } else if (typeof arr == 'string') {
        return [arr];
    } else {
        return [];
    }
}

/**
 * Canonicalize a title by removing diacritics, splitting ligatures, converting
 * to lowercase, and eliminating look-alikes.
 * Source: https://stackoverflow.com/questions/990904/remove-accents-diacritics-in-a-string-in-javascript
 * See also: https://www.unicode.org/reports/tr15/
 * @param {string} title The article title
 * @returns The canonical title as a string copy
 */
function canonicalize(title) {
    let canon = title.normalize('NFKD'); // Split ligatures
    canon = deburr(canon); // Remove diacritics
    canon = convertSmallCaps(canon); // Convert small caps
    canon = canon.toLocaleLowerCase(); // Convert to lowercase
    return canon;
}

const caps = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÆŒ';
const smallCaps = 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘꞯʀꜱᴛᴜᴠᴡʏᴢᴁᴆɶ';

/**
 * Remove small capital letters from a title and convert them into normal
 * capital letters.
 * @param {string} title The article title
 * @returns The title without small caps as a string copy
 */
function convertSmallCaps(title) {
    var result = [];
    for (let i = 0; i < title.length; i++) {
        const ch = title.charAt(i);
        const idx = smallCaps.indexOf(ch);
        if (idx == -1) {
            result.push(ch);
        } else {
            result.push(caps.charAt(idx));
        }
    }
    return result.join('');
}

/**
 * Get the sort prefix for the given article, which is the first character
 * of the title.
 * @param {string} title The article title
 * @returns {string} The prefix
*/
function getPrefix(title) {
    const illegalRe = /[\/\?<>\\:\*\|":\.]/;  // / ? < > \ : * | " .
    const controlRe = /[\x00-\x1f\x80-\x9f]/; // Unicode C0 and C1

    // Sometimes combining diacritics may cause the string to have length 0
    const firstChar = title[0];
    if (!firstChar ||
        firstChar.match(illegalRe) ||
        firstChar.match(controlRe)) {
        // Prefix is a reserved character
        return '__reserved';
    } else {
        return firstChar;
    }
}

function saveArticle(fPath, article) {
    // Use can choose to not overwrite existing files
    if (overwriteOutputs || !fs.existsSync(fPath)) {
        fsUtils.mkDir(fPath, () => json.save(fPath, article));
    }
}

/**
 * An English Wiktionary processor
 */
class ProcessorEn {

    /**
     * Create a new processor that filters articles by the specified languages to
     * (default English entries only). If the array of languages is left blank, 
     * articles will not be filtered (Warning: processing the entire XML dump
     * will create over 45 GB worth of files).
     * 
     * @param {*} languages A string or array of strings
     */
    constructor(languages = ["English"]) {
        this.languages = validateArray(languages);
        this.filterLanguages = (this.languages.length != 0);
        this.articleCount = 0;
    }

    /**
     * Process an article and output a JSON file if the article passes the
     * language filter.
     * 
     * @param {Object} article An object filtered from an XML dump.
     */
    // Use arrow function to not lose scope of 'this'
    process = (article) => {
        this.articleCount++;
        if (this.articleCount % 100_000 === 0) {
            console.log(` | ${this.articleCount.toLocaleString()} articles processed...`);
        }

        const topSection = article.text[0];
        if (topSection &&
            topSection['subSections'] &&
            topSection['subSections'].length) {
            // Normal Article
            const subSections = topSection.subSections;
            for (let i = 0; i < subSections.length; i++) {
                // Filter by sub-section language
                const secLang = subSections[i].title;
                if (this.filterLanguages && !this.languages.includes(secLang)) {
                    continue;
                }

                // Save sub-section only
                const secArticle = Object.assign({}, article);
                secArticle.text = [{
                    level: 0,
                    title: '',
                    text: topSection.text,
                    subSections: [subSections[i]],
                }];

                const canonTitle = canonicalize(article.title);
                const prefix = getPrefix(canonTitle);
                const fPath = `${outputDir}/${secLang}/${prefix}/${article.id}.json`;
                saveArticle(fPath, secArticle);
            }
        } else {
            // Stub (Redirect)
            const canonTitle = canonicalize(article.title);
            const prefix = getPrefix(canonTitle);
            const fPath = `${outputDir}/__stubs/${prefix}/${article.id}.json`;
            saveArticle(fPath, article);
        }
    };

}

exports.ProcessorEn = ProcessorEn;