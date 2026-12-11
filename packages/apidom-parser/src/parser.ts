import { head } from 'ramda';
import { isArray, isFunction, isString, isUndefined } from 'ramda-adjunct';
import { Namespace, ParseResultElement } from '@speclynx/apidom-datamodel';
import { MediaTypes } from '@speclynx/apidom-core';
import { selectBestMatch } from '@swaggerexpert/media-types';

import ParserError from './errors/ParserError.ts';

export type { ParserErrorOptions } from './errors/ParserError.ts';
export { ParserError };

/**
 * @public
 */
export interface ApiDOMParserOptions {
  readonly mediaType?: string;
  readonly sourceMap?: boolean;
  readonly strict?: boolean;
  [key: string]: unknown;
}

/**
 * @public
 */
export type Detect = (source: string, options?: ApiDOMParserOptions) => boolean | Promise<boolean>;

/**
 * @public
 */
export type Parse = (source: string, options?: ApiDOMParserOptions) => Promise<ParseResultElement>;

/**
 * @public
 */
export interface ApiDOMParserAdapter {
  detectionRegExp?: RegExp;
  detect?: Detect;
  mediaTypes?: MediaTypes<string>;
  parse: Parse;
  namespace: Namespace;
}

/**
 * @public
 */
class ApiDOMParser {
  private adapters: ApiDOMParserAdapter[] = [];

  protected async detectAdapterCandidates(
    source: string,
    options: ApiDOMParserOptions = {},
  ): Promise<ApiDOMParserAdapter[]> {
    const candidates = [];

    for (const adapter of this.adapters) {
      if (isFunction(adapter.detect) && (await adapter.detect(source, options))) {
        candidates.push(adapter);
      }
    }

    return candidates;
  }

  protected async findAdapter(
    source: string,
    options: ApiDOMParserOptions = {},
  ): Promise<ApiDOMParserAdapter | undefined> {
    if (isString(options.mediaType)) {
      return this.adapters.find((adapter) => {
        if (!isArray(adapter.mediaTypes)) return false;

        // compared as a Content-Type field value, which excludes surrounding whitespace
        return selectBestMatch(adapter.mediaTypes, options.mediaType!.trim()) !== null;
      });
    }

    const candidates = await this.detectAdapterCandidates(source, options);

    return head(candidates);
  }

  use(adapter: ApiDOMParserAdapter): this {
    this.adapters.push(adapter);
    return this;
  }

  async findNamespace(
    source: string,
    options: ApiDOMParserOptions = {},
  ): Promise<Namespace | undefined> {
    const adapter = await this.findAdapter(source, options);

    return adapter?.namespace;
  }

  async findMediaType(source: string): Promise<string | void> {
    const adapter = await this.findAdapter(source, {});

    if (typeof adapter === 'undefined') {
      return new MediaTypes().unknownMediaType;
    }

    if (typeof adapter.mediaTypes === 'undefined') {
      return new MediaTypes().unknownMediaType;
    }

    if (typeof adapter.detectionRegExp === 'undefined') {
      return adapter.mediaTypes.latest();
    }

    const { detectionRegExp } = adapter;
    // a JSON document, or a YAML one in flow style after its comments, directives and document
    // start marker, holds its version field in JSON form, any other at the start of a line
    const isFlowStyle = /^(?:\s|[#%][^\n]*\n|---)*\{/.test(source);
    const versionGroup = isFlowStyle ? 'version_json' : 'version_yaml';
    const allMatches = [
      ...source.matchAll(new RegExp(detectionRegExp, `${detectionRegExp.flags.replace('g', '')}g`)),
    ];
    // a version field in the other form is text within the document, so it's only a fallback
    const matches =
      allMatches.find(({ groups }) => groups?.[versionGroup] !== undefined) ?? allMatches.at(0);

    if (matches === undefined) {
      return new MediaTypes().unknownMediaType;
    }

    const { groups } = matches;
    const version = groups?.version || groups?.version_json || groups?.version_yaml;
    const format = groups?.version_json ? 'json' : groups?.version_yaml ? 'yaml' : 'generic';

    if (typeof version === 'undefined') {
      return adapter.mediaTypes.latest();
    }

    // @ts-ignore
    return adapter.mediaTypes.findBy(version, format);
  }

  async parse(source: string, options: ApiDOMParserOptions = {}): Promise<ParseResultElement> {
    let adapter;

    try {
      adapter = await this.findAdapter(source, options);
    } catch (error: unknown) {
      throw new ParserError(
        'Encountered an unexpected error while matching parser adapters against the source.',
        {
          source,
          parserOptions: options,
          cause: error,
        },
      );
    }

    if (isUndefined(adapter)) {
      throw new ParserError('Source did not match any registered parsers', {
        source,
        parserOptions: options,
      });
    }

    try {
      return adapter.parse(source, options);
    } catch (error: unknown) {
      throw new ParserError('Parsing encountered an unexpected error.', {
        source,
        parserOptions: options,
        cause: error,
      });
    }
  }
}

export default ApiDOMParser;
