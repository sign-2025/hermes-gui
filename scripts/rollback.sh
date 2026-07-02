#!/bin/bash
# ===================================================================
# Hermes GUI — 一键回退脚本
# 用法:
#   bash scripts/rollback.sh           # 列出可用版本
#   bash scripts/rollback.sh v1.0.0   # 回退到指定标签版本
#   bash scripts/rollback.sh prev     # 回退到上一个发布版本
# ===================================================================

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$SCRIPT_DIR"

GREEN='\033[0;32m'; YELLOW='\033[1;33m'; RED='\033[0;31m'; CYAN='\033[0;36m'; NC='\033[0m'

echo -e "${CYAN}═══════════════════════════════════════════${NC}"
echo -e "${CYAN}  Hermes GUI — 版本回退工具${NC}"
echo -e "${CYAN}═══════════════════════════════════════════${NC}"

get_current_version() {
    git describe --tags --exact-match HEAD 2>/dev/null || echo "无标签 ($(git rev-parse --short HEAD))"
}

list_versions() {
    echo -e "\n${GREEN}当前:${NC} $(get_current_version)"
    echo -e "\n${GREEN}发布版本:${NC}"
    git tag -l 'v*' --sort=-v:refname | while read tag; do
        [ "$tag" = "$(git describe --tags --exact-match HEAD 2>/dev/null)" ] && echo "  ${GREEN}→ $tag${NC} ← 当前" || echo "  ${CYAN}$tag${NC}"
    done
    echo ""
    echo -e "${YELLOW}使用: $0 <标签> 回退${NC}"
}

do_rollback() {
    local target="$1"
    if ! git rev-parse --verify "$target" >/dev/null 2>&1; then
        echo -e "${RED}✗ 版本 '$target' 不存在${NC}"; exit 1
    fi
    read -p "确认回退到 $target? [y/N] " confirm
    [[ "$confirm" != "y" && "$confirm" != "Y" ]] && echo "${RED}✗ 取消${NC}" && exit 1

    local backup="backup/rollback-$(date +%Y%m%d%H%M%S)-to-${target}"
    git branch "$backup" HEAD 2>/dev/null && echo -e "${GREEN}✓ 备份: $backup${NC}"

    git checkout "$target" 2>/dev/null || git checkout -B rollback-temp "$target"
    echo -e "${GREEN}✓ 已切换到 $target${NC}"

    [ -f "package.json" ] && npm install --silent 2>/dev/null || true
    echo -e "${GREEN}✓ 回退完成! 当前: $(get_current_version)${NC}"
}

case "${1:-}" in
    --list|-l|"") list_versions ;;
    prev|previous)
        prev=$(git tag -l 'v*' --sort=-v:refname | grep -v "^$(git describe --tags --exact-match HEAD 2>/dev/null)$" | head -1)
        [ -z "$prev" ] && echo -e "${RED}✗ 无上一个版本${NC}" && exit 1
        do_rollback "$prev"
        ;;
    *) do_rollback "${1#v}" ;;
esac
