# 🚀 Tilince 的技术博客

基于 [Docusaurus](https://docusaurus.io/) 构建的现代化技术博客，集成了自动化多平台发布系统，可以将博客文章自动同步到掘金、知乎、博客园等第三方平台。

## ✨ 特性

### 📝 博客功能
- 🎨 **现代化设计**: 基于 Docusaurus 的响应式设计
- 📱 **移动端友好**: 完美适配各种设备
- 🔍 **全文搜索**: 内置搜索功能
- 🌙 **暗色模式**: 支持明暗主题切换
- 📊 **SEO 优化**: 自动生成 sitemap 和 meta 标签

### 🔄 多平台发布
- 🎯 **多平台支持**: 支持掘金、博客园，知乎半自动化
- 🤖 **自动化发布**: 集成 GitHub Actions，推送代码即可自动发布
- 📝 **智能解析**: 自动解析 Markdown front matter 和内容
- 🔄 **智能更新**: 有则更新、无则新增的发布逻辑
- 📄 **Markdown 专用**: 只处理 `.md` 文件，忽略 `.mdx` 文件
- 🏷️ **分类支持**: 支持文章分类，自动映射到各平台分类
- 📊 **发布跟踪**: 记录发布状态，支持北京时间显示

## 🚀 快速开始

### 1. 安装依赖

```bash
# 使用 yarn（推荐）
yarn install

# 或使用 npm
npm install
```

### 2. 本地开发

```bash
# 启动开发服务器
yarn start

# 或使用 npm
npm run start
```

这个命令会启动本地开发服务器并自动打开浏览器。大多数更改会实时反映，无需重启服务器。

### 3. 构建网站

```bash
# 构建生产版本
yarn build

# 或使用 npm
npm run build
```

这个命令会在 `build` 目录中生成静态内容，可以部署到任何静态内容托管服务。

### 4. 部署网站

#### 使用 SSH 部署到 GitHub Pages:

```bash
USE_SSH=true yarn deploy
```

#### 不使用 SSH:

```bash
GIT_USER=<Your GitHub username> yarn deploy
```

如果你使用 GitHub Pages 托管，这个命令会方便地构建网站并推送到 `gh-pages` 分支。

## 🌐 多平台发布功能

### 🎯 支持的平台

| 平台 | 状态 | API 类型 | 认证方式 | 新增 | 更新 | 说明 |
|------|------|----------|----------|------|------|------|
| **掘金** | ✅ 完全支持 | 非官方 API | Cookie | ✅ | ⚠️ | 新增支持，更新需手动 |
| **博客园** | ✅ 完全支持 | MetaWeblog API | 访问令牌 | ✅ | ✅ | 完整的增删改查支持 ([API文档](https://rpc.cnblogs.com/metaweblog/tilince)) |
| **知乎** | ⚠️ 半自动化 | 无 | - | ❌ | ❌ | 生成格式化内容，手动复制 |
| **CSDN** | ❌ 不支持 | 无 | - | ❌ | ❌ | 建议手动发布 |

### 🔧 配置多平台发布

#### 1. 环境变量配置

```bash
# 复制环境变量模板
cp .env.example .env

# 编辑 .env 文件填入认证信息
vim .env
```

需要配置的环境变量：
- `JUEJIN_COOKIE`: 掘金登录 Cookie
- `CNBLOGS_BLOG_NAME`: 博客园博客名称
- `CNBLOGS_USERNAME`: 博客园用户名
- `CNBLOGS_ACCESS_TOKEN`: 博客园访问令牌

#### 2. 获取认证信息

**掘金 Cookie 获取方法：**
1. 登录 [掘金网站](https://juejin.cn)
2. 打开浏览器开发者工具 (F12)
3. 切换到 Network 标签
4. 刷新页面，找到任意请求
5. 复制 Request Headers 中的 Cookie 值

**博客园访问令牌获取方法：**
1. 访问：https://i.cnblogs.com/settings#enableServiceAccess
2. 勾选 "启用MetaWeblog API"
3. 生成并复制 "访问令牌"
4. 📖 参考官方 API 文档：https://rpc.cnblogs.com/metaweblog/tilince

#### 3. GitHub Secrets 配置

在 GitHub 仓库设置中添加以下 Secrets：
- `JUEJIN_COOKIE`
- `CNBLOGS_BLOG_NAME`
- `CNBLOGS_USERNAME`
- `CNBLOGS_ACCESS_TOKEN`

### 📝 使用多平台发布

#### 基本发布命令

```bash
# 发布到默认平台（博客园）
npm run publish:multi

# 发布到所有平台
npm run publish:multi all

# 发布到指定平台
npm run publish:multi juejin
npm run publish:multi cnblogs

# 发布指定文章
npm run publish:multi blog/my-post.md
npm run publish:multi blog/my-post.md all
npm run publish:multi blog/my-post.md juejin cnblogs
```

#### 测试和管理命令

```bash
# 测试平台连接
npm run publish:test

# 查看发布报告
npm run publish:report

# 测试更新逻辑
npm run publish:test:update

# 查看发布记录
npm run publish:records:show

# 重置发布记录
npm run publish:records:reset

# 清理无效记录
npm run publish:records:clean

# 查看记录管理帮助
npm run publish:records
```

### ⚠️ 发布记录同步重要说明

#### 📋 本地发布记录

系统会在项目根目录维护一个 `.published-articles.json` 文件来记录文章的发布状态，包括：
- 文章是否已发布到各个平台
- 平台上的文章ID（用于更新操作）
- 发布时间和最后更新时间（北京时间）

#### 💡 状态不一致问题

**重要提醒**：本地记录可能与平台实际状态不一致，因为：

1. **用户手动操作**：你可能直接在博客园、掘金等平台后台手动：
   - 删除已发布的文章
   - 修改文章内容
   - 创建新文章

2. **平台限制**：某些平台可能因为审核、违规等原因删除或隐藏文章

3. **API 限制**：部分平台的 API 功能有限，无法完全同步状态

#### 🔧 处理方法

当发现本地记录与平台实际状态不一致时：

**方法一：重置本地记录（推荐）**
```bash
# 删除本地发布记录，重新开始
npm run publish:records:reset

# 重新发布时会创建新的记录
npm run publish:multi
```

**方法二：手动编辑记录文件**
```bash
# 编辑发布记录文件
vim .published-articles.json

# 删除不准确的记录或修正文章ID
```

**方法三：使用记录管理工具**
```bash
# 查看当前发布记录
npm run publish:records:show

# 重置所有发布记录
npm run publish:records:reset

# 清理无效记录（文章文件不存在）
npm run publish:records:clean
```

#### 📌 最佳实践

- **以平台实际状态为准**：发生冲突时，请以各平台上的实际文章状态为准
- **定期检查**：建议定期检查各平台的文章状态，确保同步正确
- **备份记录**：重要的发布记录可以手动备份 `.published-articles.json` 文件

### 📄 文章格式要求

#### Front Matter 配置

```yaml
---
title: 我的新文章
tags: [javascript, react]
categories: [frontend]  # 可选：文章分类
category: frontend      # 可选：单个分类（与 categories 二选一）
authors: [tilince]      # 可选：作者信息
slug: my-new-article    # 可选：自定义 URL
---
```

#### 支持的分类

- `frontend` → 前端开发
- `backend` → 后端开发
- `android` → Android 开发
- `ios` → iOS 开发
- `ai` → 人工智能
- `devops` → 开发工具
- `code` → 代码人生

#### 注意事项

- 只处理 `.md` 文件，忽略 `.mdx` 文件
- 图片建议使用绝对路径或外部图床
- 博客园使用 HTML 格式，掘金使用 Markdown 格式
- 系统会自动转换 Markdown 到 HTML（博客园需要）

## 🛠️ 开发指南

### 📁 项目结构

```
├── .github/workflows/
│   └── deploy.yml                    # GitHub Actions 工作流
├── scripts/
│   ├── multi-platform-publisher.js  # 主发布脚本
│   ├── test-publisher.js            # 测试脚本
│   ├── test-update-logic.js          # 更新逻辑测试
│   ├── manage-records.js             # 发布记录管理工具
│   └── platforms/                    # 平台适配器
│       ├── juejin.js                 # 掘金适配器
│       ├── cnblogs.js                # 博客园适配器
│       └── zhihu.js                  # 知乎适配器
├── blog/                             # 博客文章目录
├── docs/                             # 文档目录
├── src/                              # 源代码目录
├── static/                           # 静态资源目录
├── .env.example                      # 环境变量模板
├── .published-articles.json          # 发布记录（自动生成）
└── docusaurus.config.js              # Docusaurus 配置
```

### 🔧 本地开发

#### 环境要求

- Node.js 18+
- npm 或 yarn
- Git

#### 开发流程

```bash
# 1. 克隆仓库
git clone https://github.com/tilince/tilince.github.io.git
cd tilince.github.io

# 2. 安装依赖
yarn install

# 3. 配置环境变量（可选，仅多平台发布需要）
cp .env.example .env
vim .env

# 4. 启动开发服务器
yarn start

# 5. 创建新文章
# 在 blog/ 目录下创建 YYYY-MM-DD-title.md 文件

# 6. 测试多平台发布（可选）
npm run publish:test

# 7. 构建和部署
yarn build
yarn deploy
```

#### 添加新平台适配器

1. 在 `scripts/platforms/` 目录下创建新的适配器文件
2. 实现 `publish()` 和 `update()` 方法
3. 在 `multi-platform-publisher.js` 中注册新平台
4. 更新文档和测试

### 🧪 测试

#### 本地测试

```bash
# 测试平台连接
npm run publish:test

# 测试本地环境
npm run publish:test:local

# 测试更新逻辑
npm run publish:test:update
```

#### 调试技巧

```bash
# 查看详细日志
DEBUG=* npm run publish:multi

# 测试单个平台
npm run publish:multi blog/test.md cnblogs

# 查看发布记录
npm run publish:records:show
```

## 🐛 故障排除

### 常见问题

#### 1. Cookie 过期
**问题**: 掘金发布失败，提示认证错误
**解决**: 重新获取掘金 Cookie 并更新环境变量

#### 2. 博客园连接失败
**问题**: 博客园 API 调用失败
**解决**:
- 检查是否开启了 MetaWeblog API
- 确认访问令牌是否正确
- 检查博客名称是否正确
- 📖 参考官方 API 文档：https://rpc.cnblogs.com/metaweblog/tilince

#### 3. 文章发布失败
**问题**: GitHub Actions 中发布失败
**解决**:
- 查看 GitHub Actions 日志
- 检查 GitHub Secrets 配置
- 确认文章格式是否正确

#### 4. 发布记录不一致
**问题**: 本地记录与平台状态不匹配
**解决**:
```bash
# 重置发布记录
npm run publish:records:reset

# 或清理无效记录
npm run publish:records:clean
```

#### 5. 图片显示问题
**问题**: 发布后图片无法显示
**解决**:
- 使用绝对路径：`https://tilince.github.io/img/example.png`
- 或使用外部图床服务

### 调试命令

```bash
# 查看系统状态
npm run publish:report

# 测试平台连接
npm run publish:test

# 查看发布记录
npm run publish:records:show

# 重置所有记录
npm run publish:records:reset
```

### 获取帮助

- 📖 查看详细文档：`docs/` 目录
- 🐛 报告问题：[GitHub Issues](https://github.com/tilince/tilince.github.io/issues)
- 💬 讨论交流：[GitHub Discussions](https://github.com/tilince/tilince.github.io/discussions)

## 🤝 贡献指南

欢迎贡献代码、报告问题或提出建议！

### 贡献方式

1. **报告问题**: 在 [Issues](https://github.com/tilince/tilince.github.io/issues) 中报告 bug 或提出功能请求
2. **提交代码**: Fork 仓库，创建分支，提交 Pull Request
3. **改进文档**: 帮助完善文档和示例
4. **分享经验**: 在 [Discussions](https://github.com/tilince/tilince.github.io/discussions) 中分享使用经验

### 开发贡献

```bash
# 1. Fork 并克隆仓库
git clone https://github.com/your-username/tilince.github.io.git

# 2. 创建功能分支
git checkout -b feature/new-platform-support

# 3. 进行开发
# ... 编写代码 ...

# 4. 测试更改
npm run publish:test

# 5. 提交更改
git add .
git commit -m "feat: add new platform support"

# 6. 推送分支
git push origin feature/new-platform-support

# 7. 创建 Pull Request
```

### 代码规范

- 使用 ESLint 和 Prettier 格式化代码
- 编写清晰的提交信息
- 添加必要的测试和文档
- 遵循现有的代码风格

## 📊 系统架构

```
GitHub 仓库 (Docusaurus)
├── 推送到 master 分支
├── 触发 GitHub Actions
├── 构建 Docusaurus 网站
├── 多平台发布系统
│   ├── 解析博客文章 (.md 文件)
│   ├── 转换内容格式 (Markdown → HTML)
│   ├── 调用平台 API
│   │   ├── 掘金 (非官方 API)
│   │   ├── 博客园 (MetaWeblog API)
│   │   └── 知乎 (半自动化)
│   ├── 智能发布逻辑 (新增/更新)
│   └── 记录发布状态 (北京时间)
├── 部署到 GitHub Pages
└── 同步到 Vercel (可选)
```

## 📝 更新日志

### 最新功能

- ✅ **智能更新逻辑**: 有则更新、无则新增
- ✅ **北京时间支持**: 发布记录使用北京时间
- ✅ **记录管理工具**: 完整的发布记录管理功能
- ✅ **分类支持**: 支持文章分类映射
- ✅ **Markdown 转 HTML**: 自动转换格式适配不同平台

### 技术栈

- **前端**: Docusaurus, React, TypeScript
- **发布系统**: Node.js, JavaScript
- **API 集成**: MetaWeblog API, 非官方 REST API
- **CI/CD**: GitHub Actions
- **部署**: GitHub Pages, Vercel

## 📄 许可证

本项目采用 [MIT 许可证](LICENSE)。

## 🙏 致谢

- [Docusaurus](https://docusaurus.io/) - 优秀的静态网站生成器
- [掘金](https://juejin.cn/) - 技术社区平台
- [博客园](https://www.cnblogs.com/) - 开发者社区
- 所有贡献者和用户的支持

---

⭐ 如果这个项目对你有帮助，请给个 Star 支持一下！

📧 联系方式：[tilince@example.com](mailto:tilince@example.com)

🌐 博客地址：[https://tilince.github.io](https://tilince.github.io)
