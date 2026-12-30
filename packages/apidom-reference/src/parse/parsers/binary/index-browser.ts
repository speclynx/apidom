import { ParseResultElement, StringElement } from '@speclynx/apidom-datamodel';
import { matches, selectBestMatch } from '@swaggerexpert/media-types';

import ParserError from '../../../errors/ParserError.ts';
import Parser, { ParserOptions } from '../Parser.ts';
import File from '../../../File.ts';
import type { ReferenceOptions } from '../../../options/index.ts';

export type { default as Parser, ParserOptions } from '../Parser.ts';
export type { default as File, FileOptions } from '../../../File.ts';

/**
 * Everything that is not recognized by other parsers will be considered by this parser
 * as a binary data and will be encoded to Base64 format.
 * @public
 */

export interface BinaryParserOptions extends Omit<ParserOptions, 'name'> {}

/**
 * @public
 */
class BinaryParser extends Parser {
  constructor(options?: BinaryParserOptions) {
    super({ ...(options ?? {}), name: 'binary' });
  }

  canParse(file: File, options?: ReferenceOptions): boolean {
    const otherParsers = (options?.parse.parsers ?? []).filter(({ name }) => name !== this.name);

    // text/plain is the media type of a file that was given none
    const isListed =
      !matches('text/plain', file.mediaType) &&
      otherParsers.some(
        ({ mediaTypes = [] }) => selectBestMatch(mediaTypes, file.mediaType) !== null,
      );

    // a file that another parser is meant for isn't binary data, even if that parser fails on it
    if (isListed) return false;

    return this.fileExtensions.length === 0 ? true : this.fileExtensions.includes(file.extension);
  }

  parse(file: File): ParseResultElement {
    try {
      /**
       * More information about binary strings and btoa function in following link:
       *   https://developer.mozilla.org/en-US/docs/Web/API/btoa
       *
       * @example
       * ArrayBuffer to base64 conversion:
       *
       * const binaryString = String.fromCharCode.apply(null, file.data);
       * base64String = btoa(binaryString);
       */
      const binaryString = unescape(encodeURIComponent(file.toString()));
      const base64String = btoa(binaryString);

      const parseResultElement = new ParseResultElement();

      if (base64String.length !== 0) {
        const base64StringElement = new StringElement(base64String);
        base64StringElement.classes.push('result');
        parseResultElement.push(base64StringElement);
      }

      return parseResultElement;
    } catch (error: unknown) {
      throw new ParserError(`Error parsing "${file.uri}"`, { cause: error });
    }
  }
}

export default BinaryParser;
