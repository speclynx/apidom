import { pathSatisfies, propOr, pipe, test, last } from 'ramda';
import { isUndefined, replaceAll, isNotUndefined, trimCharsEnd } from 'ramda-adjunct';

/**
 * SPDX-FileCopyrightText: Copyright (c) 2015 James Messinger
 *
 * SPDX-License-Identifier: MIT
 */

/**
 * @public
 */
export type WindowsPredicate = () => boolean;

const isWindows: WindowsPredicate = () =>
  pathSatisfies(test(/^win/), ['platform'], globalThis.process);

/**
 * Returns the protocol of the given URL, or `undefined` if it has no protocol.
 * @public
 */
export const getProtocol = (url: string): string | undefined => {
  try {
    const parsedUrl = new URL(url);
    return trimCharsEnd(':', parsedUrl.protocol);
  } catch {
    return undefined;
  }
};

/**
 * Returns true if given URL has protocol.
 * @public
 */
export const hasProtocol = pipe(getProtocol, isNotUndefined);

/**
 * Returns the final path segment of the given URI (the part after the last
 * `/`). Inputs are URIs, whose path separator is `/` — filesystem paths are
 * forward-slashed by `sanitize` before reaching here.
 */
const getFilename = (uri: string): string => uri.slice(uri.lastIndexOf('/') + 1);

/**
 * Returns the lower-cased file extension of the given URL,
 * or an empty string if it has no extension.
 * @public
 */
export const getExtension = (url: string): string => {
  const fileName = getFilename(url);
  const lastDotPosition = fileName.lastIndexOf('.');
  if (lastDotPosition >= 0) {
    return fileName.substring(lastDotPosition).toLowerCase();
  }
  return '';
};

/**
 * Returns the final path segment of the given URI with its file extension
 * removed (e.g. `./schemas/Pet.json` -> `Pet`). Returns the whole segment when
 * there is no extension, and the whole URI when there is no path segment
 * (e.g. a URN).
 * @public
 */
export const getBasename = (uri: string): string => {
  const fileName = getFilename(uri);
  const extension = getExtension(uri);
  return extension === '' ? fileName : fileName.slice(0, -extension.length);
};

/**
 * Determines whether the given path is a filesystem path.
 * This includes "file://" URLs.
 * @public
 */
export const isFileSystemPath = (uri: string): boolean => {
  const protocol = getProtocol(uri);
  return isUndefined(protocol) || protocol === 'file' || /^[a-zA-Z]$/.test(protocol);
};

/**
 * Determines whether the given URI is an HTTP(S) URL.
 * @public
 */
export const isHttpUrl = (url: string): boolean => {
  const protocol = getProtocol(url);
  return protocol === 'http' || protocol === 'https';
};

/**
 * Determines whether the given URI
 * @public
 */
export const isURI = (uri: string): boolean => {
  try {
    new URL(uri);
    return true;
  } catch {
    return false;
  }
};

/**
 * @public
 */
export interface ToFileSystemPathOptions {
  keepFileProtocol?: boolean;
  isWindows?: WindowsPredicate;
}

/**
 * Converts a URL to a local filesystem path.
 * @public
 */
export const toFileSystemPath = (uri: string, options?: ToFileSystemPathOptions): string => {
  const keepFileProtocol = propOr(false, 'keepFileProtocol', options);
  const isWindowsPredicate: WindowsPredicate = propOr(isWindows, 'isWindows', options);

  // Step 1: Decode the path, except for the encoded characters + / : ; =
  let path = decodeURIComponent(uri.replace(/%(?=2B|2F|3A|3B|3D)/gi, '%25'));

  // Step 2: If it's a "file://" URL, then format it consistently
  // or convert it to a local filesystem path
  let isFileUrl = path.substring(0, 7).toLowerCase() === 'file://';
  if (isFileUrl) {
    // Strip-off the protocol, and the initial "/", if there is one
    path = path[7] === '/' ? path.substring(8) : path.substring(7);

    // insert a colon (":") after the drive letter on Windows
    if (isWindowsPredicate() && path[1] === '/') {
      path = `${path[0]}:${path.substring(1)}`;
    }

    if (keepFileProtocol) {
      // Return the consistently-formatted "file://" URL
      path = `file:///${path}`;
    } else {
      // Convert the "file://" URL to a local filesystem path.
      // On Windows, it will start with something like "C:/".
      // On Posix, it will start with "/"
      isFileUrl = false;
      path = isWindowsPredicate() ? path : `/${path}`;
    }
  }

  // Step 3: Normalize Windows paths (unless it's a "file://" URL)
  if (isWindowsPredicate() && !isFileUrl) {
    // Replace forward slashes with backslashes
    path = replaceAll('/', '\\', path);

    // Capitalize the drive letter
    if (path.substring(1, 3) === ':\\') {
      path = path[0].toUpperCase() + path.substring(1);
    }
  }

  return path;
};

/**
 * Converts a filesystem path to a properly-encoded URL.
 *
 * This is intended to handle situations where resolver is called
 * with a filesystem path that contains characters which are not allowed in URLs.
 *
 * @example
 * The following filesystem paths would be converted to the following URLs:
 *```
 *    <"!@#$%^&*+=?'>.json              ==>   %3C%22!@%23$%25%5E&*+=%3F\'%3E.json
 *    C:\\My Documents\\File (1).json   ==>   C:/My%20Documents/File%20(1).json
 *    file://Project #42/file.json      ==>   file://Project%20%2342/file.json
 * ```
 * @public
 */
export const fromFileSystemPath = (uri: string): string => {
  const urlEncodePatterns = [/\?/g, '%3F', /#/g, '%23'];
  let path = uri;

  // Step 1: On Windows, replace backslashes with forward slashes,
  // rather than encoding them as "%5C"
  if (isWindows()) {
    path = path.replace(/\\/g, '/');
  }

  // Step 2: `encodeURI` will take care of MOST characters
  path = encodeURI(path);

  // Step 3: Manually encode characters that are not encoded by `encodeURI`.
  // This includes characters such as "#" and "?", which have special meaning in URLs,
  // but are just normal characters in a filesystem path.
  for (let i = 0; i < urlEncodePatterns.length; i += 2) {
    // @ts-ignore
    path = path.replace(urlEncodePatterns[i], urlEncodePatterns[i + 1]);
  }

  return path;
};

/**
 * Returns the hash (URL fragment), of the given path.
 * If there is no hash, then the root hash ("#") is returned.
 * @public
 */
export const getHash = (uri: string): string => {
  const hashIndex = uri.indexOf('#');
  if (hashIndex !== -1) {
    return uri.substring(hashIndex);
  }
  return '#';
};

/**
 * Removes the hash (URL fragment), if any, from the given path.
 * @public
 */
export const stripHash = (uri: string): string => {
  const hashIndex = uri.indexOf('#');
  let hashStrippedUri = uri;
  if (hashIndex >= 0) {
    hashStrippedUri = uri.substring(0, hashIndex);
  }
  return hashStrippedUri;
};

/**
 * Returns the current working directory (in Node) or the current page URL (in browsers).
 * @public
 */
export const cwd = (): string => {
  const { process } = globalThis;

  // @ts-ignore
  if (typeof process?.cwd !== 'function' || process.browser) {
    return stripHash(globalThis.location.href);
  }

  const path = process.cwd();

  const lastChar = last(path)!;
  if (['/', '\\'].includes(lastChar)) {
    return path;
  }

  return path + (isWindows() ? '\\' : '/');
};

/**
 * Resolves a target URI relative to a base URI in a manner similar to that of a Web browser resolving an anchor tag HREF.
 * @public
 */
export const resolve = (from: string, to: string): string => {
  // new URL('', 'urn:example:a') throws, new URL('#', 'urn:example:a') doesn't
  const resolvedUrl = new URL(to === '' ? '#' : to, new URL(from, 'resolve://'));
  if (to === '') resolvedUrl.hash = '';

  if (resolvedUrl.protocol === 'resolve:') {
    // `from` is a relative URL; a network-path reference (`//host/path`) keeps its authority
    const { host, pathname, search, hash } = resolvedUrl;
    return (host ? `//${host}` : '') + pathname + search + hash;
  }
  return resolvedUrl.toString();
};

/**
 * Normalizes a URI the way `resolve` normalizes its result (WHATWG URL normalization):
 * lowercases the scheme and the host of an absolute URL, drops a default port and
 * removes dot segments. This is not RFC 3986 syntax-based normalization: existing
 * percent-encoding is left as is. A file system path is sanitized first, so characters
 * not allowed in URLs (e.g. spaces, `[`, `?`) are percent-encoded; a `file://` URL has
 * its path sanitized the same way and stays a URL. The fragment is kept as given.
 * A URI that can't be normalized is returned unchanged.
 * @public
 */
export const normalize = (uri: string): string => {
  // getHash returns the root hash ('#') for a URI without fragment
  const fragment = uri.includes('#') ? getHash(uri) : '';
  const documentURI = stripHash(uri);

  try {
    let sanitizedURI = sanitize(documentURI);
    // sanitize turns a file:// URL into a path; keep it a URL, as references
    // resolved against it are, e.g. file:///C:/x.json rather than file://C:/x.json
    if (getProtocol(documentURI) === 'file') {
      sanitizedURI = `file://${sanitizedURI.startsWith('/') ? '' : '/'}${sanitizedURI}`;
    }
    return resolve('', sanitizedURI) + fragment;
  } catch {
    return uri;
  }
};

/**
 * Computes the URI reference that resolves to `to` against `from` — the inverse
 * of `resolve`: `resolve(from, relative(from, to)) === to`. The reference is
 * relative to the directory of `from` (its last path segment is the document,
 * not a directory). When the two URIs differ in scheme or authority, or either
 * has no hierarchical path (e.g. a URN), no relative form exists and `to` is
 * returned unchanged.
 * @public
 */
export const relative = (from: string, to: string): string => {
  const fromURL = new URL(from, 'resolve://');
  const toURL = new URL(to, 'resolve://');

  // the authority is host plus userinfo; a relative reference keeps both from `from`
  if (
    fromURL.protocol !== toURL.protocol ||
    fromURL.host !== toURL.host ||
    fromURL.username !== toURL.username ||
    fromURL.password !== toURL.password ||
    !fromURL.pathname.startsWith('/') ||
    !toURL.pathname.startsWith('/')
  ) {
    return to;
  }

  const fromSegments = fromURL.pathname.split('/').slice(0, -1);
  const toSegments = toURL.pathname.split('/');
  let common = 0;
  while (
    common < fromSegments.length &&
    common < toSegments.length - 1 &&
    fromSegments[common] === toSegments[common]
  ) {
    common += 1;
  }

  const segments = [...fromSegments.slice(common).map(() => '..'), ...toSegments.slice(common)];
  // a leading segment with a colon would be parsed as a scheme, and an empty
  // reference (`to` is the directory of `from`) would resolve back to `from`
  if (segments[0].includes(':') || segments.join('/') === '') {
    segments.unshift('.');
  }

  return segments.join('/') + toURL.search + toURL.hash;
};

/**
 * Determines whether two URIs are the same, no matter if a character that doesn't need
 * escaping is escaped in only one of them (`/~a` and `/%7Ea`).
 * @public
 */
export const equals = (uri1: string, uri2: string): boolean => {
  if (uri1 === uri2) return true;

  // an escaped % stays escaped, as %2523 isn't the same as %23
  const decode = (uri: string) => decodeURI(uri.replaceAll('%25', '%2525'));

  try {
    return decode(uri1) === decode(uri2);
  } catch {
    return false;
  }
};

/**
 * Escapes the # and % characters that are a part of a name in the given URI, so that
 * a following # can only start the fragment. URLs have them escaped already and are
 * returned unchanged.
 * @public
 */
export const escape = (uri: string): string => {
  if (!isFileSystemPath(uri) || getProtocol(uri) === 'file') return uri;

  // a # before the extension of a definition belongs to the path (`/C#/root.json#/info`),
  // any other one starts the fragment (`/root#/definitions/io.k8s.Pod`)
  const parts = uri.split('#');
  const extensionIndex = parts.findIndex((part) =>
    ['.json', '.yaml', '.yml'].includes(getExtension(part)),
  );
  const pathLength = Math.max(extensionIndex, 0) + 1;
  let path = parts.slice(0, pathLength).join('#');

  // every % belongs to the path if it can't be percent-decoded (`/100%/root.json`)
  try {
    decodeURI(path);
  } catch {
    path = path.replaceAll('%', '%25');
  }

  return [path.replaceAll('#', '%23'), ...parts.slice(pathLength)].join('#');
};

/**
 * Sanitizes/Encodes URI to it's url encoded form.
 *
 * An already sanitized URI can be passed to it as well: its escape sequences
 * are not encoded again.
 * @public
 */

export const sanitize = (uri: string) => {
  if (isFileSystemPath(uri)) {
    // toFileSystemPath doesn't decode these escape sequences, so they must not be encoded again
    const parts = uri.split(/(%2B|%2F|%3A|%3B|%3D)/i);
    return parts
      .map((part, index) => (index % 2 === 1 ? part : fromFileSystemPath(toFileSystemPath(part))))
      .join('');
  }

  try {
    return new URL(uri).toString();
  } catch {
    // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/encodeURI#encoding_for_ipv6
    return encodeURI(decodeURI(uri)).replace(/%5B/g, '[').replace(/%5D/g, ']');
  }
};

/**
 * Unsanitizes/Decodes URI to it's url encoded form.
 * This function already assumes that hash part of the URI
 * has been removed prior to transforming it to it's sanitized form.
 * @public
 */

export const unsanitize = (uri: string): string => {
  if (isFileSystemPath(uri)) {
    return toFileSystemPath(uri);
  }

  return decodeURI(uri);
};
