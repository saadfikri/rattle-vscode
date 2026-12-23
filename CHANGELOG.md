# Changelog

## 0.2.0 (2026-12-23)

- **Language Server Protocol (LSP) integration** via [rattle-lsp](https://github.com/saadfikri/rattle-lsp) (opt-in)
  - Go to Definition, Find References, Rename Symbol
  - Hover documentation, Signature Help
  - Document Symbols, Workspace Symbols
  - Semantic Tokens, Inlay Hints
  - Code Actions, Selection Range, Document Highlight, Folding Ranges
  - LSP takes over diagnostics and formatting when active
- **Cross-platform support** — macOS (Apple Silicon + Intel), Linux, and Windows
  - Platform-aware binary detection (Homebrew, pipx, PATH, Windows registry paths)
  - Windows `.exe` handling throughout
- New settings: `rattle-mac.lsp.enabled`, `rattle-mac.lsp.path`

## 0.1.2 (2026-12-20)

- Full `.antt` file support (specs and proofs)
- TextMate grammar for AnTT syntax (tactics, holes, unicode operators, dependent types)
- 20 AnTT snippets (data, record, theorem, lemma, calc, etc.)
- All commands and keybindings now work on both `.rt` and `.antt` files
- Error parsing and diagnostics for `.antt` files
- 50 tests passing

## 0.1.0 (2026-12-20)

Initial release.

- Syntax highlighting for `.rt` files
- Code snippets (contracts, ghost fields, proof blocks)
- Build command (Cmd+Shift+B) integrated with rattle-mac
- Run command (F5) in integrated terminal
- Error diagnostics on save (inline squiggles)
- Doctor command to verify rattle-mac installation
- Status bar with build time display
