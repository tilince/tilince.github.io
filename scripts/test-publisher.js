#!/usr/bin/env node

/**
 * 多平台发布系统测试脚本
 */

// 尝试加载 .env 文件（如果存在）
try {
  require('dotenv').config();
} catch (error) {
  // dotenv 不存在时忽略错误
}

const MultiPlatformPublisher = require('./multi-platform-publisher');

async function runTests() {
  console.log('🧪 开始测试多平台发布系统...\n');
  
  const publisher = new MultiPlatformPublisher();
  
  // 测试 1: 检查博客文件
  console.log('📁 测试 1: 检查博客文件');
  try {
    const fs = require('fs');
    const blogFiles = fs.readdirSync(publisher.blogDir)
      .filter(file => file.endsWith('.md'));  // 只检查 .md 文件

    console.log(`✅ 找到 ${blogFiles.length} 篇 Markdown 博客文章`);
    console.log(`ℹ️  注意: 只处理 .md 文件，忽略 .mdx 文件`);
    blogFiles.forEach(file => console.log(`   - ${file}`));
  } catch (error) {
    console.error(`❌ 博客目录检查失败: ${error.message}`);
  }
  
  console.log('\n');
  
  // 测试 2: 解析文章
  console.log('📄 测试 2: 解析文章内容');
  try {
    const fs = require('fs');
    const path = require('path');
    const testFile = path.join(publisher.blogDir, '2019-05-28-first-blog-post.md');
    
    if (fs.existsSync(testFile)) {
      const article = publisher.parseArticle(testFile);
      console.log('✅ 文章解析成功');
      console.log(`   标题: ${article.frontMatter.title}`);
      console.log(`   标签: ${JSON.stringify(article.frontMatter.tags)}`);
      console.log(`   摘要长度: ${article.summary.length} 字符`);
    } else {
      console.log('⚠️  测试文章不存在，跳过解析测试');
    }
  } catch (error) {
    console.error(`❌ 文章解析失败: ${error.message}`);
  }
  
  console.log('\n');
  
  // 测试 3: 平台连接测试
  console.log('🔗 测试 3: 平台连接测试');
  
  // 测试掘金连接
  console.log('测试掘金连接...');
  try {
    const juejin = require('./platforms/juejin');
    await juejin.test();
  } catch (error) {
    console.log(`⚠️  掘金连接测试跳过: ${error.message}`);
  }
  
  // 测试博客园连接
  console.log('测试博客园连接...');
  try {
    const cnblogs = require('./platforms/cnblogs');
    await cnblogs.test();
  } catch (error) {
    console.log(`⚠️  博客园连接测试跳过: ${error.message}`);
  }
  
  // 测试知乎
  console.log('测试知乎连接...');
  try {
    const zhihu = require('./platforms/zhihu');
    await zhihu.test();
  } catch (error) {
    console.log(`⚠️  知乎连接测试跳过: ${error.message}`);
  }
  
  console.log('\n');
  
  // 测试 4: 发布记录
  console.log('📊 测试 4: 发布记录功能');
  try {
    const published = publisher.getPublishedArticles();
    console.log('✅ 发布记录读取成功');
    console.log(`已记录 ${Object.keys(published).length} 篇文章的发布状态`);
    
    // 生成报告
    const report = publisher.generateReport();
    console.log('✅ 发布报告生成成功');
    console.log(`总文章数: ${report.totalArticles}`);
    console.log(`平台统计: ${JSON.stringify(report.platforms)}`);
  } catch (error) {
    console.error(`❌ 发布记录测试失败: ${error.message}`);
  }
  
  console.log('\n');
  
  // 测试总结
  console.log('🎉 测试完成！');
  console.log('\n📋 下一步操作建议:');
  console.log('1. 配置平台认证信息（Cookie、访问令牌等）');
  console.log('2. 运行平台连接测试确保配置正确');
  console.log('3. 尝试发布一篇测试文章');
  console.log('4. 检查 GitHub Actions 工作流配置');
  console.log('\n💡 使用命令:');
  console.log('   node scripts/multi-platform-publisher.js publish [文件路径] [平台...]');
  console.log('   node scripts/multi-platform-publisher.js report');
}

// 运行测试
if (require.main === module) {
  runTests().catch(error => {
    console.error('❌ 测试运行失败:', error);
    process.exit(1);
  });
}

module.exports = { runTests };
