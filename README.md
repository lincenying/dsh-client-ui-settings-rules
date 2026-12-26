---
description: "Web Settings section for editing the project rules that the host rules engine loads from .dsh/rules/*.mdc."
kind: "package-reference"
---

# @lincenying/dsh-client-ui-settings-rules

English | [中文](README.zh.md)

## Summary

Web Settings section for editing the project rules that the host rules engine loads from `.dsh/rules/*.mdc`.

## Table of Contents

- [Summary](#summary)
- [Version compatibility](#version-compatibility)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

Web Settings section for Cursor-aligned project rules under `.dsh/rules/*.mdc`. Mounted by the `@lincenying/dsh-always-apply` overlay patch (Cordis id `ui-settings-rules`), not by default `web-app`.

Install `@lincenying/dsh-always-apply` (this package is a dependency of that host plugin) so one add brings both the host rules engine and Settings「规则」.

## Version compatibility

This client package declares `engines.dsh` as `>=0.0.1-rc.1`. Runtime shims cover early hosts (`createSnapshotStore` from `dsh-client-runtime`, session lists keyed by `current`, Remote calls that return raw values or throw, and Typert codecs that require `schema.parse`) and later hosts (`dsh-client-store`, `retainedBy.mainView`, and `{ ok, value }` Remote results).

## Known Limitations and Deferred Work

- No runtime invariant companion is published; this package owns a Settings presentation contribution with no independently observable durable relation beyond the host rules engine it edits through.

### Dev Note

The page is a presentation layer over the host rules engine's remote CRUD API; it owns no rule files or matching behavior.
