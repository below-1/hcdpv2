# RTK - Rust Token Killer

**Usage**: Token-optimized CLI proxy (cuts up to 90% of bash output).

## Rule

Always prefix shell commands with `rtk`.

Examples:

```bash
rtk git status
rtk ls .
rtk read src/main.rs
rtk grep "pattern" .
rtk bun run build
```

## Meta Commands

```bash
rtk gain            # Token savings analytics
rtk gain --history  # Recent command savings history
rtk proxy <cmd>     # Run raw command without filtering
```

## Verification

```bash
rtk --version
rtk gain
which rtk
```
