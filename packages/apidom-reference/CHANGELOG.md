# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [7.7.0](https://github.com/speclynx/apidom/compare/v7.6.3...v7.7.0) (2026-12-31)

### Bug Fixes

- **reference:** name fileAllowList when a local file is refused ([74cd524](https://github.com/speclynx/apidom/commit/74cd524d8119d9ebe2025c00f1ec80db635a8875)), closes [#974](https://github.com/speclynx/apidom/issues/974)
- **reference:** read files with # or % in their path ([9e843e3](https://github.com/speclynx/apidom/commit/9e843e36358cd3176b4c25aa6471a44619c053b2)), closes [#894](https://github.com/speclynx/apidom/issues/894) [#861](https://github.com/speclynx/apidom/issues/861)
- **reference:** say in annotations why a document can't be read ([d8ea6c9](https://github.com/speclynx/apidom/commit/d8ea6c9aa42fddd8ea9a2a1a43d88837a8437678))
- **reference:** stop the binary parser from hiding parser failures ([87716b7](https://github.com/speclynx/apidom/commit/87716b76487fa97f3e98d72a72b19fca33af9a30)), closes [#931](https://github.com/speclynx/apidom/issues/931) [#596](https://github.com/speclynx/apidom/issues/596)

## [7.6.3](https://github.com/speclynx/apidom/compare/v7.6.2...v7.6.3) (2026-12-29)

**Note:** Version bump only for package @speclynx/apidom-reference

## [7.6.2](https://github.com/speclynx/apidom/compare/v7.6.1...v7.6.2) (2026-12-28)

### Bug Fixes

- **parser-adapter-yaml-1-2:** recover from YAML syntax errors ([#965](https://github.com/speclynx/apidom/issues/965)) ([bdc7a20](https://github.com/speclynx/apidom/commit/bdc7a2070ee260fe600dd63502f6ca43a5461d9c)), closes [#711](https://github.com/speclynx/apidom/issues/711)

## [7.6.1](https://github.com/speclynx/apidom/compare/v7.6.0...v7.6.1) (2026-12-27)

### Bug Fixes

- **ns-openapi-3-1:** refract schemas in links to Schema Objects ([3fb628f](https://github.com/speclynx/apidom/commit/3fb628fbd277eb25af9cd1ff15a0ebaf9b56d41b)), closes [#843](https://github.com/speclynx/apidom/issues/843)

# [7.6.0](https://github.com/speclynx/apidom/compare/v7.5.0...v7.6.0) (2026-12-20)

**Note:** Version bump only for package @speclynx/apidom-reference

# [7.5.0](https://github.com/speclynx/apidom/compare/v7.4.1...v7.5.0) (2026-12-13)

### Features

- **reference:** resolve security requirement keys to schemes ([16fcb93](https://github.com/speclynx/apidom/commit/16fcb93678bcc273b497156220d64b82344e717b)), closes [#940](https://github.com/speclynx/apidom/issues/940)

## [7.4.1](https://github.com/speclynx/apidom/compare/v7.4.0...v7.4.1) (2026-12-13)

**Note:** Version bump only for package @speclynx/apidom-reference

# [7.4.0](https://github.com/speclynx/apidom/compare/v7.3.0...v7.4.0) (2026-12-12)

### Bug Fixes

- **reference:** bundle OpenAPI 3.2 references against $self ([#933](https://github.com/speclynx/apidom/issues/933)) ([a84bc77](https://github.com/speclynx/apidom/commit/a84bc77ab0b6d2b0763fb5d849140dfce4217475)), closes [#919](https://github.com/speclynx/apidom/issues/919)
- **reference:** inherit source document dialect in external schemas ([a303104](https://github.com/speclynx/apidom/commit/a303104517397cb6a650de9b786d1f6b444d608b)), closes [#921](https://github.com/speclynx/apidom/issues/921)
- **reference:** report invalid Arazzo $self ([#916](https://github.com/speclynx/apidom/issues/916)) ([6fac5d1](https://github.com/speclynx/apidom/commit/6fac5d1ac28694625504590b469b7e48fcfdbe79))
- **reference:** take key meta from the referencing place ([#936](https://github.com/speclynx/apidom/issues/936)) ([878d761](https://github.com/speclynx/apidom/commit/878d761fafc109f37d5b99b9514bf4aea440cff3)), closes [#914](https://github.com/speclynx/apidom/issues/914)

### Features

- **ns-openapi-3-1:** add OpenAPI 3.2 support ([#908](https://github.com/speclynx/apidom/issues/908)) ([54aca09](https://github.com/speclynx/apidom/commit/54aca09bb1eb671dbffbc9560eda2fb278b67a34)), closes [#910](https://github.com/speclynx/apidom/issues/910)
- **parser-adapter-openapi-json-3-1:** detect OpenAPI 3.2.x documents ([#912](https://github.com/speclynx/apidom/issues/912)) ([f2d8f09](https://github.com/speclynx/apidom/commit/f2d8f099e0e279b81f5674326fa64c870dec8b06))
- **reference:** resolve OpenAPI 3.2 references against $self ([#915](https://github.com/speclynx/apidom/issues/915)) ([9e0126e](https://github.com/speclynx/apidom/commit/9e0126e3af7f1152a004713624f7b03aa3a84a5f))

# [7.3.0](https://github.com/speclynx/apidom/compare/v7.2.0...v7.3.0) (2026-12-11)

### Bug Fixes

- **parser:** detect JSON documents by their root version field ([#904](https://github.com/speclynx/apidom/issues/904)) ([0b6cfc4](https://github.com/speclynx/apidom/commit/0b6cfc481e9b18bee2c86b8839f7b57b722f3b8a)), closes [#620](https://github.com/speclynx/apidom/issues/620)
- **parser:** detect YAML documents by their root version field ([#905](https://github.com/speclynx/apidom/issues/905)) ([db0460b](https://github.com/speclynx/apidom/commit/db0460b5d8c13e4df77d92a146160b18584947c8)), closes [#620](https://github.com/speclynx/apidom/issues/620)

### Features

- **ns-openapi-2:** add official OpenAPI 2.0 media types ([#907](https://github.com/speclynx/apidom/issues/907)) ([ba77508](https://github.com/speclynx/apidom/commit/ba7750841d346ed56f42318f3b0ac9e7d821e793))

# [7.2.0](https://github.com/speclynx/apidom/compare/v7.1.1...v7.2.0) (2026-12-06)

### Bug Fixes

- **ns-arazzo-1:** refract single subschemas to Arazzo JSON Schema ([#839](https://github.com/speclynx/apidom/issues/839)) ([7268900](https://github.com/speclynx/apidom/commit/72689007d7817aee662fa5cc63c1e5ec185b4710)), closes [#833](https://github.com/speclynx/apidom/issues/833)
- **ns-arazzo-1:** support links keyword in JSON Schema ([#844](https://github.com/speclynx/apidom/issues/844)) ([591eac5](https://github.com/speclynx/apidom/commit/591eac578b1d89516d74f7b6d77da792443b1888)), closes [#838](https://github.com/speclynx/apidom/issues/838)
- **reference:** apply $self when dereferencing a single element ([#879](https://github.com/speclynx/apidom/issues/879)) ([80e9985](https://github.com/speclynx/apidom/commit/80e9985802e5f207c8262565fb2f84e6d27b1a49)), closes [#860](https://github.com/speclynx/apidom/issues/860)
- **reference:** apply continueOnError given baseURI with fragment ([#886](https://github.com/speclynx/apidom/issues/886)) ([215a84b](https://github.com/speclynx/apidom/commit/215a84b911ecac8db8b3e01cab870d416cb009db)), closes [#750](https://github.com/speclynx/apidom/issues/750)
- **reference:** classify schema references by where they lead ([#852](https://github.com/speclynx/apidom/issues/852)) ([c1ed729](https://github.com/speclynx/apidom/commit/c1ed7295dea673953bbea527391d7953cb15557f)), closes [#362](https://github.com/speclynx/apidom/issues/362)
- **reference:** dereference Arazzo documents with absolute $self ([#859](https://github.com/speclynx/apidom/issues/859)) ([2d7cae7](https://github.com/speclynx/apidom/commit/2d7cae76094d29740516cfddd7dc86606b009616))
- **reference:** dereference cycles leading back to an alias ([#875](https://github.com/speclynx/apidom/issues/875)) ([702237c](https://github.com/speclynx/apidom/commit/702237ca9ff69686362c5a9431740fbee04bad72)), closes [#790](https://github.com/speclynx/apidom/issues/790)
- **reference:** dereference OpenAPI 3.1 schemas reached from Arazzo ([#829](https://github.com/speclynx/apidom/issues/829)) ([d5a5377](https://github.com/speclynx/apidom/commit/d5a5377fbc820f0ed35be25633705160abb5f5a3)), closes [#826](https://github.com/speclynx/apidom/issues/826)
- **reference:** embed external boolean schema as its object form ([#900](https://github.com/speclynx/apidom/issues/900)) ([86ba6b1](https://github.com/speclynx/apidom/commit/86ba6b1e65849bb492fb6a14843856f615845f5d)), closes [#884](https://github.com/speclynx/apidom/issues/884)
- **reference:** find $id of external schemas in Arazzo ([#868](https://github.com/speclynx/apidom/issues/868)) ([d28edfe](https://github.com/speclynx/apidom/commit/d28edfe1c9d53c9a029cd24174477bc39b010a11)), closes [#857](https://github.com/speclynx/apidom/issues/857)
- **reference:** find Reusable Objects of a single element ([#892](https://github.com/speclynx/apidom/issues/892)) ([fabc596](https://github.com/speclynx/apidom/commit/fabc5966cabfde44116fab9c34f58a374b4cd991)), closes [#880](https://github.com/speclynx/apidom/issues/880)
- **reference:** ignore invalid $id when looking up schemas ([#862](https://github.com/speclynx/apidom/issues/862)) ([89c467c](https://github.com/speclynx/apidom/commit/89c467ce2ce3ff83fa97ce4e59ecf5fab87c8954)), closes [#856](https://github.com/speclynx/apidom/issues/856)
- **reference:** keep $anchor within schemas with their own $id ([#877](https://github.com/speclynx/apidom/issues/877)) ([3d33a5d](https://github.com/speclynx/apidom/commit/3d33a5da10697d21442cf62f7fd8b4794f8f604a)), closes [#866](https://github.com/speclynx/apidom/issues/866)
- **reference:** keep $ref leading to a reference that isn't followed ([#889](https://github.com/speclynx/apidom/issues/889)) ([5270f78](https://github.com/speclynx/apidom/commit/5270f7883965a20f2bf6ca3394e3bfd6e3314c3d)), closes [#873](https://github.com/speclynx/apidom/issues/873) [#854](https://github.com/speclynx/apidom/issues/854)
- **reference:** keep referenced schema next to $ref keywords ([#871](https://github.com/speclynx/apidom/issues/871)) ([ec8a148](https://github.com/speclynx/apidom/commit/ec8a148dabcc388a5893c25744d2df922d002bbb)), closes [#828](https://github.com/speclynx/apidom/issues/828)
- **reference:** pass referencing element to circularReplacer ([#878](https://github.com/speclynx/apidom/issues/878)) ([863bc1a](https://github.com/speclynx/apidom/commit/863bc1acf864917bbd051c9f98837db9ddbb763f)), closes [#827](https://github.com/speclynx/apidom/issues/827)
- **reference:** remove resolver check from schema dereferencing ([#836](https://github.com/speclynx/apidom/issues/836)) ([e0bf3f4](https://github.com/speclynx/apidom/commit/e0bf3f43131caa155141a75f4d31d00eee51f463)), closes [#362](https://github.com/speclynx/apidom/issues/362)
- **reference:** resolve documents behind internal references ([#849](https://github.com/speclynx/apidom/issues/849)) ([1ab7280](https://github.com/speclynx/apidom/commit/1ab7280cf583824bcf0dbbb13ca7aa50f046f4c5)), closes [#837](https://github.com/speclynx/apidom/issues/837)
- **reference:** resolve fragments in schemas with URN as $id ([#855](https://github.com/speclynx/apidom/issues/855)) ([e60c97d](https://github.com/speclynx/apidom/commit/e60c97d72cfc6fb27fd9005de9b6165275222e8b)), closes [#853](https://github.com/speclynx/apidom/issues/853)
- **reference:** resolve references around schemas with invalid $id ([#882](https://github.com/speclynx/apidom/issues/882)) ([b546ab8](https://github.com/speclynx/apidom/commit/b546ab80ff6bacdb965687f48f8eda2ef81953f6)), closes [#867](https://github.com/speclynx/apidom/issues/867)
- **reference:** resolve schema refs regardless of resolvers ([#834](https://github.com/speclynx/apidom/issues/834)) ([f30b75a](https://github.com/speclynx/apidom/commit/f30b75a2d3ec65190a992b90676554939c712b3c)), closes [#554](https://github.com/speclynx/apidom/issues/554)
- **reference:** undo transclusions of references that fail ([#891](https://github.com/speclynx/apidom/issues/891)) ([d0d183e](https://github.com/speclynx/apidom/commit/d0d183e4d58125e3a18a297269c5a3b3670be511)), closes [#876](https://github.com/speclynx/apidom/issues/876)

### Features

- **reference:** set ref-origin-pointer for $id and $anchor ([#888](https://github.com/speclynx/apidom/issues/888)) ([264f984](https://github.com/speclynx/apidom/commit/264f984daa2271b8289562544048eb11547093b2)), closes [#791](https://github.com/speclynx/apidom/issues/791)

## [7.1.1](https://github.com/speclynx/apidom/compare/v7.1.0...v7.1.1) (2026-11-26)

### Bug Fixes

- **reference:** align http-axios interceptors type with runtime ([5eb1ca0](https://github.com/speclynx/apidom/commit/5eb1ca0541ce98ccd249f3f7681683f3a15a093d)), closes [#807](https://github.com/speclynx/apidom/issues/807)
- ship .d.cts declarations for CommonJS consumers ([2c9ed06](https://github.com/speclynx/apidom/commit/2c9ed06ddbd2105e3053bc6c3968939b478a198e)), closes [#807](https://github.com/speclynx/apidom/issues/807)

# [7.1.0](https://github.com/speclynx/apidom/compare/v7.0.2...v7.1.0) (2026-11-19)

### Features

- **reference:** record where transcluded elements are defined ([#789](https://github.com/speclynx/apidom/issues/789)) ([d1299e1](https://github.com/speclynx/apidom/commit/d1299e1707db82455123a171d9e32981d8cb2505)), closes [#788](https://github.com/speclynx/apidom/issues/788)

## [7.0.2](https://github.com/speclynx/apidom/compare/v7.0.1...v7.0.2) (2026-11-11)

### Bug Fixes

- **reference:** mask credentials in HTTP resolver errors ([#776](https://github.com/speclynx/apidom/issues/776)) ([653f99b](https://github.com/speclynx/apidom/commit/653f99bfdd4a3fe4171fd9660b0791c54c29899d)), closes [usearazzo/arazzo-toolkit#310](https://github.com/usearazzo/arazzo-toolkit/issues/310)

## [7.0.1](https://github.com/speclynx/apidom/compare/v7.0.0...v7.0.1) (2026-11-08)

**Note:** Version bump only for package @speclynx/apidom-reference

# [7.0.0](https://github.com/speclynx/apidom/compare/v6.2.0...v7.0.0) (2026-11-08)

### Bug Fixes

- **reference:** address arazzo-1 dereference review findings ([319775e](https://github.com/speclynx/apidom/commit/319775e226c65e9dd123f1b0f08618f9e003ded6)), closes [#757](https://github.com/speclynx/apidom/issues/757)
- **reference:** address dereference by expected type review findings ([d08052d](https://github.com/speclynx/apidom/commit/d08052dd65470057fe0fb49ccb9c22826aa080a3)), closes [#757](https://github.com/speclynx/apidom/issues/757)
- **reference:** dereference arazzo-1 references by expected type ([76570ce](https://github.com/speclynx/apidom/commit/76570ce6f5aacf61038c0474d10ba816b8fa486d)), closes [#751](https://github.com/speclynx/apidom/issues/751) [#757](https://github.com/speclynx/apidom/issues/757)
- **reference:** dereference asyncapi-2 references by expected type ([0ea89fd](https://github.com/speclynx/apidom/commit/0ea89fdd7a7c6e2329336980c805050cf1b8ad80)), closes [#753](https://github.com/speclynx/apidom/issues/753) [#756](https://github.com/speclynx/apidom/issues/756)
- **reference:** dereference each shared reusable component once ([cc26ac4](https://github.com/speclynx/apidom/commit/cc26ac4fb5573913155383624e86da6213febd04)), closes [#751](https://github.com/speclynx/apidom/issues/751)
- **reference:** dereference frozen elements without editing them ([98917c0](https://github.com/speclynx/apidom/commit/98917c0d636517c338533316a5ee793810f647e9)), closes [#766](https://github.com/speclynx/apidom/issues/766)
- **reference:** dereference openapi-2 references by expected type ([b1bbe37](https://github.com/speclynx/apidom/commit/b1bbe37156714e0e837a52c83aac17bed96dbe98)), closes [#753](https://github.com/speclynx/apidom/issues/753) [#756](https://github.com/speclynx/apidom/issues/756)
- **reference:** dereference openapi-3-0 references by expected type ([d570b0c](https://github.com/speclynx/apidom/commit/d570b0c1c35a826b7c2372c4deb807c15af4d6bb)), closes [#753](https://github.com/speclynx/apidom/issues/753) [#756](https://github.com/speclynx/apidom/issues/756)
- **reference:** dereference openapi-3-1 references by expected type ([70c7f94](https://github.com/speclynx/apidom/commit/70c7f94632185dba21cfa1aa5eafeaaaa786e27f)), closes [#754](https://github.com/speclynx/apidom/issues/754) [#756](https://github.com/speclynx/apidom/issues/756)
- **reference:** dereference reusable objects nested in components ([64dff81](https://github.com/speclynx/apidom/commit/64dff81cc9d62a3b518db2b9b95f0335d529fdc3)), closes [#751](https://github.com/speclynx/apidom/issues/751)
- **reference:** detect generic targets by class in DereferenceVisitor ([5baea86](https://github.com/speclynx/apidom/commit/5baea86a9d8ac2d479380a3e12c8abaa84981e48)), closes [#757](https://github.com/speclynx/apidom/issues/757)
- **reference:** report error locations in external documents once ([a24358b](https://github.com/speclynx/apidom/commit/a24358b4e668ec6860798058a5a0210568211cde)), closes [#555](https://github.com/speclynx/apidom/issues/555)
- **reference:** select parsers by the given media type first ([5b490c7](https://github.com/speclynx/apidom/commit/5b490c7c16517b373fc985c3ec3fb42efb7ad454)), closes [#620](https://github.com/speclynx/apidom/issues/620)
- **reference:** skip only dereferenced elements in arazzo-1 deref ([4789960](https://github.com/speclynx/apidom/commit/47899604d0796932d127f14f2419facdefeee8e6)), closes [#751](https://github.com/speclynx/apidom/issues/751)
- **reference:** skip parsed source descriptions in arazzo-1 deref ([45f4484](https://github.com/speclynx/apidom/commit/45f448474ac0db8ad08f580f2e50df74db6bb96f)), closes [#757](https://github.com/speclynx/apidom/issues/757)
- **traverse:** use the leaving node's own key on leave ([a44ef46](https://github.com/speclynx/apidom/commit/a44ef467872a2b0e724b4cbd37187374f14f3ea2)), closes [#16](https://github.com/speclynx/apidom/issues/16)

### Code Refactoring

- **reference:** remove AncestorLineage ([e9e62c2](https://github.com/speclynx/apidom/commit/e9e62c2da1dcb5526eafd75e1898db8a1f1ed157)), closes [#757](https://github.com/speclynx/apidom/issues/757)

### BREAKING CHANGES

- **reference:** Arazzo1DereferenceVisitor no longer dereferences when
  traversed directly: its dereference(element) method does, and its
  handlers only record transclusions. Arazzo1DereferenceVisitorOptions no
  longer accepts indirections, ancestors and visited. A Reusable Object
  referencing a component of another type yields that component refracted
  to the expected type, and a JSON Schema $ref to a non-schema element
  yields a JSON Schema. A ReferenceSet passed to the arazzo-1 strategy
  is no longer cloned with immutable=true: documents loaded during
  dereference are added to it as parsed, and its circular flag is set.
- **reference:** DereferenceAncestorLineage is no longer exported, nor
  is the AncestorLineage type from the dereference strategies.
  OpenAPI3_1DereferenceVisitor, OpenAPI3_0DereferenceVisitor,
  OpenAPI2DereferenceVisitor and AsyncAPI2DereferenceVisitor extend
- **reference:** when parse.mediaType is listed by a parser, that parser
  parses the file even if the file's contents are detected as another
  specification or version by an earlier configured parser. Media types
  differing from the listed ones only in case, whitespace or additional
  parameters, or listed with wildcards, now select the parsers and
  strategies listing them instead of falling back to detection or
  matching no strategy. File.mediaType is trimmed, and text/plain for a
  blank media type or one that isn't a string.

# [6.2.0](https://github.com/speclynx/apidom/compare/v6.1.2...v6.2.0) (2026-11-07)

### Bug Fixes

- **reference:** decode file system path characters only once ([41b8476](https://github.com/speclynx/apidom/commit/41b8476ca854b4eb0225e7b07736a416f7420e31)), closes [#733](https://github.com/speclynx/apidom/issues/733)
- **reference:** keep an encoded file:// page URL as default baseURI ([af3bfe0](https://github.com/speclynx/apidom/commit/af3bfe09690ad0c9289cf9bd3411bf3ebb4a9413)), closes [#733](https://github.com/speclynx/apidom/issues/733)
- **reference:** normalize root URI across entry points ([9c2475d](https://github.com/speclynx/apidom/commit/9c2475d2ad4da4ae3b2bdc54e353f754655463ef)), closes [#733](https://github.com/speclynx/apidom/issues/733)
- **reference:** round-trip '?' in file system paths ([bb4af5b](https://github.com/speclynx/apidom/commit/bb4af5b9a980ea97688ad6b919b3bb932dd55257)), closes [#733](https://github.com/speclynx/apidom/issues/733)
- **reference:** sanitize the path of file:// URLs in url.normalize ([8db965b](https://github.com/speclynx/apidom/commit/8db965baac0667eafd5ca2ab2bf695595c6c8831)), closes [#733](https://github.com/speclynx/apidom/issues/733)

### Features

- **reference:** add url.normalize util ([dcb7aea](https://github.com/speclynx/apidom/commit/dcb7aeaa6aa91b9c28fc52e769e7e6fd9848be36)), closes [#733](https://github.com/speclynx/apidom/issues/733)

## [6.1.2](https://github.com/speclynx/apidom/compare/v6.1.1...v6.1.2) (2026-10-29)

**Note:** Version bump only for package @speclynx/apidom-reference

## [6.1.1](https://github.com/speclynx/apidom/compare/v6.1.0...v6.1.1) (2026-10-29)

### Bug Fixes

- **reference:** dereference lone Overlay Reusable Action References ([#705](https://github.com/speclynx/apidom/issues/705)) ([6be4d8e](https://github.com/speclynx/apidom/commit/6be4d8ea660051c9f38dcfd69171516c93c2ccf8)), closes [#605](https://github.com/speclynx/apidom/issues/605)
- **reference:** detect Overlay extends cycles ([#702](https://github.com/speclynx/apidom/issues/702)) ([6517b65](https://github.com/speclynx/apidom/commit/6517b65dd63d44a559857e85b3ad50b5d99eb38b)), closes [#695](https://github.com/speclynx/apidom/issues/695)
- **reference:** leave Reference Objects with an empty $ref as is ([#714](https://github.com/speclynx/apidom/issues/714)) ([67c76d7](https://github.com/speclynx/apidom/commit/67c76d78be3347fd29048c05704380c65fc2cbb9)), closes [#694](https://github.com/speclynx/apidom/issues/694) [#696](https://github.com/speclynx/apidom/issues/696)
- **reference:** terminate OpenAPI 3.0 bundle of Path Item cycles ([#715](https://github.com/speclynx/apidom/issues/715)) ([acd574e](https://github.com/speclynx/apidom/commit/acd574e994f4fcc7627bf1493f284c974e01fff9)), closes [#700](https://github.com/speclynx/apidom/issues/700)

# [6.1.0](https://github.com/speclynx/apidom/compare/v6.0.6...v6.1.0) (2026-10-17)

**Note:** Version bump only for package @speclynx/apidom-reference

## [6.0.6](https://github.com/speclynx/apidom/compare/v6.0.5...v6.0.6) (2026-10-15)

### Bug Fixes

- **release:** pass sigstore timeout as a number via publishConfig ([#603](https://github.com/speclynx/apidom/issues/603)) ([3bb44d9](https://github.com/speclynx/apidom/commit/3bb44d9a924741a1f8bbbccebae9b6a2a7cd557b)), closes [#602](https://github.com/speclynx/apidom/issues/602) [#602](https://github.com/speclynx/apidom/issues/602)

## [6.0.5](https://github.com/speclynx/apidom/compare/v6.0.4...v6.0.5) (2026-10-15)

**Note:** Version bump only for package @speclynx/apidom-reference

## [6.0.4](https://github.com/speclynx/apidom/compare/v6.0.3...v6.0.4) (2026-10-15)

**Note:** Version bump only for package @speclynx/apidom-reference

## [6.0.3](https://github.com/speclynx/apidom/compare/v6.0.2...v6.0.3) (2026-10-15)

**Note:** Version bump only for package @speclynx/apidom-reference

## [6.0.2](https://github.com/speclynx/apidom/compare/v6.0.1...v6.0.2) (2026-10-15)

**Note:** Version bump only for package @speclynx/apidom-reference

## [6.0.1](https://github.com/speclynx/apidom/compare/v6.0.0...v6.0.1) (2026-10-15)

**Note:** Version bump only for package @speclynx/apidom-reference

# [6.0.0](https://github.com/speclynx/apidom/compare/v5.2.7...v6.0.0) (2026-10-15)

### Bug Fixes

- **reference:** keep authority of network-path references ([14eb9a1](https://github.com/speclynx/apidom/commit/14eb9a10ae78e80a2b06b7d711eec54f375e1c0b))
- **reference:** keep source position of dereferenced action refs ([1501cd0](https://github.com/speclynx/apidom/commit/1501cd074f99901e24ae74d66861bf0f18f839b3))

### Features

- **reference:** dereference overlay reusable action references ([ee5d4e1](https://github.com/speclynx/apidom/commit/ee5d4e1fbaf816318901707fe05100a9cadb72bd))
- **reference:** resolve overlay extends against $self ([d002292](https://github.com/speclynx/apidom/commit/d00229286bcad30b30cd2df9080e8762f2a46b6a))

## [5.2.7](https://github.com/speclynx/apidom/compare/v5.2.6...v5.2.7) (2026-10-13)

### Bug Fixes

- **reference:** drop process polyfill dependency ([#584](https://github.com/speclynx/apidom/issues/584)) ([ecc62de](https://github.com/speclynx/apidom/commit/ecc62de070eee7db4a7c47d2f2380c783d9f10b7))

## [5.2.6](https://github.com/speclynx/apidom/compare/v5.2.5...v5.2.6) (2026-09-19)

### Bug Fixes

- **reference:** honour continueOnError for Arazzo Reusable Objects ([#552](https://github.com/speclynx/apidom/issues/552)) ([2bcd675](https://github.com/speclynx/apidom/commit/2bcd675d16fc1bf3fc5079fdee37419c1d84017c)), closes [#550](https://github.com/speclynx/apidom/issues/550)
- **reference:** isolate refSet of Arazzo source descriptions ([#553](https://github.com/speclynx/apidom/issues/553)) ([ac21c16](https://github.com/speclynx/apidom/commit/ac21c165104e604aa59f027a8d78645c8bd9ca66)), closes [#551](https://github.com/speclynx/apidom/issues/551)

## [5.2.5](https://github.com/speclynx/apidom/compare/v5.2.4...v5.2.5) (2026-09-17)

### Bug Fixes

- **reference:** assign relative $id to embedded schema resources ([#543](https://github.com/speclynx/apidom/issues/543)) ([3ba02e8](https://github.com/speclynx/apidom/commit/3ba02e82ea22a93b40d04c43ec190810a0f4b177)), closes [#531](https://github.com/speclynx/apidom/issues/531)
- **reference:** defer bundle placement until entry traversal ends ([#538](https://github.com/speclynx/apidom/issues/538)) ([e70f735](https://github.com/speclynx/apidom/commit/e70f73503f21074dda67928d223842df1bdf43f9)), closes [#535](https://github.com/speclynx/apidom/issues/535)
- **reference:** embed sibling $id schemas of hoisted OAS 3.1 content ([#547](https://github.com/speclynx/apidom/issues/547)) ([65d0998](https://github.com/speclynx/apidom/commit/65d09986191ea5dfb12ee63b78a56bba8ca18057)), closes [#546](https://github.com/speclynx/apidom/issues/546)
- **reference:** rebase schema $ref onto embedded resource $id ([#532](https://github.com/speclynx/apidom/issues/532)) ([840c89c](https://github.com/speclynx/apidom/commit/840c89cdddab270ac6cdc389fc27c8be24e4a857)), closes [#530](https://github.com/speclynx/apidom/issues/530) [#531](https://github.com/speclynx/apidom/issues/531) [usearazzo/arazzo-toolkit#158](https://github.com/usearazzo/arazzo-toolkit/issues/158)
- **reference:** relocate schema $refs in hoisted OAS 3.1 components ([#542](https://github.com/speclynx/apidom/issues/542)) ([71e067b](https://github.com/speclynx/apidom/commit/71e067b019f809f37a08cb185d61a75d9d07715b)), closes [#537](https://github.com/speclynx/apidom/issues/537)
- **reference:** resolve schema $id lookups against document base URI ([#539](https://github.com/speclynx/apidom/issues/539)) ([e4763fa](https://github.com/speclynx/apidom/commit/e4763fada3b569c5811b1a8f02014017ef1d2679)), closes [#536](https://github.com/speclynx/apidom/issues/536)
- **reference:** resolve schema $id within referenced OAS 3.1 fragments ([#545](https://github.com/speclynx/apidom/issues/545)) ([c69ab53](https://github.com/speclynx/apidom/commit/c69ab531bde79a10bdd7406d9c8f56ea7536436b)), closes [#541](https://github.com/speclynx/apidom/issues/541)

## [5.2.4](https://github.com/speclynx/apidom/compare/v5.2.3...v5.2.4) (2026-09-15)

**Note:** Version bump only for package @speclynx/apidom-reference

## [5.2.3](https://github.com/speclynx/apidom/compare/v5.2.2...v5.2.3) (2026-09-15)

**Note:** Version bump only for package @speclynx/apidom-reference

## [5.2.2](https://github.com/speclynx/apidom/compare/v5.2.1...v5.2.2) (2026-09-03)

### Bug Fixes

- **reference:** distinguish shared source descriptions from cycles ([#518](https://github.com/speclynx/apidom/issues/518)) ([b66bac4](https://github.com/speclynx/apidom/commit/b66bac4f5f8f91f5cc1010fb8dd12aed399d5dfa)), closes [usearazzo/arazzo-toolkit#139](https://github.com/usearazzo/arazzo-toolkit/issues/139)

## [5.2.1](https://github.com/speclynx/apidom/compare/v5.2.0...v5.2.1) (2026-08-29)

**Note:** Version bump only for package @speclynx/apidom-reference

# [5.2.0](https://github.com/speclynx/apidom/compare/v5.1.1...v5.2.0) (2026-08-29)

### Features

- **reference:** add support for Arazzo 1.1.0 ([#504](https://github.com/speclynx/apidom/issues/504)) ([1bad06a](https://github.com/speclynx/apidom/commit/1bad06a2a4a7ea7ef57223d4d08a8f60d17eddf2)), closes [#297](https://github.com/speclynx/apidom/issues/297)

## [5.1.1](https://github.com/speclynx/apidom/compare/v5.1.0...v5.1.1) (2026-08-19)

**Note:** Version bump only for package @speclynx/apidom-reference

# [5.1.0](https://github.com/speclynx/apidom/compare/v5.0.2...v5.1.0) (2026-08-09)

**Note:** Version bump only for package @speclynx/apidom-reference

## [5.0.2](https://github.com/speclynx/apidom/compare/v5.0.1...v5.0.2) (2026-08-04)

**Note:** Version bump only for package @speclynx/apidom-reference

## [5.0.1](https://github.com/speclynx/apidom/compare/v5.0.0...v5.0.1) (2026-07-07)

**Note:** Version bump only for package @speclynx/apidom-reference

# [5.0.0](https://github.com/speclynx/apidom/compare/v4.16.0...v5.0.0) (2026-07-07)

### Bug Fixes

- **reference:** upgrade arazzo-runtime-expression to v3.0.0 ([#388](https://github.com/speclynx/apidom/issues/388)) ([1ac337a](https://github.com/speclynx/apidom/commit/1ac337afa7fcbfdce7074bd70a95183defaa69f3))

### BREAKING CHANGES

- **reference:** in v3:
  The parse result tree structure for ComponentsExpression changed from
  { type, field, subField } to { type, componentType, componentName }.

Updated the arazzo-1 dereference visitor to use the new v3 API.

Signed-off-by: Vladimir Gorej <vladimir.gorej@gmail.com>

# [4.16.0](https://github.com/speclynx/apidom/compare/v4.15.0...v4.16.0) (2026-06-24)

### Features

- **reference:** add AsyncAPI 2 bundle strategy ([#368](https://github.com/speclynx/apidom/issues/368)) ([32acbe8](https://github.com/speclynx/apidom/commit/32acbe80604b26dcdf03292c2010e58ea74b81f8))

# [4.15.0](https://github.com/speclynx/apidom/compare/v4.14.0...v4.15.0) (2026-06-24)

### Features

- **reference:** add Arazzo 1 bundle strategy ([#367](https://github.com/speclynx/apidom/issues/367)) ([c2bbf7f](https://github.com/speclynx/apidom/commit/c2bbf7f27214839d7288c6439ec482e4094756a3))

# [4.14.0](https://github.com/speclynx/apidom/compare/v4.13.0...v4.14.0) (2026-06-23)

### Features

- **reference:** add OpenAPI 3.1 bundle strategy ([#361](https://github.com/speclynx/apidom/issues/361)) ([ab3effb](https://github.com/speclynx/apidom/commit/ab3effb7d1f19ae4d757ba222b194e477e64d6e8)), closes [#351](https://github.com/speclynx/apidom/issues/351)

# [4.13.0](https://github.com/speclynx/apidom/compare/v4.12.1...v4.13.0) (2026-06-23)

### Features

- **reference:** add OpenAPI 2.0 bundle strategy ([#360](https://github.com/speclynx/apidom/issues/360)) ([29a1b3f](https://github.com/speclynx/apidom/commit/29a1b3f05ecdf12bf9003af96e19c6dedb4e310f)), closes [#351](https://github.com/speclynx/apidom/issues/351)

## [4.12.1](https://github.com/speclynx/apidom/compare/v4.12.0...v4.12.1) (2026-06-23)

**Note:** Version bump only for package @speclynx/apidom-reference

# [4.12.0](https://github.com/speclynx/apidom/compare/v4.11.1...v4.12.0) (2026-06-23)

### Features

- **reference:** add OpenAPI 3.0 bundle strategy ([#352](https://github.com/speclynx/apidom/issues/352)) ([982860e](https://github.com/speclynx/apidom/commit/982860e6db5c6a122e69b34bfdd02f5f99cbbb9a))

## [4.11.1](https://github.com/speclynx/apidom/compare/v4.11.0...v4.11.1) (2026-06-10)

**Note:** Version bump only for package @speclynx/apidom-reference

# [4.11.0](https://github.com/speclynx/apidom/compare/v4.10.1...v4.11.0) (2026-06-10)

### Features

- **traverse:** skipVisited 'enter-only' mode and path.revisited ([#333](https://github.com/speclynx/apidom/issues/333)) ([fe944df](https://github.com/speclynx/apidom/commit/fe944df0eaab437a65d5761e6a3e14d490d2d3d6))

## [4.10.1](https://github.com/speclynx/apidom/compare/v4.10.0...v4.10.1) (2026-05-20)

**Note:** Version bump only for package @speclynx/apidom-reference

# [4.10.0](https://github.com/speclynx/apidom/compare/v4.9.1...v4.10.0) (2026-05-12)

**Note:** Version bump only for package @speclynx/apidom-reference

## [4.9.1](https://github.com/speclynx/apidom/compare/v4.9.0...v4.9.1) (2026-04-21)

**Note:** Version bump only for package @speclynx/apidom-reference

# [4.9.0](https://github.com/speclynx/apidom/compare/v4.8.0...v4.9.0) (2026-04-17)

**Note:** Version bump only for package @speclynx/apidom-reference

# [4.8.0](https://github.com/speclynx/apidom/compare/v4.7.1...v4.8.0) (2026-04-17)

### Bug Fixes

- **reference:** fix circular: 'replace' hanging on large specs ([7b94468](https://github.com/speclynx/apidom/commit/7b9446889e89dab869648a5e9ad9042f5faa00cc))

## [4.7.1](https://github.com/speclynx/apidom/compare/v4.7.0...v4.7.1) (2026-04-16)

### Bug Fixes

- **reference:** prevent exponential tree growth on deref ([#244](https://github.com/speclynx/apidom/issues/244)) ([2873e2a](https://github.com/speclynx/apidom/commit/2873e2ac8a2489396091b6bdf321138a34398d44)), closes [#12](https://github.com/speclynx/apidom/issues/12)

# [4.7.0](https://github.com/speclynx/apidom/compare/v4.6.0...v4.7.0) (2026-04-12)

**Note:** Version bump only for package @speclynx/apidom-reference

# [4.6.0](https://github.com/speclynx/apidom/compare/v4.5.0...v4.6.0) (2026-04-12)

**Note:** Version bump only for package @speclynx/apidom-reference

# [4.5.0](https://github.com/speclynx/apidom/compare/v4.4.0...v4.5.0) (2026-04-12)

**Note:** Version bump only for package @speclynx/apidom-reference

# [4.4.0](https://github.com/speclynx/apidom/compare/v4.3.1...v4.4.0) (2026-04-12)

### Features

- **overlay:** add apidom-overlay package ([#231](https://github.com/speclynx/apidom/issues/231)) ([bcd63b9](https://github.com/speclynx/apidom/commit/bcd63b9ce08afceb03bf78d540992fa7ce50d91a))

## [4.3.1](https://github.com/speclynx/apidom/compare/v4.3.0...v4.3.1) (2026-04-08)

**Note:** Version bump only for package @speclynx/apidom-reference

# [4.3.0](https://github.com/speclynx/apidom/compare/v4.2.0...v4.3.0) (2026-04-07)

### Features

- **reference:** add Arazzo resolve strategy ([#210](https://github.com/speclynx/apidom/issues/210)) ([28103f5](https://github.com/speclynx/apidom/commit/28103f52d72591b9a185319a4e4b1631cd639407)), closes [#78](https://github.com/speclynx/apidom/issues/78)
- **reference:** add Overlay parsers, derefer and resolve strategies ([#189](https://github.com/speclynx/apidom/issues/189)) ([7e4565b](https://github.com/speclynx/apidom/commit/7e4565b7807b875769857693a912bab807dc9a13))

# [4.2.0](https://github.com/speclynx/apidom/compare/v4.1.0...v4.2.0) (2026-03-17)

**Note:** Version bump only for package @speclynx/apidom-reference

# [4.1.0](https://github.com/speclynx/apidom/compare/v4.0.5...v4.1.0) (2026-03-16)

**Note:** Version bump only for package @speclynx/apidom-reference

## [4.0.5](https://github.com/speclynx/apidom/compare/v4.0.4...v4.0.5) (2026-03-13)

**Note:** Version bump only for package @speclynx/apidom-reference

## [4.0.4](https://github.com/speclynx/apidom/compare/v4.0.3...v4.0.4) (2026-03-12)

### Bug Fixes

- **release:** override minimatch 10.2.3 to fix glob pattern regression in lerna publish ([#157](https://github.com/speclynx/apidom/issues/157)) ([c2d65a0](https://github.com/speclynx/apidom/commit/c2d65a06a2187e8563a9dc9db74ba27255450e0b)), closes [lerna/lerna#4305](https://github.com/lerna/lerna/issues/4305) [isaacs/minimatch#284](https://github.com/isaacs/minimatch/issues/284)

## [4.0.3](https://github.com/speclynx/apidom/compare/v4.0.2...v4.0.3) (2026-03-11)

### Bug Fixes

- **release:** fix v4.0.2 failed release ([b4dc1c4](https://github.com/speclynx/apidom/commit/b4dc1c48e8d9b2986a70e49b5554eb0a166d7528))

## [4.0.2](https://github.com/speclynx/apidom/compare/v4.0.1...v4.0.2) (2026-03-11)

**Note:** Version bump only for package @speclynx/apidom-reference

## [4.0.1](https://github.com/speclynx/apidom/compare/v4.0.0...v4.0.1) (2026-03-11)

**Note:** Version bump only for package @speclynx/apidom-reference

# [4.0.0](https://github.com/speclynx/apidom/compare/v3.2.1...v4.0.0) (2026-03-11)

### Features

- **traverse:** all traverse operations work on Path and not Element ([#153](https://github.com/speclynx/apidom/issues/153)) ([67d244c](https://github.com/speclynx/apidom/commit/67d244cfd3e77f6a9db704cede50ba8e45d10b11))

### BREAKING CHANGES

- **traverse:** This is a breaking change as operation callbacks
  now accept Path instead of Element. By accepting Path, full
  context of traversal is exposed to consumer instead of just Element.

## [3.2.1](https://github.com/speclynx/apidom/compare/v3.2.0...v3.2.1) (2026-03-09)

### Bug Fixes

- fix issues preventing integrating with Language Service ([#143](https://github.com/speclynx/apidom/issues/143)) ([26480d7](https://github.com/speclynx/apidom/commit/26480d7a495fa57da8b39120a73f64ab2d9d61bf))

# [3.2.0](https://github.com/speclynx/apidom/compare/v3.1.0...v3.2.0) (2026-03-08)

### Bug Fixes

- **referece:** fix indirection leak in dereference strategies ([#141](https://github.com/speclynx/apidom/issues/141)) ([57ec415](https://github.com/speclynx/apidom/commit/57ec4153baade728681e43223d058ef35b707212))

### Features

- add keywords to all package.json files for npm search discoverability ([#142](https://github.com/speclynx/apidom/issues/142)) ([f6c2b38](https://github.com/speclynx/apidom/commit/f6c2b387db48427f0f12e3019e1bdb8d7e05dd00))

# [3.1.0](https://github.com/speclynx/apidom/compare/v3.0.0...v3.1.0) (2026-03-08)

### Features

- **reference:** introduce continueOnError option for dereferencing ([#140](https://github.com/speclynx/apidom/issues/140)) ([a4b21fe](https://github.com/speclynx/apidom/commit/a4b21fe1ea7b6330d0f05c8bbbd713a0579b5115))

# [3.0.0](https://github.com/speclynx/apidom/compare/v2.13.1...v3.0.0) (2026-03-05)

### Features

- introduce new memory efficient meta data management ([#129](https://github.com/speclynx/apidom/issues/129)) ([82ae0d7](https://github.com/speclynx/apidom/commit/82ae0d7cc2e9ee7037c3d9681817add2ca18dc92))

### BREAKING CHANGES

- meta data use to be elements before, now they are simple primitives

## [2.13.1](https://github.com/speclynx/apidom/compare/v2.13.0...v2.13.1) (2026-02-28)

### Bug Fixes

- **reference:** fix types for cached HTTP resolver ([e862887](https://github.com/speclynx/apidom/commit/e86288710f881bde742da02f04ae28b51076fe98))

# [2.13.0](https://github.com/speclynx/apidom/compare/v2.12.4...v2.13.0) (2026-02-28)

### Features

- **reference:** add cache support for Axios resolver ([#117](https://github.com/speclynx/apidom/issues/117)) ([372c58d](https://github.com/speclynx/apidom/commit/372c58df1649c82092851ac6e0d89e53d8e9bbd8))

## [2.12.4](https://github.com/speclynx/apidom/compare/v2.12.3...v2.12.4) (2026-02-24)

**Note:** Version bump only for package @speclynx/apidom-reference

## [2.12.3](https://github.com/speclynx/apidom/compare/v2.12.2...v2.12.3) (2026-02-24)

### Bug Fixes

- **openapi:** use official OpenAPI media type ([#109](https://github.com/speclynx/apidom/issues/109)) ([ce41698](https://github.com/speclynx/apidom/commit/ce416981bc104ebd6150298a365a6f489a480d58))

## [2.12.2](https://github.com/speclynx/apidom/compare/v2.12.1...v2.12.2) (2026-02-20)

### Bug Fixes

- **security:** replace vulnerabe minimatch with picomatch ([#102](https://github.com/speclynx/apidom/issues/102)) ([678e593](https://github.com/speclynx/apidom/commit/678e5938fd15b13655bbd9324306ecfc247c73c1))

## [2.12.1](https://github.com/speclynx/apidom/compare/v2.12.0...v2.12.1) (2026-02-18)

**Note:** Version bump only for package @speclynx/apidom-reference

# [2.12.0](https://github.com/speclynx/apidom/compare/v2.11.0...v2.12.0) (2026-02-18)

### Features

- add support for lossless JSON/YAML roundtrips ([#97](https://github.com/speclynx/apidom/issues/97)) ([dc17c9a](https://github.com/speclynx/apidom/commit/dc17c9a78fbc7df07a91e8f35b12be6409117d91))

# [2.11.0](https://github.com/speclynx/apidom/compare/v2.10.3...v2.11.0) (2026-02-12)

**Note:** Version bump only for package @speclynx/apidom-reference

## [2.10.3](https://github.com/speclynx/apidom/compare/v2.10.2...v2.10.3) (2026-02-10)

**Note:** Version bump only for package @speclynx/apidom-reference

## [2.10.2](https://github.com/speclynx/apidom/compare/v2.10.1...v2.10.2) (2026-02-08)

### Bug Fixes

- **reference:** pin broken arazzo runtime parser to fix version ([f9db9b0](https://github.com/speclynx/apidom/commit/f9db9b020b3753703703acea67629f020a4bc3de))

## [2.10.1](https://github.com/speclynx/apidom/compare/v2.10.0...v2.10.1) (2026-02-08)

**Note:** Version bump only for package @speclynx/apidom-reference

# [2.10.0](https://github.com/speclynx/apidom/compare/v2.9.0...v2.10.0) (2026-02-08)

### Features

- **reference:** add retrievalURI metadata for Arazzo Source Descriptions ([#79](https://github.com/speclynx/apidom/issues/79)) ([df78cb3](https://github.com/speclynx/apidom/commit/df78cb3226521e6f7097b85cccdbc6b0b39e7a7b))

# [2.9.0](https://github.com/speclynx/apidom/compare/v2.8.0...v2.9.0) (2026-02-08)

### Features

- **reference:** attach parse result as meta to Arazzo source descriptions ([#76](https://github.com/speclynx/apidom/issues/76)) ([448a099](https://github.com/speclynx/apidom/commit/448a099fc6af8189302346efdcc117c95c9b6e3b))
- **reference:** avoid re-resolving Arazzo source descriptions during dereferencing ([#77](https://github.com/speclynx/apidom/issues/77)) ([0ad63e8](https://github.com/speclynx/apidom/commit/0ad63e8d204d991a0de47b486ad391d506eb66dc))
- **reference:** expose low level API for dereferencing Arazzo source descriptions ([#75](https://github.com/speclynx/apidom/issues/75)) ([3b1e343](https://github.com/speclynx/apidom/commit/3b1e343c58ff983201ac0509bf841845bbf7eb83))

# [2.8.0](https://github.com/speclynx/apidom/compare/v2.7.0...v2.8.0) (2026-02-06)

### Features

- **reference:** expose low level API for parsing Arazzo source descriptions ([#73](https://github.com/speclynx/apidom/issues/73)) ([1f0d771](https://github.com/speclynx/apidom/commit/1f0d7713f864924e03c601113c0270aeed6e9f81))

# [2.7.0](https://github.com/speclynx/apidom/compare/v2.6.1...v2.7.0) (2026-02-05)

### Features

- **reference:** add support for Arazzo Source Description dereferencing ([#69](https://github.com/speclynx/apidom/issues/69)) ([87efee9](https://github.com/speclynx/apidom/commit/87efee95b86ab6f947ef908db6225b9bb60d7a40))

## [2.6.1](https://github.com/speclynx/apidom/compare/v2.6.0...v2.6.1) (2026-02-04)

### Bug Fixes

- **reference:** enhance error messages ([#67](https://github.com/speclynx/apidom/issues/67)) ([4d73e5f](https://github.com/speclynx/apidom/commit/4d73e5fd4dbff6bfd222d4ba821c004250e82662))
- **reference:** throw UnmatchedParserError on empty parser match ([#66](https://github.com/speclynx/apidom/issues/66)) ([ce99b42](https://github.com/speclynx/apidom/commit/ce99b421fb8dfc91541ca74aefb06cd3bcfd777c))

# [2.6.0](https://github.com/speclynx/apidom/compare/v2.5.1...v2.6.0) (2026-02-03)

### Features

- **reference:** add support for Arazzo Source Description parsing ([#63](https://github.com/speclynx/apidom/issues/63)) ([6df480a](https://github.com/speclynx/apidom/commit/6df480a10bb72b2207d37e0239d2ef9b73e49d08))
- **reference:** pass options objects to resolve methods ([#64](https://github.com/speclynx/apidom/issues/64)) ([be9ca2d](https://github.com/speclynx/apidom/commit/be9ca2de33ae7a2fa9b677a8521873bcdd6781be))

## [2.5.1](https://github.com/speclynx/apidom/compare/v2.5.0...v2.5.1) (2026-01-31)

### Bug Fixes

- **reference:** make accessing parse result consistent ([#58](https://github.com/speclynx/apidom/issues/58)) ([8789ed7](https://github.com/speclynx/apidom/commit/8789ed77051082036838d2d51ef9f8ae29ae02e4))

# [2.5.0](https://github.com/speclynx/apidom/compare/v2.4.0...v2.5.0) (2026-01-30)

### Features

- **reference:** add initial dereferencing strategy for Arazzo 1.x ([#54](https://github.com/speclynx/apidom/issues/54)) ([3561dbf](https://github.com/speclynx/apidom/commit/3561dbf34c417a9c945129acc529bd5fd825fd65))
- **reference:** add JSON Schema dereferencing for Arazzo ([#56](https://github.com/speclynx/apidom/issues/56)) ([03bbd2c](https://github.com/speclynx/apidom/commit/03bbd2cc6a30a252c7e15d21abb687ba6888a60f))

# [2.4.0](https://github.com/speclynx/apidom/compare/v2.3.0...v2.4.0) (2026-01-29)

### Features

- **core:** use standardized field inspection ([#52](https://github.com/speclynx/apidom/issues/52)) ([cc4506c](https://github.com/speclynx/apidom/commit/cc4506c5cbd4bd03943e271ef93a7ab5574ac978))

# [2.3.0](https://github.com/speclynx/apidom/compare/v2.2.3...v2.3.0) (2026-01-27)

### Features

- support strict parsing mode through out the packages ([#46](https://github.com/speclynx/apidom/issues/46)) ([e6b47d9](https://github.com/speclynx/apidom/commit/e6b47d9cfdede7103cada67362b316fd8e5b787f)), closes [#23](https://github.com/speclynx/apidom/issues/23)

## [2.2.3](https://github.com/speclynx/apidom/compare/v2.2.2...v2.2.3) (2026-01-26)

**Note:** Version bump only for package @speclynx/apidom-reference

## [2.2.2](https://github.com/speclynx/apidom/compare/v2.2.1...v2.2.2) (2026-01-23)

**Note:** Version bump only for package @speclynx/apidom-reference

## [2.2.1](https://github.com/speclynx/apidom/compare/v2.2.0...v2.2.1) (2026-01-20)

**Note:** Version bump only for package @speclynx/apidom-reference

# [2.2.0](https://github.com/speclynx/apidom/compare/v2.1.0...v2.2.0) (2026-01-19)

**Note:** Version bump only for package @speclynx/apidom-reference

# [2.1.0](https://github.com/speclynx/apidom/compare/v2.0.1...v2.1.0) (2026-01-17)

**Note:** Version bump only for package @speclynx/apidom-reference

## [2.0.1](https://github.com/speclynx/apidom/compare/v2.0.0...v2.0.1) (2026-01-14)

**Note:** Version bump only for package @speclynx/apidom-reference

# [2.0.0](https://github.com/speclynx/apidom/compare/v1.12.2...v2.0.0) (2026-01-14)

### Bug Fixes

- limit source maps memory consuption ([#20](https://github.com/speclynx/apidom/issues/20)) ([4a0574f](https://github.com/speclynx/apidom/commit/4a0574fd6d466be7c33c8a5871baacd384918d22))

### Features

- apply innovations learned during last 3 years ([#11](https://github.com/speclynx/apidom/issues/11)) ([cfdbbfc](https://github.com/speclynx/apidom/commit/cfdbbfc2721b0dadc77eeba31dd4e8768c078d22))
- **traverse:** move traverse operations to apidom-traverse package ([#18](https://github.com/speclynx/apidom/issues/18)) ([36c9d49](https://github.com/speclynx/apidom/commit/36c9d490ceac2ea961e2b23fbbc72df7fb54bbf3))

### BREAKING CHANGES

- source maps have been completely rewritten
- **traverse:** move traverse operations from core to traverse package
- breaking changes introduced to every package public API

## [1.12.2](https://github.com/speclynx/apidom/compare/v1.12.1...v1.12.2) (2025-12-23)

**Note:** Version bump only for package @speclynx/apidom-reference

## [1.12.1](https://github.com/speclynx/apidom/compare/v1.12.0...v1.12.1) (2025-12-23)

**Note:** Version bump only for package @speclynx/apidom-reference

# 1.12.0 (2025-12-23)

### Features

- add initial code ([de9d14d](https://github.com/speclynx/apidom/commit/de9d14de172d884d5b6ad527c390e373ae621972))

# [1.11.0](https://github.com/speclynx/apidom/compare/v1.10.0...v1.11.0) (2025-12-17)

**Note:** Version bump only for package @speclynx/apidom-reference

# [1.10.0](https://github.com/speclynx/apidom/compare/v1.9.0...v1.10.0) (2025-12-13)

**Note:** Version bump only for package @speclynx/apidom-reference

# [1.9.0](https://github.com/speclynx/apidom/compare/v1.8.0...v1.9.0) (2025-09-28)

**Note:** Version bump only for package @speclynx/apidom-reference

# [1.8.0](https://github.com/speclynx/apidom/compare/v1.7.1...v1.8.0) (2025-09-27)

### Features

- **reference:** add support for OpenAPI 3.1.2 ([#88](https://github.com/speclynx/apidom/issues/88)) ([d6f487a](https://github.com/speclynx/apidom/commit/d6f487a2f51c1177087c2baa12b5779018ea33bc))

## [1.7.1](https://github.com/speclynx/apidom/compare/v1.7.0...v1.7.1) (2025-09-06)

**Note:** Version bump only for package @speclynx/apidom-reference

# [1.7.0](https://github.com/speclynx/apidom/compare/v1.6.0...v1.7.0) (2025-09-05)

### Bug Fixes

- **reference:** make isFileSystemPath work in browser ([#79](https://github.com/speclynx/apidom/issues/79)) ([9833e06](https://github.com/speclynx/apidom/commit/9833e063cceb0fff3c37a28df621fc410782185f)), closes [#76](https://github.com/speclynx/apidom/issues/76)

# [1.6.0](https://github.com/speclynx/apidom/compare/v1.5.0...v1.6.0) (2025-09-05)

**Note:** Version bump only for package @speclynx/apidom-reference

# [1.5.0](https://github.com/speclynx/apidom/compare/v1.4.2...v1.5.0) (2025-08-31)

**Note:** Version bump only for package @speclynx/apidom-reference

## [1.4.2](https://github.com/speclynx/apidom/compare/v1.4.1...v1.4.2) (2025-08-30)

**Note:** Version bump only for package @speclynx/apidom-reference

## [1.4.1](https://github.com/speclynx/apidom/compare/v1.4.0...v1.4.1) (2025-08-26)

**Note:** Version bump only for package @speclynx/apidom-reference

# [1.4.0](https://github.com/speclynx/apidom/compare/v1.3.0...v1.4.0) (2025-07-17)

**Note:** Version bump only for package @speclynx/apidom-reference

# [1.3.0](https://github.com/speclynx/apidom/compare/v1.2.0...v1.3.0) (2025-07-11)

### Features

- use speclynx as publishing scope ([#65](https://github.com/speclynx/apidom/issues/65)) ([0a9b57e](https://github.com/speclynx/apidom/commit/0a9b57ea52ada33b3b0045814ff5fdcfbb0067aa)), closes [#61](https://github.com/speclynx/apidom/issues/61)

# [1.2.0](https://github.com/speclynx/apidom/compare/v1.1.1...v1.2.0) (2025-06-16)

**Note:** Version bump only for package @speclynx/apidom-reference

## [1.1.1](https://github.com/speclynx/apidom/compare/v1.1.0...v1.1.1) (2025-06-08)

**Note:** Version bump only for package @speclynx/apidom-reference

# 1.1.0 (2025-06-06)

### Bug Fixes

- **release:** use proper GitHub release & tag ([7f670b2](https://github.com/speclynx/apidom/commit/7f670b2f91080f639c7bb4d60954ec4aea8f91c8))

### Features

- change package naming ([#11](https://github.com/speclynx/apidom/issues/11)) ([a7e71af](https://github.com/speclynx/apidom/commit/a7e71afd48f14311e02d93b0881cf634cb342beb))
