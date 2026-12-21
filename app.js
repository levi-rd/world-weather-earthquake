const $ = (id) => document.getElementById(id);
const WEATHER_GEO = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_API = "https://api.open-meteo.com/v1/forecast";
const USGS_FEEDS = {
  hour: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_hour.geojson",
  day: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson",
  week: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_week.geojson"
};
let activeRange = "day";
let earthquakeFeatures = [];
let map;
let quakeLayer;

function weatherText(code, isDay=true) {
  if (code === 0) return isDay ? ["晴朗","☀️"] : ["晴朗","🌙"];
  if ([1,2].includes(code)) return ["晴時多雲","🌤️"];
  if (code === 3) return ["多雲","☁️"];
  if ([45,48].includes(code)) return ["有霧","🌫️"];
  if ([51,53,55,56,57].includes(code)) return ["毛毛雨","🌦️"];
  if ([61,63,65,66,67,80,81,82].includes(code)) return ["降雨","🌧️"];
  if ([71,73,75,77,85,86].includes(code)) return ["降雪","🌨️"];
  if ([95,96,99].includes(code)) return ["雷雨","⛈️"];
  return ["天氣資訊","🌡️"];
}
function dayName(dateString, index) {
  if (index === 0) return "今天";
  const d = new Date(`${dateString}T12:00:00`);
  return ["週日","週一","週二","週三","週四","週五","週六"][d.getDay()];
}
function showMessage(id, message, error=false) {
  const el = $(id); el.textContent = message; el.classList.toggle("error", error);
}

async function loadWeather(city) {
  showMessage("weatherMessage", "正在搜尋城市並取得天氣資料…");
  $("weatherPanel").classList.add("hidden");
  $("searchWeatherBtn").disabled = true;

  try {
    const input = city.trim();

    // 常用中文城市名稱對照
    const cityAliases = {
      "台北": "Taipei",
      "臺北": "Taipei",
      "新北": "New Taipei City",
      "台中": "Taichung",
      "臺中": "Taichung",
      "台南": "Tainan",
      "臺南": "Tainan",
      "高雄": "Kaohsiung",
      "桃園": "Taoyuan",
      "新竹": "Hsinchu",
      "基隆": "Keelung",
      "花蓮": "Hualien",
      "東京": "Tokyo",
      "大阪": "Osaka",
      "京都": "Kyoto",
      "首爾": "Seoul",
      "釜山": "Busan",
      "香港": "Hong Kong",
      "上海": "Shanghai",
      "北京": "Beijing",
      "深圳": "Shenzhen",
      "廣州": "Guangzhou",
      "新加坡": "Singapore",
      "曼谷": "Bangkok",
      "紐約": "New York",
      "洛杉磯": "Los Angeles",
      "舊金山": "San Francisco",
      "倫敦": "London",
      "巴黎": "Paris",
      "羅馬": "Rome",
      "雪梨": "Sydney",
      "墨爾本": "Melbourne"
    };

    // 優先使用中文城市對照英文名稱
    const searchName = cityAliases[input] || input;

    const languages = ["en", "zh"];
    let places = [];

    for (const language of languages) {
      const geoUrl = new URL(WEATHER_GEO);

      geoUrl.search = new URLSearchParams({
        name: searchName,
        count: "10",
        language,
        format: "json"
      });

      const geoRes = await fetch(geoUrl);

      if (!geoRes.ok) {
        throw new Error("城市搜尋服務暫時無法使用");
      }

      const geo = await geoRes.json();

      if (geo.results?.length) {
        places = geo.results;
        break;
      }
    }

    if (!places.length) {
      throw new Error(
        `找不到「${input}」，請嘗試城市英文名稱。`
      );
    }

    // 優先選擇完全符合的城市
    const place =
      places.find(p =>
        p.name.toLowerCase() === searchName.toLowerCase()
      ) || places[0];

    // 取得天氣資料
    const params = new URLSearchParams({
      latitude: place.latitude,
      longitude: place.longitude,
      current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",
      daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
      timezone: "auto",
      forecast_days: "7"
    });

    const res = await fetch(`${WEATHER_API}?${params}`);

    if (!res.ok) {
      throw new Error("天氣資料暫時無法取得");
    }

    const data = await res.json();
    const current = data.current;

    const [desc, icon] = weatherText(
      current.weather_code,
      current.is_day === 1
    );

    $("placeName").textContent =
      [place.name, place.admin1, place.country]
        .filter(Boolean).join("、");

    $("weatherDescription").textContent = desc;
    $("weatherIcon").textContent = icon;
    $("temperature").textContent =
      `${Math.round(current.temperature_2m)}°`;
    $("feelsLike").textContent =
      `${Math.round(current.apparent_temperature)}°C`;
    $("humidity").textContent =
      `${current.relative_humidity_2m}%`;
    $("wind").textContent =
      `${Math.round(current.wind_speed_10m)} km/h`;
    $("rain").textContent =
      `${current.precipitation} mm`;

    $("forecastGrid").innerHTML =
      data.daily.time.map((date, i) => {
        const [d, ico] = weatherText(data.daily.weather_code[i]);

        return `
          <div class="forecast-day">
            <div class="day">${dayName(date, i)}</div>
            <div class="icon" title="${d}">${ico}</div>
            <strong>${Math.round(data.daily.temperature_2m_max[i])}°</strong>
            <small>${Math.round(data.daily.temperature_2m_min[i])}°</small>
          </div>
        `;
      }).join("");

    $("weatherPanel").classList.remove("hidden");

    showMessage(
      "weatherMessage",
      `資料已更新 · ${new Date().toLocaleString("zh-TW")}`
    );

  } catch (err) {
    showMessage(
      "weatherMessage",
      err.message || "發生未知錯誤，請稍後再試。",
      true
    );

  } finally {
    $("searchWeatherBtn").disabled = false;
  }
}
function initMap() {
  if (map) return;
  map = L.map("earthquakeMap", {worldCopyJump:true}).setView([20, 0], 2);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);
  quakeLayer = L.layerGroup().addTo(map);
}
function magnitudeClass(mag) {
  if (mag >= 5) return "large";
  if (mag >= 4) return "medium";
  return "";
}
function renderEarthquakes() {
  const minMag = Number($("magnitudeFilter").value);
  const features = earthquakeFeatures.filter(f => Number(f.properties.mag ?? 0) >= minMag)
    .sort((a,b) => b.properties.time - a.properties.time);
  $("quakeCount").textContent = features.length.toLocaleString("en-US");
  const maxMag = features.reduce((m,f)=>Math.max(m,Number(f.properties.mag)||0),0);
  $("maxMagnitude").textContent = features.length ? `M ${maxMag.toFixed(1)}` : "—";
  $("quakeUpdated").textContent = new Date().toLocaleTimeString("zh-TW",{hour:"2-digit",minute:"2-digit"});
  $("quakeListCount").textContent = `共 ${features.length} 筆`;
  quakeLayer.clearLayers();
  features.forEach(f => {
    const [lon,lat,depth] = f.geometry.coordinates;
    const mag = Number(f.properties.mag) || 0;
    const color = mag >= 5 ? "#e45d54" : mag >= 4 ? "#edaa3c" : "#39a879";
    const marker = L.circleMarker([lat,lon], {
      radius: Math.max(4, Math.min(13, 3 + mag*1.45)),
      color, fillColor:color, fillOpacity:.72, weight:1.2
    });
    const when = new Date(f.properties.time).toLocaleString("zh-TW");
    marker.bindPopup(`<strong>M ${mag.toFixed(1)}</strong><br>${escapeHtml(f.properties.place || "位置未知")}<br>深度：${Number(depth).toFixed(1)} km<br>${when}<br><a href="${f.properties.url}" target="_blank" rel="noopener">USGS 詳細資料</a>`);
    marker.addTo(quakeLayer);
  });
  $("quakeTable").innerHTML = features.slice(0,60).map(f => {
    const p=f.properties, depth=f.geometry.coordinates[2], mag=Number(p.mag)||0;
    const when=new Date(p.time).toLocaleString("zh-TW",{month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"});
    return `<tr><td><span class="mag-pill ${magnitudeClass(mag)}">M ${mag.toFixed(1)}</span></td><td>${when}</td><td>${escapeHtml(p.place || "位置未知")}</td><td>${Number(depth).toFixed(1)} km</td><td><a class="detail-link" href="${p.url}" target="_blank" rel="noopener">USGS ↗</a></td></tr>`;
  }).join("") || '<tr><td colspan="5">此條件下沒有地震紀錄。</td></tr>';
  if (!features.length) $("quakeMessage").textContent = "目前沒有符合篩選條件的地震資料。";
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
async function loadEarthquakes() {
  showMessage("quakeMessage","正在取得 USGS 地震資料…");
  $("refreshQuakes").disabled = true;
  try {
    const res=await fetch(USGS_FEEDS[activeRange]);
    if(!res.ok) throw new Error("USGS 資料服務暫時無法使用");
    const data=await res.json();
    earthquakeFeatures=data.features || [];
    renderEarthquakes();
    showMessage("quakeMessage",`已取得 ${earthquakeFeatures.length} 筆資料 · ${new Date().toLocaleString("zh-TW")}`);
    $("updatedAt").textContent=`更新 ${new Date().toLocaleTimeString("zh-TW",{hour:"2-digit",minute:"2-digit"})}`;
  } catch(err) {
    showMessage("quakeMessage",`${err.message}。請稍後按「更新資料」重試。`,true);
  } finally { $("refreshQuakes").disabled=false; }
}
$("cityForm").addEventListener("submit", e=>{e.preventDefault();const city=$("cityInput").value.trim();if(city)loadWeather(city);});
document.querySelectorAll(".range-btn").forEach(btn=>btn.addEventListener("click",()=>{
  document.querySelectorAll(".range-btn").forEach(b=>b.classList.remove("active"));
  btn.classList.add("active");activeRange=btn.dataset.range;loadEarthquakes();
}));
$("magnitudeFilter").addEventListener("change",renderEarthquakes);
$("refreshQuakes").addEventListener("click",loadEarthquakes);

initMap();
loadWeather("Taipei");
loadEarthquakes();
setInterval(loadEarthquakes,5*60*1000);
setInterval(()=>{const city=$("cityInput").value.trim();if(city)loadWeather(city);},15*60*1000);
