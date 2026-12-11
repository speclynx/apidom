import { StringElement } from '@speclynx/apidom-datamodel';
import { TagElement } from '@speclynx/apidom-ns-openapi-3-0';

/**
 * @public
 */
class Tag extends TagElement {
  get summary(): StringElement | undefined {
    return this.get('summary') as StringElement | undefined;
  }

  set summary(summary: StringElement | undefined) {
    this.set('summary', summary);
  }

  get parentField(): StringElement | undefined {
    return this.get('parent') as StringElement | undefined;
  }

  set parentField(parent: StringElement | undefined) {
    this.set('parent', parent);
  }

  get kind(): StringElement | undefined {
    return this.get('kind') as StringElement | undefined;
  }

  set kind(kind: StringElement | undefined) {
    this.set('kind', kind);
  }
}

export default Tag;
