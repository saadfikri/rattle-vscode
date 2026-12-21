# Rattle (rattle-mac)

Rattle language support for macOS Apple Silicon. Build, run, format, and diagnose [Rattle](https://github.com/anthropics/rattle) code without leaving VS Code.

![Rattle VS Code extension — CodeLens and Run](images/demo.png)

## Features

### Click to run
`▶ Run` and `⚙ Build` buttons appear above every `fn main()` — click once, your program compiles and runs in the integrated terminal in ~1.2 seconds. Also available via **F5** and **Cmd+Shift+B**, and from the `▶ Run` button in the status bar.

### Format on save
Integrates with [rattle-fmt](https://github.com/saadfikri/rattle-fmt) to auto-format `.rt` files on every save (`Shift+Alt+F` or Cmd+S). Fixes operator spacing, type annotations, contract indentation, brace style, trailing semicolons, and more. If rattle-fmt is not installed, the extension shows the exact install command.

### Diagnostics
Compiler errors appear as inline red squiggles the moment you save. No terminal needed.

### Syntax highlighting
Full grammar for `.rt` source files and `.antt` proof files — keywords, contracts (`requires`, `ensures`, `ghost`), types, macros.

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

- macOS Apple Silicon (M1/M2/M3/M4)
- [rattle-mac](https://github.com/saadfikri/rattle-mac) for build, run, and diagnostics:

```bash
brew install saadfikri/tap/rattle-mac
```

- [rattle-fmt](https://github.com/saadfikri/rattle-fmt) for format on save (optional):

```bash
pipx install rattle-fmt
```

## Quick Start

1. Install rattle-mac and rattle-fmt (above)
2. Install this extension
3. Open a `.rt` file
4. Click `▶ Run` above `fn main()` — or press **F5**

## Settings

| Setting | Default | Description |
|---------|---------|-------------|
| `rattle-mac.path` | `""` | Custom path to rattle-mac binary |
| `rattle-mac.validateOnSave` | `true` | Run diagnostics on save |
| `rattle-mac.buildFlags` | `[]` | Extra flags for build |
| `rattle-mac.showBuildTime` | `true` | Show build time in status bar |
| `rattle-mac.codeLens` | `true` | Show ▶ Run / ⚙ Build above fn main() |
| `rattle-mac.fmtPath` | `""` | Custom path to rattle-fmt binary |

## Commands

| Command | Shortcut | Description |
|---------|----------|-------------|
| Rattle: Build Current File | Cmd+Shift+B | Compile the active file |
| Rattle: Run Current File | F5 | Compile and run the active file |
| Rattle: Doctor | — | Check rattle-mac installation |
| Format Document | Shift+Alt+F | Format with rattle-fmt |

## Related

- [rattle-mac](https://github.com/saadfikri/rattle-mac) — macOS Apple Silicon toolchain
- [rattle-fmt](https://github.com/saadfikri/rattle-fmt) — code formatter (PyPI)
- [rattle-proof-coverage](https://github.com/saadfikri/rattle-proof-coverage) — proof coverage badges
- [Rattle](https://github.com/anthropics/rattle) — language by Anthropic

## License

Apache 2.0
