import { isEmpty } from 'ramda';

import File from '../File.ts';
import Resolver from './resolvers/Resolver.ts';
import * as plugins from '../util/plugins.ts';
import { isFileSystemPath } from '../util/url.ts';
import ResolveError from '../errors/ResolveError.ts';
import UnmatchedResolverError from '../errors/UnmatchedResolverError.ts';
import type { ReferenceOptions } from '../options/index.ts';

/**
 * Reads the given file, using the configured resolver plugins.
 */

export const readFile = async (file: File, options: ReferenceOptions): Promise<Buffer> => {
  const optsBoundResolvers: Resolver[] = options.resolve.resolvers.map((resolver) => {
    const clonedResolver = Object.create(resolver);
    return Object.assign(clonedResolver, options.resolve.resolverOpts);
  });

  const resolvers: Resolver[] = await plugins.filter(
    'canRead',
    [file, options],
    optsBoundResolvers,
  );

  // we couldn't find any resolver for this File
  if (isEmpty(resolvers)) {
    // the FileResolver for browsers can't read files and has no such option
    const hasFileAllowList = options.resolve.resolvers.some(
      (resolver) => 'fileAllowList' in resolver,
    );
    const hint =
      hasFileAllowList && isFileSystemPath(file.uri)
        ? '. FileResolver only reads files matched by its "fileAllowList" option'
        : '';
    throw new UnmatchedResolverError(
      `Could not find a resolver that can read the file "${file.uri}"${hint}`,
    );
  }

  try {
    const { result } = await plugins.run('read', [file, options], resolvers);
    return result;
  } catch (error: any) {
    throw new ResolveError(`Error while reading file "${file.uri}"`, { cause: error });
  }
};
