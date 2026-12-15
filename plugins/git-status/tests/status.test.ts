import { expect, test } from 'claude-code/testing'
import type { On } from 'claude-code'

// Stands for the engine: answers the plugin's calls on `$`, and records what reached the status line.
// Each run of the script prints the next of `outputs`, as git-status.sh would.
const engine = (on: On, outputs: string[]) => {
  const shown: (string | undefined)[] = []
  const runs: string[][] = []
  on('process.hookEnv', () => ({ value: { CLAUDE_PLUGIN_ROOT: '/plugin' } }))
  on('process.run', (_, e) => {
    runs.push([...e.argv])
    return {
      value: {
        exitCode: 0,
        stdout: outputs[runs.length - 1] ?? '',
        stderr: '',
        isStdoutTruncated: false,
        isStderrTruncated: false,
      },
    }
  })
  on('ui.status', (_, e) => {
    shown.push(e.text)
    return { value: undefined }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('tool.call', () => ({ result: {} }))
  return { shown, runs }
}

test('shows the branch stack when the session starts', async ($, on) => {
  const { shown, runs } = engine(on, ['main › claude-mods · (+3,-1)\n'])
  await $.session.start({ cwd: '/repo', surface: 'terminal', isInteractive: true })
  expect(runs).toEqual([['sh', '/plugin/scripts/git-status.sh']])
  expect(shown).toEqual(['main › claude-mods · (+3,-1)'])
})

test('a Bash call shows the branch it switched to', async ($, on) => {
  const { shown } = engine(on, ['main · (+0,-0)\n', 'main › feature · (+0,-0)\n'])
  await $.session.start({ cwd: '/repo', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'git town hack feature' })
  expect(shown).toEqual(['main · (+0,-0)', 'main › feature · (+0,-0)'])
})

test('a Read call does not run the script', async ($, on) => {
  const { runs } = engine(on, ['main · (+0,-0)\n'])
  await $.session.start({ cwd: '/repo', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Read', file_path: '/repo/README.md' })
  expect(runs.length).toBe(1)
})

test('outside a Git repository the line is cleared', async ($, on) => {
  const { shown } = engine(on, [''])
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  expect(shown).toEqual([undefined])
})
