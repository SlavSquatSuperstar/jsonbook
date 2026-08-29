/* eslint-disable no-alert, no-console */
'use strict';

const parseXmlFile = require('./file').parseXmlFile;
const parser = require('./parser').parser;
const ProcessorEn = require('./processor.en').ProcessorEn;

const userSettings = require('./settings').readSettings();

const processor = new ProcessorEn();
parser.processorFn = processor.process;
parseXmlFile('data', '', parser);
