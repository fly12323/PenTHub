# PenTHub 技术规格说明书 (SPEC v1.0)

## 1. 项目概述

- **项目名称**: PenTHub
- **定位**: 面向渗透测试工程师的本地化、离线化、轻量级工具管理中枢
- **运行环境**: Windows 11 (x64)
- **核心目标**: 实现"一键查找、一键启动、一键查阅笔记"

## 2. 技术栈

| 层级 | 技术选型 |
|------|----------|
| 桌面框架 | Go + Wails v2 |
| 前端 | Vanilla JS + marked.js |
| 样式 | 自定义 CSS (暗色主题) |
| 数据存储 | 本地 JSON 文件 |

## 3. 功能清单 (MVP)

| 模块 | 功能点 | 优先级 |
|------|--------|--------|
| 工具管理 | 手动添加/编辑/删除工具 (exe/wsl_cli/web 三种类型) | P0 |
| 一键启动 | GUI 点击触发执行，自动调用对应执行环境，不阻塞主进程 | P0 |
| 终端集成 | WSL 工具通过 `wsl -e kali-linux <command>` 执行 | P0 |
| 笔记系统 | 工具使用说明/备注，支持纯文本或 Markdown 预览 | P0 |
| 检索过滤 | 顶部搜索框实时过滤，按名称、分类、标签模糊匹配 | P1 |
| 配置持久化 | `config.json` 读写，启动自动加载，编辑后自动保存 | P0 |
| 主题 | 暗色高对比度 UI | P0 |

## 4. 数据模型

```json
{
  "meta": { "version": "1.0", "last_updated": "2026-04-09" },
  "settings": {
    "tool_dir": "D:\\PentestTools",
    "wsl_distro": "kali-linux",
    "theme": "dark"
  },
  "tools": [
    {
      "id": "burp-001",
      "name": "BurpSuite Community",
      "type": "exe",
      "path": "D:\\PentestTools\\BurpSuite\\burpsuite_community.exe",
      "category": "Web安全",
      "tags": ["代理", "抓包"],
      "notes": "默认监听 127.0.0.1:8080\n浏览器需配置系统代理或 FoxyProxy"
    },
    {
      "id": "nmap-002",
      "name": "Nmap (WSL Kali)",
      "type": "wsl_cli",
      "command": "nmap -sV -O -oA result",
      "category": "信息收集",
      "tags": ["端口", "服务识别"],
      "notes": "用法示例: nmap -sV 192.168.1.0/24\n注意: 需 sudo 获取 OS 指纹"
    },
    {
      "id": "shodan-003",
      "name": "Shodan Search",
      "type": "web",
      "url": "https://www.shodan.io",
      "category": "OSINT",
      "tags": ["资产", "暴露面"],
      "notes": "需提前注册账号\nAPI Key 可在个人中心获取"
    }
  ]
}
```

## 5. 工具类型定义

| 类型 | type 值 | 必填字段 | 启动方式 |
|------|---------|----------|----------|
| Windows EXE | `exe` | `path` | `os.StartProcess` 直接执行 |
| WSL 命令行 | `wsl_cli` | `command` | `wsl -e kali-linux <command>` |
| Web 工具 | `web` | `url` | `cmd /c start <url>` 打开默认浏览器 |

## 6. UI 规范

### 布局
- 顶部：搜索栏（固定宽度，居中）
- 中部：响应式卡片网格（3~5 列自适应）
- 侧滑面板：笔记查看/编辑

### 卡片元素
- 首字母图标（工具类型区分色）
- 工具名称
- 分类标签
- 快捷操作按钮：▶ 启动 / 📝 笔记

### 主题色值
```css
--bg-primary: #0f1115;    /* 主背景 */
--bg-card: #181b21;       /* 卡片背景 */
--text-primary: #e6e9ef;  /* 主文字 */
--accent-blue: #3b82f6;   /* 强调蓝 */
--accent-green: #10b981; /* 强调绿 */
```

### 交互
- 点击卡片 ▶ 按钮直接启动
- 点击 📝 弹出侧滑面板显示笔记
- 支持 `Ctrl+F` 聚焦搜索框
- 编辑模式下保存后自动刷新

## 7. 目录结构

```
PenTHub/
├── frontend/
│   ├── index.html
│   ├── main.js
│   └── styles.css
├── backend/
│   ├── main.go
│   ├── models.go
│   ├── config.go
│   └── launcher.go
└── build/
```

## 8. Wails 绑定接口

| 函数 | 参数 | 返回 | 说明 |
|------|------|------|------|
| `GetAllTools` | - | `[]Tool` | 获取所有工具 |
| `AddTool` | `Tool` | `error` | 添加新工具 |
| `UpdateTool` | `Tool` | `error` | 更新工具 |
| `DeleteTool` | `id string` | `error` | 删除工具 |
| `LaunchTool` | `id string` | `error` | 启动指定工具 |
| `SearchTools` | `query string` | `[]Tool` | 搜索工具 |

## 9. 非功能性需求

- 完全离线运行，无网络请求
- 内存占用 < 80MB，启动时间 < 1.5s
- 单文件 `.exe` 发布，绿色免安装
- 异常处理：工具路径不存在/WSL未运行时，Toast 提示不崩溃

## 10. 迭代规划

- **v1.0 (当前)**: JSON管理 + 卡片UI + 三类启动 + 笔记 + 暗色主题
