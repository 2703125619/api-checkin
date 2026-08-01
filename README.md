# API 中转站自动签到

支持 New API 系统中转站的一键自动签到工具（网页版 + APK 打包）。

## 功能
- **中转站管理**：批量添加多个中转站，每站挂 1-4 个账号
- **一键全部签到**：一次点按，依次登录并签到所有站所有账号
- **结果看板**：成功 / 今日已签 / 失败 一目了然，显示领取额度
- **PWA**：手机浏览器「添加到主屏幕」即可像 APP 一样全屏使用

## 签到原理（纯 HTTP，无需浏览器）
New API 系统接口统一，每个账号只需 2 个请求：
1. `POST {host}/api/user/login` → 获取 session cookie + 用户ID
2. `POST {host}/api/user/checkin`（带 cookie + `New-Api-User` 头）→ 签到

## 使用方式

### 方式一：浏览器直接使用（推荐先试）
把 `dist/` 目录部署到任意静态托管（GitHub Pages / Vercel / cPanel 等），
用**系统浏览器**（Chrome / 自带浏览器）打开即可。

> ⚠️ 注意：本工具的签到接口跨域到中转站，中转站需开启 CORS（New API 默认允许）。
> 请用系统浏览器，避免使用浏览器内嵌预览器（会拦截外部 API）。

### 方式二：打包成安装 APK
```bash
npm install
npm run build          # 构建网页
npx cap sync android   # 生成 Android 工程
cd android && ./gradlew assembleDebug
```
或用仓库内 `.github/workflows/build-apk.yml`，在 GitHub 推 `v*` 标签自动构建，
从 Actions 下载 APK。

## 本地开发
```bash
npm install
npm run dev   # 开发服务器
```

## 项目结构
```
src/
  checkin.js   # 签到核心逻辑（登录+签到）
  store.js     # 本地存储（密码加密）
  views/       # 首页 / 站点管理 / 站点编辑
dist/          # 构建产物（可部署）
```

## 安全提示
- 密码使用 base64 简单编码存于浏览器 localStorage，不适合高安全场景。
- 建议本工具仅用于本人账号管理，勿在公共设备使用。
