/* eslint-disable no-alert, no-console, require-jsdoc */
'use strict';

const json = require('./json');
const fsUtils = require('./file');

const outputDir = fsUtils.getOutputDir();

const languages = validateLanguages(["English"]);
const filterLanguages = languages.length != 0;

function validateLanguages(languages) {
  if (languages instanceof Array) {
    return languages;
  } else if (typeof languages == 'string') {
    return [languages];   
  } else {
    return [];
  }
}

/**
 * Get the prefix for the given article, which is the first character(s) of the
 * title
 * @param {string} title The article title
 * @returns {string} The prefix
*/
function getPrefix(title) {
  const safeTitle = fsUtils.safeFileName(title);
  if (safeTitle === title) {
    // Title contains reserved characters
    return "__reserved";
  } else {
    return title[0];
  }
}

// Keep global to ensure not undefined when piping
let articleCount = 0;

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
    this.languages = validateLanguages(languages);
    this.filterLanguages = (this.languages.length != 0);
  }
  
  /**
   * Process an article and output a JSON file if the article passes the
   * language filter.
   * 
   * @param {Object} article An object filtered from an XML dump.
   */
  process(article) {
  articleCount++;
  if (articleCount % 100_000 === 0) {
    console.log(` | ${articleCount.toLocaleString()} articles processed...`);
  }

  const topSection = article.text[0];
  if (topSection &&
      topSection['subSections'] &&
      topSection['subSections'].length) {
    // Normal Article
    const subSections = topSection.subSections;
    for (let i=0; i < subSections.length; i++) {
      // Filter by sub-section language
      const secLang = subSections[i].title;
      if (filterLanguages && !languages.includes(secLang)) {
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

      const prefix = getPrefix(article.title);
      const fPath = `${outputDir}/${secLang}/${prefix}/${article.id}.json`;
      fsUtils.mkDir(fPath, () => json.save(fPath, secArticle));
    }
  } else {
    // Stub (Redirect)
    const fPath = `${outputDir}/__stubs/${article.id}.json`;
    fsUtils.mkDir(fPath, () => json.save(fPath, article));
  }
};

}

exports.ProcessorEn = ProcessorEn