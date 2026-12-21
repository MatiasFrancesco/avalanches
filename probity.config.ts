import { defineConfig, enforceTdd, forbidCommandPattern } from '@nizos/probity'

/**
 * Probity: TDD enforcement e guardrail per Claude Code.
 * Regole di progetto descritte in CLAUDE.md.
 *
 * - enforceTdd: ogni modifica al codice deve seguire red → green → refactor.
 * - forbidCommandPattern: vietato creare/modificare file dalla shell
 *   (Bash o PowerShell), perché aggira il controllo TDD sulle scritture.
 */

const CODE_FILES = [
  '**/*.{ts,tsx,js,jsx,mjs,cjs,mts,cts,vue,svelte,astro,py,go,rs,java,kt,cs,rb,php,css,scss,html}',
  '!**/*.config.*',
  '!**/node_modules/**',
  '!**/.specify/**',
  '!**/.claude/**',
  '!**/dist/**',
  '!**/build/**',
  '!**/coverage/**',
]

const NO_SHELL_WRITES =
  'Vietato creare o modificare file dalla shell: aggira Probity. ' +
  'Usa gli strumenti Write/Edit (vedi CLAUDE.md).'

export default defineConfig({
  rules: [
    {
      files: CODE_FILES,
      rules: [enforceTdd()],
    },

    // Redirezioni verso file: `>`, `>>`, `cat <<EOF > file`.
    // Consentiti: `2>&1`, `2>/dev/null`, `>$null`, `*>$null`, `->`, `=>`.
    forbidCommandPattern({
      match: /(^|[^0-9&=\-<>*])>{1,2}\s*(?!&|\/dev\/null\b|\$null\b|nul\b)/i,
      reason: `${NO_SHELL_WRITES} (redirezione verso file)`,
    }),
    forbidCommandPattern({
      match: /(^|[\s|;&(])tee(\s|$)/,
      reason: `${NO_SHELL_WRITES} (tee)`,
    }),
    forbidCommandPattern({
      match: /\b(sed|perl)\b[^|;&]*\s-[a-zA-Z]*i/,
      reason: `${NO_SHELL_WRITES} (modifica in-place con sed/perl)`,
    }),
    forbidCommandPattern({
      match: /\b(Set-Content|Add-Content|Out-File|Clear-Content)\b/i,
      reason: `${NO_SHELL_WRITES} (cmdlet PowerShell di scrittura)`,
    }),
    forbidCommandPattern({
      match: /\bNew-Item\b(?![^|;]*-ItemType\s+['"]?Directory)/i,
      reason: `${NO_SHELL_WRITES} (New-Item di file; per le cartelle usa -ItemType Directory)`,
    }),
    forbidCommandPattern({
      match: /\[(System\.)?IO\.File\]::\w*(Write|Append|Create|Copy|Move|Replace)/i,
      reason: `${NO_SHELL_WRITES} (API .NET di scrittura file)`,
    }),
    forbidCommandPattern({
      match: /(writeFileSync|writeFile|appendFile|createWriteStream|write_text|write_bytes|open\([^)]*['"][wax]b?\+?['"])/,
      reason: `${NO_SHELL_WRITES} (scrittura file tramite script inline)`,
    }),
    forbidCommandPattern({
      match: /\bgit\s+apply\b|(^|[\s|;&(])patch\s/,
      reason: `${NO_SHELL_WRITES} (applicazione di patch)`,
    }),
    forbidCommandPattern({
      match: /(^|[\s|;&(])(cp|mv|Copy-Item|Move-Item|Rename-Item)\s/i,
      reason: `${NO_SHELL_WRITES} (copia/spostamento file)`,
    }),
  ],
})
