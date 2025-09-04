# 本地测试指南

## Google OAuth 配置问题解决方案

### 问题描述
当前Google登录失败是因为缺少必要的环境变量配置。

### 解决步骤

#### 1. 设置Google OAuth应用

1. 访问 [Google Cloud Console](https://console.cloud.google.com/)
2. 创建新项目或选择现有项目
3. 启用 Google+ API 和 Google OAuth2 API
4. 转到「凭据」页面
5. 点击「创建凭据」→「OAuth 2.0 客户端 ID」
6. 选择「Web 应用程序」
7. 配置授权重定向 URI：
   - `http://localhost:3000/api/auth/callback/google`
   - `http://localhost:3002/api/auth/callback/google` (如果使用3002端口)

#### 2. 配置环境变量

在 `.env.local` 文件中添加以下配置：

```bash
# Google OAuth (for NextAuth)
GOOGLE_CLIENT_ID=你的_google_client_id
GOOGLE_CLIENT_SECRET=你的_google_client_secret

# NextAuth
NEXTAUTH_SECRET=一个随机的32字符密钥
NEXTAUTH_URL=http://localhost:3000
```

#### 3. 生成 NEXTAUTH_SECRET

运行以下命令生成安全的密钥：

```bash
# 使用 openssl
openssl rand -base64 32

# 或使用 Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

#### 4. 重启开发服务器

```bash
npm run dev
```

### 本地测试方案

#### 方案1：完整OAuth配置（推荐）
按照上述步骤配置Google OAuth，可以完整测试登录功能。

#### 方案2：跳过登录测试（临时方案）
如果暂时无法配置OAuth，可以：

1. 直接访问主页面：`http://localhost:3000`
2. 测试页面动画和视觉效果
3. 查看响应式设计

#### 方案3：模拟登录状态（开发用）
在开发环境中，可以临时修改认证逻辑来跳过登录验证。

### 常见问题

#### Q: 为什么Google登录失败？
A: 主要原因：
- 缺少 `GOOGLE_CLIENT_ID` 和 `GOOGLE_CLIENT_SECRET`
- 缺少 `NEXTAUTH_SECRET`
- Google OAuth应用配置错误
- 重定向URI不匹配

#### Q: 如何验证配置是否正确？
A: 
1. 检查 `.env.local` 文件是否包含所有必要变量
2. 重启开发服务器
3. 访问 `http://localhost:3000/auth/signin`
4. 点击「Continue with Google」按钮

#### Q: 可以不配置Google登录吗？
A: 可以，但会影响完整功能测试。建议至少配置基本的OAuth来测试完整流程。

### 端口配置

当前项目运行在端口 3002，确保：
1. Google OAuth重定向URI包含正确端口
2. `NEXTAUTH_URL` 设置为 `http://localhost:3002`

### 下一步

配置完成后，你可以：
1. 测试Google登录功能
2. 访问Dashboard页面
3. 测试完整的用户流程
4. 验证所有动画和视觉效果

---

*如需更多帮助，请查看 [NextAuth.js 文档](https://next-auth.js.org/getting-started/example)*