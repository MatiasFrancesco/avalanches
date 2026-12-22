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

/**
 * Chiarimenti per il validatore TDD. Non allentano le regole di default:
 * ribadiscono due casi che il validatore sbagliava (vedi PROJECT_DOCUMENTATION.md).
 */
const TDD_PROJECT_ADDENDUM = `## Project addendum

These notes clarify the rules above. They do not relax them.

### Adding a new test

Adding a new test, in a new or an existing test file, never requires
having observed that test fail before the write: a test cannot run
before it exists. In C#, a new test is a method marked [Fact] or
[Theory]. For such a write judge only whether it adds at most one new
test, and whether the prior green left an unmistakable refactor unmade.

### Stub after a compile error

When the latest test run fails to compile because the symbol under test
does not exist yet (for example C# errors CS0234, CS0246 or CS1061),
writing a placeholder stub for that symbol is allowed even though no
assertion failure has been observed yet: the stub is the step that makes
the assertion failure reachable. The stub may include the constructor
parameters and fields the test needs in order to compile, but it must
not implement the asserted behavior (for example, a health check that
always returns Unhealthy while the test expects Healthy).

### Missing user messages

The user's chat messages may be missing from "Recent session". Their
absence is not evidence of anything.`

const NO_SHELL_WRITES =
  'Vietato creare o modificare file dalla shell: aggira Probity. ' +
  'Usa gli strumenti Write/Edit (vedi CLAUDE.md).'

export default defineConfig({
  rules: [
    {
      files: CODE_FILES,
      rules: [
        enforceTdd({
          instructions: (defaults) => `${defaults}\n\n${TDD_PROJECT_ADDENDUM}`,
        }),
      ],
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
