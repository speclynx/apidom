import { Buffer } from 'node:buffer';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { assert } from 'chai';
import { Element, ObjectElement, ParseResultElement } from '@speclynx/apidom-datamodel';
import { toValue } from '@speclynx/apidom-core';

import {
  parse,
  readFile,
  resolve,
  resolveApiDOM,
  dereference,
  dereferenceApiDOM,
  bundle,
  mergeOptions,
  options as defaultOptions,
} from '../src/configuration/saturated.ts';
import { parseSourceDescriptions } from '../src/parse/parsers/arazzo-json-1/index.ts';
import { parseExtends } from '../src/parse/parsers/overlay-json-1/index.ts';
import { dereferenceSourceDescriptions } from '../src/dereference/strategies/arazzo-1/index.ts';
import { dereferenceExtends } from '../src/dereference/strategies/overlay-1/index.ts';

const info = { title: 'API', version: '1.0.0' };
const externalRef = (name: string) => `./${encodeURIComponent(name)}`;

const definitions: Record<string, { mediaType: string; root: (name: string) => object }> = {
  'openapi-2': {
    mediaType: 'application/openapi+json;version=2.0',
    root: (name) => ({
      swagger: '2.0',
      info,
      paths: { '/a': { $ref: `${externalRef(name)}#/pathItem` } },
      definitions: {
        Internal: { type: 'object', properties: { self: { $ref: '#/definitions/Tag' } } },
        External: { $ref: `${externalRef(name)}#/schema` },
        Tag: { type: 'string' },
      },
    }),
  },
  'openapi-3-0': {
    mediaType: 'application/openapi+json;version=3.0.4',
    root: (name) => ({
      openapi: '3.0.4',
      info,
      paths: { '/a': { $ref: `${externalRef(name)}#/pathItem` } },
      components: {
        schemas: {
          Internal: {
            type: 'object',
            properties: { self: { $ref: '#/components/schemas/Tag' } },
          },
          External: { $ref: `${externalRef(name)}#/schema` },
          Tag: { type: 'string' },
        },
      },
    }),
  },
  'openapi-3-1': {
    mediaType: 'application/openapi+json;version=3.1.2',
    root: (name) => ({
      openapi: '3.1.2',
      info,
      paths: { '/a': { $ref: `${externalRef(name)}#/pathItem` } },
      components: {
        schemas: {
          Internal: {
            type: 'object',
            properties: { self: { $ref: '#/components/schemas/Tag' } },
          },
          External: { $ref: `${externalRef(name)}#/schema` },
          Tag: { type: 'string' },
        },
      },
    }),
  },
  'asyncapi-2': {
    mediaType: 'application/vnd.aai.asyncapi+json;version=2.6.0',
    root: (name) => ({
      asyncapi: '2.6.0',
      info,
      channels: {},
      components: {
        schemas: {
          Internal: {
            type: 'object',
            properties: { self: { $ref: '#/components/schemas/Tag' } },
          },
          External: { $ref: `${externalRef(name)}#/schema` },
          Tag: { type: 'string' },
        },
      },
    }),
  },
  'arazzo-1': {
    mediaType: 'application/vnd.oai.workflows+json;version=1.0.1',
    root: (name) => ({
      arazzo: '1.0.1',
      info,
      sourceDescriptions: [{ name: 'api', url: externalRef(name), type: 'openapi' }],
      workflows: [],
      components: {
        inputs: {
          Internal: { type: 'object', properties: { self: { $ref: '#/components/inputs/Tag' } } },
          External: { $ref: `${externalRef(name)}#/schema` },
          Tag: { type: 'string' },
        },
      },
    }),
  },
};

const external = {
  openapi: '3.1.2',
  info,
  pathItem: { get: { responses: { 200: { description: 'ok' } } } },
  schema: { type: 'object', properties: { tag: { $ref: '#/tag' } } },
  tag: { type: 'integer' },
};

// https://github.com/speclynx/apidom/issues/894
describe('names of files and folders', function () {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'apidom-reference-'));

  after(function () {
    fs.rmSync(dir, { recursive: true });
  });

  const write = (name: string, root: (name: string) => object): string => {
    const folder = path.join(dir, name);
    const rootPath = path.join(folder, `root ${name}.json`);

    fs.mkdirSync(folder, { recursive: true });
    fs.writeFileSync(rootPath, JSON.stringify(root(`ex ${name}.json`)));
    fs.writeFileSync(path.join(folder, `ex ${name}.json`), JSON.stringify(external));

    return pathToFileURL(rootPath).href;
  };

  // the name is a part of the URLs written to the result
  const serialize = (element: ParseResultElement, name: string): string =>
    JSON.stringify(toValue(element)).replaceAll(encodeURIComponent(name), 'plain');

  for (const [spec, { mediaType, root }] of Object.entries(definitions)) {
    const options = { parse: { mediaType } };

    for (const name of ['c#', '100%', '50%20off', 'a%23b', 'ü [1]']) {
      specify(`should dereference ${spec} definition given "${name}"`, async function () {
        const uri = write(name, root);
        const actual = await dereference(uri, options);
        const expected = await dereference(write('plain', root), options);

        assert.strictEqual((await resolve(uri, options)).size, 2);
        assert.strictEqual(serialize(actual, name), serialize(expected, 'plain'));
      });

      specify(`should bundle ${spec} definition given "${name}"`, async function () {
        const actual = await bundle(write(name, root), options);
        const expected = await bundle(write('plain', root), options);

        assert.strictEqual(serialize(actual, name), serialize(expected, 'plain'));
      });
    }
  }

  for (const name of ['c#', '100%']) {
    specify(`should process a file system path given "${name}"`, async function () {
      const { mediaType, root } = definitions['arazzo-1'];
      const options = { parse: { mediaType } };
      const fileURL = write(name, root);
      const uri = fileURLToPath(fileURL);
      const parseResult = await parse(uri, options);
      const expected = serialize(await dereference(fileURL, options), name);

      assert.strictEqual(serialize(await dereference(uri, options), name), expected);
      assert.strictEqual(
        serialize(
          await dereferenceApiDOM(parseResult, { ...options, resolve: { baseURI: fileURL } }),
          name,
        ),
        expected,
      );

      assert.strictEqual(
        serialize(await bundle(uri, options), name),
        serialize(await bundle(fileURL, options), name),
      );
      assert.strictEqual((await resolve(uri, options)).size, 2);
      assert.strictEqual(
        (await resolveApiDOM(parseResult, { ...options, resolve: { baseURI: fileURL } })).size,
        2,
      );
      assert.deepEqual(await readFile(uri), fs.readFileSync(uri));

      for (const [sourceDescription] of [
        await parseSourceDescriptions(
          parseResult,
          uri,
          mergeOptions(defaultOptions, { parse: { parserOpts: { sourceDescriptions: true } } }),
        ),
        await dereferenceSourceDescriptions(
          parseResult,
          uri,
          mergeOptions(defaultOptions, {
            dereference: { strategyOpts: { sourceDescriptions: true } },
          }),
        ),
      ]) {
        assert.lengthOf(sourceDescription.errors, 0);
        assert.isDefined(sourceDescription.api);
      }
    });

    specify(`should process extends given a file system path with "${name}"`, async function () {
      const overlay = { overlay: '1.2.0', info, extends: './root.json', actions: [] };
      const folder = path.join(dir, name);
      const uri = path.join(folder, 'overlay.json');
      fs.mkdirSync(folder, { recursive: true });
      fs.writeFileSync(uri, JSON.stringify(overlay));
      fs.writeFileSync(path.join(folder, 'root.json'), JSON.stringify(external));

      for (const processExtends of [parseExtends, dereferenceExtends]) {
        const parseResult = await parse(uri, {
          parse: { mediaType: 'application/vnd.oai.overlay+json;version=1.2.0' },
        });
        await processExtends(parseResult, uri, defaultOptions);

        const extendsResult = [...parseResult].find((item) => item.classes.includes('extends'));
        assert.strictEqual(
          extendsResult?.meta.get('retrievalURI'),
          pathToFileURL(path.join(folder, 'root.json')).pathname,
        );
      }
    });
  }

  specify('should start the fragment of baseURI at the first #', async function () {
    const { mediaType, root } = definitions['openapi-3-0'];
    const options = { parse: { mediaType } };
    const uri = fileURLToPath(write('100%', root));
    const parseResult = await parse(uri, options);
    const getPathItem = (api: ParseResultElement): Element =>
      ((api.result as ObjectElement).get('paths') as ObjectElement).get('/a')!;
    const pathItem = getPathItem(parseResult);
    const baseURI = `${path.join(path.dirname(uri), 'openapi')}#/paths/~1a.json`;

    assert.deepEqual(
      toValue(await dereferenceApiDOM(pathItem, { ...options, resolve: { baseURI } })),
      toValue(getPathItem(await dereference(uri, options))),
    );
    assert.strictEqual(
      (await resolveApiDOM(pathItem, { ...options, resolve: { baseURI } })).size,
      2,
    );
  });

  for (const [spec, { mediaType, root }] of Object.entries(definitions)) {
    specify(`should request the URL a ${spec} definition refers to`, async function () {
      const name = 'a+b/c d%#.json';
      const requestedURLs = new Set<string>();
      const resolver = {
        name: 'http',
        canRead: () => true,
        read: ({ uri }: { uri: string }) => {
          requestedURLs.add(uri);
          return Buffer.from(JSON.stringify(uri.endsWith('/root.json') ? root(name) : external));
        },
      };
      const uri = 'https://example.com/root.json';
      const options = { parse: { mediaType }, resolve: { resolvers: [resolver] } };

      await dereference(uri, options);
      await bundle(uri, options);

      assert.deepEqual([...requestedURLs], [uri, 'https://example.com/a%2Bb%2Fc%20d%25%23.json']);
    });
  }

  for (const [spec, mediaType, root] of [
    [
      'OpenAPI 3.2',
      'application/openapi+json;version=3.2.0',
      ($self: string, $ref: string) => ({
        openapi: '3.2.0',
        $self,
        info,
        components: {
          schemas: { A: { $ref: `${$ref}#/components/schemas/B` }, B: { type: 'string' } },
        },
      }),
    ],
    [
      'Arazzo 1.1',
      'application/vnd.oai.workflows+json;version=1.1.0',
      ($self: string, $ref: string) => ({
        arazzo: '1.1.0',
        $self,
        info,
        sourceDescriptions: [],
        workflows: [],
        components: {
          inputs: { A: { $ref: `${$ref}#/components/inputs/B` }, B: { type: 'string' } },
        },
      }),
    ],
  ] as [string, string, ($self: string, $ref: string) => object][]) {
    for (const [$self, $ref] of [
      ['https://example.com/~a', 'https://example.com/%7Ea'],
      ['https://example.com/%7Ea', 'https://example.com/~a'],
    ]) {
      specify(`should find ${spec} document with $self ${$self} given ${$ref}`, async function () {
        const uri = 'https://example.com/root.json';
        const requestedURLs: string[] = [];
        const resolver = {
          name: 'http',
          canRead: () => true,
          read: (file: { uri: string }) => {
            requestedURLs.push(file.uri);
            return Buffer.from(JSON.stringify(root($self, $ref)));
          },
        };
        const options = { parse: { mediaType }, resolve: { resolvers: [resolver] } };

        await dereference(uri, options);
        const bundled = await bundle(uri, options);

        assert.deepEqual(requestedURLs, [uri, uri]);
        assert.deepEqual(toValue(bundled.result), root($self, $ref));
      });
    }
  }
});
