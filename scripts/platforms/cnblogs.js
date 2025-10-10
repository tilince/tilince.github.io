/**
 * 博客园平台适配器
 * 使用 MetaWeblog API 标准接口
 *
 * API 文档: https://rpc.cnblogs.com/metaweblog/tilince
 */

const xmlrpc = require('xmlrpc');

class CnblogsPublisher {
  constructor() {
    this.blogName = process.env.CNBLOGS_BLOG_NAME; // 博客名称
    this.username = process.env.CNBLOGS_USERNAME;  // 用户名
    this.accessToken = process.env.CNBLOGS_ACCESS_TOKEN;  // 访问令牌（替代密码）
    this.endpoint = `https://rpc.cnblogs.com/metaweblog/${this.blogName}`;
  }

  /**
   * 检查认证配置
   */
  checkAuth() {
    if (!this.blogName || !this.username || !this.accessToken) {
      throw new Error('请设置环境变量: CNBLOGS_BLOG_NAME, CNBLOGS_USERNAME, CNBLOGS_ACCESS_TOKEN');
    }
  }

  /**
   * 创建XML-RPC客户端
   */
  createClient() {
    // 解析 URL 以支持 HTTPS
    const url = require('url').parse(this.endpoint);
    const options = {
      host: url.hostname,
      port: url.port || (url.protocol === 'https:' ? 443 : 80),
      path: url.path,
      headers: {}
    };

    // 根据协议创建客户端
    if (url.protocol === 'https:') {
      return xmlrpc.createSecureClient(options);
    } else {
      return xmlrpc.createClient(options);
    }
  }

  /**
   * 获取北京时间
   */
  getBeijingTime() {
    const now = new Date();
    // 转换为北京时间（UTC+8）
    return new Date(now.getTime() + (8 * 60 * 60 * 1000));
  }

  /**
   * 转换为MetaWeblog格式
   */
  convertToMetaWeblog(data) {
    // 优先使用 categories，如果没有则使用 tags
    const categories = data.categories && data.categories.length > 0 ? data.categories : (data.tags || []);

    return {
      title: data.title,
      description: data.htmlContent || data.content, // 优先使用 HTML 格式
      categories: categories,
      mt_keywords: data.tags ? data.tags.join(',') : '',
      mt_excerpt: data.summary,
      dateCreated: this.getBeijingTime(), // 使用北京时间
      wp_slug: data.slug || ''
    };
  }

  /**
   * 发布新文章
   */
  async publish(data) {
    this.checkAuth();
    
    const client = this.createClient();
    const post = this.convertToMetaWeblog(data);

    return new Promise((resolve, reject) => {
      // 使用 metaWeblog.newPost 方法发布文章
      client.methodCall('metaWeblog.newPost', [
        this.blogName,    // blogid
        this.username,    // username
        this.accessToken, // access token (替代密码)
        post,            // struct
        true             // publish (true=发布, false=草稿)
      ], (error, result) => {
        if (error) {
          reject(new Error(`博客园发布失败: ${error.message}`));
          return;
        }

        resolve({
          platform: 'cnblogs',
          success: true,
          postId: result,
          articleId: result, // 统一使用 articleId
          url: `https://www.cnblogs.com/${this.blogName}/p/${result}.html`,
          title: data.title,
          message: '文章发布成功'
        });
      });
    });
  }

  /**
   * 更新已发布的文章
   */
  async update(data) {
    this.checkAuth();

    if (!data.articleId) {
      throw new Error('更新文章需要提供 articleId');
    }

    const client = this.createClient();
    const post = this.convertToMetaWeblog(data);

    return new Promise((resolve, reject) => {
      // 使用 metaWeblog.editPost 方法更新文章
      client.methodCall('metaWeblog.editPost', [
        data.articleId,   // postid
        this.username,    // username
        this.accessToken, // access token
        post,            // struct
        true             // publish (true=发布, false=草稿)
      ], (error, result) => {
        if (error) {
          reject(new Error(`博客园更新失败: ${error.message}`));
          return;
        }

        resolve({
          platform: 'cnblogs',
          success: true,
          updated: result,
          postId: data.articleId,
          articleId: data.articleId,
          url: `https://www.cnblogs.com/${this.blogName}/p/${data.articleId}.html`,
          title: data.title,
          message: '文章更新成功'
        });
      });
    });
  }

  /**
   * 获取博客信息
   */
  async getBlogInfo() {
    this.checkAuth();

    const client = this.createClient();

    return new Promise((resolve, reject) => {
      client.methodCall('blogger.getUsersBlogs', [
        '', // appkey (博客园不需要)
        this.username,
        this.accessToken  // 使用访问令牌替代密码
      ], (error, result) => {
        if (error) {
          // 添加更详细的错误信息
          console.error(`🔍 详细错误信息:`);
          console.error(`   错误类型: ${error.name}`);
          console.error(`   错误消息: ${error.message}`);
          console.error(`   请求端点: ${this.endpoint}`);

          reject(new Error(`获取博客信息失败: ${error.message}`));
          return;
        }

        resolve(result);
      });
    });
  }

  /**
   * 测试连接
   */
  async test() {
    try {
      console.log(`🔗 测试博客园连接...`);
      console.log(`   端点: ${this.endpoint}`);
      console.log(`   博客名: ${this.blogName}`);
      console.log(`   用户名: ${this.username}`);

      const blogInfo = await this.getBlogInfo();
      console.log(`✅ 博客园连接测试成功`);
      console.log(`博客信息:`, blogInfo[0]);
      return true;
    } catch (error) {
      console.error(`❌ 博客园连接测试失败: ${error.message}`);
      console.error(`💡 请检查:`);
      console.error(`   1. 博客地址是否正确: https://www.cnblogs.com/${this.blogName}`);
      console.error(`   2. 是否已开启 MetaWeblog API`);
      console.error(`   3. 用户名、访问令牌是否正确`);
      return false;
    }
  }

  /**
   * 获取分类列表
   */
  async getCategories() {
    this.checkAuth();
    
    const client = this.createClient();

    return new Promise((resolve, reject) => {
      client.methodCall('metaWeblog.getCategories', [
        this.blogName,
        this.username,
        this.accessToken  // 使用访问令牌
      ], (error, result) => {
        if (error) {
          reject(new Error(`获取分类失败: ${error.message}`));
          return;
        }

        resolve(result);
      });
    });
  }
}

// 配置说明
CnblogsPublisher.SETUP_GUIDE = `
博客园平台配置说明：

1. 获取访问令牌（Access Token）：
   - 登录博客园管理后台
   - 访问 https://i.cnblogs.com/settings#enableServiceAccess
   - 生成并复制访问令牌

2. 开启MetaWeblog API：
   - 在同一页面勾选"启用MetaWeblog API"

3. 设置环境变量：
   export CNBLOGS_BLOG_NAME="your_blog_name"      # 博客名称（URL中的名称）
   export CNBLOGS_USERNAME="your_username"         # 博客园用户名
   export CNBLOGS_ACCESS_TOKEN="your_access_token" # 访问令牌（替代密码）

4. 测试连接：
   node -e "require('./scripts/platforms/cnblogs').test()"

注意：
- 博客名称是URL中的名称，如 https://www.cnblogs.com/yourname 中的 yourname
- 博客园已取消密码登录，必须使用访问令牌
- 访问令牌在博客园后台的"服务"设置中获取
`;

module.exports = new CnblogsPublisher();
