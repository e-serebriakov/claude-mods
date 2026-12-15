import type { EngineInterface, Register } from 'claude-code'

// Under allowManagedHooksOnly, Claude Code reads statusLine from managed settings only.
// This plugin shows the Git part of a personal status line as its own line under the prompt instead.
const refresh = async ($: EngineInterface) => {
  const env = await $.process.hookEnv()
  const ran = await $.process
    .run(['sh', `${env.CLAUDE_PLUGIN_ROOT}/scripts/git-status.sh`], { timeoutMs: 3000 })
    .catch(() => undefined)
  // Outside a Git repository the script prints nothing, and undefined clears the line.
  $.ui.status(ran?.exitCode === 0 && ran.stdout.trim() ? ran.stdout.trim() : undefined)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const started = await next(e)
    await refresh($)
    return started
  })
  // Commits, branch switches and syncs run through Bash. Edits show at the end of the turn.
  on('tool.call', { tool: 'Bash' }, async ($, e, next) => {
    const result = await next(e)
    await refresh($)
    return result
  })
  on('turn.complete', async ($, e, next) => {
    const completed = await next(e)
    await refresh($)
    return completed
  })
  on('classic.CwdChanged', async ($, e, next) => {
    const changed = await next(e)
    await refresh($)
    return changed
  })
}
