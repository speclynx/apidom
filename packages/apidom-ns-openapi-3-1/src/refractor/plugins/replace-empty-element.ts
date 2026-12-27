import {
  NullElement,
  ArrayElement,
  ObjectElement,
  isArrayElement,
  isMemberElement,
  includesClasses,
  cloneDeep,
  SourceMapElement,
  StyleElement,
} from '@speclynx/apidom-datamodel';
import { toValue } from '@speclynx/apidom-core';
import { Path, getNodeType } from '@speclynx/apidom-traverse';
import { LinkDescriptionElement } from '@speclynx/apidom-ns-json-schema-2020-12';
import {
  ServersElement,
  SecurityElement,
  TagsElement,
  ServerVariablesElement,
  ComponentsSchemasElement,
  ComponentsResponsesElement,
  ComponentsParametersElement,
  ComponentsExamplesElement,
  ComponentsRequestBodiesElement,
  ComponentsHeadersElement,
  ComponentsSecuritySchemesElement,
  ComponentsLinksElement,
  ComponentsCallbacksElement,
  PathItemServersElement,
  PathItemParametersElement,
  OperationParametersElement,
  ParameterExamplesElement,
  ParameterContentElement,
  HeaderExamplesElement,
  HeaderContentElement,
  OperationTagsElement,
  OperationCallbacksElement,
  OperationSecurityElement,
  OperationServersElement,
  RequestBodyContentElement,
  MediaTypeExamplesElement,
  MediaTypeEncodingElement,
  EncodingHeadersElement,
  ResponseHeadersElement,
  ResponseContentElement,
  ResponseLinksElement,
  DiscriminatorMappingElement,
  OAuthFlowScopesElement,
} from '@speclynx/apidom-ns-openapi-3-0';

/**
 * OpenAPI 3.1.x and 3.2.x specification elements.
 */
import InfoElement from '../../elements/Info.ts';
import ContactElement from '../../elements/Contact.ts';
import LicenseElement from '../../elements/License.ts';
import PathsElement from '../../elements/Paths.ts';
import PathItemElement from '../../elements/PathItem.ts';
import ComponentsElement from '../../elements/Components.ts';
import ExternalDocumentationElement from '../../elements/ExternalDocumentation.ts';
import OperationElement from '../../elements/Operation.ts';
import SchemaElement from '../../elements/Schema.ts';
import RequestBodyElement from '../../elements/RequestBody.ts';
import ResponsesElement from '../../elements/Responses.ts';
import ResponseElement from '../../elements/Response.ts';
import ServerElement from '../../elements/Server.ts';
import DiscriminatorElement from '../../elements/Discriminator.ts';
import XmlElement from '../../elements/Xml.ts';
import OAuthFlowsElement from '../../elements/OAuthFlows.ts';
import OAuthFlowElement from '../../elements/OAuthFlow.ts';
import ServerVariableElement from '../../elements/ServerVariable.ts';
import ParameterElement from '../../elements/Parameter.ts';
import ExampleElement from '../../elements/Example.ts';
import HeaderElement from '../../elements/Header.ts';
import SecuritySchemeElement from '../../elements/SecurityScheme.ts';
import LinkElement from '../../elements/Link.ts';
import CallbackElement from '../../elements/Callback.ts';
import MediaTypeElement from '../../elements/MediaType.ts';
import EncodingElement from '../../elements/Encoding.ts';
import SecurityRequirementElement from '../../elements/SecurityRequirement.ts';
import TagElement from '../../elements/Tag.ts';
// non-concrete Elements (NCEs)
import ComponentsPathItemsElement from '../../elements/nces/ComponentsPathItems.ts';
import ComponentsMediaTypesElement from '../../elements/nces/ComponentsMediaTypes.ts';
import EncodingEncodingElement from '../../elements/nces/EncodingEncoding.ts';
import EncodingPrefixEncodingElement from '../../elements/nces/EncodingPrefixEncoding.ts';
import MediaTypePrefixEncodingElement from '../../elements/nces/MediaTypePrefixEncoding.ts';
import PathItemAdditionalOperationsElement from '../../elements/nces/PathItemAdditionalOperations.ts';
import WebhooksElement from '../../elements/nces/Webhooks.ts';

/**
 * This plugin is specific to YAML 1.2 format, which allows defining key-value pairs
 * with empty key, empty value, or both. If the value is not provided in YAML format,
 * this plugin compensates for this missing value with the most appropriate semantic element type.
 *
 * https://yaml.org/spec/1.2.2/#72-empty-nodes
 *
 * @example
 *
 * ```yaml
 * openapi: 3.1.2
 * info:
 * ```
 * Refracting result without this plugin:
 *
 *  (OpenApi3_1Element
 *    (MemberElement
 *      (StringElement)
 *      (OpenapiElement))
 *    (MemberElement
 *      (StringElement)
 *      (NullElement))
 *
 * Refracting result with this plugin:
 *
 *  (OpenApi3_1Element
 *    (MemberElement
 *      (StringElement)
 *      (OpenapiElement))
 *    (MemberElement
 *      (StringElement)
 *      (InfoElement))
 */

const schema = {
  // concrete types handling (CTs)
  OpenApi3_1Element: {
    info(...args: any[]) {
      return new InfoElement(...args);
    },
    servers(...args: any[]) {
      return new ServersElement(...args);
    },
    paths(...args: any[]) {
      return new PathsElement(...args);
    },
    webhooks(...args: any[]) {
      return new WebhooksElement(...args);
    },
    components(...args: any[]) {
      return new ComponentsElement(...args);
    },
    security(...args: any[]) {
      return new SecurityElement(...args);
    },
    tags(...args: any[]) {
      return new TagsElement(...args);
    },
    externalDocs(...args: any[]) {
      return new ExternalDocumentationElement(...args);
    },
  },
  InfoElement: {
    contact(...args: any[]) {
      return new ContactElement(...args);
    },
    license(...args: any[]) {
      return new LicenseElement(...args);
    },
  },
  ServerElement: {
    variables(...args: any[]) {
      return new ServerVariablesElement(...args);
    },
  },
  ServerVariableElement: {
    enum(...args: any[]) {
      return new ArrayElement(...args);
    },
  },
  PathsElement: {
    '[key: *]': function key(...args: any[]) {
      return new PathItemElement(...args);
    },
  },
  PathItemElement: {
    get(...args: any[]) {
      return new OperationElement(...args);
    },
    put(...args: any[]) {
      return new OperationElement(...args);
    },
    post(...args: any[]) {
      return new OperationElement(...args);
    },
    delete(...args: any[]) {
      return new OperationElement(...args);
    },
    options(...args: any[]) {
      return new OperationElement(...args);
    },
    head(...args: any[]) {
      return new OperationElement(...args);
    },
    patch(...args: any[]) {
      return new OperationElement(...args);
    },
    trace(...args: any[]) {
      return new OperationElement(...args);
    },
    query(...args: any[]) {
      return new OperationElement(...args);
    },
    additionalOperations(...args: any[]) {
      return new PathItemAdditionalOperationsElement(...args);
    },
    servers(...args: any[]) {
      return new PathItemServersElement(...args);
    },
    parameters(...args: any[]) {
      return new PathItemParametersElement(...args);
    },
  },
  OperationElement: {
    tags(...args: any[]) {
      return new OperationTagsElement(...args);
    },
    externalDocs(...args: any[]) {
      return new ExternalDocumentationElement(...args);
    },
    parameters(...args: any[]) {
      return new OperationParametersElement(...args);
    },
    requestBody(...args: any[]) {
      return new RequestBodyElement(...args);
    },
    responses(...args: any[]) {
      return new ResponsesElement(...args);
    },
    callbacks(...args: any[]) {
      return new OperationCallbacksElement(...args);
    },
    security(...args: any[]) {
      return new OperationSecurityElement(...args);
    },
    servers(...args: any[]) {
      return new OperationServersElement(...args);
    },
  },
  ParameterElement: {
    schema(...args: any[]) {
      return new SchemaElement(...args);
    },
    examples(...args: any[]) {
      return new ParameterExamplesElement(...args);
    },
    content(...args: any[]) {
      return new ParameterContentElement(...args);
    },
  },
  RequestBodyElement: {
    content(...args: any[]) {
      return new RequestBodyContentElement(...args);
    },
  },
  MediaTypeElement: {
    schema(...args: any[]) {
      return new SchemaElement(...args);
    },
    examples(...args: any[]) {
      return new MediaTypeExamplesElement(...args);
    },
    encoding(...args: any[]) {
      return new MediaTypeEncodingElement(...args);
    },
    itemSchema(...args: any[]) {
      return new SchemaElement(...args);
    },
    prefixEncoding(...args: any[]) {
      return new MediaTypePrefixEncodingElement(...args);
    },
    itemEncoding(...args: any[]) {
      return new EncodingElement(...args);
    },
  },
  EncodingElement: {
    headers(...args: any[]) {
      return new EncodingHeadersElement(...args);
    },
    encoding(...args: any[]) {
      return new EncodingEncodingElement(...args);
    },
    prefixEncoding(...args: any[]) {
      return new EncodingPrefixEncodingElement(...args);
    },
    itemEncoding(...args: any[]) {
      return new EncodingElement(...args);
    },
  },
  ResponsesElement: {
    '[key: *]': function key(...args: any[]) {
      return new ResponseElement(...args);
    },
  },
  ResponseElement: {
    headers(...args: any[]) {
      return new ResponseHeadersElement(...args);
    },
    content(...args: any[]) {
      return new ResponseContentElement(...args);
    },
    links(...args: any[]) {
      return new ResponseLinksElement(...args);
    },
  },
  CallbackElement: {
    '[key: *]': function key(...args: any[]) {
      return new PathItemElement(...args);
    },
  },
  LinkElement: {
    server(...args: any[]) {
      return new ServerElement(...args);
    },
  },
  HeaderElement: {
    schema(...args: any[]) {
      return new SchemaElement(...args);
    },
    examples(...args: any[]) {
      return new HeaderExamplesElement(...args);
    },
    content(...args: any[]) {
      return new HeaderContentElement(...args);
    },
  },
  ComponentsElement: {
    schemas(...args: any[]) {
      return new ComponentsSchemasElement(...args);
    },
    responses(...args: any[]) {
      return new ComponentsResponsesElement(...args);
    },
    parameters(...args: any[]) {
      return new ComponentsParametersElement(...args);
    },
    examples(...args: any[]) {
      return new ComponentsExamplesElement(...args);
    },
    requestBodies(...args: any[]) {
      return new ComponentsRequestBodiesElement(...args);
    },
    headers(...args: any[]) {
      return new ComponentsHeadersElement(...args);
    },
    securitySchemes(...args: any[]) {
      return new ComponentsSecuritySchemesElement(...args);
    },
    links(...args: any[]) {
      return new ComponentsLinksElement(...args);
    },
    callbacks(...args: any[]) {
      return new ComponentsCallbacksElement(...args);
    },
    pathItems(...args: any[]) {
      return new ComponentsPathItemsElement(...args);
    },
    mediaTypes(...args: any[]) {
      return new ComponentsMediaTypesElement(...args);
    },
  },
  SecurityRequirementElement: {
    '[key: *]': function key(...args: any[]) {
      return new ArrayElement(...args);
    },
  },
  TagElement: {
    externalDocs(...args: any[]) {
      return new ExternalDocumentationElement(...args);
    },
  },
  SchemaElement: {
    $vocabulary(...args: any[]) {
      const element = new ObjectElement(...args);
      element.classes.push('json-schema-$vocabulary');
      return element;
    },
    $defs(...args: any[]) {
      const element = new ObjectElement(...args);
      element.classes.push('json-schema-$defs');
      return element;
    },
    allOf(...args: any[]) {
      const element = new ArrayElement(...args);
      element.classes.push('json-schema-allOf');
      return element;
    },
    anyOf(...args: any[]) {
      const element = new ArrayElement(...args);
      element.classes.push('json-schema-anyOf');
      return element;
    },
    oneOf(...args: any[]) {
      const element = new ArrayElement(...args);
      element.classes.push('json-schema-oneOf');
      return element;
    },
    not(...args: any[]) {
      return new SchemaElement(...args);
    },
    if(...args: any[]) {
      return new SchemaElement(...args);
    },
    then(...args: any[]) {
      return new SchemaElement(...args);
    },
    else(...args: any[]) {
      return new SchemaElement(...args);
    },
    dependentSchemas(...args: any[]) {
      const element = new ObjectElement(...args);
      element.classes.push('json-schema-dependentSchemas');
      return element;
    },
    prefixItems(...args: any[]) {
      const element = new ArrayElement(...args);
      element.classes.push('json-schema-prefixItems');
      return element;
    },
    items(...args: any[]) {
      return new SchemaElement(...args);
    },
    contains(...args: any[]) {
      return new SchemaElement(...args);
    },
    properties(...args: any[]) {
      const element = new ObjectElement(...args);
      element.classes.push('json-schema-properties');
      return element;
    },
    patternProperties(...args: any[]) {
      const element = new ObjectElement(...args);
      element.classes.push('json-schema-patternProperties');
      return element;
    },
    additionalProperties(...args: any[]) {
      return new SchemaElement(...args);
    },
    propertyNames(...args: any[]) {
      return new SchemaElement(...args);
    },
    unevaluatedItems(...args: any[]) {
      return new SchemaElement(...args);
    },
    unevaluatedProperties(...args: any[]) {
      return new SchemaElement(...args);
    },
    type(...args: any[]) {
      const element = new ArrayElement(...args);
      element.classes.push('json-schema-type');
      return element;
    },
    enum(...args: any[]) {
      const element = new ArrayElement(...args);
      element.classes.push('json-schema-enum');
      return element;
    },
    required(...args: any[]) {
      const element = new ArrayElement(...args);
      element.classes.push('json-schema-required');
      return element;
    },
    dependentRequired(...args: any[]) {
      const element = new ObjectElement(...args);
      element.classes.push('json-schema-dependentRequired');
      return element;
    },
    examples(...args: any[]) {
      const element = new ArrayElement(...args);
      element.classes.push('json-schema-examples');
      return element;
    },
    contentSchema(...args: any[]) {
      return new SchemaElement(...args);
    },
    links(...args: any[]) {
      const element = new ArrayElement(...args);
      element.classes.push('json-schema-links');
      return element;
    },
    discriminator(...args: any[]) {
      return new DiscriminatorElement(...args);
    },
    xml(...args: any[]) {
      return new XmlElement(...args);
    },
    externalDocs(...args: any[]) {
      return new ExternalDocumentationElement(...args);
    },
  },
  LinkDescriptionElement: {
    hrefSchema(...args: any[]) {
      return new SchemaElement(...args);
    },
    targetSchema(...args: any[]) {
      return new SchemaElement(...args);
    },
    submissionSchema(...args: any[]) {
      return new SchemaElement(...args);
    },
    headerSchema(...args: any[]) {
      return new SchemaElement(...args);
    },
    templatePointers(...args: any[]) {
      return new ObjectElement(...args);
    },
    templateRequired(...args: any[]) {
      return new ArrayElement(...args);
    },
    targetHints(...args: any[]) {
      return new ObjectElement(...args);
    },
  },
  DiscriminatorElement: {
    mapping(...args: any[]) {
      return new DiscriminatorMappingElement(...args);
    },
  },
  SecuritySchemeElement: {
    flows(...args: any[]) {
      return new OAuthFlowsElement(...args);
    },
  },
  OAuthFlowsElement: {
    implicit(...args: any[]) {
      return new OAuthFlowElement(...args);
    },
    password(...args: any[]) {
      return new OAuthFlowElement(...args);
    },
    clientCredentials(...args: any[]) {
      return new OAuthFlowElement(...args);
    },
    authorizationCode(...args: any[]) {
      return new OAuthFlowElement(...args);
    },
    deviceAuthorization(...args: any[]) {
      return new OAuthFlowElement(...args);
    },
  },
  OAuthFlowElement: {
    scopes(...args: any[]) {
      return new OAuthFlowScopesElement(...args);
    },
  },
  // non-concrete types handling (NCEs)
  [WebhooksElement.primaryClass]: {
    '[key: *]': function key(...args: any[]) {
      return new PathItemElement(...args);
    },
  },
  [ServerVariablesElement.primaryClass]: {
    '[key: *]': function key(...args: any[]) {
      return new ServerVariableElement(...args);
    },
  },
  [ComponentsSchemasElement.primaryClass]: {
    '[key: *]': function key(...args: any[]) {
      return new SchemaElement(...args);
    },
  },
  [ComponentsResponsesElement.primaryClass]: {
    '[key: *]': function key(...args: any[]) {
      return new ResponseElement(...args);
    },
  },
  [ComponentsParametersElement.primaryClass]: {
    '[key: *]': function key(...args: any[]) {
      return new ParameterElement(...args);
    },
  },
  [ComponentsExamplesElement.primaryClass]: {
    '[key: *]': function key(...args: any[]) {
      return new ExampleElement(...args);
    },
  },
  [ComponentsRequestBodiesElement.primaryClass]: {
    '[key: *]': function key(...args: any[]) {
      return new RequestBodyElement(...args);
    },
  },
  [ComponentsHeadersElement.primaryClass]: {
    '[key: *]': function key(...args: any[]) {
      return new HeaderElement(...args);
    },
  },
  [ComponentsSecuritySchemesElement.primaryClass]: {
    '[key: *]': function key(...args: any[]) {
      return new SecuritySchemeElement(...args);
    },
  },
  [ComponentsLinksElement.primaryClass]: {
    '[key: *]': function key(...args: any[]) {
      return new LinkElement(...args);
    },
  },
  [ComponentsCallbacksElement.primaryClass]: {
    '[key: *]': function key(...args: any[]) {
      return new CallbackElement(...args);
    },
  },
  [ComponentsPathItemsElement.primaryClass]: {
    '[key: *]': function key(...args: any[]) {
      return new PathItemElement(...args);
    },
  },
  [ComponentsMediaTypesElement.primaryClass]: {
    '[key: *]': function key(...args: any[]) {
      return new MediaTypeElement(...args);
    },
  },
  [PathItemAdditionalOperationsElement.primaryClass]: {
    '[key: *]': function key(...args: any[]) {
      return new OperationElement(...args);
    },
  },
  [OperationCallbacksElement.primaryClass]: {
    '[key: *]': function key(...args: any[]) {
      return new CallbackElement(...args);
    },
  },
  [ParameterExamplesElement.primaryClass]: {
    '[key: *]': function key(...args: any[]) {
      return new ExampleElement(...args);
    },
  },
  [ParameterContentElement.primaryClass]: {
    '[key: *]': function key(...args: any[]) {
      return new MediaTypeElement(...args);
    },
  },
  [RequestBodyContentElement.primaryClass]: {
    '[key: *]': function key(...args: any[]) {
      return new MediaTypeElement(...args);
    },
  },
  [MediaTypeExamplesElement.primaryClass]: {
    '[key: *]': function key(...args: any[]) {
      return new ExampleElement(...args);
    },
  },
  [MediaTypeEncodingElement.primaryClass]: {
    '[key: *]': function key(...args: any[]) {
      return new EncodingElement(...args);
    },
  },
  [EncodingEncodingElement.primaryClass]: {
    '[key: *]': function key(...args: any[]) {
      return new EncodingElement(...args);
    },
  },
  [EncodingHeadersElement.primaryClass]: {
    '[key: *]': function key(...args: any[]) {
      return new HeaderElement(...args);
    },
  },
  [ResponseHeadersElement.primaryClass]: {
    '[key: *]': function key(...args: any[]) {
      return new HeaderElement(...args);
    },
  },
  [ResponseContentElement.primaryClass]: {
    '[key: *]': function key(...args: any[]) {
      return new MediaTypeElement(...args);
    },
  },
  [HeaderContentElement.primaryClass]: {
    '[key: *]': function key(...args: any[]) {
      return new MediaTypeElement(...args);
    },
  },
  [HeaderExamplesElement.primaryClass]: {
    '[key: *]': function key(...args: any[]) {
      return new ExampleElement(...args);
    },
  },
  [ResponseLinksElement.primaryClass]: {
    '[key: *]': function key(...args: any[]) {
      return new LinkElement(...args);
    },
  },
  'json-schema-$defs': {
    '[key: *]': function key(...args: any[]) {
      return new SchemaElement(...args);
    },
  },
  'json-schema-dependentSchemas': {
    '[key: *]': function key(...args: any[]) {
      return new SchemaElement(...args);
    },
  },
  'json-schema-properties': {
    '[key: *]': function key(...args: any[]) {
      return new SchemaElement(...args);
    },
  },
  [ServersElement.primaryClass]: {
    '<*>': (...args: any[]) => new ServerElement(...args),
  },
  [SecurityElement.primaryClass]: {
    '<*>': function asterisk(...args: any[]) {
      return new SecurityRequirementElement(...args);
    },
  },
  [TagsElement.primaryClass]: {
    '<*>': function asterisk(...args: any[]) {
      return new TagElement(...args);
    },
  },
  [PathItemServersElement.primaryClass]: {
    '<*>': function asterisk(...args: any[]) {
      return new ServerElement(...args);
    },
  },
  [PathItemParametersElement.primaryClass]: {
    '<*>': function asterisk(...args: any[]) {
      return new ParameterElement(...args);
    },
  },
  [OperationParametersElement.primaryClass]: {
    '<*>': function asterisk(...args: any[]) {
      return new ParameterElement(...args);
    },
  },
  [OperationSecurityElement.primaryClass]: {
    '<*>': function asterisk(...args: any[]) {
      return new SecurityRequirementElement(...args);
    },
  },
  [OperationServersElement.primaryClass]: {
    '<*>': function asterisk(...args: any[]) {
      return new ServerElement(...args);
    },
  },
  [MediaTypePrefixEncodingElement.primaryClass]: {
    '<*>': function asterisk(...args: any[]) {
      return new EncodingElement(...args);
    },
  },
  [EncodingPrefixEncodingElement.primaryClass]: {
    '<*>': function asterisk(...args: any[]) {
      return new EncodingElement(...args);
    },
  },
  'json-schema-allOf': {
    '<*>': function asterisk(...args: any[]) {
      return new SchemaElement(...args);
    },
  },
  'json-schema-anyOf': {
    '<*>': function asterisk(...args: any[]) {
      return new SchemaElement(...args);
    },
  },
  'json-schema-oneOf': {
    '<*>': function asterisk(...args: any[]) {
      return new SchemaElement(...args);
    },
  },
  'json-schema-prefixItems': {
    '<*>': function asterisk(...args: any[]) {
      return new SchemaElement(...args);
    },
  },
  'json-schema-links': {
    '<*>': function asterisk(...args: any[]) {
      return new LinkDescriptionElement(...args);
    },
  },
};

const findElementFactory = (ancestor: any, keyName: string) => {
  const elementType = getNodeType(ancestor);
  const classType = ancestor.isMetaEmpty ? undefined : ancestor.classes.at(0);
  const keyMapping =
    (schema as Record<string, unknown>)[elementType] ||
    (schema as Record<string, unknown>)[classType];

  return typeof keyMapping === 'undefined'
    ? undefined
    : Object.hasOwn(keyMapping as object, '[key: *]')
      ? (keyMapping as Record<string, unknown>)['[key: *]']
      : (keyMapping as Record<string, unknown>)[keyName];
};

/**
 * @public
 */
const plugin = () => () => ({
  visitor: {
    NullElement(path: Path<NullElement>) {
      const element = path.node;
      if (!includesClasses(element, ['yaml-e-node', 'yaml-e-scalar'])) return;

      const lineage = path.getAncestorNodes().reverse(); // root to parent
      const parentElement = lineage.at(-1);
      let elementFactory;
      let context;

      if (isArrayElement(parentElement)) {
        context = element;
        elementFactory = findElementFactory(parentElement, '<*>');
      } else if (isMemberElement(parentElement) && parentElement.value === element) {
        // an empty key is the name of its member; only an empty value stands for a missing element
        context = lineage.at(-2);
        elementFactory = findElementFactory(context, toValue(parentElement.key) as string);
      }

      // no element factory found
      if (typeof elementFactory !== 'function') return;

      const newElement = elementFactory.call(
        { context },
        null,
        element.isMetaEmpty ? undefined : cloneDeep(element.meta),
        element.isAttributesEmpty ? undefined : cloneDeep(element.attributes),
      );
      SourceMapElement.transfer(element, newElement);
      StyleElement.transfer(element, newElement);
      path.replaceWith(newElement);
    },
  },
});

export default plugin;
