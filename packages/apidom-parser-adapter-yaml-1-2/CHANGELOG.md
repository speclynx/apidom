# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [7.7.0](https://github.com/speclynx/apidom/compare/v7.6.3...v7.7.0) (2026-12-31)

### Bug Fixes

- **parser-adapter-yaml-1-2:** keep entries around YAML syntax errors ([#982](https://github.com/speclynx/apidom/issues/982)) ([2104b07](https://github.com/speclynx/apidom/commit/2104b07ebc113028b0c5bf09028eaebdc8cd0e14)), closes [#711](https://github.com/speclynx/apidom/issues/711)
- **parser-adapter-yaml-1-2:** keep unicode spaces in plain scalars ([b7f1f56](https://github.com/speclynx/apidom/commit/b7f1f5652d7c903c675c82abe3232e5770f8e0f9)), closes [#973](https://github.com/speclynx/apidom/issues/973)
- **parser-adapter-yaml-1-2:** keep values with unrecognized tags ([dc0c052](https://github.com/speclynx/apidom/commit/dc0c05299db607a394ded5c9c4a60707ac4a44ca)), closes [#971](https://github.com/speclynx/apidom/issues/971)
- **parser-adapter-yaml-1-2:** locate and explain syntax errors ([dbdd437](https://github.com/speclynx/apidom/commit/dbdd4379f3f3dfdf672dffc29b2e39eeb00d0f12)), closes [#972](https://github.com/speclynx/apidom/issues/972)
- **parser-adapter-yaml-1-2:** warn about aliases without an anchor ([601c102](https://github.com/speclynx/apidom/commit/601c102d9814393f63b876fa24ebf01878c7f680)), closes [#652](https://github.com/speclynx/apidom/issues/652)
- **parser-adapter-yaml-1-2:** warn about duplicate mapping keys ([1e78241](https://github.com/speclynx/apidom/commit/1e78241ec301db111b6ec04c4dfdfe1cfd0d68c9)), closes [#651](https://github.com/speclynx/apidom/issues/651)

## [7.6.3](https://github.com/speclynx/apidom/compare/v7.6.2...v7.6.3) (2026-12-29)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [7.6.2](https://github.com/speclynx/apidom/compare/v7.6.1...v7.6.2) (2026-12-28)

### Bug Fixes

- **parser-adapter-yaml-1-2:** recover from YAML syntax errors ([#965](https://github.com/speclynx/apidom/issues/965)) ([bdc7a20](https://github.com/speclynx/apidom/commit/bdc7a2070ee260fe600dd63502f6ca43a5461d9c)), closes [#711](https://github.com/speclynx/apidom/issues/711)

## [7.6.1](https://github.com/speclynx/apidom/compare/v7.6.0...v7.6.1) (2026-12-27)

### Bug Fixes

- **parser-adapter-yaml-1-2:** parse documents nested up to 336 levels ([#958](https://github.com/speclynx/apidom/issues/958)) ([f6c79fd](https://github.com/speclynx/apidom/commit/f6c79fd1f8db4c62c28ff202a3051796bd2bb48f)), closes [tree-sitter-grammars/tree-sitter-yaml#53](https://github.com/tree-sitter-grammars/tree-sitter-yaml/issues/53) [tree-sitter-grammars/tree-sitter-yaml#35](https://github.com/tree-sitter-grammars/tree-sitter-yaml/issues/35) [tree-sitter-grammars/tree-sitter-yaml#47](https://github.com/tree-sitter-grammars/tree-sitter-yaml/issues/47)

# [7.6.0](https://github.com/speclynx/apidom/compare/v7.5.0...v7.6.0) (2026-12-20)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [7.5.0](https://github.com/speclynx/apidom/compare/v7.4.1...v7.5.0) (2026-12-13)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [7.4.1](https://github.com/speclynx/apidom/compare/v7.4.0...v7.4.1) (2026-12-13)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [7.4.0](https://github.com/speclynx/apidom/compare/v7.3.0...v7.4.0) (2026-12-12)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [7.3.0](https://github.com/speclynx/apidom/compare/v7.2.0...v7.3.0) (2026-12-11)

### Bug Fixes

- **parser:** detect YAML documents by their root version field ([#905](https://github.com/speclynx/apidom/issues/905)) ([db0460b](https://github.com/speclynx/apidom/commit/db0460b5d8c13e4df77d92a146160b18584947c8)), closes [#620](https://github.com/speclynx/apidom/issues/620)
- **parser:** keep root field detection working on Node.js 16 ([8b682f1](https://github.com/speclynx/apidom/commit/8b682f1cb6ab5150ca9a6574b38a1e029a5f6eb6)), closes [#620](https://github.com/speclynx/apidom/issues/620)

# [7.2.0](https://github.com/speclynx/apidom/compare/v7.1.1...v7.2.0) (2026-12-06)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [7.1.1](https://github.com/speclynx/apidom/compare/v7.1.0...v7.1.1) (2026-11-26)

### Bug Fixes

- correct unpkg paths of parser adapters ([63a71eb](https://github.com/speclynx/apidom/commit/63a71eb908f68f65c5b56b7aa8a5cff750adca06))
- ship .d.cts declarations for CommonJS consumers ([2c9ed06](https://github.com/speclynx/apidom/commit/2c9ed06ddbd2105e3053bc6c3968939b478a198e)), closes [#807](https://github.com/speclynx/apidom/issues/807)
- ship @types/emscripten with tree-sitter parser adapters ([6fe3470](https://github.com/speclynx/apidom/commit/6fe34706d3639f9c70bbb866bf95c819c4623805))

# [7.1.0](https://github.com/speclynx/apidom/compare/v7.0.2...v7.1.0) (2026-11-19)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [7.0.2](https://github.com/speclynx/apidom/compare/v7.0.1...v7.0.2) (2026-11-11)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [7.0.1](https://github.com/speclynx/apidom/compare/v7.0.0...v7.0.1) (2026-11-08)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [7.0.0](https://github.com/speclynx/apidom/compare/v6.2.0...v7.0.0) (2026-11-08)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [6.2.0](https://github.com/speclynx/apidom/compare/v6.1.2...v6.2.0) (2026-11-07)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [6.1.2](https://github.com/speclynx/apidom/compare/v6.1.1...v6.1.2) (2026-10-29)

### Bug Fixes

- **core:** drop empty lines after clip and strip block scalars ([#726](https://github.com/speclynx/apidom/issues/726)) ([ee8815f](https://github.com/speclynx/apidom/commit/ee8815fc5054a8ed34d07f94d7882cfd504f1734)), closes [#681](https://github.com/speclynx/apidom/issues/681) [speclynx/speclynx-cli#199](https://github.com/speclynx/speclynx-cli/issues/199)

## [6.1.1](https://github.com/speclynx/apidom/compare/v6.1.0...v6.1.1) (2026-10-29)

### Bug Fixes

- parse empty YAML values as null elements ([#712](https://github.com/speclynx/apidom/issues/712)) ([388e842](https://github.com/speclynx/apidom/commit/388e842f3156fc94f46724f507cbf0dd92acae06)), closes [#655](https://github.com/speclynx/apidom/issues/655) [#709](https://github.com/speclynx/apidom/issues/709) [#694](https://github.com/speclynx/apidom/issues/694)
- serialize empty YAML mapping keys to the empty string ([#709](https://github.com/speclynx/apidom/issues/709)) ([3ecce30](https://github.com/speclynx/apidom/commit/3ecce3025b89e5bcdb1481525fe35a86685285f9)), closes [#655](https://github.com/speclynx/apidom/issues/655) [#694](https://github.com/speclynx/apidom/issues/694)

# [6.1.0](https://github.com/speclynx/apidom/compare/v6.0.6...v6.1.0) (2026-10-17)

### Bug Fixes

- **core:** write empty YAML nodes back empty with preserveStyle ([#637](https://github.com/speclynx/apidom/issues/637)) ([c668e7e](https://github.com/speclynx/apidom/commit/c668e7e85c8b39730d56128386c7130e85cfaf46)), closes [#631](https://github.com/speclynx/apidom/issues/631)
- **core:** write YAML block indentation indicator of mapping entries ([#672](https://github.com/speclynx/apidom/issues/672)) ([26f151c](https://github.com/speclynx/apidom/commit/26f151ce936c4de0dd53c7251d61a603d053b12a)), closes [#664](https://github.com/speclynx/apidom/issues/664)
- keep comments after YAML root node with preserveStyle ([#659](https://github.com/speclynx/apidom/issues/659)) ([6fe814a](https://github.com/speclynx/apidom/commit/6fe814ae430f7f82571f00bcad4720be61713ec0)), closes [#645](https://github.com/speclynx/apidom/issues/645)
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

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [6.0.4](https://github.com/speclynx/apidom/compare/v6.0.3...v6.0.4) (2026-10-15)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [6.0.3](https://github.com/speclynx/apidom/compare/v6.0.2...v6.0.3) (2026-10-15)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [6.0.2](https://github.com/speclynx/apidom/compare/v6.0.1...v6.0.2) (2026-10-15)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [6.0.1](https://github.com/speclynx/apidom/compare/v6.0.0...v6.0.1) (2026-10-15)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [6.0.0](https://github.com/speclynx/apidom/compare/v5.2.7...v6.0.0) (2026-10-15)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [5.2.7](https://github.com/speclynx/apidom/compare/v5.2.6...v5.2.7) (2026-10-13)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [5.2.6](https://github.com/speclynx/apidom/compare/v5.2.5...v5.2.6) (2026-09-19)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [5.2.5](https://github.com/speclynx/apidom/compare/v5.2.4...v5.2.5) (2026-09-17)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [5.2.4](https://github.com/speclynx/apidom/compare/v5.2.3...v5.2.4) (2026-09-15)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [5.2.3](https://github.com/speclynx/apidom/compare/v5.2.2...v5.2.3) (2026-09-15)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [5.2.2](https://github.com/speclynx/apidom/compare/v5.2.1...v5.2.2) (2026-09-03)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [5.2.1](https://github.com/speclynx/apidom/compare/v5.2.0...v5.2.1) (2026-08-29)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [5.2.0](https://github.com/speclynx/apidom/compare/v5.1.1...v5.2.0) (2026-08-29)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [5.1.1](https://github.com/speclynx/apidom/compare/v5.1.0...v5.1.1) (2026-08-19)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [5.1.0](https://github.com/speclynx/apidom/compare/v5.0.2...v5.1.0) (2026-08-09)

### Bug Fixes

- **yaml:** make YAML style round-trips byte-perfect (comments, raw numbers) ([#441](https://github.com/speclynx/apidom/issues/441)) ([43dc5b6](https://github.com/speclynx/apidom/commit/43dc5b6a19bfe6268f0ecaedf8f099b1990a363d))

## [5.0.2](https://github.com/speclynx/apidom/compare/v5.0.1...v5.0.2) (2026-08-04)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [5.0.1](https://github.com/speclynx/apidom/compare/v5.0.0...v5.0.1) (2026-07-07)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [5.0.0](https://github.com/speclynx/apidom/compare/v4.16.0...v5.0.0) (2026-07-07)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [4.16.0](https://github.com/speclynx/apidom/compare/v4.15.0...v4.16.0) (2026-06-24)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [4.15.0](https://github.com/speclynx/apidom/compare/v4.14.0...v4.15.0) (2026-06-24)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [4.14.0](https://github.com/speclynx/apidom/compare/v4.13.0...v4.14.0) (2026-06-23)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [4.13.0](https://github.com/speclynx/apidom/compare/v4.12.1...v4.13.0) (2026-06-23)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [4.12.1](https://github.com/speclynx/apidom/compare/v4.12.0...v4.12.1) (2026-06-23)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [4.12.0](https://github.com/speclynx/apidom/compare/v4.11.1...v4.12.0) (2026-06-23)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [4.11.1](https://github.com/speclynx/apidom/compare/v4.11.0...v4.11.1) (2026-06-10)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [4.11.0](https://github.com/speclynx/apidom/compare/v4.10.1...v4.11.0) (2026-06-10)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [4.10.1](https://github.com/speclynx/apidom/compare/v4.10.0...v4.10.1) (2026-05-20)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [4.10.0](https://github.com/speclynx/apidom/compare/v4.9.1...v4.10.0) (2026-05-12)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [4.9.1](https://github.com/speclynx/apidom/compare/v4.9.0...v4.9.1) (2026-04-21)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [4.9.0](https://github.com/speclynx/apidom/compare/v4.8.0...v4.9.0) (2026-04-17)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [4.8.0](https://github.com/speclynx/apidom/compare/v4.7.1...v4.8.0) (2026-04-17)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [4.7.1](https://github.com/speclynx/apidom/compare/v4.7.0...v4.7.1) (2026-04-16)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [4.7.0](https://github.com/speclynx/apidom/compare/v4.6.0...v4.7.0) (2026-04-12)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [4.6.0](https://github.com/speclynx/apidom/compare/v4.5.0...v4.6.0) (2026-04-12)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [4.5.0](https://github.com/speclynx/apidom/compare/v4.4.0...v4.5.0) (2026-04-12)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [4.4.0](https://github.com/speclynx/apidom/compare/v4.3.1...v4.4.0) (2026-04-12)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [4.3.1](https://github.com/speclynx/apidom/compare/v4.3.0...v4.3.1) (2026-04-08)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [4.3.0](https://github.com/speclynx/apidom/compare/v4.2.0...v4.3.0) (2026-04-07)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [4.2.0](https://github.com/speclynx/apidom/compare/v4.1.0...v4.2.0) (2026-03-17)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [4.1.0](https://github.com/speclynx/apidom/compare/v4.0.5...v4.1.0) (2026-03-16)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [4.0.5](https://github.com/speclynx/apidom/compare/v4.0.4...v4.0.5) (2026-03-13)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [4.0.4](https://github.com/speclynx/apidom/compare/v4.0.3...v4.0.4) (2026-03-12)

### Bug Fixes

- **release:** override minimatch 10.2.3 to fix glob pattern regression in lerna publish ([#157](https://github.com/speclynx/apidom/issues/157)) ([c2d65a0](https://github.com/speclynx/apidom/commit/c2d65a06a2187e8563a9dc9db74ba27255450e0b)), closes [lerna/lerna#4305](https://github.com/lerna/lerna/issues/4305) [isaacs/minimatch#284](https://github.com/isaacs/minimatch/issues/284)

## [4.0.3](https://github.com/speclynx/apidom/compare/v4.0.2...v4.0.3) (2026-03-11)

### Bug Fixes

- **release:** fix v4.0.2 failed release ([b4dc1c4](https://github.com/speclynx/apidom/commit/b4dc1c48e8d9b2986a70e49b5554eb0a166d7528))

## [4.0.2](https://github.com/speclynx/apidom/compare/v4.0.1...v4.0.2) (2026-03-11)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [4.0.1](https://github.com/speclynx/apidom/compare/v4.0.0...v4.0.1) (2026-03-11)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [4.0.0](https://github.com/speclynx/apidom/compare/v3.2.1...v4.0.0) (2026-03-11)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [3.2.1](https://github.com/speclynx/apidom/compare/v3.2.0...v3.2.1) (2026-03-09)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [3.2.0](https://github.com/speclynx/apidom/compare/v3.1.0...v3.2.0) (2026-03-08)

### Features

- add keywords to all package.json files for npm search discoverability ([#142](https://github.com/speclynx/apidom/issues/142)) ([f6c2b38](https://github.com/speclynx/apidom/commit/f6c2b387db48427f0f12e3019e1bdb8d7e05dd00))

# [3.1.0](https://github.com/speclynx/apidom/compare/v3.0.0...v3.1.0) (2026-03-08)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [3.0.0](https://github.com/speclynx/apidom/compare/v2.13.1...v3.0.0) (2026-03-05)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [2.13.1](https://github.com/speclynx/apidom/compare/v2.13.0...v2.13.1) (2026-02-28)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [2.13.0](https://github.com/speclynx/apidom/compare/v2.12.4...v2.13.0) (2026-02-28)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [2.12.4](https://github.com/speclynx/apidom/compare/v2.12.3...v2.12.4) (2026-02-24)

### Bug Fixes

- **parser-adapter-yaml-1-2:** parse document larger than 32768 lines ([#110](https://github.com/speclynx/apidom/issues/110)) ([d745fb8](https://github.com/speclynx/apidom/commit/d745fb85ec5f92790e1aaf8ece23ab54acab2703))

## [2.12.3](https://github.com/speclynx/apidom/compare/v2.12.2...v2.12.3) (2026-02-24)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [2.12.2](https://github.com/speclynx/apidom/compare/v2.12.1...v2.12.2) (2026-02-20)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [2.12.1](https://github.com/speclynx/apidom/compare/v2.12.0...v2.12.1) (2026-02-18)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [2.12.0](https://github.com/speclynx/apidom/compare/v2.11.0...v2.12.0) (2026-02-18)

### Features

- add support for lossless JSON/YAML roundtrips ([#97](https://github.com/speclynx/apidom/issues/97)) ([dc17c9a](https://github.com/speclynx/apidom/commit/dc17c9a78fbc7df07a91e8f35b12be6409117d91))

# [2.11.0](https://github.com/speclynx/apidom/compare/v2.10.3...v2.11.0) (2026-02-12)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [2.10.3](https://github.com/speclynx/apidom/compare/v2.10.2...v2.10.3) (2026-02-10)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [2.10.2](https://github.com/speclynx/apidom/compare/v2.10.1...v2.10.2) (2026-02-08)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [2.10.1](https://github.com/speclynx/apidom/compare/v2.10.0...v2.10.1) (2026-02-08)

### Bug Fixes

- **adapter-yaml-1-2:** supress loading wasm file ([#81](https://github.com/speclynx/apidom/issues/81)) ([b05beb8](https://github.com/speclynx/apidom/commit/b05beb8edea8945c9cf41c96430ae5fe2098f9f2))

# [2.10.0](https://github.com/speclynx/apidom/compare/v2.9.0...v2.10.0) (2026-02-08)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [2.9.0](https://github.com/speclynx/apidom/compare/v2.8.0...v2.9.0) (2026-02-08)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [2.8.0](https://github.com/speclynx/apidom/compare/v2.7.0...v2.8.0) (2026-02-06)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [2.7.0](https://github.com/speclynx/apidom/compare/v2.6.1...v2.7.0) (2026-02-05)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [2.6.1](https://github.com/speclynx/apidom/compare/v2.6.0...v2.6.1) (2026-02-04)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [2.6.0](https://github.com/speclynx/apidom/compare/v2.5.1...v2.6.0) (2026-02-03)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [2.5.1](https://github.com/speclynx/apidom/compare/v2.5.0...v2.5.1) (2026-01-31)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [2.5.0](https://github.com/speclynx/apidom/compare/v2.4.0...v2.5.0) (2026-01-30)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [2.4.0](https://github.com/speclynx/apidom/compare/v2.3.0...v2.4.0) (2026-01-29)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [2.3.0](https://github.com/speclynx/apidom/compare/v2.2.3...v2.3.0) (2026-01-27)

### Features

- support strict parsing mode through out the packages ([#46](https://github.com/speclynx/apidom/issues/46)) ([e6b47d9](https://github.com/speclynx/apidom/commit/e6b47d9cfdede7103cada67362b316fd8e5b787f)), closes [#23](https://github.com/speclynx/apidom/issues/23)

## [2.2.3](https://github.com/speclynx/apidom/compare/v2.2.2...v2.2.3) (2026-01-26)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [2.2.2](https://github.com/speclynx/apidom/compare/v2.2.1...v2.2.2) (2026-01-23)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [2.2.1](https://github.com/speclynx/apidom/compare/v2.2.0...v2.2.1) (2026-01-20)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [2.2.0](https://github.com/speclynx/apidom/compare/v2.1.0...v2.2.0) (2026-01-19)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [2.1.0](https://github.com/speclynx/apidom/compare/v2.0.1...v2.1.0) (2026-01-17)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [2.0.1](https://github.com/speclynx/apidom/compare/v2.0.0...v2.0.1) (2026-01-14)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [2.0.0](https://github.com/speclynx/apidom/compare/v1.12.2...v2.0.0) (2026-01-14)

### Bug Fixes

- limit source maps memory consuption ([#20](https://github.com/speclynx/apidom/issues/20)) ([4a0574f](https://github.com/speclynx/apidom/commit/4a0574fd6d466be7c33c8a5871baacd384918d22))

### Features

- add support for strict mode in JSON/YAML parser adapters ([#22](https://github.com/speclynx/apidom/issues/22)) ([a9c5f11](https://github.com/speclynx/apidom/commit/a9c5f11e8748135e7ba578b61d2f1807e11d34aa))
- apply innovations learned during last 3 years ([#11](https://github.com/speclynx/apidom/issues/11)) ([cfdbbfc](https://github.com/speclynx/apidom/commit/cfdbbfc2721b0dadc77eeba31dd4e8768c078d22))

### BREAKING CHANGES

- source maps have been completely rewritten
- breaking changes introduced to every package public API

## [1.12.2](https://github.com/speclynx/apidom/compare/v1.12.1...v1.12.2) (2025-12-23)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [1.12.1](https://github.com/speclynx/apidom/compare/v1.12.0...v1.12.1) (2025-12-23)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# 1.12.0 (2025-12-23)

### Features

- add initial code ([de9d14d](https://github.com/speclynx/apidom/commit/de9d14de172d884d5b6ad527c390e373ae621972))

# [1.11.0](https://github.com/speclynx/apidom/compare/v1.10.0...v1.11.0) (2025-12-17)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [1.10.0](https://github.com/speclynx/apidom/compare/v1.9.0...v1.10.0) (2025-12-13)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [1.9.0](https://github.com/speclynx/apidom/compare/v1.8.0...v1.9.0) (2025-09-28)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [1.8.0](https://github.com/speclynx/apidom/compare/v1.7.1...v1.8.0) (2025-09-27)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [1.7.1](https://github.com/speclynx/apidom/compare/v1.7.0...v1.7.1) (2025-09-06)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [1.7.0](https://github.com/speclynx/apidom/compare/v1.6.0...v1.7.0) (2025-09-05)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [1.6.0](https://github.com/speclynx/apidom/compare/v1.5.0...v1.6.0) (2025-09-05)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [1.5.0](https://github.com/speclynx/apidom/compare/v1.4.2...v1.5.0) (2025-08-31)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [1.4.2](https://github.com/speclynx/apidom/compare/v1.4.1...v1.4.2) (2025-08-30)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

## [1.4.1](https://github.com/speclynx/apidom/compare/v1.4.0...v1.4.1) (2025-08-26)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [1.4.0](https://github.com/speclynx/apidom/compare/v1.3.0...v1.4.0) (2025-07-17)

**Note:** Version bump only for package @speclynx/apidom-parser-adapter-yaml-1-2

# [1.3.0](https://github.com/speclynx/apidom/compare/v1.2.0...v1.3.0) (2025-07-11)

### Features

- use speclynx as publishing scope ([#65](https://github.com/speclynx/apidom/issues/65)) ([0a9b57e](https://github.com/speclynx/apidom/commit/0a9b57ea52ada33b3b0045814ff5fdcfbb0067aa)), closes [#61](https://github.com/speclynx/apidom/issues/61)

# [1.2.0](https://github.com/speclynx/apidom/compare/v1.1.1...v1.2.0) (2025-06-16)

### Features

- simplify usage of tree-sitter ([#34](https://github.com/speclynx/apidom/issues/34)) ([a019825](https://github.com/speclynx/apidom/commit/a01982595dc5859b188e1132dd980d23c6b372db))

## [1.1.1](https://github.com/speclynx/apidom/compare/v1.1.0...v1.1.1) (2025-06-08)

### Bug Fixes

- add deterministic parser grammar loading ([03081b7](https://github.com/speclynx/apidom/commit/03081b72005b8688261d14cbcdd23ecbb22cd31f))

# 1.1.0 (2025-06-06)

### Bug Fixes

- **release:** use proper GitHub release & tag ([7f670b2](https://github.com/speclynx/apidom/commit/7f670b2f91080f639c7bb4d60954ec4aea8f91c8))

### Features

- change package naming ([#11](https://github.com/speclynx/apidom/issues/11)) ([a7e71af](https://github.com/speclynx/apidom/commit/a7e71afd48f14311e02d93b0881cf634cb342beb))
- make tree-sitter grammars a dev dependency only ([25c44e1](https://github.com/speclynx/apidom/commit/25c44e198c42156b08863f4b5c7c4b692776fe71))
- **parser-adapter-yaml-1-2:** drop using tree-sitter Node.js bindings ([90f3300](https://github.com/speclynx/apidom/commit/90f33007254e0a20388dc0ce17f44e8f0eee8b3d))
