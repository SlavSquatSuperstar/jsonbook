# jsonbook

**Jsonbook** parses [English Wiktionary](https://en.wiktionary.org/) dumps into
human- and machine-readable `JSON` output.

## Description

The English Wiktionary gracefully provides regular dumps of all its content
so anyone can easily parse the content for their own use. Unfortunately,
the _parsing_ part can be daunting and quickly turn any interested developer
off. This is because:

* The dump file is **very big** (12G uncompressed)
* The dump file contains many [other things](doc/dump_stats_en.md).
* Wiktionary is a _dictionary in English_, not a _English dictionary_, so
  its entries includes a lot of non-English words.
* The entries aren't in alphabetical order.  

In other words, to get to the content you want, you have first filter through
millions of pages you aren't remotely interested in. Or, you can spam the system
with lots of API calls. Click [here](doc/dump_stats_en.md) to read a detailed
breakdown of the contents of the Wiktionary dump.

## Features

**Jsonbook** helps remove the first road block of your making
awesome use of the Wiktionary dump. It does the following:

1. Retrieve only the word articles
2. Organize all the articles by language
3. Convert the text to hierarchical tree
4. Save all the content to individual `JSON` files.

See a [sample output](doc/sample-output.tar.bz2) of the entries for "gratis".

As of August 2026, it takes about 15 minutes to parse the entire English Wiktionary
dump (9M articles) and save all English-language sections (1.4M entries) on an
8-core Ryzen 7 8xxx series CPU.

## Instructions

1. Install [Node.js](https://nodejs.org/en/download) on your system.
2. Install the dependencies by running `npm install`.
3. Download the latest XML dump of the English Wiktionary articles:
  [`enwiktionary-latest-pages-articles.xml.bz2`][enwiktionary-link].
4. Extract the `.xml` file and put it inside the `data` directory.
5. Modify the `settings.json` file with your desired preferences.
  - Setting `languages` controls which languages' articles will be saved to the
  output folder. Leave blank to disable filtering (warning: outputting all
  articles will create over 45 GB worth of files).
  - Setting `canonical` to `true` will group entries that start with
  similar-looking characters (e.g. 'a', 'A', 'á', 'æ', 'ᴀ') together.
6. Execute the program using `npm run build`.

[enwiktionary-link]: https://dumps.wikimedia.org/enwiktionary/latest/enwiktionary-latest-pages-articles.xml.bz2

## Resources

- [Kakiki](https://kaikki.org/) (machine-readable dictionaries)
- [MediaWiki REST API reference](https://www.mediawiki.org/wiki/API:REST_API/Reference)
  - Example queries: https://en.wiktionary.org/w/rest.php/v1/page/water/html 
  (HTML) and https://en.wiktionary.org/w/rest.php/v1/page/water (JSON)
- [Wiktionary dumps](https://dumps.wikimedia.org/enwiktionary/)

## License

This project is a fork of [jsonbook-builder](https://github.com/dan1wang/jsonbook-builder)
by [dan1wang](https://github.com/dan1wang) and uses the same open-source MIT
license.