# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [7.7.0](https://github.com/speclynx/apidom/compare/v7.6.3...v7.7.0) (2026-12-31)

### Bug Fixes

- **parser-adapter-json:** report missing brackets as errors ([#988](https://github.com/speclynx/apidom/issues/988)) ([5dd77f5](https://github.com/speclynx/apidom/commit/5dd77f523d798e7804cad96ff3b8bee5dfea576e)), closes [#983](https://github.com/speclynx/apidom/issues/983)
- **parser-adapter-yaml-1-2:** keep entries around YAML syntax errors ([#982](https://github.com/speclynx/apidom/issues/982)) ([2104b07](https://github.com/speclynx/apidom/commit/2104b07ebc113028b0c5bf09028eaebdc8cd0e14)), closes [#711](https://github.com/speclynx/apidom/issues/711)
- **parser-adapter-yaml-1-2:** keep unicode spaces in plain scalars ([b7f1f56](https://github.com/speclynx/apidom/commit/b7f1f5652d7c903c675c82abe3232e5770f8e0f9)), closes [#973](https://github.com/speclynx/apidom/issues/973)
- **parser-adapter-yaml-1-2:** keep values with unrecognized tags ([dc0c052](https://github.com/speclynx/apidom/commit/dc0c05299db607a394ded5c9c4a60707ac4a44ca)), closes [#971](https://github.com/speclynx/apidom/issues/971)
- **parser-adapter-yaml-1-2:** locate and explain syntax errors ([dbdd437](https://github.com/speclynx/apidom/commit/dbdd4379f3f3dfdf672dffc29b2e39eeb00d0f12)), closes [#972](https://github.com/speclynx/apidom/issues/972)
- **parser-adapter-yaml-1-2:** warn about aliases without an anchor ([601c102](https://github.com/speclynx/apidom/commit/601c102d9814393f63b876fa24ebf01878c7f680)), closes [#652](https://github.com/speclynx/apidom/issues/652)
- **parser-adapter-yaml-1-2:** warn about duplicate mapping keys ([1e78241](https://github.com/speclynx/apidom/commit/1e78241ec301db111b6ec04c4dfdfe1cfd0d68c9)), closes [#651](https://github.com/speclynx/apidom/issues/651)
- **reference:** name fileAllowList when a local file is refused ([74cd524](https://github.com/speclynx/apidom/commit/74cd524d8119d9ebe2025c00f1ec80db635a8875)), closes [#974](https://github.com/speclynx/apidom/issues/974)
- **reference:** read files with # or % in their path ([9e843e3](https://github.com/speclynx/apidom/commit/9e843e36358cd3176b4c25aa6471a44619c053b2)), closes [#894](https://github.com/speclynx/apidom/issues/894) [#861](https://github.com/speclynx/apidom/issues/861)
- **reference:** say in annotations why a document can't be read ([d8ea6c9](https://github.com/speclynx/apidom/commit/d8ea6c9aa42fddd8ea9a2a1a43d88837a8437678))
- **reference:** stop the binary parser from hiding parser failures ([87716b7](https://github.com/speclynx/apidom/commit/87716b76487fa97f3e98d72a72b19fca33af9a30)), closes [#931](https://github.com/speclynx/apidom/issues/931) [#596](https://github.com/speclynx/apidom/issues/596)

### Features

- **error:** add getRootCause ([c2ce190](https://github.com/speclynx/apidom/commit/c2ce19061011269fc6e374c3cb9df27c437807ae))

## [7.6.3](https://github.com/speclynx/apidom/compare/v7.6.2...v7.6.3) (2026-12-29)

### Bug Fixes

- **ns-openapi-3-0:** return servers from the Operation getter ([#970](https://github.com/speclynx/apidom/issues/970)) ([3c5c7fe](https://github.com/speclynx/apidom/commit/3c5c7fe05819bd31ce3ba6cb85cb4feae9abfeec))

## [7.6.2](https://github.com/speclynx/apidom/compare/v7.6.1...v7.6.2) (2026-12-28)

### Bug Fixes

- **parser-adapter-json:** report error for JSON nested too deep ([#966](https://github.com/speclynx/apidom/issues/966)) ([ec54538](https://github.com/speclynx/apidom/commit/ec54538daeebad571ee0d5fe923839b59d08bd9d))
- **parser-adapter-yaml-1-2:** recover from YAML syntax errors ([#965](https://github.com/speclynx/apidom/issues/965)) ([bdc7a20](https://github.com/speclynx/apidom/commit/bdc7a2070ee260fe600dd63502f6ca43a5461d9c)), closes [#711](https://github.com/speclynx/apidom/issues/711)

## [7.6.1](https://github.com/speclynx/apidom/compare/v7.6.0...v7.6.1) (2026-12-27)

### Bug Fixes

- **core:** don't map inherited names to element types ([#960](https://github.com/speclynx/apidom/issues/960)) ([748c2e3](https://github.com/speclynx/apidom/commit/748c2e3eaf03dd26a5219767acce4b93e66a8ae6))
- **datamodel:** ignore inherited names in getElementClass ([4165193](https://github.com/speclynx/apidom/commit/4165193748265d8b5e84095b787c918839fe0aa7))
- **datamodel:** register "**proto**" as an element name ([#959](https://github.com/speclynx/apidom/issues/959)) ([5a86c78](https://github.com/speclynx/apidom/commit/5a86c78934e1edf624b11dfdcf8ac7d2d5c461d1)), closes [#952](https://github.com/speclynx/apidom/issues/952)
- **ns-asyncapi-2:** replace empty values in links of a schema ([060137c](https://github.com/speclynx/apidom/commit/060137cd9cb990daf1e0b7c2b0111f08997213ad))
- **ns-openapi-2:** register the JSONReference element ([3a1c9c8](https://github.com/speclynx/apidom/commit/3a1c9c8e57ec1ce1dcbb8aebca9deaaab887d68c))
- **ns-openapi-3-1:** refract schemas in links to Schema Objects ([3fb628f](https://github.com/speclynx/apidom/commit/3fb628fbd277eb25af9cd1ff15a0ebaf9b56d41b)), closes [#843](https://github.com/speclynx/apidom/issues/843)
- **ns-openapi-3-1:** replace empty values in links of a schema ([a4c1b85](https://github.com/speclynx/apidom/commit/a4c1b8514cef75bbb992a00afede7a9b95e03f30))
- **ns:** register linkDescription element ([#954](https://github.com/speclynx/apidom/issues/954)) ([826c560](https://github.com/speclynx/apidom/commit/826c5605943e784121b36bb1e08d5c6d3933cbac))
- **parser-adapter-yaml-1-2:** parse documents nested up to 336 levels ([#958](https://github.com/speclynx/apidom/issues/958)) ([f6c79fd](https://github.com/speclynx/apidom/commit/f6c79fd1f8db4c62c28ff202a3051796bd2bb48f)), closes [tree-sitter-grammars/tree-sitter-yaml#53](https://github.com/tree-sitter-grammars/tree-sitter-yaml/issues/53) [tree-sitter-grammars/tree-sitter-yaml#35](https://github.com/tree-sitter-grammars/tree-sitter-yaml/issues/35) [tree-sitter-grammars/tree-sitter-yaml#47](https://github.com/tree-sitter-grammars/tree-sitter-yaml/issues/47)

# [7.6.0](https://github.com/speclynx/apidom/compare/v7.5.0...v7.6.0) (2026-12-20)

### Features

- **ns-arazzo-1:** mark expression strings in any-typed fields ([6e50330](https://github.com/speclynx/apidom/commit/6e50330b21762321e0539313b545a79a5e4fc1fb)), closes [#956](https://github.com/speclynx/apidom/issues/956)
- **ns-arazzo-1:** mark runtime expression strings with a class ([0e0a003](https://github.com/speclynx/apidom/commit/0e0a003f2c5c54ce11be4112e4877e032ad945f5)), closes [#956](https://github.com/speclynx/apidom/issues/956)

# [7.5.0](https://github.com/speclynx/apidom/compare/v7.4.1...v7.5.0) (2026-12-13)

### Features

- **reference:** resolve security requirement keys to schemes ([16fcb93](https://github.com/speclynx/apidom/commit/16fcb93678bcc273b497156220d64b82344e717b)), closes [#940](https://github.com/speclynx/apidom/issues/940)

## [7.4.1](https://github.com/speclynx/apidom/compare/v7.4.0...v7.4.1) (2026-12-13)

### Bug Fixes

- **core:** trim YAML block scalar empty lines in linear time ([79f1c8d](https://github.com/speclynx/apidom/commit/79f1c8da062fc3ea3a45117b5db870bd76d8ce31))
- **json-path:** update @swaggerexpert/jsonpath to v5 ([b868a1d](https://github.com/speclynx/apidom/commit/b868a1dc91b791d8d2f792f6b4a639e3ef721263))
- **overlay:** stop remote overlays from reading local files ([8dbed82](https://github.com/speclynx/apidom/commit/8dbed82fe416d49a03fc5b7feb0e80c83616e6f8))

# [7.4.0](https://github.com/speclynx/apidom/compare/v7.3.0...v7.4.0) (2026-12-12)

### Bug Fixes

- **core:** keep metadata of spec entries referencing visitors ([#923](https://github.com/speclynx/apidom/issues/923)) ([f5dfe67](https://github.com/speclynx/apidom/commit/f5dfe67ba01e0a5ed0514fa210e05f05814fcf79)), closes [#910](https://github.com/speclynx/apidom/issues/910)
- **ns-openapi-3-0:** replace empty header content and examples ([#909](https://github.com/speclynx/apidom/issues/909)) ([386fdcf](https://github.com/speclynx/apidom/commit/386fdcfff2ff6055fe83d019fe99f16168f1280f)), closes [#911](https://github.com/speclynx/apidom/issues/911)
- **reference:** bundle OpenAPI 3.2 references against $self ([#933](https://github.com/speclynx/apidom/issues/933)) ([a84bc77](https://github.com/speclynx/apidom/commit/a84bc77ab0b6d2b0763fb5d849140dfce4217475)), closes [#919](https://github.com/speclynx/apidom/issues/919)
- **reference:** inherit source document dialect in external schemas ([a303104](https://github.com/speclynx/apidom/commit/a303104517397cb6a650de9b786d1f6b444d608b)), closes [#921](https://github.com/speclynx/apidom/issues/921)
- **reference:** report invalid Arazzo $self ([#916](https://github.com/speclynx/apidom/issues/916)) ([6fac5d1](https://github.com/speclynx/apidom/commit/6fac5d1ac28694625504590b469b7e48fcfdbe79))
- **reference:** take key meta from the referencing place ([#936](https://github.com/speclynx/apidom/issues/936)) ([878d761](https://github.com/speclynx/apidom/commit/878d761fafc109f37d5b99b9514bf4aea440cff3)), closes [#914](https://github.com/speclynx/apidom/issues/914)

### Features

- **core:** filter fixed fields by specification version ([#924](https://github.com/speclynx/apidom/issues/924)) ([1247607](https://github.com/speclynx/apidom/commit/124760757fc24e4d5fc627f94ef67119c04572b2))
- **ns-openapi-3-1:** add OpenAPI 3.2 support ([#908](https://github.com/speclynx/apidom/issues/908)) ([54aca09](https://github.com/speclynx/apidom/commit/54aca09bb1eb671dbffbc9560eda2fb278b67a34)), closes [#910](https://github.com/speclynx/apidom/issues/910)
- **ns-openapi-3-1:** add sourceContext refract option ([e2b5011](https://github.com/speclynx/apidom/commit/e2b50114c61330d6e1d7bda20b639b13fff54be6)), closes [#921](https://github.com/speclynx/apidom/issues/921)
- **parser-adapter-openapi-json-3-1:** detect OpenAPI 3.2.x documents ([#912](https://github.com/speclynx/apidom/issues/912)) ([f2d8f09](https://github.com/speclynx/apidom/commit/f2d8f099e0e279b81f5674326fa64c870dec8b06))
- **reference:** resolve OpenAPI 3.2 references against $self ([#915](https://github.com/speclynx/apidom/issues/915)) ([9e0126e](https://github.com/speclynx/apidom/commit/9e0126e3af7f1152a004713624f7b03aa3a84a5f))

# [7.3.0](https://github.com/speclynx/apidom/compare/v7.2.0...v7.3.0) (2026-12-11)

### Bug Fixes

- **parser:** detect JSON documents by their root version field ([#904](https://github.com/speclynx/apidom/issues/904)) ([0b6cfc4](https://github.com/speclynx/apidom/commit/0b6cfc481e9b18bee2c86b8839f7b57b722f3b8a)), closes [#620](https://github.com/speclynx/apidom/issues/620)
- **parser:** detect YAML documents by their root version field ([#905](https://github.com/speclynx/apidom/issues/905)) ([db0460b](https://github.com/speclynx/apidom/commit/db0460b5d8c13e4df77d92a146160b18584947c8)), closes [#620](https://github.com/speclynx/apidom/issues/620)
- **parser:** find media type by version field in the document's form ([438a437](https://github.com/speclynx/apidom/commit/438a4372f4f7be49fdc6f0e8446ce6df0645d0f8)), closes [#620](https://github.com/speclynx/apidom/issues/620)
- **parser:** keep root field detection working on Node.js 16 ([8b682f1](https://github.com/speclynx/apidom/commit/8b682f1cb6ab5150ca9a6574b38a1e029a5f6eb6)), closes [#620](https://github.com/speclynx/apidom/issues/620)

### Features

- **ns-openapi-2:** add official OpenAPI 2.0 media types ([#907](https://github.com/speclynx/apidom/issues/907)) ([ba77508](https://github.com/speclynx/apidom/commit/ba7750841d346ed56f42318f3b0ac9e7d821e793))

# [7.2.0](https://github.com/speclynx/apidom/compare/v7.1.1...v7.2.0) (2026-12-06)

### Bug Fixes

- **ns-arazzo-1:** refract single subschemas to Arazzo JSON Schema ([#839](https://github.com/speclynx/apidom/issues/839)) ([7268900](https://github.com/speclynx/apidom/commit/72689007d7817aee662fa5cc63c1e5ec185b4710)), closes [#833](https://github.com/speclynx/apidom/issues/833)
- **ns-arazzo-1:** replace all empty JSON Schema keyword values ([#846](https://github.com/speclynx/apidom/issues/846)) ([8740cff](https://github.com/speclynx/apidom/commit/8740cffcfac4408616e38980cc71395ea5930cf4)), closes [#842](https://github.com/speclynx/apidom/issues/842)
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

- correct unpkg paths of parser adapters ([63a71eb](https://github.com/speclynx/apidom/commit/63a71eb908f68f65c5b56b7aa8a5cff750adca06))
- **json-pointer:** point top-level types at published declarations ([599c4f3](https://github.com/speclynx/apidom/commit/599c4f363eb521606114dd1d296fbbde13f1a2b0))
- **overlay:** drop type-fest dependency ([#808](https://github.com/speclynx/apidom/issues/808)) ([de2a857](https://github.com/speclynx/apidom/commit/de2a857e10e2b69acdd4c8b2a012d4566487b2bf)), closes [#805](https://github.com/speclynx/apidom/issues/805)
- **reference:** align http-axios interceptors type with runtime ([5eb1ca0](https://github.com/speclynx/apidom/commit/5eb1ca0541ce98ccd249f3f7681683f3a15a093d)), closes [#807](https://github.com/speclynx/apidom/issues/807)
- ship .d.cts declarations for CommonJS consumers ([2c9ed06](https://github.com/speclynx/apidom/commit/2c9ed06ddbd2105e3053bc6c3968939b478a198e)), closes [#807](https://github.com/speclynx/apidom/issues/807)
- ship @types/emscripten with tree-sitter parser adapters ([6fe3470](https://github.com/speclynx/apidom/commit/6fe34706d3639f9c70bbb866bf95c819c4623805))

# [7.1.0](https://github.com/speclynx/apidom/compare/v7.0.2...v7.1.0) (2026-11-19)

### Features

- **reference:** record where transcluded elements are defined ([#789](https://github.com/speclynx/apidom/issues/789)) ([d1299e1](https://github.com/speclynx/apidom/commit/d1299e1707db82455123a171d9e32981d8cb2505)), closes [#788](https://github.com/speclynx/apidom/issues/788)

## [7.0.2](https://github.com/speclynx/apidom/compare/v7.0.1...v7.0.2) (2026-11-11)

### Bug Fixes

- **reference:** mask credentials in HTTP resolver errors ([#776](https://github.com/speclynx/apidom/issues/776)) ([653f99b](https://github.com/speclynx/apidom/commit/653f99bfdd4a3fe4171fd9660b0791c54c29899d)), closes [usearazzo/arazzo-toolkit#310](https://github.com/usearazzo/arazzo-toolkit/issues/310)

## [7.0.1](https://github.com/speclynx/apidom/compare/v7.0.0...v7.0.1) (2026-11-08)

### Bug Fixes

- **datamodel:** freeze children that are already frozen ([#770](https://github.com/speclynx/apidom/issues/770)) ([bdff8da](https://github.com/speclynx/apidom/commit/bdff8daefc02b49cf84b804a93e3622b6aff6613)), closes [#769](https://github.com/speclynx/apidom/issues/769)

# [7.0.0](https://github.com/speclynx/apidom/compare/v6.2.0...v7.0.0) (2026-11-08)

### Bug Fixes

- **core:** keep shared primitive elements shared in toGeneric ([e7a469f](https://github.com/speclynx/apidom/commit/e7a469fff7f0f1f1803e2094ffc0aa20c561aeff)), closes [#757](https://github.com/speclynx/apidom/issues/757)
- **parser:** compare the given media type per RFC 9110 ([10d37b9](https://github.com/speclynx/apidom/commit/10d37b9a8f57bd69aa9d6eeb7cf510b4b5f14782)), closes [#620](https://github.com/speclynx/apidom/issues/620)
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
- **traverse:** report no key for the root on leave ([482cbc0](https://github.com/speclynx/apidom/commit/482cbc00dc1307db31cb891eb931e89186ddaa11))
- **traverse:** use the leaving node's own key on leave ([a44ef46](https://github.com/speclynx/apidom/commit/a44ef467872a2b0e724b4cbd37187374f14f3ea2)), closes [#16](https://github.com/speclynx/apidom/issues/16)

### Code Refactoring

- **ns-arazzo-1:** remove Criterion Expression Type aliases ([34732cc](https://github.com/speclynx/apidom/commit/34732cc1627e7d7c68ec00570cbc9f94a22415a1))
- **ns-openapi-3-1:** remove external reference predicates ([c2df478](https://github.com/speclynx/apidom/commit/c2df478acff450b1ca3947dd0253e3d14ad86596))
- **reference:** remove AncestorLineage ([e9e62c2](https://github.com/speclynx/apidom/commit/e9e62c2da1dcb5526eafd75e1898db8a1f1ed157)), closes [#757](https://github.com/speclynx/apidom/issues/757)
- **traverse:** accept only modes for skipVisited ([f1cbacd](https://github.com/speclynx/apidom/commit/f1cbacd0f6dd0f8accc16486429d1439b4a38149))
- **traverse:** remove node replacement by visitor return value ([7ce83ce](https://github.com/speclynx/apidom/commit/7ce83ce40265d9c9e97392f33781d815ab092844))

### Features

- **core:** add toGeneric transformer ([9b2a3e0](https://github.com/speclynx/apidom/commit/9b2a3e0ebdaac0e034fa8506611e86183f4ce693)), closes [#757](https://github.com/speclynx/apidom/issues/757)

### BREAKING CHANGES

- **traverse:** a visitor returning a node no longer replaces the
  visited node and throws ApiDOMStructuredError instead; use
  path.replaceWith(). Other values returned by visitors are ignored
  instead of replacing the visited node. VisitorResult is no longer
  generic and no longer includes the node type, and the enter and leave
  functions of merged visitors return nothing.
- **reference:** Arazzo1DereferenceVisitor no longer dereferences when
  traversed directly: its dereference(element) method does, and its
  handlers only record transclusions. Arazzo1DereferenceVisitorOptions no
  longer accepts indirections, ancestors and visited. A Reusable Object
  referencing a component of another type yields that component refracted
  to the expected type, and a JSON Schema $ref to a non-schema element
  yields a JSON Schema. A ReferenceSet passed to the arazzo-1 strategy
  is no longer cloned with immutable=true: documents loaded during
  dereference are added to it as parsed, and its circular flag is set.
- **ns-arazzo-1:** CriterionExpressionTypeElement,
  isCriterionExpressionTypeElement and refractCriterionExpressionType are
  no longer exported. Use ExpressionTypeElement, isExpressionTypeElement
  and refractExpressionType instead.
- **reference:** DereferenceAncestorLineage is no longer exported, nor
  is the AncestorLineage type from the dereference strategies.
  OpenAPI3_1DereferenceVisitor, OpenAPI3_0DereferenceVisitor,
  OpenAPI2DereferenceVisitor and AsyncAPI2DereferenceVisitor extend
- **ns-openapi-3-1:** isReferenceElementExternal and
  isPathItemElementExternal are no longer exported. Resolve the $ref
  against the referring document's base URI to tell whether it's
  external.
- **traverse:** the skipVisited traversal option no longer accepts
  true or false and throws ApiDOMStructuredError for them. Use 'skip'
  instead of true and 'never' (or omit the option) instead of false.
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

- **converter:** keep an encoded file:// page URL in ReferenceSet key ([39d2c12](https://github.com/speclynx/apidom/commit/39d2c12d80c9166624510d8ad9f1b03c3d4cc4c4)), closes [#733](https://github.com/speclynx/apidom/issues/733)
- **converter:** key security scheme ReferenceSet with normalized URI ([9a0a1ca](https://github.com/speclynx/apidom/commit/9a0a1cac03d70546e312c98452677c382a5a565d)), closes [#733](https://github.com/speclynx/apidom/issues/733)
- **reference:** decode file system path characters only once ([41b8476](https://github.com/speclynx/apidom/commit/41b8476ca854b4eb0225e7b07736a416f7420e31)), closes [#733](https://github.com/speclynx/apidom/issues/733)
- **reference:** keep an encoded file:// page URL as default baseURI ([af3bfe0](https://github.com/speclynx/apidom/commit/af3bfe09690ad0c9289cf9bd3411bf3ebb4a9413)), closes [#733](https://github.com/speclynx/apidom/issues/733)
- **reference:** normalize root URI across entry points ([9c2475d](https://github.com/speclynx/apidom/commit/9c2475d2ad4da4ae3b2bdc54e353f754655463ef)), closes [#733](https://github.com/speclynx/apidom/issues/733)
- **reference:** round-trip '?' in file system paths ([bb4af5b](https://github.com/speclynx/apidom/commit/bb4af5b9a980ea97688ad6b919b3bb932dd55257)), closes [#733](https://github.com/speclynx/apidom/issues/733)
- **reference:** sanitize the path of file:// URLs in url.normalize ([8db965b](https://github.com/speclynx/apidom/commit/8db965baac0667eafd5ca2ab2bf695595c6c8831)), closes [#733](https://github.com/speclynx/apidom/issues/733)

### Features

- **reference:** add url.normalize util ([dcb7aea](https://github.com/speclynx/apidom/commit/dcb7aeaa6aa91b9c28fc52e769e7e6fd9848be36)), closes [#733](https://github.com/speclynx/apidom/issues/733)

## [6.1.2](https://github.com/speclynx/apidom/compare/v6.1.1...v6.1.2) (2026-10-29)

### Bug Fixes

- **core:** drop empty lines after clip and strip block scalars ([#726](https://github.com/speclynx/apidom/issues/726)) ([ee8815f](https://github.com/speclynx/apidom/commit/ee8815fc5054a8ed34d07f94d7882cfd504f1734)), closes [#681](https://github.com/speclynx/apidom/issues/681) [speclynx/speclynx-cli#199](https://github.com/speclynx/speclynx-cli/issues/199)

## [6.1.1](https://github.com/speclynx/apidom/compare/v6.1.0...v6.1.1) (2026-10-29)

### Bug Fixes

- **overlay:** reject overlay versions below 1.1.0 in diff ([#707](https://github.com/speclynx/apidom/issues/707)) ([c9b3a08](https://github.com/speclynx/apidom/commit/c9b3a085600fdbb8e8bacbd5a18b80ab443338b2)), closes [#606](https://github.com/speclynx/apidom/issues/606)
- parse empty YAML values as null elements ([#712](https://github.com/speclynx/apidom/issues/712)) ([388e842](https://github.com/speclynx/apidom/commit/388e842f3156fc94f46724f507cbf0dd92acae06)), closes [#655](https://github.com/speclynx/apidom/issues/655) [#709](https://github.com/speclynx/apidom/issues/709) [#694](https://github.com/speclynx/apidom/issues/694)
- **reference:** dereference lone Overlay Reusable Action References ([#705](https://github.com/speclynx/apidom/issues/705)) ([6be4d8e](https://github.com/speclynx/apidom/commit/6be4d8ea660051c9f38dcfd69171516c93c2ccf8)), closes [#605](https://github.com/speclynx/apidom/issues/605)
- **reference:** detect Overlay extends cycles ([#702](https://github.com/speclynx/apidom/issues/702)) ([6517b65](https://github.com/speclynx/apidom/commit/6517b65dd63d44a559857e85b3ad50b5d99eb38b)), closes [#695](https://github.com/speclynx/apidom/issues/695)
- **reference:** leave Reference Objects with an empty $ref as is ([#714](https://github.com/speclynx/apidom/issues/714)) ([67c76d7](https://github.com/speclynx/apidom/commit/67c76d78be3347fd29048c05704380c65fc2cbb9)), closes [#694](https://github.com/speclynx/apidom/issues/694) [#696](https://github.com/speclynx/apidom/issues/696)
- **reference:** terminate OpenAPI 3.0 bundle of Path Item cycles ([#715](https://github.com/speclynx/apidom/issues/715)) ([acd574e](https://github.com/speclynx/apidom/commit/acd574e994f4fcc7627bf1493f284c974e01fff9)), closes [#700](https://github.com/speclynx/apidom/issues/700)
- restore typed replace-empty-element plugin calls ([5ff0a22](https://github.com/speclynx/apidom/commit/5ff0a22e7d8705c7461fb1539a5d1b88b1422f1b)), closes [#694](https://github.com/speclynx/apidom/issues/694)
- serialize empty YAML mapping keys to the empty string ([#709](https://github.com/speclynx/apidom/issues/709)) ([3ecce30](https://github.com/speclynx/apidom/commit/3ecce3025b89e5bcdb1481525fe35a86685285f9)), closes [#655](https://github.com/speclynx/apidom/issues/655) [#694](https://github.com/speclynx/apidom/issues/694)
- skip empty keys in replace-empty-element refractor plugins ([#710](https://github.com/speclynx/apidom/issues/710)) ([ffdd3b8](https://github.com/speclynx/apidom/commit/ffdd3b8a1d297a92b081d0a8aacabd7a53bb0055)), closes [#694](https://github.com/speclynx/apidom/issues/694)

# [6.1.0](https://github.com/speclynx/apidom/compare/v6.0.6...v6.1.0) (2026-10-17)

### Bug Fixes

- **core:** apply sortMapEntries when writing YAML with preserveStyle ([fcea217](https://github.com/speclynx/apidom/commit/fcea2177be8f26c58d01e4e616ad00c0d62f6149)), closes [#671](https://github.com/speclynx/apidom/issues/671)
- **core:** keep element style when merging with deepmerge ([#679](https://github.com/speclynx/apidom/issues/679)) ([8b6c334](https://github.com/speclynx/apidom/commit/8b6c334e92770999e341b9229cdfc8f502f8c8c1)), closes [#678](https://github.com/speclynx/apidom/issues/678)
- **core:** keep object members with non-string scalar keys ([#653](https://github.com/speclynx/apidom/issues/653)) ([c897e45](https://github.com/speclynx/apidom/commit/c897e45e3fda9c55d4c6911cc13ace7f60397ac7)), closes [ObjectElement#toValue](https://github.com/ObjectElement/issues/toValue) [#650](https://github.com/speclynx/apidom/issues/650)
- **core:** write empty YAML nodes back empty with preserveStyle ([#637](https://github.com/speclynx/apidom/issues/637)) ([c668e7e](https://github.com/speclynx/apidom/commit/c668e7e85c8b39730d56128386c7130e85cfaf46)), closes [#631](https://github.com/speclynx/apidom/issues/631)
- **core:** write YAML block indentation indicator of mapping entries ([#672](https://github.com/speclynx/apidom/issues/672)) ([26f151c](https://github.com/speclynx/apidom/commit/26f151ce936c4de0dd53c7251d61a603d053b12a)), closes [#664](https://github.com/speclynx/apidom/issues/664)
- keep comments after YAML root node with preserveStyle ([#659](https://github.com/speclynx/apidom/issues/659)) ([6fe814a](https://github.com/speclynx/apidom/commit/6fe814ae430f7f82571f00bcad4720be61713ec0)), closes [#645](https://github.com/speclynx/apidom/issues/645)
- **overlay:** keep YAML style of values added by an overlay ([#677](https://github.com/speclynx/apidom/issues/677)) ([ca38f38](https://github.com/speclynx/apidom/commit/ca38f388ae8505330d84cc6034faf9ffa03835b2)), closes [#675](https://github.com/speclynx/apidom/issues/675)
- parse and write back YAML single pair in flow sequence ([#654](https://github.com/speclynx/apidom/issues/654)) ([6ae5239](https://github.com/speclynx/apidom/commit/6ae523923c9f5d049ec4d7b90969c5c5802fc8be)), closes [#644](https://github.com/speclynx/apidom/issues/644)
- **parser-adapter-yaml-1-2:** accept block indicators in any order ([#611](https://github.com/speclynx/apidom/issues/611)) ([76234de](https://github.com/speclynx/apidom/commit/76234dee548b4b06892309fcc2b992f94847338d)), closes [#610](https://github.com/speclynx/apidom/issues/610)
- **parser-adapter-yaml-1-2:** decode YAML escapes in double quotes ([#636](https://github.com/speclynx/apidom/issues/636)) ([bde4917](https://github.com/speclynx/apidom/commit/bde49171cf0df548e9a617aad9362f27180184f2)), closes [#635](https://github.com/speclynx/apidom/issues/635)
- **parser-adapter-yaml-1-2:** deindent block scalars by fixed width ([#623](https://github.com/speclynx/apidom/issues/623)) ([56927aa](https://github.com/speclynx/apidom/commit/56927aa93344fd05ded231ec3368ad1465b0e70d)), closes [#567](https://github.com/speclynx/apidom/issues/567) [#610](https://github.com/speclynx/apidom/issues/610)
- **parser-adapter-yaml-1-2:** detect block indent from non-empty line ([#615](https://github.com/speclynx/apidom/issues/615)) ([ef4d5f2](https://github.com/speclynx/apidom/commit/ef4d5f271e4e6feef8b293d7760398c79e33ccd2)), closes [#567](https://github.com/speclynx/apidom/issues/567)
- **parser-adapter-yaml-1-2:** end block scalar at dedented comment ([#657](https://github.com/speclynx/apidom/issues/657)) ([759e08f](https://github.com/speclynx/apidom/commit/759e08f17c9b389e5a04310af83f37a0556ba7b4)), closes [#641](https://github.com/speclynx/apidom/issues/641)
- **parser-adapter-yaml-1-2:** fix scanner overflow on deep nesting ([#646](https://github.com/speclynx/apidom/issues/646)) ([d829937](https://github.com/speclynx/apidom/commit/d829937c6a333e3e000ad3e454e98c11f5a4621a)), closes [tree-sitter-grammars/tree-sitter-yaml#47](https://github.com/tree-sitter-grammars/tree-sitter-yaml/issues/47)
- **parser-adapter-yaml-1-2:** fold flow scalar lines like yaml ([#634](https://github.com/speclynx/apidom/issues/634)) ([0ad2e13](https://github.com/speclynx/apidom/commit/0ad2e1387eb8bc522d3478441fa90691460caef1)), closes [#628](https://github.com/speclynx/apidom/issues/628)
- **parser-adapter-yaml-1-2:** keep block scalar after header comment ([#656](https://github.com/speclynx/apidom/issues/656)) ([ba56d95](https://github.com/speclynx/apidom/commit/ba56d9584d31bd78d9e378ed27bd3943c97fffbc)), closes [#626](https://github.com/speclynx/apidom/issues/626)
- **parser-adapter-yaml-1-2:** keep block scalar trailing white space ([#640](https://github.com/speclynx/apidom/issues/640)) ([3f233f1](https://github.com/speclynx/apidom/commit/3f233f164d798b68650a814d18ffb63244bf35b7)), closes [#629](https://github.com/speclynx/apidom/issues/629)
- **parser-adapter-yaml-1-2:** keep comment ending nested collection ([#665](https://github.com/speclynx/apidom/issues/665)) ([dfa99d7](https://github.com/speclynx/apidom/commit/dfa99d716822abddf281c97e2c79c4d4d490cd48)), closes [#660](https://github.com/speclynx/apidom/issues/660)
- **parser-adapter-yaml-1-2:** keep empty lines before following node ([#621](https://github.com/speclynx/apidom/issues/621)) ([cec358b](https://github.com/speclynx/apidom/commit/cec358b41f65a1fd91a04ee60545f664d9710b91)), closes [#612](https://github.com/speclynx/apidom/issues/612)
- **parser-adapter-yaml-1-2:** keep final line break once with keep ([#619](https://github.com/speclynx/apidom/issues/619)) ([e98ccc4](https://github.com/speclynx/apidom/commit/e98ccc472db925bc5aa1e8a1ec03cac064f46b45)), closes [#612](https://github.com/speclynx/apidom/issues/612)
- **parser-adapter-yaml-1-2:** keep leading empty lines when folding ([#614](https://github.com/speclynx/apidom/issues/614)) ([12fb346](https://github.com/speclynx/apidom/commit/12fb3460e040d6582bd4e73199ea46dcaa74b164)), closes [#610](https://github.com/speclynx/apidom/issues/610)
- **parser-adapter-yaml-1-2:** keep line breaks next to indented lines ([#624](https://github.com/speclynx/apidom/issues/624)) ([885cea3](https://github.com/speclynx/apidom/commit/885cea3c7ed824a3437081443c55a66f6f764037)), closes [#567](https://github.com/speclynx/apidom/issues/567)
- **parser-adapter-yaml-1-2:** keep trailing whitespace of block lines ([#630](https://github.com/speclynx/apidom/issues/630)) ([24090d3](https://github.com/speclynx/apidom/commit/24090d3cb9a18fa26a03b3b1d2bb127e49d74c2c)), closes [#618](https://github.com/speclynx/apidom/issues/618)
- **parser-adapter-yaml-1-2:** parse aliases as their alias text ([#633](https://github.com/speclynx/apidom/issues/633)) ([a08cd33](https://github.com/speclynx/apidom/commit/a08cd3337efe8896d4c8aeb16d54177b7a0a9dec)), closes [#617](https://github.com/speclynx/apidom/issues/617)
- **parser-adapter-yaml-1-2:** parse empty block scalar as empty str ([#616](https://github.com/speclynx/apidom/issues/616)) ([8663177](https://github.com/speclynx/apidom/commit/8663177738151f266814640aa69157830328ed10)), closes [#613](https://github.com/speclynx/apidom/issues/613)
- **parser-adapter-yaml-1-2:** parse explicit flow pair without value ([#649](https://github.com/speclynx/apidom/issues/649)) ([89695fe](https://github.com/speclynx/apidom/commit/89695fefd252cc6d8b7262423949e28b5fee1c11)), closes [#648](https://github.com/speclynx/apidom/issues/648)
- **parser-adapter-yaml-1-2:** parse flow mapping key without value ([#647](https://github.com/speclynx/apidom/issues/647)) ([c5dee9c](https://github.com/speclynx/apidom/commit/c5dee9cce72638a52bf95dd19f863c7f9816bb30)), closes [#643](https://github.com/speclynx/apidom/issues/643)
- **parser-adapter-yaml-1-2:** reject flow scalar line led by tab ([ab09edd](https://github.com/speclynx/apidom/commit/ab09eddb5a5fdb9ecc504a416d0574c012cc6d63)), closes [#670](https://github.com/speclynx/apidom/issues/670)
- **parser-adapter-yaml-1-2:** unescape '' in single-quoted scalars ([#627](https://github.com/speclynx/apidom/issues/627)) ([baef3b4](https://github.com/speclynx/apidom/commit/baef3b423118a71bac144c32a742820e652b6881)), closes [#625](https://github.com/speclynx/apidom/issues/625)
- serialize empty YAML nodes to null ([#655](https://github.com/speclynx/apidom/issues/655)) ([da2365b](https://github.com/speclynx/apidom/commit/da2365b0fd3287756746837cea40ab986b9d1d1d)), closes [#631](https://github.com/speclynx/apidom/issues/631)

### Features

- write explicit YAML tags back with preserveStyle ([#642](https://github.com/speclynx/apidom/issues/642)) ([ae46306](https://github.com/speclynx/apidom/commit/ae46306e19800a71e977a66098b993f2bd0a33c8)), closes [#639](https://github.com/speclynx/apidom/issues/639)
- write YAML aliases back with preserveStyle ([#669](https://github.com/speclynx/apidom/issues/669)) ([57647fd](https://github.com/speclynx/apidom/commit/57647fd3bd28a300eb8bfd6ebcc6bda221295c05)), closes [#668](https://github.com/speclynx/apidom/issues/668)
- write YAML anchors back with preserveStyle ([#658](https://github.com/speclynx/apidom/issues/658)) ([de92e14](https://github.com/speclynx/apidom/commit/de92e14d927feed1bf727d572c13f90db4396925)), closes [#639](https://github.com/speclynx/apidom/issues/639)
- write YAML block scalars back as written with preserveStyle ([#661](https://github.com/speclynx/apidom/issues/661)) ([3bdee7a](https://github.com/speclynx/apidom/commit/3bdee7ae6a6dd0592a03135f2a7d39d02a8f27d1)), closes [#568](https://github.com/speclynx/apidom/issues/568)
- write YAML compact block sequences back with preserveStyle ([#666](https://github.com/speclynx/apidom/issues/666)) ([00e5bfd](https://github.com/speclynx/apidom/commit/00e5bfd450db79bb86fb5ceef61f006394b91368)), closes [#662](https://github.com/speclynx/apidom/issues/662)
- write YAML CRLF line breaks back with preserveStyle ([#676](https://github.com/speclynx/apidom/issues/676)) ([6d995fa](https://github.com/speclynx/apidom/commit/6d995fa258fac80845ab79be7d0d320ff808361b)), closes [#674](https://github.com/speclynx/apidom/issues/674)
- write YAML flow scalars back as written with preserveStyle ([#667](https://github.com/speclynx/apidom/issues/667)) ([4fb2af3](https://github.com/speclynx/apidom/commit/4fb2af3ac3d918bd563e74bdd78c399a9a84fa76)), closes [#663](https://github.com/speclynx/apidom/issues/663)

## [6.0.6](https://github.com/speclynx/apidom/compare/v6.0.5...v6.0.6) (2026-10-15)

### Bug Fixes

- **release:** pass sigstore timeout as a number via publishConfig ([#603](https://github.com/speclynx/apidom/issues/603)) ([3bb44d9](https://github.com/speclynx/apidom/commit/3bb44d9a924741a1f8bbbccebae9b6a2a7cd557b)), closes [#602](https://github.com/speclynx/apidom/issues/602) [#602](https://github.com/speclynx/apidom/issues/602)

## [6.0.5](https://github.com/speclynx/apidom/compare/v6.0.4...v6.0.5) (2026-10-15)

### Bug Fixes

- **release:** raise sigstore timeout when publishing with lerna ([#602](https://github.com/speclynx/apidom/issues/602)) ([fd1e244](https://github.com/speclynx/apidom/commit/fd1e2447147fdddad034e58289bea4e75424b785)), closes [#601](https://github.com/speclynx/apidom/issues/601)

## [6.0.4](https://github.com/speclynx/apidom/compare/v6.0.3...v6.0.4) (2026-10-15)

### Bug Fixes

- **release:** publish packages serially to avoid provenance clashes ([#601](https://github.com/speclynx/apidom/issues/601)) ([e3274fe](https://github.com/speclynx/apidom/commit/e3274fe9a64338f4c4ff5f93706b69be50a20827))

## [6.0.3](https://github.com/speclynx/apidom/compare/v6.0.2...v6.0.3) (2026-10-15)

### Bug Fixes

- **release:** reset package manifests between publish retries in CI ([#599](https://github.com/speclynx/apidom/issues/599)) ([bdd3b38](https://github.com/speclynx/apidom/commit/bdd3b38f9705303a1a845b90fdb0183bfc1a06bd))

## [6.0.2](https://github.com/speclynx/apidom/compare/v6.0.1...v6.0.2) (2026-10-15)

### Bug Fixes

- **ns-overlay-1:** annotate reusable action refs with ref element ([#598](https://github.com/speclynx/apidom/issues/598)) ([edc412d](https://github.com/speclynx/apidom/commit/edc412deff995a7d0972cae89016c329ba881fc6))

## [6.0.1](https://github.com/speclynx/apidom/compare/v6.0.0...v6.0.1) (2026-10-15)

### Bug Fixes

- **release:** fix the failed v6.0.0 release ([71615ab](https://github.com/speclynx/apidom/commit/71615abd60126e1cb4db3bd591901f35990b5dbd))

# [6.0.0](https://github.com/speclynx/apidom/compare/v5.2.7...v6.0.0) (2026-10-15)

### Bug Fixes

- **ns-overlay-1:** percent-decode whole reusable action fragment ([635d76a](https://github.com/speclynx/apidom/commit/635d76a8cebf9982f720128ed944a47b1d3216ab))
- **ns-overlay-1:** reject invalid reusable action references ([106977f](https://github.com/speclynx/apidom/commit/106977f8287ec46a16f83015f846533d0dad822b))
- **ns-overlay-1:** require target on reusable action references ([d8bdd4e](https://github.com/speclynx/apidom/commit/d8bdd4e210ecbf898ec8b75bda9c42d7342d4c74))
- **overlay:** guard apply against reference options ([90a51c0](https://github.com/speclynx/apidom/commit/90a51c0d55b1446bab68d1b3cae07b2f352711b6))
- **overlay:** normalize overlay URI used for dereferencing ([627fc01](https://github.com/speclynx/apidom/commit/627fc0177749dbcdccb3df2877f85c5f3770cc94))
- **overlay:** trace unresolvable reusable action references ([28f66b6](https://github.com/speclynx/apidom/commit/28f66b63b185c65056f3dd0647721685b8fa5fa3))
- **reference:** keep authority of network-path references ([14eb9a1](https://github.com/speclynx/apidom/commit/14eb9a10ae78e80a2b06b7d711eec54f375e1c0b))
- **reference:** keep source position of dereferenced action refs ([1501cd0](https://github.com/speclynx/apidom/commit/1501cd074f99901e24ae74d66861bf0f18f839b3))

### Features

- **ns-overlay-1:** add Overlay 1.2.0 elements ([8019a0c](https://github.com/speclynx/apidom/commit/8019a0c2b1cb8ba8f9e99199b2f941873ed91439))
- **ns-overlay-1:** resolve reusable action references ([b2eeb0b](https://github.com/speclynx/apidom/commit/b2eeb0b0e0b4123f97c9dd8da19a82f440fdc300))
- **overlay:** apply reusable action references ([3518793](https://github.com/speclynx/apidom/commit/35187935737810b65e7f15c0422a20bd409add91))
- **overlay:** dereference overlays before applying them ([ad0b84b](https://github.com/speclynx/apidom/commit/ad0b84b4c0121403d8156a3f8521ccb4cf87bc44))
- **overlay:** emit Overlay 1.2.0 from diff by default ([56fd656](https://github.com/speclynx/apidom/commit/56fd656fd4f3da97826d6be4dd534bdc29363f97))
- **parser-adapter-overlay-json-1:** support Overlay 1.2.0 ([e65ef24](https://github.com/speclynx/apidom/commit/e65ef24acc0f32bd4b1ebe71195b6996d0ab4756))
- **parser-adapter-overlay-yaml-1:** support Overlay 1.2.0 ([b5f3072](https://github.com/speclynx/apidom/commit/b5f30722995bb3dabf2445f789242f7a70ff8df0))
- **reference:** dereference overlay reusable action references ([ee5d4e1](https://github.com/speclynx/apidom/commit/ee5d4e1fbaf816318901707fe05100a9cadb72bd))
- **reference:** resolve overlay extends against $self ([d002292](https://github.com/speclynx/apidom/commit/d00229286bcad30b30cd2df9080e8762f2a46b6a))

### Reverts

- Revert "fix(ns-overlay-1): require target on reusable action references" ([fdd0922](https://github.com/speclynx/apidom/commit/fdd092279656bd4f72e64d387c5c45fed134aa1a))

### BREAKING CHANGES

- **overlay:** applyOverlayApiDOM and applyOverlayPOJO now return a
  Promise. Await their results. The new `reference` option configures
  dereferencing of the overlay.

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

**Note:** Version bump only for package apidom-monorepo

## [5.2.3](https://github.com/speclynx/apidom/compare/v5.2.2...v5.2.3) (2026-09-15)

### Bug Fixes

- **json-path:** make <= and >= true when both operands are Nothing ([#528](https://github.com/speclynx/apidom/issues/528)) ([5fe9d88](https://github.com/speclynx/apidom/commit/5fe9d88efea3d377af7b282c079eee7113f642e9)), closes [swaggerexpert/jsonpath#150](https://github.com/swaggerexpert/jsonpath/issues/150)

## [5.2.2](https://github.com/speclynx/apidom/compare/v5.2.1...v5.2.2) (2026-09-03)

### Bug Fixes

- **reference:** distinguish shared source descriptions from cycles ([#518](https://github.com/speclynx/apidom/issues/518)) ([b66bac4](https://github.com/speclynx/apidom/commit/b66bac4f5f8f91f5cc1010fb8dd12aed399d5dfa)), closes [usearazzo/arazzo-toolkit#139](https://github.com/usearazzo/arazzo-toolkit/issues/139)

## [5.2.1](https://github.com/speclynx/apidom/compare/v5.2.0...v5.2.1) (2026-08-29)

### Bug Fixes

- **release:** fix failed v5.2.0 release ([74fe3bd](https://github.com/speclynx/apidom/commit/74fe3bd7702718619070c4fac460551f0cfd37e8))

# [5.2.0](https://github.com/speclynx/apidom/compare/v5.1.1...v5.2.0) (2026-08-29)

### Features

- **ns-arazzo-1:** add support for Arazzo 1.1.0 ([#498](https://github.com/speclynx/apidom/issues/498)) ([a35ac5b](https://github.com/speclynx/apidom/commit/a35ac5b8a476c3f437efae4ea319286709fcea06)), closes [#297](https://github.com/speclynx/apidom/issues/297)
- **parser-adapter:** add support for Arazzo 1.1.0 ([#499](https://github.com/speclynx/apidom/issues/499)) ([fff3898](https://github.com/speclynx/apidom/commit/fff389825e01daa22e04f7548ea1b05d44beb452)), closes [#297](https://github.com/speclynx/apidom/issues/297)
- **reference:** add support for Arazzo 1.1.0 ([#504](https://github.com/speclynx/apidom/issues/504)) ([1bad06a](https://github.com/speclynx/apidom/commit/1bad06a2a4a7ea7ef57223d4d08a8f60d17eddf2)), closes [#297](https://github.com/speclynx/apidom/issues/297)

## [5.1.1](https://github.com/speclynx/apidom/compare/v5.1.0...v5.1.1) (2026-08-19)

### Bug Fixes

- **core:** alias cycles as recursive anchors when aliasing ([739341a](https://github.com/speclynx/apidom/commit/739341aacd8a11925f5efca505baa53b52fac152)), closes [#459](https://github.com/speclynx/apidom/issues/459)
- **core:** honour aliasDuplicateObjects when preserving style ([8e05d32](https://github.com/speclynx/apidom/commit/8e05d32c236a9515167417ba6921ee307b86cbc2)), closes [#459](https://github.com/speclynx/apidom/issues/459)
- **core:** keep "**proto**" key when building POJOs ([696f49b](https://github.com/speclynx/apidom/commit/696f49b3f704ecb3f29c4218b4b311bbe501a155))
- **core:** make JSON raw number sentinels unforgeable ([#463](https://github.com/speclynx/apidom/issues/463)) ([cdfa493](https://github.com/speclynx/apidom/commit/cdfa493f24248c8d29a30fb91f8b2cbd8a16ee28)), closes [#461](https://github.com/speclynx/apidom/issues/461) [#462](https://github.com/speclynx/apidom/issues/462) [pre-#462](https://github.com/pre-/issues/462) [#459](https://github.com/speclynx/apidom/issues/459)
- **core:** scope serializer cycle detection to ancestors ([#461](https://github.com/speclynx/apidom/issues/461)) ([8f48c50](https://github.com/speclynx/apidom/commit/8f48c50d31e8cc57c0961788d78879478b4fc761)), closes [#459](https://github.com/speclynx/apidom/issues/459)
- **core:** terminate on cycles in the default serializer paths ([5514f4f](https://github.com/speclynx/apidom/commit/5514f4fa2b02c380fd73dcf3db8f453c084a4edf)), closes [#459](https://github.com/speclynx/apidom/issues/459) [#465](https://github.com/speclynx/apidom/issues/465)
- **datamodel:** stop "**proto**" keys hijacking prototypes ([e1d308e](https://github.com/speclynx/apidom/commit/e1d308e9141545adcd11a3856bdcf98f17dc808f))
- **overlay:** apply root-target updates in place ([da41593](https://github.com/speclynx/apidom/commit/da4159322ba53af8595628ae74e11285c8272915)), closes [#471](https://github.com/speclynx/apidom/issues/471)
- **overlay:** clone the parse result under immutable apply ([203d2b5](https://github.com/speclynx/apidom/commit/203d2b53323d9b6d9a77e6b180de005600b067e6)), closes [#475](https://github.com/speclynx/apidom/issues/475)
- **overlay:** clone update value per matched target ([cb98f2b](https://github.com/speclynx/apidom/commit/cb98f2b68a6b1a0831b608f7734895a164b97f0b)), closes [#460](https://github.com/speclynx/apidom/issues/460)
- **overlay:** clone update values emitted by diff ([31b8db9](https://github.com/speclynx/apidom/commit/31b8db9205636a2c79c27a64e57c5da4ba9a14fb)), closes [#469](https://github.com/speclynx/apidom/issues/469)
- **overlay:** honour the immutable default for partial options ([5730aed](https://github.com/speclynx/apidom/commit/5730aedd7c21b256dc41e8f408a36fbf4f09d01a))
- **overlay:** restore the result marker after a root replacement ([#482](https://github.com/speclynx/apidom/issues/482)) ([9227cfc](https://github.com/speclynx/apidom/commit/9227cfc5a287b1d63afb704df4906d41c4984d99)), closes [#481](https://github.com/speclynx/apidom/issues/481)
- **overlay:** return an independent tree from no-op apply ([eb545b8](https://github.com/speclynx/apidom/commit/eb545b8eb53214102d2cbe3975efead1974e6bd5)), closes [#470](https://github.com/speclynx/apidom/issues/470)
- **overlay:** snapshot copy source before updating targets ([bb6ee06](https://github.com/speclynx/apidom/commit/bb6ee06937a6fa296eb6e29dcab1cf6e5c1f9106)), closes [#470](https://github.com/speclynx/apidom/issues/470)
- **parser-adapter:** mark the result element only once ([b875db4](https://github.com/speclynx/apidom/commit/b875db447f8e92181055d3675683050a1291b1d0))

### Performance Improvements

- **core:** replace JSON sentinels in a single pass ([#462](https://github.com/speclynx/apidom/issues/462)) ([f6cb922](https://github.com/speclynx/apidom/commit/f6cb9221a73c3e70493ffbda97c12036a11d0a96)), closes [#459](https://github.com/speclynx/apidom/issues/459)
- **overlay:** skip the throwaway clone in the POJO realm ([07c5a81](https://github.com/speclynx/apidom/commit/07c5a818d874f4d492fe8a958bf495351c54b625))

# [5.1.0](https://github.com/speclynx/apidom/compare/v5.0.2...v5.1.0) (2026-08-09)

### Bug Fixes

- **ns-openapi-3-0:** correct sideEffects path to refractor/inspect ([bc096e3](https://github.com/speclynx/apidom/commit/bc096e3cbfdd9a7ca16d9bc730fa9ee26dd0accd))
- **ns:** transfer style in refractor visitors using the concat pattern ([#442](https://github.com/speclynx/apidom/issues/442)) ([dc483cc](https://github.com/speclynx/apidom/commit/dc483ccebb80877d96e1c62b34781a96dd96b403))
- **yaml:** make YAML style round-trips byte-perfect (comments, raw numbers) ([#441](https://github.com/speclynx/apidom/issues/441)) ([43dc5b6](https://github.com/speclynx/apidom/commit/43dc5b6a19bfe6268f0ecaedf8f099b1990a363d))

### Features

- **datamodel:** support Metadata in cloneDeep and cloneShallow ([#443](https://github.com/speclynx/apidom/issues/443)) ([8e7e27a](https://github.com/speclynx/apidom/commit/8e7e27a7b01223bba13e54c9703a0c1da34a47d6)), closes [cloneDeep/#cloneShallow](https://github.com/speclynx/apidom/issues/cloneShallow)

## [5.0.2](https://github.com/speclynx/apidom/compare/v5.0.1...v5.0.2) (2026-08-04)

### Bug Fixes

- **ns-arazzo-1:** tag JSON Schema refs with own element name ([#428](https://github.com/speclynx/apidom/issues/428)) ([91b759c](https://github.com/speclynx/apidom/commit/91b759c476d791251a0bcee9052aefc19ad8bb85))

## [5.0.1](https://github.com/speclynx/apidom/compare/v5.0.0...v5.0.1) (2026-07-07)

### Bug Fixes

- **release:** fix the failed v5.0.0 release ([b47cb01](https://github.com/speclynx/apidom/commit/b47cb019002c4e6e244e88f2a1596dabf256963c))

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

### Bug Fixes

- **datamodel:** register annotation, comment and parseResult elements ([#356](https://github.com/speclynx/apidom/issues/356)) ([d6609ea](https://github.com/speclynx/apidom/commit/d6609ea2ffa5d550b0e3d528de79f7667fa41f21))
- **playground:** migrate to MUI v9 component APIs ([#357](https://github.com/speclynx/apidom/issues/357)) ([04236ec](https://github.com/speclynx/apidom/commit/04236ecafd796819fefd28a00f2b0254d1a305f3)), closes [#340](https://github.com/speclynx/apidom/issues/340) [#349](https://github.com/speclynx/apidom/issues/349)

### Features

- **playground:** add overlay 1.x parsing support ([#358](https://github.com/speclynx/apidom/issues/358)) ([8157297](https://github.com/speclynx/apidom/commit/8157297ac3547b3c0cbbe9ff7e4d7f525fc6f009)), closes [#235](https://github.com/speclynx/apidom/issues/235)

# [4.12.0](https://github.com/speclynx/apidom/compare/v4.11.1...v4.12.0) (2026-06-23)

### Features

- **reference:** add OpenAPI 3.0 bundle strategy ([#352](https://github.com/speclynx/apidom/issues/352)) ([982860e](https://github.com/speclynx/apidom/commit/982860e6db5c6a122e69b34bfdd02f5f99cbbb9a))

## [4.11.1](https://github.com/speclynx/apidom/compare/v4.11.0...v4.11.1) (2026-06-10)

### Bug Fixes

- **release:** fix failed 4.11.0 release ([2ebb0ba](https://github.com/speclynx/apidom/commit/2ebb0baa7d3455746235a5097a40f1c73e50e83a))

# [4.11.0](https://github.com/speclynx/apidom/compare/v4.10.1...v4.11.0) (2026-06-10)

### Features

- **traverse:** skipVisited 'enter-only' mode and path.revisited ([#333](https://github.com/speclynx/apidom/issues/333)) ([fe944df](https://github.com/speclynx/apidom/commit/fe944df0eaab437a65d5761e6a3e14d490d2d3d6))

## [4.10.1](https://github.com/speclynx/apidom/compare/v4.10.0...v4.10.1) (2026-05-20)

### Features

- **docs:** add Code Wiki badge to main README ([e57e1b1](https://github.com/speclynx/apidom/commit/e57e1b11bc61e66786a3ae0604ffc13532085fd3))

# [4.10.0](https://github.com/speclynx/apidom/compare/v4.9.1...v4.10.0) (2026-05-12)

### Features

- **overlay:** add support for overlay generation by diffing API docs ([#278](https://github.com/speclynx/apidom/issues/278)) ([41fca34](https://github.com/speclynx/apidom/commit/41fca3455bce2e637b1e53f78f3f60afd93ef16c))

## [4.9.1](https://github.com/speclynx/apidom/compare/v4.9.0...v4.9.1) (2026-04-21)

### Bug Fixes

- **ns-overlay-1:** add actions mappings to replaceEmptyElement plugin ([#257](https://github.com/speclynx/apidom/issues/257)) ([3719dc0](https://github.com/speclynx/apidom/commit/3719dc03613c49fc24696dcd7779e0f151a8989f))

# [4.9.0](https://github.com/speclynx/apidom/compare/v4.8.0...v4.9.0) (2026-04-17)

### Features

- **core:** add traverseOptions to dispatchRefractorPlugins ([#248](https://github.com/speclynx/apidom/issues/248)) ([98b5831](https://github.com/speclynx/apidom/commit/98b58319a394eb26975ecefbab0b58eb9d22092b))

# [4.8.0](https://github.com/speclynx/apidom/compare/v4.7.1...v4.8.0) (2026-04-17)

### Bug Fixes

- **reference:** fix circular: 'replace' hanging on large specs ([7b94468](https://github.com/speclynx/apidom/commit/7b9446889e89dab869648a5e9ad9042f5faa00cc))
- **traverse:** change skipVisited default to false ([3e0df19](https://github.com/speclynx/apidom/commit/3e0df196d0bb5878fc18858209cc8ec31c0ab9cb))

### Features

- **traverse:** add skipVisited option to prevent DAG explosion ([a149b2e](https://github.com/speclynx/apidom/commit/a149b2e92024afaf945f52a06ea00a9202519e2b))

## [4.7.1](https://github.com/speclynx/apidom/compare/v4.7.0...v4.7.1) (2026-04-16)

### Bug Fixes

- **reference:** prevent exponential tree growth on deref ([#244](https://github.com/speclynx/apidom/issues/244)) ([2873e2a](https://github.com/speclynx/apidom/commit/2873e2ac8a2489396091b6bdf321138a34398d44)), closes [#12](https://github.com/speclynx/apidom/issues/12)

# [4.7.0](https://github.com/speclynx/apidom/compare/v4.6.0...v4.7.0) (2026-04-12)

### Features

- **overlay:** generic targets, export defaults, scoped opts ([#236](https://github.com/speclynx/apidom/issues/236)) ([7df6dc7](https://github.com/speclynx/apidom/commit/7df6dc79d18e4c71ceb17037a45f9ba069fdcaf1))

# [4.6.0](https://github.com/speclynx/apidom/compare/v4.5.0...v4.6.0) (2026-04-12)

### Features

- **overlay:** add tracing and restructure into realms ([#234](https://github.com/speclynx/apidom/issues/234)) ([3ae47c6](https://github.com/speclynx/apidom/commit/3ae47c6f8916b70db15704ade73af63210813c8c))

# [4.5.0](https://github.com/speclynx/apidom/compare/v4.4.0...v4.5.0) (2026-04-12)

### Features

- **overlay:** add support for POJO ([#233](https://github.com/speclynx/apidom/issues/233)) ([810b8e4](https://github.com/speclynx/apidom/commit/810b8e4b10787f9982e449915fbc0c4d58c65e1d))

# [4.4.0](https://github.com/speclynx/apidom/compare/v4.3.1...v4.4.0) (2026-04-12)

### Features

- **overlay:** add apidom-overlay package ([#231](https://github.com/speclynx/apidom/issues/231)) ([bcd63b9](https://github.com/speclynx/apidom/commit/bcd63b9ce08afceb03bf78d540992fa7ce50d91a))

## [4.3.1](https://github.com/speclynx/apidom/compare/v4.3.0...v4.3.1) (2026-04-08)

### Bug Fixes

- **release:** fix failed v4.3.0 release ([99ca535](https://github.com/speclynx/apidom/commit/99ca535b9992c960697342a6e6ab943aa1fbad66))

# [4.3.0](https://github.com/speclynx/apidom/compare/v4.2.0...v4.3.0) (2026-04-07)

### Features

- add Overlay namespace ([#185](https://github.com/speclynx/apidom/issues/185)) ([8fa9a1e](https://github.com/speclynx/apidom/commit/8fa9a1e3536b2da1a03e8275b00013da051f08da))
- add Overlay parser adapters ([#188](https://github.com/speclynx/apidom/issues/188)) ([49824ff](https://github.com/speclynx/apidom/commit/49824ffe9e41c627ae762c082291e9ca0b159f31))
- **reference:** add Arazzo resolve strategy ([#210](https://github.com/speclynx/apidom/issues/210)) ([28103f5](https://github.com/speclynx/apidom/commit/28103f52d72591b9a185319a4e4b1631cd639407)), closes [#78](https://github.com/speclynx/apidom/issues/78)
- **reference:** add Overlay parsers, derefer and resolve strategies ([#189](https://github.com/speclynx/apidom/issues/189)) ([7e4565b](https://github.com/speclynx/apidom/commit/7e4565b7807b875769857693a912bab807dc9a13))

# [4.2.0](https://github.com/speclynx/apidom/compare/v4.1.0...v4.2.0) (2026-03-17)

### Features

- **ns-openapi-2-0:** add normalization refractor plugins ([#170](https://github.com/speclynx/apidom/issues/170)) ([315b5c6](https://github.com/speclynx/apidom/commit/315b5c620f752941749df13c0a5ab4bd14d41597))
- **ns-openapi-3-0:** add normalization refractor plugins ([#169](https://github.com/speclynx/apidom/issues/169)) ([fb0ec23](https://github.com/speclynx/apidom/commit/fb0ec23dd8c933a9a4d72762f3fb643e3e11d037))

# [4.1.0](https://github.com/speclynx/apidom/compare/v4.0.5...v4.1.0) (2026-03-16)

### Features

- **ns-openapi-3-1:** expose refractor plugins also as reusable functions ([#168](https://github.com/speclynx/apidom/issues/168)) ([ad8c3b0](https://github.com/speclynx/apidom/commit/ad8c3b008881003f4a32ec1a250080a708eb9aa9))

## [4.0.5](https://github.com/speclynx/apidom/compare/v4.0.4...v4.0.5) (2026-03-13)

### Bug Fixes

- **traverse:** path.stop() in merged visitor no longer skips subsequent visitors for current node ([#163](https://github.com/speclynx/apidom/issues/163)) ([51a80af](https://github.com/speclynx/apidom/commit/51a80af99ee786e23829f30f1d5ff393a08a5da1))

## [4.0.4](https://github.com/speclynx/apidom/compare/v4.0.3...v4.0.4) (2026-03-12)

### Bug Fixes

- add consistent JSON Schema element naming ([#156](https://github.com/speclynx/apidom/issues/156)) ([834783e](https://github.com/speclynx/apidom/commit/834783e3bf1de42f07236079d21c54cdbdfd4e3f))
- **release:** override minimatch 10.2.3 to fix glob pattern regression in lerna publish ([#157](https://github.com/speclynx/apidom/issues/157)) ([c2d65a0](https://github.com/speclynx/apidom/commit/c2d65a06a2187e8563a9dc9db74ba27255450e0b)), closes [lerna/lerna#4305](https://github.com/lerna/lerna/issues/4305) [isaacs/minimatch#284](https://github.com/isaacs/minimatch/issues/284)

## [4.0.3](https://github.com/speclynx/apidom/compare/v4.0.2...v4.0.3) (2026-03-11)

### Bug Fixes

- **release:** fix v4.0.2 failed release ([b4dc1c4](https://github.com/speclynx/apidom/commit/b4dc1c48e8d9b2986a70e49b5554eb0a166d7528))

## [4.0.2](https://github.com/speclynx/apidom/compare/v4.0.1...v4.0.2) (2026-03-11)

### Bug Fixes

- **release:** fix v4.0.1 failed release ([32336de](https://github.com/speclynx/apidom/commit/32336ded260c97b1582b4942a0e2f37b4a7c14ea))

## [4.0.1](https://github.com/speclynx/apidom/compare/v4.0.0...v4.0.1) (2026-03-11)

### Bug Fixes

- **release:** fix v4 failed release ([1cb7b4e](https://github.com/speclynx/apidom/commit/1cb7b4e9bcf40815cec1d6936a509bde29e0bec8))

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

### Performance Improvements

- consume generic ApiDOM during semantic refraction ([#132](https://github.com/speclynx/apidom/issues/132)) ([87258b0](https://github.com/speclynx/apidom/commit/87258b01c701120321e12daad0f965910897dae5))
- **ns:** remove unused 'fixed-field' class from FixedFieldsVisitor ([#131](https://github.com/speclynx/apidom/issues/131)) ([604e0e5](https://github.com/speclynx/apidom/commit/604e0e58c959937f402756e7c5ff2528a1ceb9b6))

### BREAKING CHANGES

- meta data use to be elements before, now they are simple primitives

## [2.13.1](https://github.com/speclynx/apidom/compare/v2.13.0...v2.13.1) (2026-02-28)

### Bug Fixes

- **reference:** fix types for cached HTTP resolver ([e862887](https://github.com/speclynx/apidom/commit/e86288710f881bde742da02f04ae28b51076fe98))

# [2.13.0](https://github.com/speclynx/apidom/compare/v2.12.4...v2.13.0) (2026-02-28)

### Features

- **reference:** add cache support for Axios resolver ([#117](https://github.com/speclynx/apidom/issues/117)) ([372c58d](https://github.com/speclynx/apidom/commit/372c58df1649c82092851ac6e0d89e53d8e9bbd8))

## [2.12.4](https://github.com/speclynx/apidom/compare/v2.12.3...v2.12.4) (2026-02-24)

### Bug Fixes

- **parser-adapter-yaml-1-2:** parse document larger than 32768 lines ([#110](https://github.com/speclynx/apidom/issues/110)) ([d745fb8](https://github.com/speclynx/apidom/commit/d745fb85ec5f92790e1aaf8ece23ab54acab2703))

## [2.12.3](https://github.com/speclynx/apidom/compare/v2.12.2...v2.12.3) (2026-02-24)

### Bug Fixes

- **openapi:** use official OpenAPI media type ([#109](https://github.com/speclynx/apidom/issues/109)) ([ce41698](https://github.com/speclynx/apidom/commit/ce416981bc104ebd6150298a365a6f489a480d58))

## [2.12.2](https://github.com/speclynx/apidom/compare/v2.12.1...v2.12.2) (2026-02-20)

### Bug Fixes

- **security:** replace vulnerabe minimatch with picomatch ([#102](https://github.com/speclynx/apidom/issues/102)) ([678e593](https://github.com/speclynx/apidom/commit/678e5938fd15b13655bbd9324306ecfc247c73c1))

## [2.12.1](https://github.com/speclynx/apidom/compare/v2.12.0...v2.12.1) (2026-02-18)

### Bug Fixes

- use exact versions for inter-package dependencies ([112f2d6](https://github.com/speclynx/apidom/commit/112f2d6ad746c41fec472babe8ff155f88f6a8eb))

# [2.12.0](https://github.com/speclynx/apidom/compare/v2.11.0...v2.12.0) (2026-02-18)

### Features

- add support for lossless JSON/YAML roundtrips ([#97](https://github.com/speclynx/apidom/issues/97)) ([dc17c9a](https://github.com/speclynx/apidom/commit/dc17c9a78fbc7df07a91e8f35b12be6409117d91))

# [2.11.0](https://github.com/speclynx/apidom/compare/v2.10.3...v2.11.0) (2026-02-12)

### Features

- **datamodel:** introduce side-effect free element accessors ([#87](https://github.com/speclynx/apidom/issues/87)) ([f93b066](https://github.com/speclynx/apidom/commit/f93b066836f04570fa5781aea176885175a35ef4))

## [2.10.3](https://github.com/speclynx/apidom/compare/v2.10.2...v2.10.3) (2026-02-10)

### Bug Fixes

- **ns-arazzo-1:** remove arazzo class from ArazzoSpecification element ([#84](https://github.com/speclynx/apidom/issues/84)) ([2fc5d6d](https://github.com/speclynx/apidom/commit/2fc5d6d6108db8724352986b02252edd5528d173))

## [2.10.2](https://github.com/speclynx/apidom/compare/v2.10.1...v2.10.2) (2026-02-08)

### Bug Fixes

- **reference:** pin broken arazzo runtime parser to fix version ([f9db9b0](https://github.com/speclynx/apidom/commit/f9db9b020b3753703703acea67629f020a4bc3de))

## [2.10.1](https://github.com/speclynx/apidom/compare/v2.10.0...v2.10.1) (2026-02-08)

### Bug Fixes

- **adapter-json:** supress loading wasm file ([#80](https://github.com/speclynx/apidom/issues/80)) ([2a5aa92](https://github.com/speclynx/apidom/commit/2a5aa927346ea4359fc7f3f395aaf20332c21756))
- **adapter-yaml-1-2:** supress loading wasm file ([#81](https://github.com/speclynx/apidom/issues/81)) ([b05beb8](https://github.com/speclynx/apidom/commit/b05beb8edea8945c9cf41c96430ae5fe2098f9f2))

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

### Bug Fixes

- fix build artifacts ([4c9caa1](https://github.com/speclynx/apidom/commit/4c9caa14e73facb4c0e034d901c43c1613bb90ba))

## [2.2.2](https://github.com/speclynx/apidom/compare/v2.2.1...v2.2.2) (2026-01-23)

### Bug Fixes

- **core:** utilize proper YAML 1.2 serialization ([#27](https://github.com/speclynx/apidom/issues/27)) ([b5316be](https://github.com/speclynx/apidom/commit/b5316be91be98299cddc71925f95e5224ed46a9d))

## [2.2.1](https://github.com/speclynx/apidom/compare/v2.2.0...v2.2.1) (2026-01-20)

### Bug Fixes

- **traverse:** fix Path.getPathKeys() method ([#26](https://github.com/speclynx/apidom/issues/26)) ([f55014f](https://github.com/speclynx/apidom/commit/f55014fc58e436cfd2b02b371dca4b04b14032be))

# [2.2.0](https://github.com/speclynx/apidom/compare/v2.1.0...v2.2.0) (2026-01-19)

### Features

- **json-path:** integrate @swaggerexpert/jsonpath as JSONPath engine ([#25](https://github.com/speclynx/apidom/issues/25)) ([40f9279](https://github.com/speclynx/apidom/commit/40f92793ab9d2ab82ba5a4431f82c186031b661f))

# [2.1.0](https://github.com/speclynx/apidom/compare/v2.0.1...v2.1.0) (2026-01-17)

### Features

- **traverse:** add path formatting capability - JSON Pointer | JSONPath ([#24](https://github.com/speclynx/apidom/issues/24)) ([8363c1d](https://github.com/speclynx/apidom/commit/8363c1d14a036b6dcc8ebaf03430c2f6d7c70f8d))

## [2.0.1](https://github.com/speclynx/apidom/compare/v2.0.0...v2.0.1) (2026-01-14)

### Bug Fixes

- **traverse:** fix package publishing ([67e28eb](https://github.com/speclynx/apidom/commit/67e28ebfc6c801fa9b7ef949f22082c47460163c))

# [2.0.0](https://github.com/speclynx/apidom/compare/v1.12.2...v2.0.0) (2026-01-14)

### Bug Fixes

- limit source maps memory consuption ([#20](https://github.com/speclynx/apidom/issues/20)) ([4a0574f](https://github.com/speclynx/apidom/commit/4a0574fd6d466be7c33c8a5871baacd384918d22))

### Features

- add support for strict mode in JSON/YAML parser adapters ([#22](https://github.com/speclynx/apidom/issues/22)) ([a9c5f11](https://github.com/speclynx/apidom/commit/a9c5f11e8748135e7ba578b61d2f1807e11d34aa))
- apply innovations learned during last 3 years ([#11](https://github.com/speclynx/apidom/issues/11)) ([cfdbbfc](https://github.com/speclynx/apidom/commit/cfdbbfc2721b0dadc77eeba31dd4e8768c078d22))
- introduce datamodel package ([#10](https://github.com/speclynx/apidom/issues/10)) ([273af6b](https://github.com/speclynx/apidom/commit/273af6b1151cefb92e8ec51d99b35fb24cec3807))
- **traverse:** move traverse operations to apidom-traverse package ([#18](https://github.com/speclynx/apidom/issues/18)) ([36c9d49](https://github.com/speclynx/apidom/commit/36c9d490ceac2ea961e2b23fbbc72df7fb54bbf3))

### BREAKING CHANGES

- source maps have been completely rewritten
- **traverse:** move traverse operations from core to traverse package
- breaking changes introduced to every package public API

## [1.12.2](https://github.com/speclynx/apidom/compare/v1.12.1...v1.12.2) (2025-12-23)

### Features

- **release:** release via trusted publisher configuration ([a3d0dbb](https://github.com/speclynx/apidom/commit/a3d0dbb20f32c5529eae8be3b02023cfa73a66e9))

## [1.12.1](https://github.com/speclynx/apidom/compare/v1.12.0...v1.12.1) (2025-12-23)

### Features

- publish npm package to nmpjs.com ([75cd3d9](https://github.com/speclynx/apidom/commit/75cd3d97b8bccfd42153d3b1de65b29eb8e963ef))

# 1.12.0 (2025-12-23)

### Features

- add initial code ([de9d14d](https://github.com/speclynx/apidom/commit/de9d14de172d884d5b6ad527c390e373ae621972))
- **playground:** add SpecLynx branding ([565ec44](https://github.com/speclynx/apidom/commit/565ec44b8e52ca243a3afd0194bf5492d9f15896))
