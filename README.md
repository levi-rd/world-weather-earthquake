# 世界氣象與地震查詢網站 V1.0

這是一個不需要建置工具的靜態網站，使用 HTML、CSS、JavaScript。

## 功能
- 全球城市天氣搜尋
- 目前天氣與未來 7 天預報
- 全球地震：1 小時、24 小時、7 天
- 依最低地震規模篩選
- Leaflet + OpenStreetMap 地震地圖
- 手機與桌面版響應式介面
- 地震資料每 5 分鐘自動更新、天氣每 15 分鐘自動更新

## 專案檔案
- `index.html`：網頁結構
- `styles.css`：外觀與手機版排版
- `app.js`：天氣、地震 API 與地圖功能

## 本機測試（不需要安裝 Node.js）
1. 解壓縮 ZIP。
2. 開啟 `world-weather-earthquake-v1` 資料夾。
3. 直接雙擊 `index.html`，使用 Chrome 或 Edge 開啟。
4. 若瀏覽器或網路環境限制 API 請求，建議用 VS Code 的 Live Server 擴充套件啟動本機伺服器。

## API 來源與申請
### Open-Meteo
- 天氣預報：https://open-meteo.com/en/docs
- 地名搜尋：https://open-meteo.com/en/docs/geocoding-api
- 第一版免費非商業 API 不需要 API Key。
- 免費方案限非商業用途；若網站營利、放廣告或用於商業服務，先向 Open-Meteo 確認商業授權。
- 請在網站保留 Open-Meteo 資料來源標示。

### USGS
- GeoJSON feeds：https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php
- Feed 說明：https://earthquake.usgs.gov/earthquakes/feed/
- 公開 GeoJSON Feed 不需要 API Key。
- 地震資料可能延遲、修訂或有不完整情形，勿用於地震預測或取代官方警報。

### 地圖
- Leaflet：https://leafletjs.com/
- OpenStreetMap：https://www.openstreetmap.org/copyright
- 必須保留地圖上的 OpenStreetMap attribution。公開流量大時，請遵守 OSM tile usage policy，勿將公共 tile 服務視為無限量 CDN。

## 免費部署：Cloudflare Pages Direct Upload
1. 建立 Cloudflare 帳號：https://dash.cloudflare.com/sign-up
2. 登入後進入 Workers & Pages。
3. 建立 Pages 專案，選擇 Direct Upload / Upload assets（介面名稱可能調整）。
4. 專案名稱可填 `world-weather-earthquake`。
5. 上傳 ZIP（或解壓後包含 `index.html` 的資料夾）。
6. 完成後 Cloudflare 會提供 `https://專案名稱.pages.dev` 網址。
7. 用手機與電腦測試網站。

注意：Cloudflare Pages 的 Direct Upload 專案不能直接轉成 Git integration 專案。若將來想用 GitHub 自動更新，建議另外建立 Git-connected 專案。

## 上線前檢查
- 手機與桌面都能開啟
- 城市搜尋可以找到 Taipei、Tokyo、London
- 地震時間範圍切換正常
- 地圖圓點可點擊
- Open-Meteo、USGS、OpenStreetMap 來源標示保留
- 公開用途需遵守各 API 與地圖服務使用政策

## 重要限制
本專案為資訊展示工具，沒有地震預測能力，也不保證資料完整、無延遲或適合生命安全用途。緊急資訊以當地官方機關為準。
