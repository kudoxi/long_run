# 高级配置

## 多Agent协作模式

除了基本的初始化Agent和编码Agent，可以引入更多专业化Agent：

### Agent类型

| Agent类型 | 职责 | 触发时机 |
|----------|------|---------|
| 初始化Agent | 创建项目环境、拆解功能 | 项目首次启动 |
| 编码Agent | 实现功能代码 | 每个开发会话 |
| 测试Agent | 端到端测试验证 | 功能完成后 |
| 代码审查Agent | 代码质量检查 | 功能完成后 |
| 文档Agent | 更新文档 | 里程碑完成后 |
| 部署Agent | CI/CD和部署 | 版本发布时 |

### 协作流程

```
初始化Agent
     ↓
编码Agent → 测试Agent → 代码审查Agent
     ↑           ↓            ↓
     └──── 修复bug ←─────── 发现问题
                    ↓
              文档Agent
                    ↓
              部署Agent
```

## 功能优先级策略

### 自动优先级计算

```javascript
function calculatePriority(feature) {
  let score = 0;
  
  // 依赖关系权重
  score += countDependents(feature) * 10;
  
  // 分类权重
  const categoryWeights = {
    'setup': 100,
    'core': 80,
    'auth': 70,
    'ui': 50,
    'api': 60,
    'integration': 40,
    'optimization': 20
  };
  score += categoryWeights[feature.category] || 30;
  
  // 用户标记的优先级
  const priorityMultiplier = {
    'critical': 3,
    'high': 2,
    'medium': 1,
    'low': 0.5
  };
  score *= priorityMultiplier[feature.priority] || 1;
  
  return score;
}
```

### 依赖图生成

```bash
# 使用脚本分析依赖关系
node scripts/analyze-dependencies.mjs

# 输出依赖图
# .agent/dependency-graph.png
```

## 持续集成

### GitHub Actions配置

```yaml
# .github/workflows/agent-ci.yml
name: Agent CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm test
      - run: npm run test:e2e
      
  code-quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - run: npm run lint
      - run: npm run typecheck
      
  update-progress:
    runs-on: ubuntu-latest
    if: success()
    steps:
      - uses: actions/checkout@v3
      - name: Update progress badge
        run: |
          node scripts/update-badge.mjs
```

## 环境变量配置

```bash
# .agent/config.env

# Agent行为配置
AGENT_MAX_FEATURES_PER_SESSION=1
AGENT_AUTO_TEST=true
AGENT_AUTO_COMMIT=true

# 测试配置
TEST_HEADLESS=true
TEST_TIMEOUT=30000

# 通知配置（可选）
NOTIFY_ON_COMPLETION=true
NOTIFY_WEBHOOK_URL=https://...

# 语言模型配置（如果支持切换）
MODEL_PRIMARY=claude-3-opus
MODEL_FALLBACK=claude-3-sonnet
```

## 会话恢复策略

### 断点续传

```javascript
// 保存会话状态
function saveCheckpoint(state) {
  const checkpoint = {
    timestamp: Date.now(),
    currentFeature: state.currentFeature,
    completedSteps: state.completedSteps,
    pendingTests: state.pendingTests,
    notes: state.notes
  };
  
  fs.writeFileSync(
    '.agent/checkpoint.json',
    JSON.stringify(checkpoint, null, 2)
  );
}

// 恢复会话
function loadCheckpoint() {
  const checkpoint = JSON.parse(
    fs.readFileSync('.agent/checkpoint.json')
  );
  
  console.log(`上次会话在 ${checkpoint.timestamp} 中断`);
  console.log(`当前功能: ${checkpoint.currentFeature}`);
  console.log(`已完成步骤: ${checkpoint.completedSteps.join(', ')}`);
  
  return checkpoint;
}
```

## 质量门禁

### 功能完成检查清单

```markdown
## 功能完成检查清单

### 代码质量
- [ ] 代码符合项目风格指南
- [ ] 无lint错误
- [ ] 无类型错误（TypeScript）
- [ ] 无console.log调试代码

### 测试
- [ ] 单元测试覆盖核心逻辑
- [ ] 集成测试覆盖组件交互
- [ ] 端到端测试覆盖用户流程
- [ ] 所有测试通过

### 文档
- [ ] 函数/类有适当注释
- [ ] README更新（如需要）
- [ ] API文档更新（如需要）

### Git
- [ ] 提交信息格式正确
- [ ] 不包含无关文件
- [ ] 变更历史清晰
```

## 性能监控

### Agent效率指标

```javascript
// .agent/metrics.json
{
  "sessions": 15,
  "featuresCompleted": 23,
  "featuresInProgress": 1,
  "averageTimePerFeature": "45min",
  "testPassRate": 0.94,
  "bugReopenRate": 0.08,
  "contextWindowUsage": {
    "average": "78%",
    "max": "95%"
  }
}
```

## 故障恢复

### 常见问题处理

| 问题 | 自动恢复方案 |
|-----|------------|
| 开发服务器启动失败 | 检查端口占用，尝试备用端口 |
| 测试数据库连接失败 | 重启数据库容器，等待健康检查 |
| Git冲突 | 自动rebase，失败则通知用户 |
| 依赖安装失败 | 清除node_modules重试 |

### 回滚机制

```bash
# 回滚到上一个稳定状态
./scripts/rollback.sh

# 这会：
# 1. git reset --hard 到上一个完成的提交
# 2. 恢复 feature_list.json 到对应状态
# 3. 更新 progress.md 记录回滚原因
```
