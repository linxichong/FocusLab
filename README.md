# FocusLab

舒尔特方格专注力训练 Web App（React + TypeScript + Vite）。支持 3×3 至 9×9 网格，训练记录保存在浏览器本地（IndexedDB）。

## 开发环境

-   Node.js 22.13+（或 20.19+）
-   npm

## 常用命令

```bash
npm install        # 安装依赖
npm run dev        # 启动开发服务器
npm run typecheck  # TypeScript 类型检查
npm run lint       # ESLint 检查
npm run test       # Vitest 单元测试
npm run build      # 类型检查 + 生产构建（输出到 dist/）
npm run preview    # 本地预览生产构建
```

## 部署（Cloudflare Pages）

-   构建命令：`npm run build`
-   构建输出目录：`dist`
-   Node 版本：22
-   `public/_redirects` 已配置 SPA 回退，刷新子路由不会 404。

## 数据说明

-   所有数据仅保存在本机浏览器中，清除站点数据会丢失记录。
-   设置页可导出 JSON 备份（含 `schemaVersion`）。
-   V1 不含账号、云同步与后端服务。
