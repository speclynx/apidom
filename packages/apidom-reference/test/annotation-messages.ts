import { Buffer } from 'node:buffer';
import { assert } from 'chai';
import { Element, ParseResultElement, isParseResultElement } from '@speclynx/apidom-datamodel';
import { toValue } from '@speclynx/apidom-core';

import { parse, dereference } from '../src/configuration/saturated.ts';

const targetURI = 'https://example.com/target.json';
const info = { title: 'title', version: '1.0.0' };
const arazzo = {
  arazzo: '1.0.1',
  info,
  sourceDescriptions: [{ name: 'api', url: './target.json', type: 'openapi' }],
  workflows: [],
};
const overlay = { overlay: '1.2.0', info, extends: './target.json', actions: [] };

const getAnnotations = (parseResult: ParseResultElement): unknown[] =>
  [...parseResult].flatMap((item: Element) =>
    isParseResultElement(item)
      ? [...item.annotations].map((annotation) => toValue(annotation))
      : [],
  );

describe('annotation messages', function () {
  for (const [document, mediaType, target] of [
    [arazzo, 'application/vnd.oai.workflows+json;version=1.0.1', 'source description'],
    [overlay, 'application/vnd.oai.overlay+json;version=1.2.0', 'extends target'],
  ] as [object, string, string][]) {
    for (const [description, resolver, reason] of [
      [
        'say why the file cannot be read',
        {
          canRead: () => true,
          read: () => {
            throw new Error('Not found');
          },
        },
        `Error while reading file "${targetURI}": Not found`,
      ],
      [
        'not repeat the message of an error without a cause',
        {
          canRead: () => {
            throw new Error('Denied');
          },
        },
        'Denied',
      ],
      [
        'accept a thrown value that is not an error',
        {
          canRead: () => {
            throw 'Denied';
          },
        },
        'Denied',
      ],
    ] as [string, { canRead: () => boolean; read?: () => Buffer }, string][]) {
      const resolve = {
        resolvers: [
          {
            name: 'memory',
            canRead: ({ uri }: { uri: string }) => uri !== targetURI || resolver.canRead(),
            read: ({ uri }: { uri: string }) =>
              uri === targetURI ? resolver.read?.() : Buffer.from(JSON.stringify(document)),
          },
        ],
      };

      specify(`should ${description} when parsing ${target}`, async function () {
        const parseResult = await parse('https://example.com/entry.json', {
          resolve,
          parse: { mediaType, parserOpts: { sourceDescriptions: true, extends: true } },
        });

        assert.deepEqual(getAnnotations(parseResult), [
          `Error parsing ${target} "${targetURI}": ${reason}`,
        ]);
      });

      specify(`should ${description} when dereferencing ${target}`, async function () {
        const parseResult = await dereference('https://example.com/entry.json', {
          resolve,
          parse: { mediaType },
          dereference: { strategyOpts: { sourceDescriptions: true, extends: true } },
        });

        assert.deepEqual(getAnnotations(parseResult), [
          `Error dereferencing ${target} "${targetURI}": ${reason}`,
        ]);
      });
    }
  }
});
