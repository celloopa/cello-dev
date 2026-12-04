// Kit JS imports its CSS as a convenience. Parts instead emit only the selected
// component's stylesheet in its frame, including when rendering a still on home.
export function hiveStyles() {
  return {
    name: 'parts-select-kit-css',
    enforce: 'pre' as const,
    transform(code: string, id: string) {
      if (!id.replaceAll('\\', '/').includes('/vendor/cello-kit/ui/dist/') || !id.endsWith('.js')) return;
      return { code: code.replace(/^import ["'][^"']+\.css["'];?$/gm, ''), map: null };
    },
  };
}
