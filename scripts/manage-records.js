#!/usr/bin/env node

/**
 * 发布记录管理工具
 * 帮助用户查看、重置、修复发布记录
 */

// 加载环境变量
try {
  require('dotenv').config();
} catch (error) {
  // dotenv 不存在时忽略错误
}

const fs = require('fs');
const path = require('path');
const MultiPlatformPublisher = require('./multi-platform-publisher');

class RecordManager {
  constructor() {
    this.publisher = new MultiPlatformPublisher();
    this.recordFile = '.published-articles.json';
  }

  /**
   * 显示帮助信息
   */
  showHelp() {
    console.log(`
📋 发布记录管理工具

使用方法:
  node scripts/manage-records.js <命令>

命令:
  show     - 显示当前发布记录
  reset    - 重置所有发布记录
  clean    - 清理无效记录（文章文件不存在）
  backup   - 备份当前记录
  restore  - 恢复备份记录
  help     - 显示此帮助信息

示例:
  node scripts/manage-records.js show
  node scripts/manage-records.js reset
  node scripts/manage-records.js clean
    `);
  }

  /**
   * 显示当前发布记录
   */
  showRecords() {
    try {
      const report = this.publisher.generateReport();
      
      if (report.totalArticles === 0) {
        console.log('📊 暂无发布记录');
        return;
      }

      console.log('📊 当前发布记录:');
      console.log(`总文章数: ${report.totalArticles}`);
      console.log(`平台统计: ${JSON.stringify(report.platforms)}`);
      console.log('\n详细记录:');
      
      Object.entries(report.articles).forEach(([fileName, platforms]) => {
        console.log(`\n📄 ${fileName}:`);
        Object.entries(platforms).forEach(([platform, data]) => {
          console.log(`  ${platform}:`);
          console.log(`    文章ID: ${data.articleId || '无'}`);
          console.log(`    发布时间: ${data.publishedAt}`);
          console.log(`    更新时间: ${data.lastUpdatedAt}`);
          console.log(`    状态: ${data.isUpdate ? '已更新' : '首次发布'}`);
        });
      });
    } catch (error) {
      console.error('❌ 读取发布记录失败:', error.message);
    }
  }

  /**
   * 重置发布记录
   */
  resetRecords() {
    try {
      if (fs.existsSync(this.recordFile)) {
        fs.unlinkSync(this.recordFile);
        console.log('✅ 发布记录已重置');
        console.log('💡 下次发布时将创建新的记录文件');
      } else {
        console.log('📊 发布记录文件不存在，无需重置');
      }
    } catch (error) {
      console.error('❌ 重置发布记录失败:', error.message);
    }
  }

  /**
   * 清理无效记录
   */
  cleanRecords() {
    try {
      const records = this.publisher.getPublishedArticles();
      const blogDir = this.publisher.blogDir;
      let cleaned = 0;

      Object.keys(records).forEach(fileName => {
        const filePath = path.join(blogDir, fileName);
        if (!fs.existsSync(filePath)) {
          delete records[fileName];
          cleaned++;
          console.log(`🗑️  删除无效记录: ${fileName}`);
        }
      });

      if (cleaned > 0) {
        fs.writeFileSync(this.recordFile, JSON.stringify(records, null, 2));
        console.log(`✅ 清理完成，删除了 ${cleaned} 个无效记录`);
      } else {
        console.log('✅ 所有记录都有效，无需清理');
      }
    } catch (error) {
      console.error('❌ 清理记录失败:', error.message);
    }
  }

  /**
   * 备份记录
   */
  backupRecords() {
    try {
      if (!fs.existsSync(this.recordFile)) {
        console.log('📊 发布记录文件不存在，无法备份');
        return;
      }

      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const backupFile = `.published-articles.backup.${timestamp}.json`;
      
      fs.copyFileSync(this.recordFile, backupFile);
      console.log(`✅ 记录已备份到: ${backupFile}`);
    } catch (error) {
      console.error('❌ 备份记录失败:', error.message);
    }
  }

  /**
   * 恢复备份
   */
  restoreRecords() {
    try {
      const backupFiles = fs.readdirSync('.')
        .filter(file => file.startsWith('.published-articles.backup.'))
        .sort()
        .reverse();

      if (backupFiles.length === 0) {
        console.log('📊 未找到备份文件');
        return;
      }

      console.log('📋 可用的备份文件:');
      backupFiles.forEach((file, index) => {
        console.log(`  ${index + 1}. ${file}`);
      });

      // 这里简化处理，使用最新的备份
      const latestBackup = backupFiles[0];
      fs.copyFileSync(latestBackup, this.recordFile);
      console.log(`✅ 已从 ${latestBackup} 恢复记录`);
    } catch (error) {
      console.error('❌ 恢复记录失败:', error.message);
    }
  }

  /**
   * 运行命令
   */
  run(command) {
    switch (command) {
      case 'show':
        this.showRecords();
        break;
      case 'reset':
        this.resetRecords();
        break;
      case 'clean':
        this.cleanRecords();
        break;
      case 'backup':
        this.backupRecords();
        break;
      case 'restore':
        this.restoreRecords();
        break;
      case 'help':
      default:
        this.showHelp();
        break;
    }
  }
}

// 运行管理工具
const command = process.argv[2] || 'help';
const manager = new RecordManager();
manager.run(command);
