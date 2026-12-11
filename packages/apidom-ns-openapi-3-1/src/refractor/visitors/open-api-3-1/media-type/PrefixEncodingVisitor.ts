import MediaTypePrefixEncodingElement from '../../../../elements/nces/MediaTypePrefixEncoding.ts';
import BasePrefixEncodingVisitor, {
  PrefixEncodingVisitorOptions,
} from '../PrefixEncodingVisitor.ts';

export type { PrefixEncodingVisitorOptions };

/**
 * @public
 */
class PrefixEncodingVisitor extends BasePrefixEncodingVisitor {
  declare public readonly element: MediaTypePrefixEncodingElement;

  constructor(options: PrefixEncodingVisitorOptions) {
    super(options);
    this.element = new MediaTypePrefixEncodingElement();
  }
}

export default PrefixEncodingVisitor;
