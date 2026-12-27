import { expect } from 'chai';
import dedent from 'dedent';
import { sexprs } from '@speclynx/apidom-core';
import { parse } from '@speclynx/apidom-parser-adapter-yaml-1-2';

import { refractorPluginReplaceEmptyElement, refractOpenApi3_1 } from '../../../../src/index.ts';

describe('given empty value instead of ServerElement', function () {
  it('should replace empty value with semantic element', async function () {
    const yamlDefinition = dedent`
          openapi: 3.1.0
          servers:
           -
        `;
    const apiDOM = await parse(yamlDefinition);
    const openApiElement = refractOpenApi3_1(apiDOM.result, {
      plugins: [refractorPluginReplaceEmptyElement()],
    });

    expect(sexprs(openApiElement)).toMatchSnapshot();
  });
});

describe('given empty value instead of SecurityRequirementElement', function () {
  it('should replace empty value with semantic element', async function () {
    const yamlDefinition = dedent`
          openapi: 3.1.0
          security:
           -
        `;
    const apiDOM = await parse(yamlDefinition);
    const openApiElement = refractOpenApi3_1(apiDOM.result, {
      plugins: [refractorPluginReplaceEmptyElement()],
    });

    expect(sexprs(openApiElement)).toMatchSnapshot();
  });
});

describe('given multiple empty values instead of TagElement', function () {
  it('should replace empty values with semantic elements', async function () {
    const yamlDefinition = dedent`
          openapi: 3.1.0
          tags:
           -
           -
        `;
    const apiDOM = await parse(yamlDefinition);
    const openApiElement = refractOpenApi3_1(apiDOM.result, {
      plugins: [refractorPluginReplaceEmptyElement()],
    });

    expect(sexprs(openApiElement)).toMatchSnapshot();
  });
});

describe('given empty value instead of EncodingElement in MediaType.prefixEncoding', function () {
  it('should replace empty value with semantic element', async function () {
    const yamlDefinition = dedent`
          openapi: 3.1.0
          components:
            requestBodies:
              RequestBody1:
                content:
                  multipart/mixed:
                    prefixEncoding:
                      -
        `;
    const apiDOM = await parse(yamlDefinition);
    const openApiElement = refractOpenApi3_1(apiDOM.result, {
      plugins: [refractorPluginReplaceEmptyElement()],
    });

    expect(sexprs(openApiElement)).toMatchSnapshot();
  });
});

describe('given empty value instead of EncodingElement in Encoding.prefixEncoding', function () {
  it('should replace empty value with semantic element', async function () {
    const yamlDefinition = dedent`
          openapi: 3.1.0
          components:
            requestBodies:
              RequestBody1:
                content:
                  multipart/mixed:
                    itemEncoding:
                      prefixEncoding:
                        -
        `;
    const apiDOM = await parse(yamlDefinition);
    const openApiElement = refractOpenApi3_1(apiDOM.result, {
      plugins: [refractorPluginReplaceEmptyElement()],
    });

    expect(sexprs(openApiElement)).toMatchSnapshot();
  });
});

describe('given empty values instead of SchemaElement for allOf keyword', function () {
  it('should replace empty values with semantic elements', async function () {
    const yamlDefinition = dedent`
          openapi: 3.1.0
          components:
            schemas:
              Schema1:
                allOf:
                 -
        `;
    const apiDOM = await parse(yamlDefinition);
    const openApiElement = refractOpenApi3_1(apiDOM.result, {
      plugins: [refractorPluginReplaceEmptyElement()],
    });

    expect(sexprs(openApiElement)).toMatchSnapshot();
  });
});

describe('given empty values instead of LinkDescriptionElement for links keyword', function () {
  it('should replace empty values with semantic elements', async function () {
    const yamlDefinition = dedent`
          openapi: 3.1.0
          components:
            schemas:
              Schema1:
                links:
                  -
        `;
    const apiDOM = await parse(yamlDefinition);
    const openApiElement = refractOpenApi3_1(apiDOM.result, {
      plugins: [refractorPluginReplaceEmptyElement()],
    });

    expect(sexprs(openApiElement)).toMatchSnapshot();
  });
});
