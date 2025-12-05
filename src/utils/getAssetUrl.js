/**
 * 獲取 asset 檔案的 URL
 * 參考: https://github.com/sparkjsdev/spark/blob/main/examples/js/get-asset-url.js
 */
export async function getAssetFileURL(assetFile) {
  try {
    // 嘗試從本地 assets.json 獲取資源資訊
    // 如果沒有本地文件，則使用 Spark.js 官方的資源 URL
    const assetsDirectory = '/assets/'
    let assetsInfo = {}
    let url = null

    try {
      const response = await fetch('https://raw.githubusercontent.com/sparkjsdev/spark/refs/heads/main/examples/assets.json')
      if (response.ok) {
        assetsInfo = await response.json()
        if (assetsInfo[assetFile]) {
          url = assetsInfo[assetFile].url
          // 如果設置了 window.sparkLocalAssets，使用本地路徑
          if (window.sparkLocalAssets) {
            url = `${assetsDirectory}${assetsInfo[assetFile].directory}/${assetFile}`
          }
        }
      }
    } catch (error) {
      // 如果本地 assets.json 不存在，使用預設的資源映射
      console.warn('無法載入本地 assets.json，使用預設資源 URL')
    }

    // 如果沒有從 assets.json 獲取到 URL，使用預設映射
    if (!url) {
      const defaultAssetMap = {
        'primerib-tamos.spz': 'https://sparkjs.dev/assets/splats/primerib-tamos.spz',
        'valley.spz': 'https://sparkjs.dev/assets/splats/valley.spz',
        'burger-from-amboy.spz': 'https://sparkjs.dev/assets/splats/burger-from-amboy.spz',
        'sutro.zip': 'https://sparkjs.dev/assets/splats/sutro.zip',
        'butterfly.spz': 'https://sparkjs.dev/assets/splats/butterfly.spz'
      }
      url = defaultAssetMap[assetFile] || assetFile
    }

    return url
  } catch (error) {
    console.error('Failed to load asset file URL:', error)
    return null
  }
}

