import { invokeArgs } from 'ramda-adjunct';

/**
 * Filters the given plugins, returning only the ones return `true` for the given method.
 */
export const filter = async (
  method: string,
  parameters: any[],
  plugins: Array<any>,
): Promise<Array<any>> => {
  const pluginResults = await Promise.all(plugins.map(invokeArgs([method], parameters)));
  return plugins.filter((plugin, index) => pluginResults[index]);
};

/**
 * Runs the specified method of the given plugins, in order,
 * until one of them returns a successful result.
 * Each method can return a synchronous value or a Promise.
 * If the promise resolves successfully then the result
 * is immediately returned and no further plugins are called.
 * If the promise rejects then the next plugin is called.
 * If ALL plugins fail, then the last error is thrown.
 * The result comes with the failures of the plugins called before it.
 */
export const run = async (method: string, parameters: any[], plugins: any[]): Promise<any> => {
  const failures: { plugin: any; error: any }[] = [];

  for (const plugin of plugins) {
    try {
      const result = await plugin[method].call(plugin, ...parameters);
      return { plugin, result, failures };
    } catch (error: unknown) {
      failures.push({ plugin, error });
    }
  }

  return Promise.reject(failures.at(-1)?.error);
};
