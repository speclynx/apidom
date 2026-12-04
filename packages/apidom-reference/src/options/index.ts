import { identity } from 'ramda';
import type { RefElement, Element } from '@speclynx/apidom-datamodel';

import type Parser from '../parse/parsers/Parser.ts';
import type Resolver from '../resolve/resolvers/Resolver.ts';
import type ResolveStrategy from '../resolve/strategies/ResolveStrategy.ts';
import type DereferenceStrategy from '../dereference/strategies/DereferenceStrategy.ts';
import type ReferenceSet from '../ReferenceSet.ts';
import type BundleStrategy from '../bundle/strategies/BundleStrategy.ts';
import type UnresolvableReferenceError from '../errors/UnresolvableReferenceError.ts';

/**
 * @public
 */
export interface ReferenceParseOptions {
  mediaType: string;
  parsers: Array<Parser>;
  parserOpts: Record<string, any>;
}

/**
 * @public
 */
export interface ReferenceResolveOptions {
  baseURI: string;
  resolvers: Array<Resolver>;
  resolverOpts: Record<string, any>;
  strategies: Array<ResolveStrategy>;
  strategyOpts: Record<string, any>;
  internal: boolean;
  external: boolean;
  maxDepth: number;
}

/**
 * @public
 */
export interface ReferenceDereferenceOptions {
  strategies: Array<DereferenceStrategy>;
  strategyOpts: Record<string, any>;
  refSet: null | ReferenceSet;
  maxDepth: number;
  circular: 'ignore' | 'replace' | 'error';
  circularReplacer: (ref: RefElement, options: { referencingElement: Element }) => unknown;
  immutable: boolean;
  continueOnError: boolean | ((error: UnresolvableReferenceError) => void);
  /**
   * Dereferencing is run by `resolve()`, which needs only the documents it loads.
   * @internal
   */
  runByResolve?: boolean;
}

/**
 * Context passed to a custom component-name resolver.
 *
 * @public
 */
export interface ComponentNameResolverArgs {
  /** The refracted element being hoisted. */
  readonly element: Element;
  /** The Components Object field the element is hoisted into (e.g. `schemas`). */
  readonly field: string;
  /** The JSON Pointer of the referenced fragment within its document. */
  readonly jsonPointer: string;
  /** The base URI (without hash) of the referenced document. */
  readonly baseURI: string;
}

/**
 * @public
 */
export type ComponentNameResolver = (args: ComponentNameResolverArgs) => string;

/**
 * @public
 */
export type ComponentNamesStrategy = 'basename' | 'title' | ComponentNameResolver;

/**
 * @public
 */
export type ComponentNameCollisionSeverity = 'off' | 'warn' | 'error';

/**
 * @public
 */
export interface ReferenceBundleOptions {
  strategies: Array<BundleStrategy>;
  strategyOpts: Record<string, any>;
  refSet: null | ReferenceSet;
  maxDepth: number;
  immutable: boolean;
  componentNamesStrategy: ComponentNamesStrategy;
  onComponentNameCollision: ComponentNameCollisionSeverity;
  continueOnError: boolean | ((error: UnresolvableReferenceError) => void);
}

/**
 * @public
 */
export interface ReferenceOptions {
  readonly parse: ReferenceParseOptions;
  readonly resolve: ReferenceResolveOptions;
  readonly dereference: ReferenceDereferenceOptions;
  readonly bundle: ReferenceBundleOptions;
}

/**
 * @public
 */
const defaultOptions: ReferenceOptions = {
  parse: {
    /**
     * This is media type that will be used to parse the input.
     */
    mediaType: 'text/plain',

    /**
     * Determines how different types of files will be parsed.
     *
     * You can add additional parsers of your own, replace an existing one with
     * your own implementation, or remove any resolver by removing it from the list.
     * It's recommended to keep the order of parser from most specific ones to most generic ones.
     */
    parsers: [],

    /**
     * These options are merged with parser plugin instance before the plugin is run.
     */
    parserOpts: {},
  },
  resolve: {
    /**
     * baseURI serves as a base for all relative URL found in ApiDOM references.
     * It must be absolute: a file system path, a file:// URL or an HTTP(S) URL.
     * Defaults to the current working directory (the page URL in browsers).
     * A fragment marks where the ApiDOM fragment is located in its document;
     * leave it out when passing a whole document.
     */
    baseURI: '',
    /**
     * Determines how References will be resolved.
     *
     * You can add additional resolvers of your own, replace an existing one with
     * your own implementation, or remove any resolver by removing it from the list.
     */
    resolvers: [],
    /**
     * These options are merged with resolver plugin instance before the plugin is run.
     */
    resolverOpts: {},
    /**
     * Determines strategies how References are identified and processed by resolvers.
     * Strategy is determined by media type.
     *
     * You can add additional resolver strategies of your own, replace an existing one with
     * your own implementation, or remove any resolve strategy by removing it from the list.
     */
    strategies: [],
    /**
     * These options are available in resolver strategy `canResolve` and `resolve` methods.
     */
    strategyOpts: {},
    /**
     * Determines whether internal references will be resolved.
     * Internal references will simply be ignored.
     */
    internal: true,
    /**
     * Determines whether external references will be resolved.
     * If this option is disabled, then none of above resolvers will be called.
     * Instead, external references will simply be ignored.
     */
    external: true,
    /**
     * Determines the maximum depth of resolve algorithms.
     * By default, there is no limit.
     *
     * This option tracks the depth of the file tree not the depth of the dereference path.
     *
     * It can be set to any positive integer number or zero (0).
     *
     * The resolver should throw MaximumResolverDepthError if resolution depth
     * is exceeded by this option.
     */
    maxDepth: +Infinity,
  },
  dereference: {
    /**
     * Determines strategies how ApiDOM is dereferenced.
     * Strategy is determined by media type or by inspecting ApiDOM to be dereferenced.
     *
     * You can add additional dereference strategies of your own, replace an existing one with
     * your own implementation, or remove any dereference strategy by removing it from the list.
     */
    strategies: [],
    /**
     * These options are available in dereference strategy `canDereference` and `dereference` methods.
     */
    strategyOpts: {},
    /**
     * This option accepts an instance of pre-computed ReferenceSet.
     * If provided it will speed up the dereferencing significantly as the external
     * resolution doesn't need to happen anymore.
     */
    refSet: null,
    /**
     * Determines the maximum depth of dereferencing.
     * By default, there is no limit.
     *
     * The maxDepth represents a number of references that needed to be followed
     * before the eventual value was reached.
     *
     * It can be set to any positive integer number or zero (0).
     *
     * The dereferencing should throw MaximumDereferenceDepthError if dereferencing depth
     * is exceeded by this option.
     */
    maxDepth: +Infinity,
    /**
     * Determines how circular references are handled.
     *
     * "ignore" - circular reference are allowed
     * "replace" - circular references are not allowed and are translated to RefElement
     * "error" - circular references are not allowed and will throw an error
     */
    circular: 'ignore',
    /**
     * This function is used to replace circular references when `circular` option is set to "replace".
     * By default, it's an identity function. It means that circular references are replaced with RefElement.
     * `referencingElement` in its second argument is the element with the circular reference.
     */
    circularReplacer: identity,
    /**
     * Determines whether the dereferencing process will be immutable.
     * By default, the dereferencing process is immutable, which means that the original
     * ApiDOM passed to the dereference process is NOT modified.
     *
     * true - the dereferencing process will be immutable (deep cloning of ApiDOM is involved)
     * false - the dereferencing process will be mutable
     */
    immutable: true,
    /**
     * Controls error handling during dereferencing.
     *
     * false - fail fast, throw on first error (default)
     * true - skip unresolvable references silently, continue dereferencing
     * (error) => void - callback invoked for each error; if the callback
     *   itself throws, dereferencing stops with that error
     */
    continueOnError: false,
  },
  bundle: {
    /**
     * Determines strategies how ApiDOM is bundled.
     * Strategy is determined by media type or by inspecting ApiDOM to be bundled.
     *
     * You can add additional bundle strategies of your own, replace an existing one with
     * your own implementation, or remove any bundle strategy by removing it from the list.
     */
    strategies: [],
    /**
     * Determines strategy specific options. The key is the name of the strategy
     * (e.g. `openapi-3-0`) and the value is an object of options specific to
     * that strategy. Strategy specific options take precedence over the
     * top-level bundle options.
     */
    strategyOpts: {},
    /**
     * This option accepts an instance of pre-computed ReferenceSet.
     * If provided it will speed up the bundling significantly as the external
     * resolution doesn't need to happen anymore.
     */
    refSet: null,
    /**
     * Determines the maximum depth of bundling.
     * By default, there is no limit.
     *
     * The maxDepth represents a number of references that needed to be followed
     * before the eventual value was reached.
     *
     * It can be set to any positive integer number or zero (0).
     *
     * The bundling should throw MaximumBundleDepthError if bundling depth
     * is exceeded by this option.
     */
    maxDepth: +Infinity,
    /**
     * Determines whether the bundling process will be immutable.
     * By default, the bundling process is immutable, which means that the original
     * ApiDOM (and any pre-computed refSet) is not mutated and a deep clone is bundled.
     *
     * true - the bundling process is immutable (deep cloning of ApiDOM is involved)
     * false - the bundling process is mutable (no deep cloning, faster, mutates input)
     */
    immutable: true,
    /**
     * Determines how hoisted components are named.
     *
     * `basename` (default) - derive the name from the referenced JSON Pointer
     *   (its last token), falling back to the referenced file's basename.
     * `title` - derive Schema Object names from their `title` field, falling
     *   back to `basename` when no usable title is present.
     * A custom resolver function - receives the referenced element and reference
     *   context and returns the base name; collision suffixing is still applied.
     */
    componentNamesStrategy: 'basename',
    /**
     * Determines how a component rename forced by a name collision with
     * different content is reported.
     *
     * `warn` (default) - append a warning annotation to the parse result.
     * `off` - rename silently.
     * `error` - throw a BundleError instead of renaming.
     */
    onComponentNameCollision: 'warn',
    /**
     * Determines how the bundling process behaves when a reference cannot be
     * resolved.
     *
     * Unlike dereferencing, a swallowed reference is left in place — so the
     * bundled document may still contain unresolved external references.
     *
     * false - fail fast, throw on first error (default)
     * true - skip unresolvable references silently, continue bundling
     * (error) => void - callback invoked for each error; if the callback
     *   itself throws, bundling stops with that error
     */
    continueOnError: false,
  },
};

export default defaultOptions;
