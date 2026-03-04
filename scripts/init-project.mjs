#!/usr/bin/env node

/**
 * 初始化超长自动编程项目
 * 用法: node init-project.mjs "<项目描述>" --path <目标目录>
 */

import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// 解析参数
const args = process.argv.slice(2);
let projectDesc = '';
let targetPath = process.cwd();

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--path' && args[i + 1]) {
    targetPath = args[i + 1];
    i++;
  } else if (!args[i].startsWith('--')) {
    projectDesc = args[i];
  }
}

if (!projectDesc) {
  console.error('用法: node init-project.mjs "<项目描述>" --path <目标目录>');
  console.error('示例: node init-project.mjs "构建一个类似Notion的笔记应用" --path ./my-notion');
  process.exit(1);
}

// 创建目录结构
const projectDir = path.resolve(targetPath);
const agentDir = path.join(projectDir, '.agent');

console.log(`📁 创建项目目录: ${projectDir}`);

// 创建目录
[projectDir, agentDir, path.join(projectDir, 'src')].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// 生成功能列表模板
const featureList = {
  project: projectDesc,
  created: new Date().toISOString(),
  features: [
    {
      id: 'F001',
      category: 'setup',
      description: '项目基础架构搭建',
      steps: [
        '初始化项目结构',
        '配置开发环境',
        '设置构建工具'
      ],
      priority: 'critical',
      status: 'pending'
    },
    {
      id: 'F002',
      category: 'core',
      description: '[根据项目描述自动生成的核心功能占位]',
      steps: [
        '待细化功能步骤'
      ],
      priority: 'high',
      status: 'pending'
    }
  ],
  stats: {
    total: 2,
    completed: 0,
    inProgress: 0,
    pending: 2
  }
};

fs.writeFileSync(
  path.join(agentDir, 'feature_list.json'),
  JSON.stringify(featureList, null, 2)
);

// 生成进度文件
const progressContent = `# 开发进度

## 项目信息
- **项目**: ${projectDesc}
- **创建时间**: ${new Date().toLocaleDateString('zh-CN')}
- **创建会话**: Session 1

## 当前进度

### 已完成功能
（暂无）

### 进行中
（暂无）

### 待处理
- F001: 项目基础架构搭建
- F002: 核心功能开发

## 会话日志

### Session 1 - ${new Date().toLocaleDateString('zh-CN')}
- 🎯 项目初始化完成
- 📋 功能列表已创建
- 下一步: 开始 F001 项目基础架构搭建
`;

fs.writeFileSync(path.join(agentDir, 'progress.md'), progressContent);

// 生成启动脚本
const initScript = `#!/bin/bash
# 项目启动脚本
# 此脚本用于启动开发环境

echo "🚀 启动开发环境..."

# 检查依赖
if [ ! -d "node_modules" ]; then
    echo "📦 安装依赖..."
    npm install
fi

# 启动开发服务器
echo "🌐 启动开发服务器..."
npm run dev
`;

fs.writeFileSync(path.join(agentDir, 'init.sh'), initScript);
fs.chmodSync(path.join(agentDir, 'init.sh'), '755');

// 生成README
const readmeContent = `# ${projectDesc}

## 项目结构

\`\`\`
.
├── .agent/              # Agent工作目录
│   ├── feature_list.json # 功能清单
│   ├── progress.md       # 进度日志
│   └── init.sh           # 启动脚本
├── src/                  # 源代码
└── README.md
\`\`\`

## 开发指南

### 开始新会话时

1. 查看进度: \`cat .agent/progress.md\`
2. 查看功能: \`cat .agent/feature_list.json\`
3. 查看历史: \`git log --oneline -10\`
4. 启动环境: \`./.agent/init.sh\`

### 完成功能后

1. 运行测试: \`npm test\`
2. 提交代码: \`git add . && git commit -m "feat: 功能描述"\`
3. 更新进度: 编辑 \`.agent/progress.md\`
4. 更新状态: 修改 \`.agent/feature_list.json\` 中的 status

## Agent协作

此项目使用超长自动编程Agent系统，支持跨多个上下文窗口持续开发。

每次会话请遵循增量开发原则：
- 一次只做一个功能
- 确保代码可运行
- 清晰记录进度
`;

fs.writeFileSync(path.join(projectDir, 'README.md'), readmeContent);

// 生成package.json模板
const packageJson = {
  name: path.basename(projectDir).toLowerCase().replace(/[^a-z0-9]/g, '-'),
  version: '0.1.0',
  description: projectDesc,
  scripts: {
    dev: 'echo "请配置开发命令"',
    test: 'echo "请配置测试命令"',
    build: 'echo "请配置构建命令"'
  },
  keywords: [],
  author: '',
  license: 'MIT'
};

fs.writeFileSync(
  path.join(projectDir, 'package.json'),
  JSON.stringify(packageJson, null, 2)
);

// 初始化git仓库
try {
  execSync('git init', { cwd: projectDir, stdio: 'pipe' });
  execSync('git add .', { cwd: projectDir, stdio: 'pipe' });
  execSync('git commit -m "chore: 项目初始化 - Agent系统就绪"', { cwd: projectDir, stdio: 'pipe' });
  console.log('✅ Git仓库初始化完成');
} catch (e) {
  console.log('⚠️  Git初始化跳过（请确保已安装git）');
}

console.log(`
✅ 项目初始化完成！

📁 项目目录: ${projectDir}

📋 下一步:
   1. cd ${projectDir}
   2. cat .agent/feature_list.json  # 查看功能列表
   3. cat .agent/progress.md        # 查看进度
   4. 开始开发第一个功能

💡 Agent协作提示:
   - 每次会话开始时读取 .agent/progress.md 和 git历史
   - 每次只实现一个功能
   - 完成后更新进度文件并提交git
`);
