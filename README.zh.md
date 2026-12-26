---
description: "Web 设置区块，用于编辑 host 规则引擎从 .dsh/rules/*.mdc 加载的项目规则。"
kind: "package-reference"
---

# @firefly0621/dsh-client-ui-settings-rules

[English](README.md) | 中文

<a id="summary"></a>
## 概述

Web 设置区块：编辑 host 规则引擎从 `.dsh/rules/*.mdc` 加载的项目规则。

## 目录

- [概述](#summary)
- [已知限制与延后工作](#known-limitations-and-deferred-work)
- [开发备注](#dev-note)

Web 设置页：管理 `.dsh/rules/*.mdc` 项目规则。由 `@lincenying/dsh-always-apply` 的 overlay patch 挂载（Cordis id `ui-settings-rules`），不在默认 `web-app` 中。

安装 `@lincenying/dsh-always-apply` 即可（本包是其依赖），一次安装同时带上 host 规则引擎与设置「规则」页。

<a id="known-limitations-and-deferred-work"></a>
## 已知限制与延后工作

- 不发布运行时 invariant companion；本包只贡献 Settings 展示，没有超出它通过 host 规则引擎编辑的可独立观察持久关系。

<a id="dev-note"></a>
### 开发备注

本页面是 host 规则引擎远程 CRUD API 的表现层；不持有规则文件或匹配行为。
