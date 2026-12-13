/** @type {import("prettier").Config} */
const config = {
  printWidth: 180,
  semi: true,
  singleQuote: true,
  trailingComma: 'es5',
  useTabs: false,
  plugins: ['prettier-plugin-svelte', 'prettier-plugin-tailwindcss', 'prettier-plugin-organize-imports', 'prettier-plugin-packagejson', 'prettier-plugin-sh'],
  overrides: [{ files: '*.svelte', options: { parser: 'svelte' } }],
  tailwindStylesheet: './packages/website/src/routes/layout.css',
};

export default config;
