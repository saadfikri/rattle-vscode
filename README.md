# Rattle (rattle-mac)

Rattle language support for VS Code. Build, run, format, and diagnose [Rattle](https://github.com/saadfikri/rattle-mac) code without leaving your editor — with optional Language Server Protocol (LSP) integration for advanced features.

![Rattle VS Code extension — CodeLens and Run](images/demo.png)

## Features

### Click to run
`▶ Run` and `⚙ Build` buttons appear above every `fn main()` — click once, your program compiles and runs in the integrated terminal in ~1.2 seconds. Also available via **F5** and **Cmd+Shift+B** (Ctrl+Shift+B on Windows/Linux), and from the `▶ Run` button in the status bar.

### Format on save
Integrates with [rattle-fmt](https://github.com/saadfikri/rattle-fmt) to auto-format `.rt` files on every save (`Shift+Alt+F` or Cmd+S). Fixes operator spacing, type annotations, contract indentation, brace style, trailing semicolons, and more. If rattle-fmt is not installed, the extension shows the exact install command.

### Diagnostics
Compiler errors appear as inline red squiggles the moment you save. No terminal needed.

### Syntax highlighting
Full grammar for `.rt` source files and `.antt` proof files — keywords, contracts (`requires`, `ensures`, `ghost`), types, macros.

### Language Server (optional)

Enable `rattle-mac.lsp.enabled` to activate the [rattle-lsp](https://github.com/saadfikri/rattle-lsp) language server for advanced IDE features:

- **Go to Definition** — jump to symbol definitions
- **Find References** — find all usages of a symbol
- **Rename Symbol** — project-wide rename
- **Hover Documentation** — inline docs for keywords, types, and built-ins
- **Signature Help** — parameter hints as you type
- **Document Symbols** — outline view / breadcrumbs
- **Workspace Symbols** — search symbols across open files
- **Semantic Tokens** — richer syntax highlighting
- **Inlay Hints** — inline type annotations
- **Code Actions** — quick-fixes and refactors
- **Selection Range** — smart expand/shrink selection
- **Document Highlight** — highlight all occurrences of a symbol
- **Folding Ranges** — collapse blocks, functions, contracts

When the LSP is active, it takes over diagnostics and formatting from the built-in providers automatically.

### Snippets
Type a prefix and press Tab to expand full templates:

| Prefix | Expands to |
|--------|------------|
| `fn main` | Main function with `-> u8` return |
| `fnc` | Function with `requires`/`ensures` contracts |
| `req` | `requires { }` precondition block |
| `ens` | `ensures { }` postcondition block |
| `proof` | Proof block |
| `prove` | `prove!` macro invocation |
| `ghost` | Ghost field with invariant |
| `struct` | Struct with `#[derive]` |
| `impl` | Implementation block |
| `trait` | Trait definition |
| `total` | `#[total]` attribute |
| `never_panics` | `#[never_panics]` attribute |
| `dialect` | `#![dialect(Rust)]` declaration |

## Requirements

- **macOS** (Apple Silicon or Intel), **Linux**, or **Windows**
- [rattle-mac](https://github.com/saadfikri/rattle-mac) toolchain for build, run, and diagnostics
- [rattle-fmt](https://github.com/saadfikri/rattle-fmt) for format on save (optional)
- [rattle-lsp](https://github.com/saadfikri/rattle-lsp) for Language Server features (optional)

### Install

```bash
# macOS (Homebrew)
brew install saadfikri/tap/rattle-mac

# Formatter (optional, all platforms)
pipx install rattle-fmt

# Language Server (optional, all platforms)
pipx install rattle-lsp
```

## Quick Start

1. Install rattle-mac (above)
2. Install this extension
3. Open a `.rt` file
4. Click `▶ Run` above `fn main()` — or press **F5**

To enable LSP features, add to your VS Code settings:
```json
{
  "rattle-mac.lsp.enabled": true
}
```

## Settings

| Setting | Default | Description |
|---------|---------|-------------|
| `rattle-mac.path` | `""` | Custom path to rattle-mac binary |
| `rattle-mac.validateOnSave` | `true` | Run diagnostics on save |
| `rattle-mac.buildFlags` | `[]` | Extra flags for build |
| `rattle-mac.showBuildTime` | `true` | Show build time in status bar |
| `rattle-mac.codeLens` | `true` | Show Run / Build above fn main() |
| `rattle-mac.fmtPath` | `""` | Custom path to rattle-fmt binary |
| `rattle-mac.lsp.enabled` | `false` | Enable the rattle-lsp language server |
| `rattle-mac.lsp.path` | `""` | Custom path to rattle-lsp binary |

## Commands

| Command | Shortcut | Description |
|---------|----------|-------------|
| Rattle: Build Current File | Cmd+Shift+B | Compile the active file |
| Rattle: Run Current File | F5 | Compile and run the active file |
| Rattle: Doctor | — | Check rattle-mac installation |
| Format Document | Shift+Alt+F | Format with rattle-fmt |

## Related

- [rattle-mac](https://github.com/saadfikri/rattle-mac) — Rattle toolchain
- [rattle-lsp](https://github.com/saadfikri/rattle-lsp) — Language Server Protocol implementation
- [rattle-fmt](https://github.com/saadfikri/rattle-fmt) — code formatter
- [rattle-proof-coverage](https://github.com/saadfikri/rattle-proof-coverage) — proof coverage badges

## License

Apache 2.0
