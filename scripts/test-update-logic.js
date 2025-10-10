#!/usr/bin/env node

/**
 * 测试更新逻辑的脚本
 * 演示"有则更新、无则新增"的发布逻辑
 */

// 加载环境变量
try {
  require('dotenv').config();
} catch (error) {
  // dotenv 不存在时忽略错误
}

const MultiPlatformPublisher = require('./multi-platform-publisher');

async function testUpdateLogic() {
  console.log('🧪 测试更新逻辑...\n');

  const publisher = new MultiPlatformPublisher();
  
  // 选择一个测试文章
  const testFile = 'blog/2019-05-28-first-blog-post.md';
  const article = publisher.parseArticle(testFile);
  
  console.log(`📄 测试文章: ${article.frontMatter.title}`);
  console.log(`📁 文件名: ${article.fileName}\n`);

  // 检查各平台的发布状态
  const platforms = ['cnblogs', 'juejin'];
  
  for (const platform of platforms) {
    console.log(`🔍 检查 ${platform} 平台:`);
    
    const isPublished = publisher.isPublished(article.fileName, platform);
    const articleId = publisher.getPublishedArticleId(article.fileName, platform);
    
    console.log(`  已发布: ${isPublished ? '✅' : '❌'}`);
    console.log(`  文章ID: ${articleId || '无'}`);
    
    if (isPublished && articleId) {
      console.log(`  📝 下次发布将执行: 更新操作`);
    } else {
      console.log(`  📝 下次发布将执行: 新增操作`);
    }
    
    console.log('');
  }

  // 显示发布记录文件内容
  try {
    const report = publisher.generateReport();
    if (report.totalArticles > 0) {
      console.log('📊 当前发布记录:');
      console.log(`总文章数: ${report.totalArticles}`);
      console.log(`平台统计: ${JSON.stringify(report.platforms)}`);
      console.log('\n详细记录:');
      console.log(JSON.stringify(report.articles, null, 2));
    } else {
      console.log('📊 暂无发布记录');
    }
  } catch (error) {
    console.log('📊 暂无发布记录');
  }

  console.log('\n💡 提示:');
  console.log('- 首次运行发布命令时，会创建新文章');
  console.log('- 再次运行时，会更新已存在的文章');
  console.log('- 博客园支持完整的新增和更新功能');
  console.log('- 掘金支持新增，更新需要手动操作');
}

// 运行测试
testUpdateLogic().catch(error => {
  console.error('❌ 测试失败:', error.message);
  process.exit(1);
});
