/**
 * Merges default template config, themeConfig, and parsed sectionsConfig,
 * ignoring null/undefined/empty-string overrides so clearing an optional field
 * safely falls back to the template default instead of blanking out content.
 */
export function mergeTemplateConfig<T extends Record<string, any>>(
  defaults: T,
  theme: Record<string, any> = {},
  customConfig: Record<string, any> = {}
): T & Record<string, any> {
  const result: Record<string, any> = { ...defaults };

  for (const source of [theme, customConfig]) {
    if (!source || typeof source !== 'object') continue;
    for (const [key, value] of Object.entries(source)) {
      if (value !== undefined && value !== null && value !== '') {
        result[key] = value;
      }
    }
  }

  return result as T & Record<string, any>;
}
