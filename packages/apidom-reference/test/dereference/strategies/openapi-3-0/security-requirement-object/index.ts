import path from 'node:path';
import { assert } from 'chai';
import { toValue } from '@speclynx/apidom-core';
import type { Element, ObjectElement } from '@speclynx/apidom-datamodel';
import {
  isSecuritySchemeElement,
  mediaTypes,
  type SecuritySchemeElement,
} from '@speclynx/apidom-ns-openapi-3-0';
import { evaluate } from '@speclynx/apidom-json-pointer';
import { fileURLToPath } from 'node:url';

import { dereference, dereferenceApiDOM, parse } from '../../../../../src/index.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootFixturePath = path.join(__dirname, 'fixtures');

const securitySchemeOf = (
  dereferenced: Element,
  requirementPointer: string,
  name: string,
): SecuritySchemeElement | undefined => {
  const requirement = evaluate<ObjectElement>(dereferenced, requirementPointer);
  return requirement.getKey(name)?.meta.get('securityScheme') as SecuritySchemeElement | undefined;
};

describe('dereference', function () {
  context('strategies', function () {
    context('openapi-3-0', function () {
      context('Security Requirement Object', function () {
        context('given component names', function () {
          const fixturePath = path.join(rootFixturePath, 'component-name');

          specify('should set Security Scheme Object as metadata of the key', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const dereferenced = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const securityScheme = securitySchemeOf(dereferenced, '/0/security/0', 'api_key');

            assert.isTrue(isSecuritySchemeElement(securityScheme));
            assert.strictEqual(toValue(securityScheme!.meta.get('ref-origin')), rootFilePath);
            assert.strictEqual(
              toValue(securityScheme!.meta.get('ref-origin-pointer')),
              '/components/securitySchemes/api_key',
            );
          });

          specify('should leave a key that names no Security Scheme Object', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const dereferenced = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });

            assert.isUndefined(securitySchemeOf(dereferenced, '/0/security/0', 'unknown'));
            assert.isTrue(
              isSecuritySchemeElement(securitySchemeOf(dereferenced, '/0/security/0', 'api_key')),
            );
            assert.deepEqual(toValue(evaluate(dereferenced, '/0/security')), [
              { api_key: [], unknown: [] },
            ]);
          });
        });

        context('given component name of a Reference Object', function () {
          const fixturePath = path.join(rootFixturePath, 'component-ref');

          specify('should set the Security Scheme Object it resolves to', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const dereferenced = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const securityScheme = securitySchemeOf(dereferenced, '/0/security/0', 'viaRef');

            assert.isTrue(isSecuritySchemeElement(securityScheme));
            assert.strictEqual(toValue(securityScheme!.get('scheme')), 'bearer');
            assert.strictEqual(
              toValue(securityScheme!.meta.get('ref-origin')),
              path.join(fixturePath, 'shared.json'),
            );
          });
        });

        context('given component name in a referenced document', function () {
          const fixturePath = path.join(rootFixturePath, 'entry-document');

          specify('should look it up in the entry document', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const dereferenced = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const securityScheme = securitySchemeOf(
              dereferenced,
              '/0/paths/~1a/get/security/0',
              'MySecurity',
            );

            assert.isTrue(isSecuritySchemeElement(securityScheme));
            assert.strictEqual(toValue(securityScheme!.get('scheme')), 'bearer');
          });
        });

        context('given single element passed to dereferenceApiDOM', function () {
          const rootFilePath = path.join(rootFixturePath, 'single-element', 'root.json');

          specify('should look component names up in its document', async function () {
            const parseResult = await parse(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
            });
            const operationElement = evaluate<Element>(parseResult.api!, '/paths/~1a/get');
            const dereferenced = await dereferenceApiDOM(operationElement, {
              parse: { mediaType: mediaTypes.latest('json') },
              resolve: { baseURI: `${rootFilePath}#/paths/~1a/get` },
            });
            const securityScheme = securitySchemeOf(dereferenced, '/security/0', 'api_key');

            assert.isTrue(isSecuritySchemeElement(securityScheme));
            assert.strictEqual(toValue(securityScheme!.meta.get('ref-origin')), rootFilePath);
          });
        });

        context('given component name of an unresolvable Reference Object', function () {
          const fixturePath = path.join(rootFixturePath, 'component-ref-unresolvable');

          specify('should leave the key as it is given continueOnError', async function () {
            const rootFilePath = path.join(fixturePath, 'root.json');
            const errors: Error[] = [];
            const dereferenced = await dereference(rootFilePath, {
              parse: { mediaType: mediaTypes.latest('json') },
              dereference: { continueOnError: (error: Error) => errors.push(error) },
            });

            assert.isNotEmpty(errors);
            assert.isUndefined(securitySchemeOf(dereferenced, '/0/security/0', 'viaRef'));
          });
        });
      });
    });
  });
});
