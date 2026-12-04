/**
 * Vite plugin: exports the brand colors from styles/variables.css as theme-colors.json for the CMS.
 *
 * styles/variables.css stays the single source of truth. Every `--color-*` custom property in its
 * first `:root` block is exported:
 * - `colors`: properties with a literal value, e.g. `--color-red: #ff1f50` -> { "red": "#ff1f50" }
 * - `aliases`: properties that point at another color, e.g. `--color-theme: var(--color-purple)`
 *   -> { "theme": "purple" }
 *
 * The backend uses it for the editor color palette (theme.json), the ACF color pickers and the
 * Sass variables of the branded admin.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const COLOR_PROPERTY = /--color-([\w-]+)\s*:\s*([^;]+);/g;
const VAR_REFERENCE = /^var\(\s*--color-([\w-]+)\s*\)$/;

export function parseColors(css) {
    const root = css.match(/:root\s*\{([\s\S]*?)\}/)?.[1] ?? '';
    const colors = {};
    const aliases = {};

    for (const [, name, rawValue] of root.matchAll(COLOR_PROPERTY)) {
        const value = rawValue.trim();
        const reference = value.match(VAR_REFERENCE)?.[1];

        if (reference) {
            aliases[name] = reference;
        } else {
            colors[name] = value;
        }
    }

    for (const [name, target] of Object.entries(aliases)) {
        if (!colors[target]) {
            throw new Error(`colorsExport: --color-${name} points at unknown --color-${target}`);
        }
    }

    return { colors, aliases };
}

export const colorsExport = ({ entry, outDir }) => ({
    name: 'colors-export',
    apply: 'build',
    async closeBundle() {
        const { colors, aliases } = parseColors(await fs.readFile(entry, 'utf8'));

        await fs.mkdir(outDir, { recursive: true });
        await fs.writeFile(
            path.join(outDir, 'theme-colors.json'),
            `${JSON.stringify({ colors, aliases }, null, 4)}\n`,
        );
    },
});
