import { expect } from 'chai';
import dedent from 'dedent';
import { includesClasses, hasElementSourceMap } from '@speclynx/apidom-datamodel';
import { sexprs, toValue } from '@speclynx/apidom-core';
import { parse } from '@speclynx/apidom-parser-adapter-yaml-1-2';

import {
  refractorPluginReplaceEmptyElement,
  refractOpenApi3_1,
  ComponentsElement,
  PathItemElement,
} from '../../../../src/index.ts';

describe('given empty value instead of InfoElement', function () {
  it('should replace empty value with semantic element', async function () {
    const yamlDefinition = dedent`
          openapi: 3.1.0
          info:
        `;
    const apiDOM = await parse(yamlDefinition);
    const openApiElement = refractOpenApi3_1(apiDOM.result, {
      plugins: [refractorPluginReplaceEmptyElement()],
    });

    expect(sexprs(openApiElement)).toMatchSnapshot();
  });
});

describe('given empty value instead of ContactElement', function () {
  it('should replace empty value with semantic element', async function () {
    const yamlDefinition = dedent`
          openapi: 3.1.0
          info:
            contact:
        `;
    const apiDOM = await parse(yamlDefinition);
    const openApiElement = refractOpenApi3_1(apiDOM.result, {
      plugins: [refractorPluginReplaceEmptyElement()],
    });

    expect(sexprs(openApiElement)).toMatchSnapshot();
  });
});

describe('given empty value instead for OpenAPI.components.schemas', function () {
  it('should replace empty value with semantic element', async function () {
    const yamlDefinition = dedent`
          openapi: 3.1.0
          components:
            schemas:
        `;
    const apiDOM = await parse(yamlDefinition);
    const openApiElement = refractOpenApi3_1(apiDOM.result, {
      plugins: [refractorPluginReplaceEmptyElement()],
    });
    const isComponentsSchemas = includesClasses(
      (openApiElement.get('components') as ComponentsElement).get('schemas')!,
      ['components-schemas'],
    );

    expect(sexprs(openApiElement)).toMatchSnapshot();
    expect(isComponentsSchemas).to.be.true;
  });
});

describe('given empty value instead for OpenAPI.components.schemas.*', function () {
  it('should replace empty value with semantic element', async function () {
    const yamlDefinition = dedent`
          openapi: 3.1.0
          components:
            schemas:
              Schema1:
        `;
    const apiDOM = await parse(yamlDefinition);
    const openApiElement = refractOpenApi3_1(apiDOM.result, {
      plugins: [refractorPluginReplaceEmptyElement()],
    });

    expect(sexprs(openApiElement)).toMatchSnapshot();
  });
});

describe('given empty value instead for Schema.properties.*', function () {
  it('should replace empty value with semantic element', async function () {
    const yamlDefinition = dedent`
          openapi: 3.1.0
          components:
            schemas:
              User:
                properties:
                  firstName:
        `;
    const apiDOM = await parse(yamlDefinition);
    const openApiElement = refractOpenApi3_1(apiDOM.result, {
      plugins: [refractorPluginReplaceEmptyElement()],
    });

    expect(sexprs(openApiElement)).toMatchSnapshot();
  });
});

describe('given empty value instead for Header.content.*', function () {
  it('should replace empty value with semantic element', async function () {
    const yamlDefinition = dedent`
          openapi: 3.1.0
          components:
            headers:
              X-Rate:
                content:
                  application/json:
        `;
    const apiDOM = await parse(yamlDefinition);
    const openApiElement = refractOpenApi3_1(apiDOM.result, {
      plugins: [refractorPluginReplaceEmptyElement()],
    });

    expect(sexprs(openApiElement)).toMatchSnapshot();
  });
});

describe('given empty value instead for Header.examples.*', function () {
  it('should replace empty value with semantic element', async function () {
    const yamlDefinition = dedent`
          openapi: 3.1.0
          components:
            headers:
              X-Rate:
                examples:
                  foo:
        `;
    const apiDOM = await parse(yamlDefinition);
    const openApiElement = refractOpenApi3_1(apiDOM.result, {
      plugins: [refractorPluginReplaceEmptyElement()],
    });

    expect(sexprs(openApiElement)).toMatchSnapshot();
  });
});

describe('given empty value instead for MediaType.itemSchema', function () {
  it('should replace empty value with semantic element', async function () {
    const yamlDefinition = dedent`
          openapi: 3.1.0
          components:
            requestBodies:
              RequestBody1:
                content:
                  application/jsonl:
                    itemSchema:
        `;
    const apiDOM = await parse(yamlDefinition);
    const openApiElement = refractOpenApi3_1(apiDOM.result, {
      plugins: [refractorPluginReplaceEmptyElement()],
    });

    expect(sexprs(openApiElement)).toMatchSnapshot();
  });
});

describe('given empty value instead for OAuthFlows.deviceAuthorization', function () {
  it('should replace empty value with semantic element', async function () {
    const yamlDefinition = dedent`
          openapi: 3.1.0
          components:
            securitySchemes:
              SecurityScheme1:
                type: oauth2
                flows:
                  deviceAuthorization:
        `;
    const apiDOM = await parse(yamlDefinition);
    const openApiElement = refractOpenApi3_1(apiDOM.result, {
      plugins: [refractorPluginReplaceEmptyElement()],
    });

    expect(sexprs(openApiElement)).toMatchSnapshot();
  });
});

describe('given empty value instead for PathItem.query', function () {
  it('should replace empty value with semantic element', async function () {
    const yamlDefinition = dedent`
          openapi: 3.1.0
          paths:
            /:
              query:
        `;
    const apiDOM = await parse(yamlDefinition);
    const openApiElement = refractOpenApi3_1(apiDOM.result, {
      plugins: [refractorPluginReplaceEmptyElement()],
    });

    expect(sexprs(openApiElement)).toMatchSnapshot();
  });
});

describe('given empty value instead for PathItem.additionalOperations', function () {
  it('should replace empty value with semantic element', async function () {
    const yamlDefinition = dedent`
          openapi: 3.1.0
          paths:
            /:
              additionalOperations:
        `;
    const apiDOM = await parse(yamlDefinition);
    const openApiElement = refractOpenApi3_1(apiDOM.result, {
      plugins: [refractorPluginReplaceEmptyElement()],
    });
    const isPathItemAdditionalOperations = includesClasses(
      (openApiElement.paths!.get('/') as PathItemElement).additionalOperations!,
      ['path-item-additional-operations'],
    );

    expect(sexprs(openApiElement)).toMatchSnapshot();
    expect(isPathItemAdditionalOperations).to.be.true;
  });
});

describe('given empty value instead for PathItem.additionalOperations.*', function () {
  it('should replace empty value with semantic element', async function () {
    const yamlDefinition = dedent`
          openapi: 3.1.0
          paths:
            /:
              additionalOperations:
                COPY:
        `;
    const apiDOM = await parse(yamlDefinition);
    const openApiElement = refractOpenApi3_1(apiDOM.result, {
      plugins: [refractorPluginReplaceEmptyElement()],
    });

    expect(sexprs(openApiElement)).toMatchSnapshot();
  });
});

describe('given empty value instead for MediaType.prefixEncoding', function () {
  it('should replace empty value with semantic element', async function () {
    const yamlDefinition = dedent`
          openapi: 3.1.0
          components:
            requestBodies:
              RequestBody1:
                content:
                  multipart/mixed:
                    prefixEncoding:
        `;
    const apiDOM = await parse(yamlDefinition);
    const openApiElement = refractOpenApi3_1(apiDOM.result, {
      plugins: [refractorPluginReplaceEmptyElement()],
    });

    expect(sexprs(openApiElement)).toMatchSnapshot();
  });
});

describe('given empty value instead for MediaType.itemEncoding', function () {
  it('should replace empty value with semantic element', async function () {
    const yamlDefinition = dedent`
          openapi: 3.1.0
          components:
            requestBodies:
              RequestBody1:
                content:
                  multipart/mixed:
                    itemEncoding:
        `;
    const apiDOM = await parse(yamlDefinition);
    const openApiElement = refractOpenApi3_1(apiDOM.result, {
      plugins: [refractorPluginReplaceEmptyElement()],
    });

    expect(sexprs(openApiElement)).toMatchSnapshot();
  });
});

describe('given empty value instead for Encoding.encoding', function () {
  it('should replace empty value with semantic element', async function () {
    const yamlDefinition = dedent`
          openapi: 3.1.0
          components:
            requestBodies:
              RequestBody1:
                content:
                  multipart/mixed:
                    itemEncoding:
                      encoding:
        `;
    const apiDOM = await parse(yamlDefinition);
    const openApiElement = refractOpenApi3_1(apiDOM.result, {
      plugins: [refractorPluginReplaceEmptyElement()],
    });

    expect(sexprs(openApiElement)).toMatchSnapshot();
  });
});

describe('given empty value instead for Encoding.encoding.*', function () {
  it('should replace empty value with semantic element', async function () {
    const yamlDefinition = dedent`
          openapi: 3.1.0
          components:
            requestBodies:
              RequestBody1:
                content:
                  multipart/mixed:
                    itemEncoding:
                      encoding:
                        Encoding1:
        `;
    const apiDOM = await parse(yamlDefinition);
    const openApiElement = refractOpenApi3_1(apiDOM.result, {
      plugins: [refractorPluginReplaceEmptyElement()],
    });

    expect(sexprs(openApiElement)).toMatchSnapshot();
  });
});

describe('given empty value instead for Encoding.prefixEncoding', function () {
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
        `;
    const apiDOM = await parse(yamlDefinition);
    const openApiElement = refractOpenApi3_1(apiDOM.result, {
      plugins: [refractorPluginReplaceEmptyElement()],
    });

    expect(sexprs(openApiElement)).toMatchSnapshot();
  });
});

describe('given empty value instead for Encoding.itemEncoding', function () {
  it('should replace empty value with semantic element', async function () {
    const yamlDefinition = dedent`
          openapi: 3.1.0
          components:
            requestBodies:
              RequestBody1:
                content:
                  multipart/mixed:
                    itemEncoding:
                      itemEncoding:
        `;
    const apiDOM = await parse(yamlDefinition);
    const openApiElement = refractOpenApi3_1(apiDOM.result, {
      plugins: [refractorPluginReplaceEmptyElement()],
    });

    expect(sexprs(openApiElement)).toMatchSnapshot();
  });
});

describe('given empty value instead for OpenAPI.components.mediaTypes', function () {
  it('should replace empty value with semantic element', async function () {
    const yamlDefinition = dedent`
          openapi: 3.1.0
          components:
            mediaTypes:
        `;
    const apiDOM = await parse(yamlDefinition);
    const openApiElement = refractOpenApi3_1(apiDOM.result, {
      plugins: [refractorPluginReplaceEmptyElement()],
    });
    const isComponentsMediaTypes = includesClasses(
      (openApiElement.get('components') as ComponentsElement).get('mediaTypes')!,
      ['components-media-types'],
    );

    expect(sexprs(openApiElement)).toMatchSnapshot();
    expect(isComponentsMediaTypes).to.be.true;
  });
});

describe('given empty value instead for OpenAPI.components.mediaTypes.*', function () {
  it('should replace empty value with semantic element', async function () {
    const yamlDefinition = dedent`
          openapi: 3.1.0
          components:
            mediaTypes:
              MediaType1:
        `;
    const apiDOM = await parse(yamlDefinition);
    const openApiElement = refractOpenApi3_1(apiDOM.result, {
      plugins: [refractorPluginReplaceEmptyElement()],
    });

    expect(sexprs(openApiElement)).toMatchSnapshot();
  });
});

describe('given OpenAPI definition with no empty values', function () {
  it('should do nothing', async function () {
    const yamlDefinition = dedent`
          openapi: 3.1.0
          jsonSchemaDialect: https://spec.openapis.org/oas/3.1/dialect/base
        `;
    const apiDOM = await parse(yamlDefinition);
    const openApiElement = refractOpenApi3_1(apiDOM.result, {
      plugins: [refractorPluginReplaceEmptyElement()],
    });

    expect(sexprs(openApiElement)).toMatchSnapshot();
  });
});

describe('given OpenAPI definition with empty values', function () {
  it('should generate proper source maps', async function () {
    const yamlDefinition = dedent`
          openapi: 3.1.0
          info:
        `;
    const apiDOM = await parse(yamlDefinition, { sourceMap: true });
    const openApiElement = refractOpenApi3_1(apiDOM.result, {
      plugins: [refractorPluginReplaceEmptyElement()],
    });
    const { info: infoValue } = openApiElement;

    expect(hasElementSourceMap(infoValue!)).to.be.true;
    expect(infoValue!.startLine).to.equal(1);
    expect(infoValue!.startCharacter).to.equal(5);
    expect(infoValue!.startOffset).to.equal(20);
    expect(infoValue!.endLine).to.equal(1);
    expect(infoValue!.endCharacter).to.equal(5);
    expect(infoValue!.endOffset).to.equal(20);
  });
});

// https://github.com/speclynx/apidom/issues/694
describe('given replaced empty value filled in and refracted again', function () {
  it('should keep its content', async function () {
    const apiDOM = await parse('openapi: 3.1.0\ninfo:\n');
    const plugins = () => [refractorPluginReplaceEmptyElement()];
    const openApiElement = refractOpenApi3_1(apiDOM.result, { plugins: plugins() });
    openApiElement.info!.set('title', 'API');
    const refracted = refractOpenApi3_1(openApiElement, { plugins: plugins() });

    expect(toValue(refracted.info)).to.deep.equal({ title: 'API' });
  });
});

describe('given empty value for links keyword', function () {
  it('should replace empty value with semantic element', async function () {
    const yamlDefinition = dedent`
          openapi: 3.1.0
          components:
            schemas:
              Schema1:
                links:
        `;
    const apiDOM = await parse(yamlDefinition);
    const openApiElement = refractOpenApi3_1(apiDOM.result, {
      plugins: [refractorPluginReplaceEmptyElement()],
    });

    expect(sexprs(openApiElement)).toMatchSnapshot();
  });
});

describe('given empty values for LinkDescriptionElement fields', function () {
  it('should replace empty values with semantic elements', async function () {
    const yamlDefinition = dedent`
          openapi: 3.1.0
          components:
            schemas:
              Schema1:
                links:
                  - rel: self
                    hrefSchema:
                    targetSchema:
                    submissionSchema:
                    headerSchema:
                    templatePointers:
                    templateRequired:
                    targetHints:
        `;
    const apiDOM = await parse(yamlDefinition);
    const openApiElement = refractOpenApi3_1(apiDOM.result, {
      plugins: [refractorPluginReplaceEmptyElement()],
    });

    expect(sexprs(openApiElement)).toMatchSnapshot();
  });
});
