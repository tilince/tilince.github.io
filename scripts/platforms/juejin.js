/**
 * 掘金平台适配器
 * 
 * 注意：掘金目前没有完全公开的API，这里提供的是基于分析得出的接口
 * 实际使用时需要：
 * 1. 获取掘金的登录Cookie
 * 2. 可能需要处理反爬虫机制
 * 3. 接口可能会变化，需要定期维护
 */

const axios = require('axios');

class JuejinPublisher {
  constructor() {
    this.baseURL = 'https://api.juejin.cn';
    this.cookie = process.env.JUEJIN_COOKIE; // 从环境变量获取Cookie
    this.headers = {
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      'Content-Type': 'application/json',
      'Cookie': this.cookie
    };
  }

  /**
   * 检查是否已配置认证信息
   */
  checkAuth() {
    if (!this.cookie) {
      throw new Error('请设置环境变量 JUEJIN_COOKIE');
    }
  }

  /**
   * 转换标签和分类格式
   */
  convertTags(tags, categories = []) {
    // 合并标签和分类
    const allTags = [...(tags || []), ...(categories || [])];

    // 掘金的标签需要特定格式，这里做简单映射
    const tagMap = {
      'javascript': 'JavaScript',
      'react': 'React',
      'vue': 'Vue.js',
      'node': 'Node.js',
      'docusaurus': '前端',
      'blog': '掘金·日新计划',
      'frontend': '前端',
      'backend': '后端',
      'tutorial': '教程',
      'guide': '指南'
    };

    return allTags.map(tag => tagMap[tag.toLowerCase()] || tag);
  }

  /**
   * 根据分类获取掘金分类ID
   */
  getCategoryId(categories = []) {
    // 掘金分类ID映射
    const categoryMap = {
      'frontend': '6809637767543259144',    // 前端
      'backend': '6809637769959178254',     // 后端
      'android': '6809637772874670088',     // Android
      'ios': '6809637774312513549',         // iOS
      'ai': '6809637776263217160',          // 人工智能
      'devops': '6809637777554907149',      // 开发工具
      'code': '6809637778312847374'         // 代码人生
    };

    // 如果有分类，使用第一个分类
    if (categories && categories.length > 0) {
      const category = categories[0].toLowerCase();
      return categoryMap[category] || '6809637767543259144'; // 默认前端
    }

    // 默认前端分类
    return '6809637767543259144';
  }

  /**
   * 创建草稿
   */
  async createDraft(data) {
    this.checkAuth();

    // 根据分类选择掘金分类ID
    const categoryId = this.getCategoryId(data.categories);

    // 注意：标签转换功能已实现，但掘金需要标签ID，暂时使用空数组

    const payload = {
      title: data.title,
      content: data.content,
      cover_image: '', // 封面图片，可选
      brief_content: data.summary,
      edit_type: 10, // 10表示markdown编辑器
      html_content: 'deprecated', // 已废弃字段
      mark_content: data.content,
      tag_ids: [], // 标签ID，需要先获取标签列表
      category_id: categoryId, // 根据分类动态选择
      link_url: '', // 外链
      cover_image: '',
      is_gfw: 0,
      is_english: 0,
      juejin_uuid: '', // 掘金UUID
      theme_ids: []
    };

    try {
      const response = await axios.post(
        `${this.baseURL}/content_api/v1/article_draft/create`,
        payload,
        { headers: this.headers }
      );

      if (response.data.err_no !== 0) {
        throw new Error(`掘金API错误: ${response.data.err_msg}`);
      }

      return {
        success: true,
        draftId: response.data.data.id,
        message: '草稿创建成功'
      };
    } catch (error) {
      throw new Error(`创建掘金草稿失败: ${error.message}`);
    }
  }

  /**
   * 发布文章（从草稿发布）
   */
  async publishDraft(draftId) {
    this.checkAuth();

    try {
      const response = await axios.post(
        `${this.baseURL}/content_api/v1/article/publish`,
        { draft_id: draftId },
        { headers: this.headers }
      );

      if (response.data.err_no !== 0) {
        throw new Error(`掘金发布错误: ${response.data.err_msg}`);
      }

      return {
        success: true,
        articleId: response.data.data.article_id,
        url: `https://juejin.cn/post/${response.data.data.article_id}`,
        message: '文章发布成功'
      };
    } catch (error) {
      throw new Error(`发布掘金文章失败: ${error.message}`);
    }
  }

  /**
   * 主发布方法
   */
  async publish(data) {
    console.log('📝 正在创建掘金草稿...');
    const draftResult = await this.createDraft(data);
    
    console.log('🚀 正在发布到掘金...');
    const publishResult = await this.publishDraft(draftResult.draftId);
    
    return {
      platform: 'juejin',
      success: true,
      draftId: draftResult.draftId,
      articleId: publishResult.articleId,
      url: publishResult.url,
      title: data.title
    };
  }

  /**
   * 更新已发布的文章（掘金暂不支持API更新，返回提示信息）
   */
  async update(data) {
    // 掘金目前没有公开的文章更新API
    // 这里返回一个提示，建议手动更新
    console.log('⚠️  掘金暂不支持API更新文章，建议手动在掘金后台更新');

    return {
      platform: 'juejin',
      success: false,
      updated: false,
      articleId: data.articleId,
      message: '掘金暂不支持API更新，请手动在掘金后台更新文章',
      manualUpdateUrl: `https://juejin.cn/editor/drafts`
    };
  }

  /**
   * 获取用户信息（用于验证Cookie是否有效）
   */
  async getUserInfo() {
    this.checkAuth();

    try {
      const response = await axios.get(
        `${this.baseURL}/user_api/v1/user/get`,
        { headers: this.headers }
      );

      if (response.data.err_no !== 0) {
        throw new Error('Cookie可能已过期，请重新获取');
      }

      return response.data.data;
    } catch (error) {
      throw new Error(`获取掘金用户信息失败: ${error.message}`);
    }
  }

  /**
   * 测试连接
   */
  async test() {
    try {
      const userInfo = await this.getUserInfo();
      console.log(`✅ 掘金连接测试成功，用户: ${userInfo.user_name}`);
      return true;
    } catch (error) {
      console.error(`❌ 掘金连接测试失败: ${error.message}`);
      return false;
    }
  }
}

// 使用说明和Cookie获取方法
JuejinPublisher.SETUP_GUIDE = `
掘金平台配置说明：

1. 获取Cookie：
   - 登录掘金网站 (https://juejin.cn)
   - 打开浏览器开发者工具 (F12)
   - 进入Network标签页
   - 刷新页面或进行任何操作
   - 找到任意请求，复制Cookie值

2. 设置环境变量：
   export JUEJIN_COOKIE="your_cookie_here"

3. 测试连接：
   node -e "require('./scripts/platforms/juejin').test()"

注意：
- Cookie会定期过期，需要重新获取
- 请遵守掘金的使用条款
- 建议先在草稿箱测试
`;

module.exports = new JuejinPublisher();
