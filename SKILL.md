---
name: long-running-coder
description: 超长自动编程Agent系统，支持跨多个上下文窗口的复杂项目开发。当用户需要：(1) 构建大型/复杂软件项目 (2) 自动化长时间编程任务 (3) 需要Agent在多个会话间持续工作 (4) 构建Web应用、API服务等完整项目时触发。基于Anthropic长期运行Agent最佳实践。
---

# 超长自动编程Agent

解决AI Agent在多个上下文窗口间协作编程的核心问题：记忆断裂、过早声明完成、一次性尝试过多。

## 核心架构

采用**双Agent模式**：

### 1. 初始化Agent（首次运行）

创建项目基础环境：
```
project/
├── .agent/
│   ├── feature_list.json    # 功能清单（所有功能及状态）
│   ├── progress.md          # 进度日志
│   └── init.sh              # 启动脚本
├── src/                     # 源代码
└── README.md
```

### 2. 编码Agent（后续会话）

每次会话只做**增量进展**：
1. 读取进度文件和git历史
2. 选择一个未完成功能
3. 实现并测试
4. 提交git + 更新进度文件

## 工作流程

### 启动新项目

```bash
# 使用初始化模板
node {baseDir}/scripts/init-project.mjs "<项目描述>" --path <目标目录>
```

这会创建：
- `feature_list.json` - 从需求拆解的功能清单
- `progress.md` - 空的进度文件
- `init.sh` - 项目启动脚本
- git仓库和初始提交

### 继续开发

每次新会话开始时：

```bash
# 1. 查看当前位置
pwd

# 2. 获取进度
cat .agent/progress.md

# 3. 查看功能列表
cat .agent/feature_list.json

# 4. 查看git历史
git log --oneline -10

# 5. 启动开发环境
./.agent/init.sh
```

## 功能列表格式

使用JSON格式（模型更不容易错误修改）：

```json
{
  "features": [
    {
      "id": "F001",
      "category": "core",
      "description": "用户可以创建新聊天",
      "steps": [
        "点击新建聊天按钮",
        "验证新对话被创建",
        "确认聊天区显示欢迎状态"
      ],
      "priority": "high",
      "status": "pending"
    }
  ]
}
```

状态值：`pending` | `in_progress` | `testing` | `completed`

## 进度文件格式

```markdown
# 开发进度

## 2024-01-15 Session 1
- 完成功能 F001: 用户创建新聊天
- 提交: abc123 "feat: add new chat functionality"
- 测试: 通过端到端测试
- 下一步: F002 发送消息功能

## 当前状态
- 已完成: 3个功能
- 进行中: F004
- 待处理: 15个功能
```

## 关键原则

### 增量进展
- **每次只做一个功能** - 不要一次性尝试多个
- **保持代码可运行** - 每次提交后代码都应能正常运行
- **清晰记录** - 让下一个会话能快速理解状态

### 避免过早完成
- 功能必须经过**端到端测试**才能标记完成
- 不要删除或修改测试用例
- 只有测试通过才能改 `status: completed`

### 保持环境整洁
- 每次会话结束前：
  1. 运行测试确保无回归
  2. git commit 提交变更
  3. 更新 progress.md
  4. 确保下一个会话可以立即开始工作

## 测试策略

### 端到端测试优先
对于Web应用，使用浏览器自动化工具：

```javascript
// 使用Puppeteer/Playwright测试
await page.goto('http://localhost:3000');
await page.click('#new-chat');
await expect(page.locator('.chat-area')).toBeVisible();
```

### 测试命令
```bash
# 运行所有测试
npm test

# 端到端测试
npm run test:e2e

# 类型检查
npm run typecheck
```

## 模板文件

- `assets/project-template/` - 项目模板结构
- `references/prompt-templates.md` - Agent提示词模板

## 使用示例

```
用户: 帮我构建一个类似Notion的笔记应用

Agent:
1. 运行 init-project.mjs 创建项目结构
2. 生成功能列表（200+功能点）
3. 开始第一个功能的实现
4. 每个功能完成后：测试→提交→更新进度
5. 上下文窗口满了？下一个会话继续
```

## 失败模式与解决方案

| 问题 | 解决方案 |
|-----|---------|
| Agent一次性做太多 | 强制单功能增量模式 |
| 过早声明完成 | 必须端到端测试通过 |
| 留下buggy代码 | 会话结束前运行测试 |
| 忘记进度 | progress.md + git历史 |

## 高级配置

参考 `references/advanced-config.md` 了解：
- 多Agent协作模式
- 自定义功能优先级
- 持续集成集成
