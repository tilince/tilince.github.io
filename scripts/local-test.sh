#!/bin/bash

# 本地测试脚本 - 设置环境变量并运行测试

echo "🧪 本地多平台发布系统测试"
echo "================================"

# 检查是否存在 .env 文件
if [ -f ".env" ]; then
    echo "✅ 找到 .env 文件，将自动加载环境变量"
else
    echo "⚠️  未找到 .env 文件"
    echo "💡 你可以："
    echo "   1. 复制 .env.example 为 .env 并填入真实值"
    echo "   2. 或者手动设置环境变量"
    echo ""
fi

# 显示当前环境变量状态
echo "📋 当前环境变量状态："
echo "-------------------"

if [ -n "$JUEJIN_COOKIE" ]; then
    echo "✅ JUEJIN_COOKIE: 已设置 (${#JUEJIN_COOKIE} 字符)"
else
    echo "❌ JUEJIN_COOKIE: 未设置"
fi

if [ -n "$CNBLOGS_BLOG_NAME" ]; then
    echo "✅ CNBLOGS_BLOG_NAME: $CNBLOGS_BLOG_NAME"
else
    echo "❌ CNBLOGS_BLOG_NAME: 未设置"
fi

if [ -n "$CNBLOGS_USERNAME" ]; then
    echo "✅ CNBLOGS_USERNAME: $CNBLOGS_USERNAME"
else
    echo "❌ CNBLOGS_USERNAME: 未设置"
fi

if [ -n "$CNBLOGS_ACCESS_TOKEN" ]; then
    echo "✅ CNBLOGS_ACCESS_TOKEN: 已设置 (${#CNBLOGS_ACCESS_TOKEN} 字符)"
else
    echo "❌ CNBLOGS_ACCESS_TOKEN: 未设置"
fi

echo ""
echo "🚀 开始运行测试..."
echo "================================"

# 运行测试
node scripts/test-publisher.js

echo ""
echo "📋 测试完成！"
echo ""
echo "💡 下一步可以尝试："
echo "   # 测试平台连接"
echo "   node -e \"require('./scripts/platforms/juejin').test()\""
echo "   node -e \"require('./scripts/platforms/cnblogs').test()\""
echo ""
echo "   # 发布测试文章"
echo "   node scripts/multi-platform-publisher.js publish blog/2019-05-28-first-blog-post.md juejin"
echo ""
