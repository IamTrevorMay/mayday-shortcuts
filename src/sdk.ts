/**
 * Minimal SDK shim — provides definePlugin for standalone builds.
 */

export interface PluginDefinition<TConfig = Record<string, unknown>> {
  activate: (ctx: any) => Promise<void> | void;
  deactivate?: (ctx: any) => Promise<void> | void;
  commands?: Record<string, (ctx: any) => Promise<any> | any>;
}

export function definePlugin<TConfig = Record<string, unknown>>(
  definition: PluginDefinition<TConfig>
): PluginDefinition<TConfig> {
  if (typeof definition.activate !== 'function') {
    throw new Error('Plugin must define an activate() function');
  }
  if (definition.commands) {
    for (const [id, handler] of Object.entries(definition.commands)) {
      if (typeof handler !== 'function') {
        throw new Error(`Command "${id}" must be a function`);
      }
    }
  }
  return definition;
}
