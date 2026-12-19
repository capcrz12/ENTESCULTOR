#!/usr/bin/env node
// PreToolUse (Bash): antes de cualquier `git commit`, pasa ESLint sobre los
// archivos JS/JSX que entran en el commit (preparados, modificados y nuevos).
// Si ESLint falla, bloquea el commit (exit 2) y le pasa los errores a Claude.
const { execSync, spawnSync } = require('child_process')
const fs = require('fs')
const path = require('path')

let entrada = {}
try { entrada = JSON.parse(fs.readFileSync(0, 'utf8') || '{}') } catch { process.exit(0) }
const cmd = (entrada.tool_input && entrada.tool_input.command) || ''

// ¿El comando incluye un git commit? (git commit, git -C dir commit, ... && git commit)
if (!/\bgit\b(\s+-{1,2}[\w-]+(=\S+)?(\s+(?!commit\b)[^\s;&|-]\S*)?)*\s+commit\b/.test(cmd)) process.exit(0)

const cwd = entrada.cwd || process.env.CLAUDE_PROJECT_DIR || process.cwd()
const sh = c => {
  try { return execSync(c, { cwd, stdio: ['ignore', 'pipe', 'ignore'] }).toString() } catch { return '' }
}
const raiz = sh('git rev-parse --show-toplevel').trim()
if (!raiz) process.exit(0)

// Archivos candidatos: preparados + modificados + nuevos sin ignorar
// (cubre "git add . && git commit" y "git commit -a", donde el add aún no ha ocurrido)
const lista = [
  sh('git diff --cached --name-only --diff-filter=ACMR'),
  sh('git diff --name-only --diff-filter=ACMR'),
  sh('git ls-files --others --exclude-standard')
].join('\n').split('\n').map(s => s.trim()).filter(Boolean)

const archivos = [...new Set(lista)]
  .filter(f => /\.(js|jsx|mjs|cjs)$/.test(f))
  .filter(f => !f.startsWith('.claude/'))
  .filter(f => fs.existsSync(path.join(raiz, f)))

if (archivos.length === 0) process.exit(0)

const eslint = path.join(raiz, 'node_modules', '.bin', process.platform === 'win32' ? 'eslint.cmd' : 'eslint')
if (!fs.existsSync(eslint)) {
  process.stderr.write(
    'Commit bloqueado: ESLint no está instalado. Ejecuta `npm install` en la raíz del repo ' +
    'y vuelve a intentar el commit.\n'
  )
  process.exit(2)
}

const r = spawnSync(eslint, ['--no-error-on-unmatched-pattern', ...archivos], {
  cwd: raiz, encoding: 'utf8', shell: process.platform === 'win32'
})
if (r.status === 0) process.exit(0)

process.stderr.write(
  'Commit bloqueado: ESLint ha encontrado errores en los archivos del commit.\n' +
  'Corrígelos (puedes probar `npx eslint --fix <archivo>`) y vuelve a intentarlo.\n\n' +
  (r.stdout || '') + (r.stderr || '')
)
process.exit(2)
