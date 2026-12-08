# Antigravity IDE 简体中文完整语言包与对话规则插件

针对 **Google Antigravity IDE（`1.107.0+`）** 定制的简体中文语言包与 AI 对话规范插件。

## 核心功能

1. **补齐全部工作台与 Antigravity 专属词条（零缺失）**
   - 在 MIT 开源的 Microsoft 官方 VS Code 简体中文语言包（`1.106.0`）基础之上，额外完整补译了 **`1,169` 条工作台新增与 Antigravity / Jetski 专属词条**（全面覆盖 Antigravity IDE `1.107.0` 工作台全部 `16,558` 条可本地化词条，包含智能体窗口、快速设置面板触发项、MCP 管理入口、Artifact 视图、入门引导、命令面板、AI 工具确认设置等）。
2. **补齐内置扩展缺失词条**
   - 补充了内置扩展中的 `18` 条缺失本地化词条（含新增的 `vscode.dotenv`、`vscode.mermaid-chat-features`，以及 `vscode.git`、`vscode.github-authentication`、`vscode.html-language-features`、`vscode.typescript-language-features`）。
3. **内置 AI 全中文对话规范插件（`antigravityPlugins`）**
   - 通过 Antigravity 原生 `contributes.antigravityPlugins` 机制内置 `zh-cn-assistant` 规则插件（安装扩展时自动注册全局规则），要求 AI 在全部对话正文、思考摘要、交互提问与选项（`ask_question`）、计划文档及代码注释中默认使用简体中文。

## 能力边界说明（透明告知）

本插件遵循标准 `.vsix` 扩展规范，**不修改 Antigravity IDE 安装目录中的任何原始程序文件**：
- 全部接入 VS Code `nls` / `l10n` 接口的工作台菜单、设置、命令面板、提示与内置扩展均可汉化；
- 对于未接入 `nls`、硬编码在 Antigravity 闭源前端包中的自定义页面（如 `Antigravity Settings` 独立设置页面标签）及客户端系统级工具审批弹窗按钮（`Allow` / `Deny` / `Accept` / `Reject` 等），标准 `.vsix` 扩展无法从外部篡改其前端 UI 文字。

## 构建、测试与打包

```bash
# 合并 patches/ 中文补丁到 translations/
npm run build

# 校验词条覆盖率、占位符与插件声明
npm test

# 打包生成 .vsix 安装包
npm run package
```

## 安装说明

1. 在 Antigravity IDE 中选择“从 VSIX 安装扩展”，或使用命令行将打包好的 `.vsix` 安装到 `~/.antigravity-ide/extensions`；
2. 若当前语言尚未切换为简体中文，按 `Ctrl+Shift+P` 执行 **Configure Display Language**（配置显示语言），选择 **`中文(简体)`** 并重启 IDE 窗口。

## 致谢与许可

- 本项目新增汉化补丁、脚本、测试与中文对话规则代码遵循 [MIT License](./LICENSE)；
- 基础工作台与内置扩展翻译基于 [microsoft/vscode-loc](https://github.com/Microsoft/vscode-loc)（MIT License），详见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。
