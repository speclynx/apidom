import { assert } from 'chai';
import { T as stubTrue } from 'ramda';

import {
  fromFileSystemPath,
  toFileSystemPath,
  getExtension,
  getBasename,
  getHash,
  resolve,
  normalize,
  relative,
  stripHash,
  equals,
  escape,
  sanitize,
  unsanitize,
} from '../../src/util/url.ts';

describe('util', function () {
  context('url', function () {
    context('fromFileSystemPath', function () {
      context('given incorrectly escaped file system path', function () {
        specify('should property escape file system path', function () {
          assert.strictEqual(
            fromFileSystemPath('<"!@#$%^&*+=?\'>.json'),
            "%3C%22!@%23$%25%5E&*+=%3F'%3E.json",
          );
          assert.strictEqual(
            fromFileSystemPath('file://Project #42/file.json'),
            'file://Project%20%2342/file.json',
          );
        });

        context('given on windows', function () {
          specify('should properly escape windows file system path', function () {
            const originalPlatform = process.platform;

            Object.defineProperty(process, 'platform', {
              value: 'win',
            });

            assert.strictEqual(
              fromFileSystemPath('C:\\My Documents\\File (1).json'),
              'C:/My%20Documents/File%20(1).json',
            );

            Object.defineProperty(process, 'platform', {
              value: originalPlatform,
            });
          });
        });
      });
    });

    context('toFileSystemPath', function () {
      context('given valid file system path', function () {
        specify('should return identical file system path', function () {
          const fileSystemPathInput = '/home/user/file.txt';
          const fileSystemPathOutput = toFileSystemPath(fileSystemPathInput);

          assert.strictEqual(fileSystemPathOutput, '/home/user/file.txt');
        });
      });

      context('given file system path with uri encoded characters', function () {
        specify('should return decoded file system path', function () {
          const fileSystemPathInput = '/home/user/%D1%88%D0%B5%D0%BB%D0%BB%D1%8B';
          const fileSystemPathOutput = toFileSystemPath(fileSystemPathInput);

          assert.strictEqual(fileSystemPathOutput, '/home/user/шеллы');
        });
      });

      context('given file system path with special characters', function () {
        specify('should return decoded file system path', function () {
          const fileSystemPathInput = '/home/user/%23%24%26%2C%3F%40';
          const fileSystemPathOutput = toFileSystemPath(fileSystemPathInput);

          assert.strictEqual(fileSystemPathOutput, '/home/user/#$&,?@');
        });
      });

      context('given encoded + / : ; =', function () {
        specify('should keep them encoded', function () {
          const fileSystemPath = '/home/user/%2B%2F%3A%3B%3D%2b%2f';

          assert.strictEqual(toFileSystemPath(fileSystemPath), fileSystemPath);
        });
      });

      context('given file system path with encoded percent-encoding', function () {
        specify('should decode it only once', function () {
          assert.strictEqual(
            toFileSystemPath('/home/user/lit%253F.json'),
            '/home/user/lit%3F.json',
          );
          assert.strictEqual(
            toFileSystemPath('/home/user/lit%2523.json'),
            '/home/user/lit%23.json',
          );
        });

        specify('should round-trip a file system path', function () {
          ['/home/user/q?m.json', '/home/user/lit%3F.json', '/home/user/lit%23 #.json'].forEach(
            (fileSystemPath) => {
              assert.strictEqual(
                toFileSystemPath(fromFileSystemPath(fileSystemPath)),
                fileSystemPath,
              );
            },
          );
        });
      });

      context('given file system path with file protocol', function () {
        specify('should strip file protocol', function () {
          const fileSystemPathInput = 'file:///home/user/file.txt';
          const fileSystemPathOutput = toFileSystemPath(fileSystemPathInput);

          assert.strictEqual(fileSystemPathOutput, '/home/user/file.txt');
        });

        context('given keepFileProtocol option', function () {
          specify('should not strip file protocol', function () {
            const fileSystemPathInput = 'file:///home/user/file.txt';
            const fileSystemPathOutput = toFileSystemPath(fileSystemPathInput, {
              keepFileProtocol: true,
            });

            assert.strictEqual(fileSystemPathOutput, 'file:///home/user/file.txt');
          });
        });
      });

      context('given running on Windows platform', function () {
        context('given file system path with file protocol', function () {
          specify(
            'should replace forward slashes with backslashes and capitalize drive letter',
            function () {
              const fileSystemPathInput = 'file://c:/home/user/file.txt';
              const fileSystemPathOutput = toFileSystemPath(fileSystemPathInput, {
                isWindows: stubTrue,
              });

              assert.strictEqual(fileSystemPathOutput, 'C:\\home\\user\\file.txt');
            },
          );

          context('given slash after driver letter', function () {
            specify('should replace slash with colon', function () {
              const fileSystemPathInput = 'file://c/home/user/file.txt';
              const fileSystemPathOutput = toFileSystemPath(fileSystemPathInput, {
                isWindows: stubTrue,
                keepFileProtocol: true,
              });

              assert.strictEqual(fileSystemPathOutput, 'file:///c:/home/user/file.txt');
            });
          });

          context('given keepFileProtocol option', function () {
            specify('should insert additional slash after file protocol', function () {
              const fileSystemPathInput = 'file://c:/home/user/file.txt';
              const fileSystemPathOutput = toFileSystemPath(fileSystemPathInput, {
                isWindows: stubTrue,
                keepFileProtocol: true,
              });

              assert.strictEqual(fileSystemPathOutput, 'file:///c:/home/user/file.txt');
            });
          });
        });

        context('given file system path without file protocol', function () {
          specify(
            'should replace forward slashes with backslashes and capitalize drive letter',
            function () {
              const fileSystemPathInput = 'c:/home/user/file.txt';
              const fileSystemPathOutput = toFileSystemPath(fileSystemPathInput, {
                isWindows: stubTrue,
              });

              assert.strictEqual(fileSystemPathOutput, 'C:\\home\\user\\file.txt');
            },
          );
        });
      });
    });

    context('getExtension', function () {
      specify('should return extension from url', function () {
        const url = 'https://speclynx.com/file.json';
        const extension = getExtension(url);

        assert.strictEqual(extension, '.json');
      });

      context('given multiple extensions', function () {
        specify('should return last extension from url', function () {
          const url = 'https://speclynx.com/file.yaml.json';
          const extension = getExtension(url);

          assert.strictEqual(extension, '.json');
        });
      });

      context('given a dot in a directory segment but none in the file name', function () {
        specify('should return an empty string', function () {
          assert.strictEqual(getExtension('https://speclynx.com/v1.0/openapi'), '');
          assert.strictEqual(getExtension('/api.v2/users'), '');
        });
      });
    });

    context('getBasename', function () {
      specify('should return the file name without extension', function () {
        assert.strictEqual(getBasename('https://speclynx.com/schemas/Pet.json'), 'Pet');
      });

      context('given a URI without extension', function () {
        specify('should return the whole last segment', function () {
          assert.strictEqual(getBasename('/schemas/Pet'), 'Pet');
        });
      });

      context('given a dot in a directory segment', function () {
        specify('should not strip a directory dot as an extension', function () {
          assert.strictEqual(getBasename('/my.dir/Pet'), 'Pet');
        });
      });

      context('given a URN', function () {
        specify('should return the whole URI when there is no path segment', function () {
          assert.strictEqual(getBasename('urn:example:pet'), 'urn:example:pet');
        });
      });
    });

    context('getHash', function () {
      context('given hash only', function () {
        specify('should act as identity function', function () {
          const pointer = '#/path/to/json/value';
          const hash = getHash(pointer);

          assert.strictEqual(hash, '#/path/to/json/value');
        });
      });

      context('given absolute url with hash', function () {
        specify('should return hash part', function () {
          const pointer = 'https://speclynx.com/file.json#/path/to/json/value';
          const hash = getHash(pointer);

          assert.strictEqual(hash, '#/path/to/json/value');
        });
      });

      context('given no hash', function () {
        specify('should return root hash', function () {
          const pointer = 'https://speclynx.com/file.json';
          const hash = getHash(pointer);

          assert.strictEqual(hash, '#');
        });
      });
    });

    context('resolve', function () {
      context('given from and to parameters', function () {
        specify('should resolve URI', function () {
          assert.strictEqual(resolve('/one/two/three', 'four'), '/one/two/four');
          assert.strictEqual(resolve('file:///one/two/three', 'four'), 'file:///one/two/four');
          assert.strictEqual(resolve('file:///one/two/three', './four'), 'file:///one/two/four');
          assert.strictEqual(resolve('file:///one/two/three', '../four'), 'file:///one/four');
          assert.strictEqual(resolve('file:///one/two/three', 'file:four'), 'file:///one/two/four');
          assert.strictEqual(resolve('http://example.com/', ''), 'http://example.com/');
          assert.strictEqual(resolve('urn:example:a', ''), 'urn:example:a');
          assert.strictEqual(resolve('urn:example:a#b', ''), 'urn:example:a');
          assert.strictEqual(resolve('http://example.com/', '/one'), 'http://example.com/one');
          assert.strictEqual(resolve('http://example.com/one', '/two'), 'http://example.com/two');
        });
      });

      context('given relative from and network-path reference', function () {
        specify('should keep the authority of the reference', function () {
          assert.strictEqual(resolve('/one/two/three', '//example.com/four'), '//example.com/four');
          assert.strictEqual(resolve('//example.com/one/two', 'three'), '//example.com/one/three');
        });
      });

      context('given URL with invalid URL characters', function () {
        specify('should percent encode the URL', function () {
          assert.strictEqual(
            resolve('http://example.com/one with spaces/', './two with spaces'),
            'http://example.com/one%20with%20spaces/two%20with%20spaces',
          );
        });
      });

      context('given URL with percent encoded invalid URL characters', function () {
        specify('should not double percent encode the URL', function () {
          assert.strictEqual(
            resolve('http://example.com/one%20with%20spaces/', './two'),
            'http://example.com/one%20with%20spaces/two',
          );
        });
      });
    });

    context('normalize', function () {
      context('given URL that is not normalized', function () {
        specify('should normalize it the way resolve does', function () {
          assert.strictEqual(normalize('https://example.com'), 'https://example.com/');
          assert.strictEqual(
            normalize('HTTPS://EXAMPLE.com/root.json'),
            'https://example.com/root.json',
          );
          assert.strictEqual(
            normalize('https://example.com:443/root.json'),
            'https://example.com/root.json',
          );
          assert.strictEqual(
            normalize('https://example.com/v1/../root.json'),
            'https://example.com/root.json',
          );
          assert.strictEqual(normalize('file:///one/./two/../root.json'), 'file:///one/root.json');
        });

        specify('should agree with resolve against an empty reference', function () {
          [
            'https://EXAMPLE.com:443/v1/../root.json',
            'file:///one/./two/../root.json',
            '/one two/../root.json',
            '//example.com/one/../root.json',
            'https://example.com/root.json?query=1',
          ].forEach((uri) => {
            assert.strictEqual(normalize(uri), resolve(uri, ''));
          });
        });
      });

      context('given URL with percent-encoding', function () {
        specify('should leave it as is', function () {
          assert.strictEqual(
            normalize('https://example.com/%7bsection%7d/%41ccount'),
            'https://example.com/%7bsection%7d/%41ccount',
          );
        });
      });

      context('given file system path', function () {
        specify('should sanitize and normalize it', function () {
          assert.strictEqual(normalize('/one/two/../root.json'), '/one/root.json');
          assert.strictEqual(normalize('/one two/root.json'), '/one%20two/root.json');
          assert.strictEqual(normalize('/one%20two/root.json'), '/one%20two/root.json');
          assert.strictEqual(normalize('/one/[1].json'), '/one/%5B1%5D.json');
          assert.strictEqual(normalize('//server/share/root.json'), '//server/share/root.json');
        });
      });

      context('given file:// URL', function () {
        specify('should sanitize its path and keep it a URL', function () {
          assert.strictEqual(normalize('file:///one/[1].json'), 'file:///one/%5B1%5D.json');
          assert.strictEqual(normalize('file:///one two/root.json'), 'file:///one%20two/root.json');
          assert.strictEqual(
            normalize('file:///one%20two/root.json'),
            'file:///one%20two/root.json',
          );
        });
      });

      context('given Windows file:// URL', function () {
        specify('should keep the drive letter in the path', function () {
          const originalPlatform = process.platform;
          Object.defineProperty(process, 'platform', { value: 'win32' });

          try {
            assert.strictEqual(normalize('file:///C:/one/[1].json'), 'file:///C:/one/%5B1%5D.json');
          } finally {
            Object.defineProperty(process, 'platform', { value: originalPlatform });
          }
        });
      });

      context('given Windows file system path', function () {
        specify('should sanitize and normalize it', function () {
          const originalPlatform = process.platform;
          Object.defineProperty(process, 'platform', { value: 'win32' });

          try {
            assert.strictEqual(normalize('C:\\one\\..\\root.json'), 'c:/root.json');
          } finally {
            Object.defineProperty(process, 'platform', { value: originalPlatform });
          }
        });
      });

      context('given normalized URI', function () {
        specify('should return it unchanged', function () {
          [
            'https://example.com/root.json',
            'file:///one/root.json',
            '/one%20two/root.json',
            '/one/q%3Fm.json',
            '/one/h%23sh.json',
          ].forEach((uri) => {
            assert.strictEqual(normalize(uri), uri);
          });
        });
      });

      context('given URI with fragment', function () {
        specify('should keep the fragment as given', function () {
          assert.strictEqual(
            normalize('https://EXAMPLE.com/root.json#/paths/~1a b'),
            'https://example.com/root.json#/paths/~1a b',
          );
          assert.strictEqual(normalize('/one/root.json#reference0'), '/one/root.json#reference0');
          assert.strictEqual(normalize('/one/root.json#'), '/one/root.json#');
        });
      });

      context('given URI with opaque path', function () {
        specify('should return it unchanged', function () {
          assert.strictEqual(normalize('urn:example:openapi'), 'urn:example:openapi');
          assert.strictEqual(normalize('untitled:Untitled-1'), 'untitled:Untitled-1');
        });
      });

      context('given URI that cannot be normalized', function () {
        specify('should return it unchanged', function () {
          assert.strictEqual(
            normalize('http://exa mple.com/root.json'),
            'http://exa mple.com/root.json',
          );
          assert.strictEqual(
            normalize('https://example.com:99999/root.json'),
            'https://example.com:99999/root.json',
          );
          assert.strictEqual(normalize('/one/100%x.json'), '/one/100%x.json');
        });
      });

      context('given empty string', function () {
        specify('should return it unchanged', function () {
          assert.strictEqual(normalize(''), '');
        });
      });
    });

    context('relative', function () {
      context('given URIs under the same hierarchy', function () {
        specify('should compute a reference relative to the directory of from', function () {
          assert.strictEqual(relative('/one/root.json', '/one/two/three.json'), 'two/three.json');
          assert.strictEqual(relative('/one/two/root.json', '/one/three.json'), '../three.json');
          assert.strictEqual(relative('/one/root.json', '/one/root.json'), 'root.json');
          assert.strictEqual(relative('/one/a.json', '/one/b.json'), 'b.json');
          assert.strictEqual(relative('http://example.com', 'http://example.com/a.json'), 'a.json');
          assert.strictEqual(
            relative('http://example.com/api/root.json', 'http://example.com/schemas/pet.json'),
            '../schemas/pet.json',
          );
          assert.strictEqual(
            relative('file:///one/root.json', 'file:///one/two/three.json#/$defs/Pet'),
            'two/three.json#/$defs/Pet',
          );
        });

        specify('should be the inverse of resolve', function () {
          const from = 'http://example.com/api/v1/root.json';
          const to = 'http://example.com/schemas/pet.json?v=2#/$defs/Pet';

          assert.strictEqual(resolve(from, relative(from, to)), to);
        });
      });

      context('given a leading segment that would parse as a scheme', function () {
        specify('should prefix the reference with a dot segment', function () {
          assert.strictEqual(relative('/one/root.json', '/one/a:b.json'), './a:b.json');
        });
      });

      context('given a directory target', function () {
        specify('should produce a reference ending with a slash', function () {
          assert.strictEqual(relative('/one/root.json', '/one/'), './');
          assert.strictEqual(relative('/one/two/root.json', '/one/'), '../');
          assert.strictEqual(relative('/one/root.json', '/one/two/'), 'two/');
        });
      });

      context('given URIs with different scheme or authority', function () {
        specify('should return the target unchanged', function () {
          assert.strictEqual(
            relative('/one/root.json', 'http://example.com/pet.json'),
            'http://example.com/pet.json',
          );
          assert.strictEqual(
            relative('http://example.com/root.json', 'http://other.com/pet.json'),
            'http://other.com/pet.json',
          );
          assert.strictEqual(
            relative('http://alice@example.com/root.json', 'http://bob@example.com/pet.json'),
            'http://bob@example.com/pet.json',
          );
          assert.strictEqual(
            relative('http://example.com/root.json', 'http://alice:pw@example.com/pet.json'),
            'http://alice:pw@example.com/pet.json',
          );
        });
      });

      context('given a non-hierarchical URI', function () {
        specify('should return the target unchanged', function () {
          assert.strictEqual(relative('/one/root.json', 'urn:uuid:pet'), 'urn:uuid:pet');
          assert.strictEqual(relative('urn:uuid:root', 'urn:uuid:pet'), 'urn:uuid:pet');
        });
      });
    });

    context('stripHash', function () {
      context('given file system URI', function () {
        context('and URI contains hash', function () {
          specify('should strip hash part of URI', function () {
            assert.strictEqual(stripHash('/file/system/path#hash'), '/file/system/path');
          });
        });

        context('and URI does not contain hash', function () {
          specify('should return original URI', function () {
            assert.strictEqual(stripHash('/file/system/path'), '/file/system/path');
          });
        });
      });

      context('given HTTP URL', function () {
        context('and URL contains hash', function () {
          specify('should strip hash part of URL', function () {
            assert.strictEqual(
              stripHash('http://speclynx.com/petstore.json#hash'),
              'http://speclynx.com/petstore.json',
            );
          });
        });

        context('and URL does not contain hash', function () {
          specify('should return original URL', function () {
            assert.strictEqual(
              stripHash('http://speclynx.com/petstore.json'),
              'http://speclynx.com/petstore.json',
            );
          });
        });
      });

      context('given File URL', function () {
        context('and URL contains hash', function () {
          specify('should strip hash part of URL', function () {
            assert.strictEqual(stripHash('file://path/to/file#hash'), 'file://path/to/file');
          });
        });

        context('and URL does not contain hash', function () {
          specify('should return original URL', function () {
            assert.strictEqual(stripHash('file://path/to/file'), 'file://path/to/file');
          });
        });
      });
    });

    context('equals', function () {
      for (const [uri1, uri2, expected] of [
        ['https://example.com/a', 'https://example.com/a', true],
        ['https://example.com/~a', 'https://example.com/%7Ea', true],
        ['https://example.com/[a]', 'https://example.com/%5Ba%5D', true],
        ['https://example.com/a%2525', 'https://example.com/%61%2525', true],
        ['https://example.com/100%', 'https://example.com/100%', true],
        ['https://example.com/a', 'https://example.com/A', false],
        ['https://example.com/a/b', 'https://example.com/a%2Fb', false],
        ['https://example.com/a%23b', 'https://example.com/a%2523b', false],
        ['https://example.com/a%20b', 'https://example.com/a%2520b', false],
        ['https://example.com/100%', 'https://example.com/100%25', false],
      ] as [string, string, boolean][]) {
        specify(`should return ${expected} given ${uri1} and ${uri2}`, function () {
          assert.strictEqual(equals(uri1, uri2), expected);
          assert.strictEqual(equals(uri2, uri1), expected);
        });
      }
    });

    context('escape', function () {
      for (const [uri, expected] of [
        ['/x/root.json', '/x/root.json'],
        ['/x/root.json#/info', '/x/root.json#/info'],
        ['root.json#', 'root.json#'],
        ['/x/root.json#/definitions/io.k8s.v1.Pod', '/x/root.json#/definitions/io.k8s.v1.Pod'],
        ['/C#/root.json', '/C%23/root.json'],
        ['./C#/F#/root.json#/info', './C%23/F%23/root.json#/info'],
        ['C:\\my.dev\\C#\\root.json', 'C:\\my.dev\\C%23\\root.json'],
        ['/x/root#/info', '/x/root#/info'],
        ['/x/root#', '/x/root#'],
        ['/x/root#/definitions/io.k8s.v1.Pod', '/x/root#/definitions/io.k8s.v1.Pod'],
        ['/my.app#1/root.yaml', '/my.app%231/root.yaml'],
        ['/100%/root.json', '/100%25/root.json'],
        ['/100%/C#/root.json#/info', '/100%25/C%23/root.json#/info'],
        ['/a%#41/root.json', '/a%25%2341/root.json'],
        ['/a%20b/root.json', '/a%20b/root.json'],
        ['file:///C%23/root#/info.json', 'file:///C%23/root#/info.json'],
        ['https://example.com/root#/info.json', 'https://example.com/root#/info.json'],
      ]) {
        specify(`should return ${expected} given ${uri}`, function () {
          assert.strictEqual(escape(uri), expected);
        });
      }
    });

    context('sanitize', function () {
      context('given sanitized file system path', function () {
        specify('should return it unchanged', function () {
          [
            '/home/user/q%3Fm.json',
            '/home/user/h%23sh.json',
            '/home/user/a%20b.json',
            '/x%2Fy/a%2Bb%3Bc%3Ad%3De.json',
            './a%252Bb.json',
          ].forEach((uri) => {
            assert.strictEqual(sanitize(uri), uri);
          });
        });
      });

      context('given percent decoded URL', function () {
        specify('should percent encode the URL', function () {
          const url = 'https://example.com/path with spaces/';
          const sanitized = sanitize(url);

          assert.strictEqual(sanitized, 'https://example.com/path%20with%20spaces/');
        });
      });

      context('given ipv6 URL', function () {
        specify('should return valid ipV6 URL', function () {
          const url = 'http://[2001:db8::1]:81/path/file.html?q=wery';
          const sanitized = sanitize(url);

          assert.strictEqual(sanitized, url);
        });
      });

      context('given percent encoded URL', function () {
        specify(
          'should not double percent encode the URL including special characters ; / ? : @ & = + $ , #',
          function () {
            const url =
              'https://example.com/path%20with%20spaces%2Fslashes%3Bsemicolons/?including=in%3Fparameters';
            const sanitized = sanitize(url);

            assert.strictEqual(sanitized, url);
          },
        );
      });

      context('given percent decoded file system path', function () {
        specify('should sanitize the file system path', function () {
          const url = '/home/User/path with spaces';
          const sanitized = sanitize(url);

          assert.strictEqual(sanitized, '/home/User/path%20with%20spaces');
        });
      });

      context('given percent encoded file system path', function () {
        specify('should not double encode the file system path', function () {
          const url = '/home/User/path%20with%20spaces';
          const sanitized = sanitize(url);

          assert.strictEqual(sanitized, url);
        });
      });
    });

    context('unsanitize', function () {
      context('given percent decoded URL', function () {
        specify('should do nothing', function () {
          const url = 'https://example.com/path with spaces/';
          const unsanitized = unsanitize(url);

          assert.strictEqual(unsanitized, url);
        });
      });

      context('given percent encoded URL', function () {
        specify('should percent decode the URL', function () {
          const url = 'https://example.com/path%20with%20spaces/';
          const unsanitized = unsanitize(url);

          assert.strictEqual(unsanitized, 'https://example.com/path with spaces/');
        });
      });

      context('given percent decoded file system path', function () {
        specify('should do nothing', function () {
          const url = '/home/User/path with spaces/';
          const unsanitized = unsanitize(url);

          assert.strictEqual(unsanitized, url);
        });
      });

      context('given percent encoded file system path', function () {
        specify('should percent decode the file system path', function () {
          const url = '/home/User/path%20with%20spaces/';
          const unsanitized = unsanitize(url);

          assert.strictEqual(unsanitized, '/home/User/path with spaces/');
        });
      });
    });
  });
});
