# 格式转换工具

一个免费的在线格式转换工具网站，支持图片转PDF、PDF转图片、DOCX转文本、Excel转CSV、CSV转Excel、视频转音频等多种格式互转。

## 功能特性

- 📷 图片转PDF - 将多张图片合并为PDF文档
- 📄 PDF转图片 - 将PDF页面转换为PNG图片
- 📝 DOCX转文本 - 提取Word文档中的文本内容
- 📊 Excel转CSV - 将Excel表格转换为CSV格式
- 📈 CSV转Excel - 将CSV文件转换为Excel表格
- 🎬 视频转音频 - 提取视频中的音频内容

## 技术栈

- HTML5
- CSS3
- JavaScript (ES6+)
- pdf.js - PDF处理
- jsPDF - PDF生成
- mammoth.js - DOCX解析
- xlsx.js - Excel处理
- ffmpeg.wasm - 音视频转换

## 本地运行

```bash
# 安装 http-server
npm install -g http-server

# 启动服务器
http-server -p 8080
```

然后访问 http://localhost:8080

## 免费部署方案

### 方案一：GitHub Pages（推荐）

1. 创建一个 GitHub 仓库
2. 将所有文件上传到仓库
3. 在仓库设置中开启 GitHub Pages
4. 网站将在 `https://username.github.io/repo-name` 访问

### 方案二：Vercel

```bash
npm install -g vercel
vercel login
vercel --prod
```

### 方案三：Netlify

1. 访问 https://app.netlify.com/
2. 拖拽项目文件夹或连接 GitHub 仓库
3. 自动部署完成

### 方案四：Cloudflare Pages

1. 访问 https://pages.cloudflare.com/
2. 连接 GitHub 仓库
3. 配置构建命令和输出目录
4. 部署完成

### 方案五：Gitee Pages（国内访问快）

1. 创建 Gitee 仓库
2. 上传文件
3. 开启 Gitee Pages
4. 网站将在 `https://username.gitee.io/repo-name` 访问

## 隐私说明

所有转换均在浏览器本地完成，文件不上传服务器，保护您的隐私安全。

## 许可证

MIT License