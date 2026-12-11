import {
  mediaTypes as openAPI3_0MediaTypes,
  refractOpenApi3_0,
} from '@speclynx/apidom-ns-openapi-3-0';
import {
  mediaTypes as openAPI3_1MediaTypes,
  isOpenApi3_1Element,
} from '@speclynx/apidom-ns-openapi-3-1';
import {
  ParseResultElement,
  AnnotationElement,
  isStringElement,
  cloneDeep,
} from '@speclynx/apidom-datamodel';
import { dispatchRefractorPlugins as dispatchPlugins, toValue } from '@speclynx/apidom-core';
import { File } from '@speclynx/apidom-reference';

import ConvertStrategy from '../ConvertStrategy.ts';
import openAPIVersionRefractorPlugin from './refractor-plugins/openapi-version.ts';
import webhooksRefractorPlugin from './refractor-plugins/webhooks.ts';
import securitySchemeTypeRefractorPlugin from './refractor-plugins/security-scheme-type.ts';
import securityRequirementsEmptyRolesRefractorPlugin from './refractor-plugins/security-requirements-empty-roles.ts';
import type { ConverterOptions } from '../../options/index.ts';
import createToolbox from './toolbox.ts';
import infoSummaryRefractorPlugin from './refractor-plugins/info-summary.ts';
import licenseIdentifierRefractorPlugin from './refractor-plugins/license-identifier.ts';
import referenceDescriptionRefractorPlugin from './refractor-plugins/reference-description.ts';
import referenceSummaryRefractorPlugin from './refractor-plugins/reference-summary.ts';

const dispatchPluginsAsync = dispatchPlugins[Symbol.for('nodejs.util.promisify.custom')];

const openAPI3_0_3MediaTypes = [
  openAPI3_0MediaTypes.findBy('3.0.3', 'generic'),
  openAPI3_0MediaTypes.findBy('3.0.3', 'json'),
  openAPI3_0MediaTypes.findBy('3.0.3', 'yaml'),
];

// the OpenAPI 3.1 namespace also covers OpenAPI 3.2.x, which this strategy doesn't convert
const openAPI3_1_xMediaTypes = openAPI3_1MediaTypes.filter((mediaType) =>
  mediaType.includes('version=3.1.'),
);

class OpenAPI31ToOpenAPI30ConvertStrategy extends ConvertStrategy {
  constructor() {
    super({ name: 'openapi-3-1-to-openapi-3-0-3' });
  }

  canConvert(file: File, options: ConverterOptions): boolean {
    let hasRecognizedSourceMediaType = false;
    const hasRecognizedTargetMediaType = openAPI3_0_3MediaTypes.includes(
      options.convert.targetMediaType,
    );

    // source detection
    if (openAPI3_1_xMediaTypes.includes(options.convert.sourceMediaType)) {
      hasRecognizedSourceMediaType = true;
    } else if (file.mediaType !== 'text/plain') {
      hasRecognizedSourceMediaType = openAPI3_1_xMediaTypes.includes(file.mediaType);
    } else {
      const api = file.parseResult?.result;
      hasRecognizedSourceMediaType =
        isOpenApi3_1Element(api) &&
        isStringElement(api.openapi) &&
        (toValue(api.openapi) as string).startsWith('3.1.');
    }

    return hasRecognizedSourceMediaType && hasRecognizedTargetMediaType;
  }

  async convert(file: File): Promise<ParseResultElement> {
    const annotations: AnnotationElement[] = [];
    const parseResultElement: ParseResultElement = await dispatchPluginsAsync(
      cloneDeep(file.parseResult!),
      [
        openAPIVersionRefractorPlugin(),
        webhooksRefractorPlugin({ annotations }),
        securitySchemeTypeRefractorPlugin({ annotations }),
        securityRequirementsEmptyRolesRefractorPlugin({ annotations }),
        infoSummaryRefractorPlugin({ annotations }),
        licenseIdentifierRefractorPlugin({ annotations }),
        referenceDescriptionRefractorPlugin({ annotations }),
        referenceSummaryRefractorPlugin({ annotations }),
      ],
      {
        toolboxCreator: createToolbox,
      },
    );

    annotations.forEach((a) => parseResultElement.push(a));
    parseResultElement.replaceResult(refractOpenApi3_0(parseResultElement.api));

    return parseResultElement;
  }
}

export default OpenAPI31ToOpenAPI30ConvertStrategy;
