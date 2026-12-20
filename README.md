# Rattle (rattle-mac)

Rattle language support for macOS Apple Silicon. Syntax highlighting, diagnostics, build & run integration with [rattle-mac](https://github.com/saadfikri/rattle-mac).

## Features

- **Syntax highlighting** for `.rt` files
- **Code snippets** — contracts, ghost fields, proof blocks, structs
- **Build** (Cmd+Shift+B) — compile with inline error diagnostics
- **Run** (F5) — compile and run in integrated terminal
- **Diagnostics on save** — inline squiggles from compiler errors
- **Doctor** — verify rattle-mac installation from command palette
- **Status bar** — build time display, installation status

## Requirements

- macOS on Apple Silicon (M1/M2/M3/M4)
- [rattle-mac](https://github.com/saadfikri/rattle-mac) installed:

```bash
curl -fsSL https://raw.githubusercontent.com/saadfikri/rattle-mac/main/install.sh | bash
```

## Quick Start

1. Install rattle-mac (see above)
2. Install this extension
3. Open a `.rt` file
4. Press **Cmd+Shift+B** to build or **F5** to run

## Snippets

| Prefix | Description |
|--------|-------------|
| `fn main` | Main function with u8 return |
| `fnc` | Function with requires/ensures contracts |
| `req` | Requires precondition block |
| `ens` | Ensures postcondition block |
| `proof` | Proof block |
| `prove` | prove! macro invocation |
| `ghost` | Ghost field with invariant |
| `struct` | Struct with #[derive] |
| `impl` | Implementation block |
| `trait` | Trait definition |
| `total` | #[total] attribute |
| `never_panics` | #[never_panics] attribute |
| `dialect` | #![dialect(Rust)] declaration |

## Settings

| Setting | Default | Description |
|---------|---------|-------------|
| `rattle-mac.path` | `""` | Custom path to rattle-mac binary |
| `rattle-mac.validateOnSave` | `true` | Run diagnostics on save |
| `rattle-mac.buildFlags` | `[]` | Extra flags for build command |
| `rattle-mac.showBuildTime` | `true` | Show build time in status bar |

## Commands

- **Rattle: Build Current File** (Cmd+Shift+B)
- **Rattle: Run Current File** (F5)
- **Rattle: Doctor** — check installation

## Credits

- [Rattle](https://github.com/anthropics/rattle) — language by Anthropic
- [rattle-mac](https://github.com/saadfikri/rattle-mac) — macOS Apple Silicon toolchain

## License

Apache 2.0
