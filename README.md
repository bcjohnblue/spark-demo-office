# Spark Demo

這是一個使用 [Spark.js](https://sparkjs.dev/) 和 Vue 3 建立的 3D Gaussian Splatting 示範專案，參考自 [Spark.js 官方範例](https://sparkjs.dev/examples)

## 關於 Spark

Spark 是一個用於在網頁上渲染 3D Gaussian Splats 的 JavaScript 函式庫，基於 Three.js 構建。

## 功能特色

- 🎨 使用 Vue 3 Composition API
- 🚀 基於 Vite 的快速開發體驗
- 🎯 整合 Spark.js 和 Three.js
- 📦 自動載入和顯示 3D Splat 模型
- 🧭 **Vue Router** - 多頁面路由導航
- ✨ **5 種視覺效果**：Magic、Spread、Unroll、Twister、Rain
- 🎮 互動式控制面板，可切換效果和重置動畫
- 🌊 使用 Dyno 系統實現動態 shader 效果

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
│   │   ├── Butterfly.vue           # Butterfly 範例組件
│   │   └── SplatRevealEffects.vue  # Splat Reveal Effects 組件
│   ├── router/
│   │   └── index.js                # Vue Router 配置
│   ├── utils/
│   │   └── getAssetUrl.js          # 獲取 asset URL 的工具函數
│   ├── App.vue                      # 根元件（包含導航）
│   ├── main.js                      # 應用程式入口
│   └── style.css                    # 全域樣式
├── public/
│   └── assets.json                  # 資源配置文件
├── index.html                       # HTML 模板
├── package.json                     # 專案依賴
├── vite.config.js                   # Vite 設定
└── README.md                        # 專案說明
```

## 路由說明

專案使用 Vue Router 進行路由管理，包含以下頁面：

- `/butterfly` - Butterfly 範例（預設路由）
- `/reveal-effects` - Splat Reveal Effects 範例（5 種視覺效果）

頂部導航欄可以切換不同的範例頁面。

## 技術棧

- **Vue 3** - 漸進式 JavaScript 框架
- **Vue Router** - Vue.js 官方路由管理器
- **Vite** - 下一代前端建置工具
- **Three.js** - 3D 圖形函式庫
- **Spark.js** - Gaussian Splatting 渲染引擎
- **lil-gui** - 輕量級 GUI 控制面板

## 視覺效果說明

本專案實現了 [Spark.js 官方範例](https://github.com/sparkjsdev/spark/blob/main/examples/splat-reveal-effects/index.html) 中的 5 種視覺效果：

1. **Magic** - 複雜的旋轉效果，結合 noise 和徑向揭示
2. **Spread** - 溫和的徑向出現效果，帶有縮放動畫
3. **Unroll** - 旋轉螺旋效果，垂直揭示
4. **Twister** - 旋轉天氣效果，模擬龍捲風
5. **Rain** - 下降條紋效果，模擬雨滴

所有效果都使用 Spark.js 的 Dyno 系統實現動態 shader 修改。

## 參考資源

- [Spark.js 官方文件](https://sparkjs.dev/docs/)
- [Spark.js Reveal Effects 範例](https://github.com/sparkjsdev/spark/blob/main/examples/splat-reveal-effects/index.html)
- [Three.js 文件](https://threejs.org/docs/)
- [Vue 3 文件](https://vuejs.org/)

## 授權

MIT

