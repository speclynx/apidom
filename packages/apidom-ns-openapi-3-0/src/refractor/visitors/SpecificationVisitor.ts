import { pathSatisfies, path, pick } from 'ramda';
import { isFunction } from 'ramda-adjunct';
import { ObjectElement, cloneDeep } from '@speclynx/apidom-datamodel';
import { traverse, getNodePrimitiveType } from '@speclynx/apidom-traverse';

import OpenApi3_0Element from '../../elements/OpenApi3-0.ts';
import Visitor, { VisitorOptions } from './Visitor.ts';
import type specification from '../specification.ts';
import FallbackVisitor from './FallbackVisitor.ts';

/**
 * This is a base Type for every visitor that does
 * internal look-ups to retrieve other child visitors.
 * @public
 */
export interface SpecificationVisitorOptions extends VisitorOptions {
  readonly specObj: typeof specification;
  readonly passingOptionsNames?: string[];
  readonly openApiGenericElement?: ObjectElement;
  readonly sourceContext?: Record<string, unknown>;
  readonly openApiSemanticElement?: OpenApi3_0Element;
}

/**
 * @public
 */
class SpecificationVisitor extends Visitor {
  protected readonly specObj: typeof specification;

  protected readonly passingOptionsNames: string[] = [
    'specObj',
    'openApiGenericElement',
    'sourceContext',
    'openApiSemanticElement',
    'consume',
  ];

  protected openApiGenericElement?: ObjectElement;

  protected sourceContext?: Record<string, unknown>;

  protected openApiSemanticElement?: OpenApi3_0Element;

  constructor({
    specObj,
    passingOptionsNames,
    openApiGenericElement,
    sourceContext,
    openApiSemanticElement,
    ...rest
  }: SpecificationVisitorOptions) {
    super({ ...rest });
    this.specObj = specObj;
    this.openApiGenericElement = openApiGenericElement;
    this.sourceContext = sourceContext;
    this.openApiSemanticElement = openApiSemanticElement;

    if (Array.isArray(passingOptionsNames)) {
      this.passingOptionsNames = passingOptionsNames;
    }
  }

  retrievePassingOptions() {
    return pick(this.passingOptionsNames as (keyof this)[], this) as unknown as Record<
      string,
      unknown
    >;
  }

  retrieveFixedFields(specPath: string[]) {
    const fixedFields = path(['visitors', ...specPath, 'fixedFields'], this.specObj);
    if (typeof fixedFields === 'object' && fixedFields !== null) {
      return Object.keys(fixedFields);
    }
    return [];
  }

  retrieveVisitor(specPath: string[]) {
    if (pathSatisfies(isFunction, ['visitors', ...specPath], this.specObj)) {
      return path(['visitors', ...specPath], this.specObj);
    }

    return path(['visitors', ...specPath, '$visitor'], this.specObj);
  }

  retrieveVisitorInstance(specPath: string[], options = {}): Visitor {
    const passingOpts = this.retrievePassingOptions();
    const VisitorClz = this.retrieveVisitor(specPath) as typeof Visitor;
    const visitorOpts = { ...passingOpts, ...options };

    return new VisitorClz(visitorOpts);
  }

  toRefractedElement(specPath: string[], element: any, options = {}) {
    /**
     * This is `Visitor shortcut`: a mechanism for short-circuiting the traversal and replacing
     * it by basic node cloning.
     *
     * Visiting the element is equivalent to cloning it if the prototype of a visitor
     * is the same as the prototype of FallbackVisitor. If that's the case, we can avoid
     * bootstrapping the traversal cycle for fields that don't require any special visiting.
     */
    const visitor = this.retrieveVisitorInstance(specPath, options);

    if (visitor instanceof FallbackVisitor && visitor?.constructor === FallbackVisitor) {
      return this.consume ? element : cloneDeep(element);
    }

    traverse(element, visitor, { nodeTypeGetter: getNodePrimitiveType });
    return visitor.element;
  }
}

export default SpecificationVisitor;
