# Spark Demo

這是一個使用 [Spark.js](https://sparkjs.dev/) 和 Vue 3 建立的 3D Gaussian Splatting 示範專案。

## 關於 Spark

Spark 是一個用於在網頁上渲染 3D Gaussian Splats 的 JavaScript 函式庫，基於 Three.js 構建。

## 功能特色

- 🎨 使用 Vue 3 Composition API
- 🚀 基於 Vite 的快速開發體驗
- 🎯 整合 Spark.js 和 Three.js
- 📦 自動載入和顯示 3D Splat 模型

## 安裝

```bash
npm install
```

## 開發

啟動開發伺服器：

```bash
npm run dev
```

開發伺服器會在 `http://localhost:8080` 啟動。

## 建置

建置生產版本：

```bash
npm run build
```

預覽生產版本：

```bash
npm run preview
```

## 專案結構

```
spark-demo/
├── src/
│   ├── components/
│   │   └── SparkViewer.vue    # 主要的 Spark 檢視器元件
│   ├── App.vue                 # 根元件
│   ├── main.js                 # 應用程式入口
│   └── style.css               # 全域樣式
├── index.html                  # HTML 模板
├── package.json                # 專案依賴
├── vite.config.js              # Vite 設定
└── README.md                   # 專案說明
```

## 技術棧

- **Vue 3** - 漸進式 JavaScript 框架
- **Vite** - 下一代前端建置工具
- **Three.js** - 3D 圖形函式庫
- **Spark.js** - Gaussian Splatting 渲染引擎

## 參考資源

- [Spark.js 官方文件](https://sparkjs.dev/docs/)
- [Three.js 文件](https://threejs.org/docs/)
- [Vue 3 文件](https://vuejs.org/)

## 授權

MIT

