#!/usr/bin/env node

/**
 * 多平台博客发布工具
 * 支持将 Docusaurus 博客文章自动发布到多个平台
 */

// 尝试加载 .env 文件（如果存在）
try {
  require('dotenv').config();
} catch (error) {
  // dotenv 不存在时忽略错误
}

const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const MarkdownIt = require('markdown-it');

class MultiPlatformPublisher {
  constructor() {
    this.blogDir = path.join(process.cwd(), 'blog');
    this.publishedFile = path.join(process.cwd(), '.published-articles.json');
    this.platforms = {
      juejin: require('./platforms/juejin'),
      zhihu: require('./platforms/zhihu'),
      cnblogs: require('./platforms/cnblogs')
    };
  }

  /**
   * 解析博客文章
   */
  parseArticle(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    const { data: frontMatter, content: markdown } = matter(content);
    
    // 提取摘要（truncate 之前的内容）
    const truncateIndex = markdown.indexOf('<!-- truncate -->');
    const summary = truncateIndex > -1 ? 
      markdown.substring(0, truncateIndex).trim() : 
      markdown.substring(0, 200) + '...';

    // 转换 Markdown 为 HTML（用于需要 HTML 格式的平台，如博客园）
    const md = new MarkdownIt();
    const htmlContent = md.render(markdown);

    return {
      filePath,
      fileName: path.basename(filePath),
      frontMatter,
      markdown,           // 原始 Markdown 内容
      htmlContent,        // HTML 格式内容
      summary,
      fullContent: markdown  // 保持向后兼容
    };
  }



  /**
   * 获取已发布文章记录
   */
  getPublishedArticles() {
    if (!fs.existsSync(this.publishedFile)) {
      return {};
    }
    return JSON.parse(fs.readFileSync(this.publishedFile, 'utf8'));
  }

  /**
   * 获取北京时间字符串
   */
  getBeijingTime() {
    const now = new Date();
    // 转换为北京时间（UTC+8）
    const beijingTime = new Date(now.getTime() + (8 * 60 * 60 * 1000));
    return beijingTime.toISOString().replace('T', ' ').replace(/\.\d{3}Z$/, '');
  }

  /**
   * 保存发布记录
   */
  savePublishedRecord(fileName, platform, result, isUpdate = false) {
    const published = this.getPublishedArticles();
    if (!published[fileName]) {
      published[fileName] = {};
    }

    const record = {
      ...result,
      published: true,
      isUpdate: isUpdate,
      lastUpdatedAt: this.getBeijingTime()
    };

    // 如果是首次发布，记录发布时间
    if (!isUpdate) {
      record.publishedAt = this.getBeijingTime();
    } else {
      // 保留原始发布时间
      record.publishedAt = published[fileName][platform]?.publishedAt || this.getBeijingTime();
    }

    published[fileName][platform] = record;
    fs.writeFileSync(this.publishedFile, JSON.stringify(published, null, 2));
  }

  /**
   * 检查文章是否已发布到指定平台
   */
  isPublished(fileName, platform) {
    const published = this.getPublishedArticles();
    return published[fileName] && published[fileName][platform] && published[fileName][platform].published;
  }

  /**
   * 获取已发布文章的ID
   */
  getPublishedArticleId(fileName, platform) {
    const published = this.getPublishedArticles();
    if (published[fileName] && published[fileName][platform]) {
      return published[fileName][platform].articleId || published[fileName][platform].postId;
    }
    return null;
  }

  /**
   * 发布文章到指定平台
   */
  async publishToPlatform(article, platformName) {
    const platform = this.platforms[platformName];
    if (!platform) {
      throw new Error(`不支持的平台: ${platformName}`);
    }

    // 检查是否已发布
    const isAlreadyPublished = this.isPublished(article.fileName, platformName);
    const existingArticleId = this.getPublishedArticleId(article.fileName, platformName);

    if (isAlreadyPublished && existingArticleId) {
      console.log(`🔄 正在更新 ${platformName} 上的文章: ${article.frontMatter.title}`);
    } else {
      console.log(`📤 正在发布到 ${platformName}: ${article.frontMatter.title}`);
    }

    try {
      // 准备发布数据
      const publishData = {
        title: article.frontMatter.title,
        content: article.markdown,      // Markdown 格式（掘金等支持）
        htmlContent: article.htmlContent, // HTML 格式（博客园等需要）
        summary: article.summary,
        tags: article.frontMatter.tags || [],
        categories: article.frontMatter.categories || article.frontMatter.category ? [article.frontMatter.category] : [],
        slug: article.frontMatter.slug,
        articleId: existingArticleId    // 传递已存在的文章ID
      };

      let result;
      let isUpdate = false;

      // 判断是新增还是更新
      if (isAlreadyPublished && existingArticleId && platform.update) {
        // 使用更新接口
        result = await platform.update(publishData);
        isUpdate = true;
        console.log(`✅ 成功更新 ${platformName} 上的文章`);
      } else {
        // 使用新增接口
        result = await platform.publish(publishData);
        console.log(`✅ 成功发布到 ${platformName}`);
      }

      // 保存发布记录
      this.savePublishedRecord(article.fileName, platformName, result, isUpdate);

      return result;
    } catch (error) {
      console.error(`❌ ${isAlreadyPublished ? '更新' : '发布'}到 ${platformName} 失败:`, error.message);
      throw error;
    }
  }

  /**
   * 解析平台参数
   */
  parsePlatforms(platforms) {
    // 如果没有传入平台，默认博客园
    if (!platforms || platforms.length === 0) {
      return ['cnblogs'];
    }

    // 如果传入 'all'，返回所有支持的平台
    if (platforms.includes('all')) {
      return ['juejin', 'cnblogs'];
    }

    // 否则返回传入的平台列表
    return platforms;
  }

  /**
   * 发布单篇文章到指定平台
   */
  async publishArticle(filePath, platforms = []) {
    const targetPlatforms = this.parsePlatforms(platforms);
    const article = this.parseArticle(filePath);
    const results = {};

    console.log(`📝 准备发布文章: ${article.frontMatter.title}`);
    console.log(`🎯 目标平台: ${targetPlatforms.join(', ')}`);

    for (const platformName of targetPlatforms) {
      try {
        results[platformName] = await this.publishToPlatform(article, platformName);
      } catch (error) {
        results[platformName] = { error: error.message };
      }
    }

    return results;
  }

  /**
   * 发布所有文章
   */
  async publishAll(platforms = []) {
    const targetPlatforms = this.parsePlatforms(platforms);
    const blogFiles = fs.readdirSync(this.blogDir)
      .filter(file => file.endsWith('.md'))  // 只处理 .md 文件，忽略 .mdx
      .map(file => path.join(this.blogDir, file));

    console.log(`📚 发现 ${blogFiles.length} 篇 Markdown 文章`);
    console.log(`🎯 目标平台: ${targetPlatforms.join(', ')}`);
    console.log(`ℹ️  注意: 只发布 .md 文件，忽略 .mdx 文件`);

    for (const filePath of blogFiles) {
      console.log(`\n处理文章: ${path.basename(filePath)}`);
      await this.publishArticle(filePath, platforms);
    }
  }

  /**
   * 格式化时间显示
   */
  formatTime(timeString) {
    if (!timeString) return '未知';

    // 如果是北京时间格式（不含T和Z），直接返回
    if (timeString.includes(' ') && !timeString.includes('T')) {
      return timeString + ' (北京时间)';
    }

    // 如果是 ISO 格式，转换为北京时间
    try {
      const date = new Date(timeString);
      const beijingTime = new Date(date.getTime() + (8 * 60 * 60 * 1000));
      return beijingTime.toISOString().replace('T', ' ').replace(/\.\d{3}Z$/, '') + ' (北京时间)';
    } catch (error) {
      return timeString;
    }
  }

  /**
   * 生成发布报告
   */
  generateReport() {
    const published = this.getPublishedArticles();
    const report = {
      totalArticles: Object.keys(published).length,
      platforms: {},
      articles: {}
    };

    // 统计各平台发布数量并格式化时间
    Object.entries(published).forEach(([fileName, platforms]) => {
      report.articles[fileName] = {};

      Object.entries(platforms).forEach(([platform, data]) => {
        if (!report.platforms[platform]) {
          report.platforms[platform] = 0;
        }
        report.platforms[platform]++;

        // 格式化时间显示
        report.articles[fileName][platform] = {
          ...data,
          publishedAt: this.formatTime(data.publishedAt),
          lastUpdatedAt: this.formatTime(data.lastUpdatedAt)
        };
      });
    });

    return report;
  }
}

// 命令行接口
if (require.main === module) {
  const publisher = new MultiPlatformPublisher();
  const args = process.argv.slice(2);
  const command = args[0];

  (async () => {
    try {
      switch (command) {
        case 'publish':
          const filePath = args[1];
          const platforms = args.slice(2);
          if (filePath) {
            await publisher.publishArticle(filePath, platforms);
          } else {
            await publisher.publishAll(platforms);
          }
          break;
        
        case 'report':
          const report = publisher.generateReport();
          console.log('\n📊 发布报告:');
          console.log(JSON.stringify(report, null, 2));
          break;
        
        default:
          console.log(`
使用方法:
  node scripts/multi-platform-publisher.js publish [文件路径] [平台...]
  node scripts/multi-platform-publisher.js report

平台参数说明:
  - 不传平台: 默认发布到博客园
  - all: 发布到所有支持的平台
  - 具体平台名: juejin, cnblogs, zhihu

示例:
  # 发布所有文章到博客园（默认）
  node scripts/multi-platform-publisher.js publish

  # 发布指定文章到博客园（默认）
  node scripts/multi-platform-publisher.js publish blog/2019-05-28-first-blog-post.md

  # 发布到所有平台
  node scripts/multi-platform-publisher.js publish all
  node scripts/multi-platform-publisher.js publish blog/2019-05-28-first-blog-post.md all

  # 发布到指定平台
  node scripts/multi-platform-publisher.js publish blog/2019-05-28-first-blog-post.md juejin
  node scripts/multi-platform-publisher.js publish blog/2019-05-28-first-blog-post.md juejin cnblogs

  # 查看发布报告
  node scripts/multi-platform-publisher.js report
          `);
      }
    } catch (error) {
      console.error('❌ 执行失败:', error.message);
      process.exit(1);
    }
  })();
}

module.exports = MultiPlatformPublisher;
