---
description: "Web 设置区块，用于编辑 host 规则引擎从 .dsh/rules/*.mdc 加载的项目规则。"
kind: "package-reference"
---

# @lincenying/dsh-client-ui-settings-rules

[English](README.md) | 中文

<a id="summary"></a>
## 概述

Web 设置区块：编辑 host 规则引擎从 `.dsh/rules/*.mdc` 加载的项目规则。

## 目录

- [概述](#summary)
- [版本兼容性](#version-compatibility)
- [已知限制与延后工作](#known-limitations-and-deferred-work)
- [开发备注](#dev-note)

Web 设置页：管理 `.dsh/rules/*.mdc` 项目规则。由 `@lincenying/dsh-always-apply` 的 overlay patch 挂载（Cordis id `ui-settings-rules`），不在默认 `web-app` 中。

安装 `@lincenying/dsh-always-apply` 即可（本包是其依赖），一次安装同时带上 host 规则引擎与设置「规则」页。

<a id="version-compatibility"></a>
## 版本兼容性

本 client 包声明 `engines.dsh` 为 `>=0.0.1-rc.1`。运行时兼容层覆盖早期宿主（`createSnapshotStore` 来自 `dsh-client-runtime`、以 `current` 标识当前会话、Remote 直接返回值或抛错、Typert codec 需要 `schema.parse`）以及后续宿主（`dsh-client-store`、`retainedBy.mainView`、`{ ok, value }` Remote 结果）。

<a id="known-limitations-and-deferred-work"></a>
## 已知限制与延后工作

- 不发布运行时 invariant companion；本包只贡献 Settings 展示，没有超出它通过 host 规则引擎编辑的可独立观察持久关系。

<a id="dev-note"></a>
### 开发备注

本页面是 host 规则引擎远程 CRUD API 的表现层；不持有规则文件或匹配行为。
