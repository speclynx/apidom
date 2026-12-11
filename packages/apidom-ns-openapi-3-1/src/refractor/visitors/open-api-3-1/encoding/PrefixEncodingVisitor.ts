import EncodingPrefixEncodingElement from '../../../../elements/nces/EncodingPrefixEncoding.ts';
import BasePrefixEncodingVisitor, {
  PrefixEncodingVisitorOptions,
} from '../PrefixEncodingVisitor.ts';

export type { PrefixEncodingVisitorOptions };

/**
 * @public
 */
class PrefixEncodingVisitor extends BasePrefixEncodingVisitor {
  declare public readonly element: EncodingPrefixEncodingElement;

  constructor(options: PrefixEncodingVisitorOptions) {
    super(options);
    this.element = new EncodingPrefixEncodingElement();
  }
}

export default PrefixEncodingVisitor;
