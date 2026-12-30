import YamlTagError from '../../errors/YamlTagError.ts';
import YamlDirective from '../../nodes/YamlDirective.ts';
import { YamlNodeKind } from '../../nodes/YamlTag.ts';
import GenericMappingTag from './GenericMapping.ts';
import GenericSequenceTag from './GenericSequence.ts';
import GenericStringTag from './GenericString.ts';
import ScalarTag from '../ScalarTag.ts';
import { YamlStyle } from '../../nodes/YamlStyle.ts';

export interface SchemaOptions {
  // when false, a value with a tag that can't be resolved is kept as written
  readonly throwOnTagError?: boolean;
}

/**
 * @public
 */
class FailsafeSchema {
  public tags: any[];

  public tagDirectives: YamlDirective[];

  protected throwOnTagError: boolean;

  constructor({ throwOnTagError = true }: SchemaOptions = {}) {
    this.throwOnTagError = throwOnTagError;
    this.tags = [];
    this.tagDirectives = [];
    this.registerTag(new GenericMappingTag());
    this.registerTag(new GenericSequenceTag());
    this.registerTag(new GenericStringTag());
  }

  public toSpecificTagName(node: any): string {
    let specificTagName = node.tag.explicitName;

    if (node.tag.explicitName === '!') {
      // non-specific tag; we assume tag by kind
      if (node.tag.kind === YamlNodeKind.Scalar) {
        specificTagName = GenericStringTag.uri;
      } else if (node.tag.kind === YamlNodeKind.Sequence) {
        specificTagName = GenericSequenceTag.uri;
      } else if (node.tag.kind === YamlNodeKind.Mapping) {
        specificTagName = GenericMappingTag.uri;
      }
    } else if (node.tag.explicitName.startsWith('!<')) {
      // verbatim form
      specificTagName = node.tag.explicitName.replace(/^!</, '').replace(/>$/, '');
    } else if (node.tag.explicitName.startsWith('!!')) {
      // shorthand notation
      specificTagName = `tag:yaml.org,2002:${node.tag.explicitName.replace(/^!!/, '')}`;
    }

    return specificTagName;
  }

  public registerTagDirective(tagDirective: YamlDirective): void {
    this.tagDirectives.push({
      // @ts-ignore
      handle: tagDirective.parameters.handle,
      // @ts-ignore
      prefix: tagDirective.parameters.prefix,
    });
  }

  public registerTag(tag: any, beginning = false): this {
    if (beginning) {
      this.tags.unshift(tag);
    } else {
      this.tags.push(tag);
    }

    return this;
  }

  public overrideTag(tag: any): this {
    this.tags = this.tags.filter((itag: any) => itag.tag === tag.tag);
    this.tags.push(tag);
    return this;
  }

  protected handleTagError(node: any, error: YamlTagError): any {
    if (this.throwOnTagError) throw error;

    node.tagError = `${error.message} The value is kept as written.`;
    // serializers don't write the tag back, and without it the source text of a plain scalar
    // can mean another value, e.g. a number
    if (node.style === YamlStyle.Plain) node.rawContent = undefined;
    return node;
  }

  public resolve(node: any): any {
    const specificTagName = this.toSpecificTagName(node);

    // leave this node unresolved
    if (specificTagName === '?') {
      return node;
    }

    // turn scalar nodes into canonical format before resolving
    let canonicalNode = node;
    if (ScalarTag.test(node)) {
      canonicalNode = ScalarTag.canonicalFormat(node);
    }

    const tag = this.tags.find((itag: any) => itag?.tag === specificTagName);

    // mechanism for resolving node (tag implementation) not found
    if (typeof tag === 'undefined') {
      const error = new YamlTagError(`Tag "${specificTagName}" was not recognized.`, {
        specificTagName,
        explicitTagName: node.tag.explicitName,
        tagKind: node.tag.kind,
        tagStartLine: node.tag.startLine,
        tagStartCharacter: node.tag.startCharacter,
        tagStartOffset: node.tag.startOffset,
        tagEndLine: node.tag.endLine,
        tagEndCharacter: node.tag.endCharacter,
        tagEndOffset: node.tag.endOffset,
        node: node.clone(),
      });
      return this.handleTagError(canonicalNode, error);
    }

    // node content is not compatible with resolving mechanism (tag implementation)
    if (!tag.test(canonicalNode)) {
      const error = new YamlTagError(
        `Node couldn't be resolved against the tag "${specificTagName}".`,
        {
          specificTagName,
          explicitTagName: node.tag.explicitName,
          tagKind: node.tag.kind,
          tagStartLine: node.tag.startLine,
          tagStartCharacter: node.tag.startCharacter,
          tagStartOffset: node.tag.startOffset,
          tagEndLine: node.tag.endLine,
          tagEndCharacter: node.tag.endCharacter,
          tagEndOffset: node.tag.endOffset,
          nodeCanonicalContent: canonicalNode.content,
          node: node.clone(),
        },
      );
      return this.handleTagError(canonicalNode, error);
    }

    return tag.resolve(canonicalNode);
  }
}

export default FailsafeSchema;
