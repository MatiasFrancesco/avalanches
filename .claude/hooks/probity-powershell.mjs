#!/usr/bin/env node
/**
 * Ponte PowerShell → Probity.
 *
 * Probity (adapter claude-code) riconosce solo Bash/Write/Edit/NotebookEdit:
 * le chiamate allo strumento PowerShell passerebbero senza controlli.
 * Questo hook riscrive il payload come se fosse una chiamata Bash e lo
 * inoltra a Probity, così le regole su comandi (forbidCommandPattern)
 * valgono anche per PowerShell. La risposta di Probity viene restituita
 * invariata a Claude Code.
 *
 * Fail closed: se Probity non è eseguibile o termina con errore, il
 * comando viene bloccato.
 */
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..')

function deny(reason) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'deny',
        permissionDecisionReason: reason,
      },
    }),
  )
  process.exit(0)
}

let payload
try {
  payload = JSON.parse(readFileSync(0, 'utf8'))
} catch (error) {
  deny(`probity-powershell: payload non valido (${error.message})`)
}

if (payload.tool_name !== 'PowerShell') process.exit(0)

const bridged = { ...payload, tool_name: 'Bash' }

const probityBin = join(projectRoot, 'node_modules', '@nizos', 'probity', 'dist', 'bin.js')
if (!existsSync(probityBin)) {
  deny('probity-powershell: @nizos/probity non installato (esegui npm install).')
}

const result = spawnSync(process.execPath, [probityBin, '--agent', 'claude-code'], {
  input: JSON.stringify(bridged),
  cwd: payload.cwd || projectRoot,
  encoding: 'utf8',
  maxBuffer: 16 * 1024 * 1024,
})

if (result.error || result.status !== 0) {
  deny(
    `probity-powershell: Probity ha fallito (${result.error?.message ?? result.stderr?.trim() ?? `exit ${result.status}`}).`,
  )
}

process.stdout.write(result.stdout)
