/* eslint-disable no-alert, no-console, require-jsdoc */
'use strict';

const json = require('./json');
const fsUtils = require('./file');

const outputDir = fsUtils.getOutputDir();

let articleCount = 0;

exports.processor = (article) => {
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
      const lang = subSections[i].title;

      // Save sub-section only
      const secArticle = Object.assign({}, article);
      secArticle.text = [{
        level: 0,
        title: '',
        text: topSection.text,
        subSections: [subSections[i]],
      }];

      const fPath = `${outputDir}/${lang}/${article.title[0]}/${article.id}.json`;
      fsUtils.mkDir(fPath, () => json.save(fPath, secArticle));
    }
  } else {
    // Stub (Redirect)
    const fPath = `${outputDir}/__stubs/${article.id}.json`;
    fsUtils.mkDir(fPath, () => json.save(fPath, article));
  }
  // const title = fsUtils.safeFileName(article.title);
};
