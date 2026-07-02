# Hermes GUI — 版本管理与回退机制

## 1. 版本命名规范 (Semantic Versioning)

遵循语义化版本 `vMAJOR.MINOR.PATCH`

| 层级 | 含义 | 示例 |
|------|------|------|
| **MAJOR** | 不兼容的 API 变更或重大架构重构 | v2.0.0 |
| **MINOR** | 向下兼容的功能新增 | v1.1.0 |
| **PATCH** | 向下兼容的 Bug 修复 | v1.0.1 |

## 2. 分支策略

```
main               ─── v1.0.0 ─── v1.1.0 ───►
                      /              /
develop             ──o──o──o────── o──o──o───►
                    /              /
feature/*         o──o           o──o
                    \
hotfix/*            o──o──o
```

| 分支 | 用途 | 来源 | 合入目标 |
|------|------|------|---------|
| `main` | 生产就绪代码 | `develop` 或 `hotfix/*` | — |
| `develop` | 日常开发集成 | `feature/*` | `main` |
| `feature/*` | 功能开发 | `develop` | `develop` |
| `hotfix/*` | 紧急修复 | `main` | `main` + `develop` |

## 3. 标签与发布

```bash
git tag -a v1.0.0 -m "Release v1.0.0 — 初始发布版本"
```

## 4. 回退机制

### 一键回退
```bash
bash scripts/rollback.sh v1.0.0    # 回退到指定版本
bash scripts/rollback.sh prev      # 回退到上一个版本
bash scripts/rollback.sh --list    # 列出所有版本
```

### PM2 回退
```bash
pm2 stop hermes-gui
git checkout v1.0.0
npm install
pm2 start ecosystem.config.js
```

## 5. 当前版本状态

| 标签 | 提交 | 说明 |
|------|------|------|
| v1.0.0 | 171dfe9 | 初始发布版本 |
