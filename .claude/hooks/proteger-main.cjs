#!/usr/bin/env node
// PreToolUse (Bash): pide aprobación explícita del usuario antes de cualquier
// merge o push que afecte a la rama principal (main/master).
// No bloquea: devuelve permissionDecision "ask", así que Claude Code muestra
// la confirmación al usuario aunque el modo de permisos sea automático.
const { execSync } = require('child_process')

const PROTEGIDAS = ['main', 'master']

function leerEntrada () {
  try {
    return JSON.parse(require('fs').readFileSync(0, 'utf8') || '{}')
  } catch {
    return {}
  }
}

function git (args, cwd) {
  try {
    return execSync(`git ${args}`, { cwd, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()
  } catch {
    return ''
  }
}

const entrada = leerEntrada()
const cmd = (entrada.tool_input && entrada.tool_input.command) || ''
const cwd = entrada.cwd || process.env.CLAUDE_PROJECT_DIR || process.cwd()
if (!cmd) process.exit(0)

const ramaActual = git('rev-parse --abbrev-ref HEAD', cwd)
const porDefecto = git('symbolic-ref --short refs/remotes/origin/HEAD', cwd).replace(/^origin\//, '')
const protegidas = new Set([...PROTEGIDAS, porDefecto].filter(Boolean))
const nombres = [...protegidas].join('|')

// Menciona la rama protegida como palabra suelta o como destino de refspec (HEAD:main, +main, :main)
const mencionaProtegida = new RegExp(`(^|[\\s:+/'"])(${nombres})(?=$|[\\s;&|'")])`)
const enProtegida = protegidas.has(ramaActual)

const motivos = []

// 1) git push hacia main (explícito, o implícito estando en main)
for (const tramo of cmd.split(/&&|\|\||;|\|/)) {
  if (!/\bgit\b[^\n]*\bpush\b/.test(tramo)) continue
  const args = tramo.replace(/^[\s\S]*?\bpush\b/, '')
  const soloFlags = args.trim().split(/\s+/).filter(a => a && !a.startsWith('-'))
  if (mencionaProtegida.test(args)) motivos.push(`push a la rama principal: "${tramo.trim()}"`)
  else if (enProtegida && soloFlags.length <= 1) motivos.push(`push estando en ${ramaActual}: "${tramo.trim()}"`)
  if (/(--mirror|--all)\b/.test(args)) motivos.push(`push masivo (--all/--mirror): "${tramo.trim()}"`)
}

// 2) git merge / pull / cherry-pick / rebase con main como rama destino
const cambiaAMain = new RegExp(`\\bgit\\b[^;&|]*\\b(checkout|switch)\\s+(-\\S+\\s+)*(${nombres})\\b`).test(cmd)
if (/\bgit\b[^;&|]*\b(merge|pull|cherry-pick|am)\b/.test(cmd) && (enProtegida || cambiaAMain)) {
  motivos.push(`merge/pull sobre la rama principal (rama actual: ${ramaActual || 'desconocida'})`)
}
if (/\bgit\b[^;&|]*\b(update-ref|branch\s+(-f|--force))\b/.test(cmd) && mencionaProtegida.test(cmd)) {
  motivos.push('mover la referencia de la rama principal')
}

// 3) Merge de PR por la API de GitHub (gh api .../pulls/N/merge o auto_merge)
if (/\bgh\b/.test(cmd) && /pulls\/\d+\/(merge|ccr\/auto_merge)\b/.test(cmd)) {
  motivos.push('merge de un pull request en GitHub')
}
if (/\bgh\s+pr\s+merge\b/.test(cmd)) motivos.push('merge de un pull request en GitHub')

if (motivos.length === 0) process.exit(0)

process.stdout.write(JSON.stringify({
  hookSpecificOutput: {
    hookEventName: 'PreToolUse',
    permissionDecision: 'ask',
    permissionDecisionReason:
      'Cambio en la rama principal (se despliega en producción en Vercel). ' +
      'Necesita tu aprobación: ' + [...new Set(motivos)].join('; ')
  }
}))
process.exit(0)
