# claude-mods

Three small Claude Code plugins for working in the terminal, published as one plugin marketplace.

| Plugin | What it does | Needs |
| --- | --- | --- |
| `mermaid` | Draws each closed mermaid code block in Claude's replies as a text diagram. The transcript and the model keep the mermaid source. A diagram that cannot be drawn stays as source. | [`mermaid-ascii`](https://github.com/AlexanderGrooff/mermaid-ascii) on `PATH` |
| `show-image` | Gives Claude a `show_image` tool that draws a PNG inline in the conversation, and draws the PNGs that Claude reads. | A terminal that draws kitty graphics |
| `rex-status` | Reports Claude Code's state (working, blocked on a permission prompt, done) to the [Rex](https://www.superlogical.com/rex) terminal, which shows it on the tab and in the session list. Outside Rex it does nothing. | Rex |

The plugins send nothing over the network. `mermaid` runs `mermaid-ascii` locally, `show-image` reads the PNG files it draws, and `rex-status` writes an escape sequence to Claude Code's own terminal.

## Install

Type this at the prompt of a Claude Code session, once for each plugin you want:

```
/plugin install mermaid --marketplace e-serebriakov/claude-mods
```

Answer `y` to add the marketplace, then choose a scope. Replace `mermaid` with `show-image` or `rex-status` for the others.

## Enable for an organization

Claude Code runs the hooks of these plugins under `allowManagedHooksOnly` only when managed settings enable them. Add both keys to the managed settings:

```json
{
  "extraKnownMarketplaces": {
    "eserebriakov-mods": {
      "source": { "source": "github", "repo": "e-serebriakov/claude-mods" }
    }
  },
  "enabledPlugins": {
    "mermaid@eserebriakov-mods": true,
    "show-image@eserebriakov-mods": true,
    "rex-status@eserebriakov-mods": true
  }
}
```

A new release reaches enabled machines without a settings change. To review each release first, fork this repository and name the fork in `extraKnownMarketplaces`.

## Develop

Load a plugin from its folder: `claude --plugin-dir plugins/mermaid`.
Check it with `claude plugin validate plugins/mermaid` and run its tests with `claude plugin test plugins/mermaid`.
Raise `version` in a plugin's `.claude-plugin/plugin.json` to release a change.
