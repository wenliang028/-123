const CACHE_DURATION = 10 * 60 * 1000;
let searchTimeout = null;
let weatherCache = {};
let lastSearchedCity = null;

const cityNames = {
  'beijing': { name: '北京', lat: 39.9042, lon: 116.4074 },
  'shanghai': { name: '上海', lat: 31.2304, lon: 121.4737 },
  'guangzhou': { name: '广州', lat: 23.1291, lon: 113.2644 },
  'shenzhen': { name: '深圳', lat: 22.5431, lon: 114.0579 },
  'chengdu': { name: '成都', lat: 30.5728, lon: 104.0668 },
  'hangzhou': { name: '杭州', lat: 30.2741, lon: 120.1552 },
  'wuhan': { name: '武汉', lat: 30.5928, lon: 114.3055 },
  'xian': { name: '西安', lat: 34.3416, lon: 108.9398 },
  'nanjing': { name: '南京', lat: 32.0603, lon: 118.7969 },
  'chongqing': { name: '重庆', lat: 29.4316, lon: 106.9123 },
  'tianjin': { name: '天津', lat: 39.0842, lon: 117.2008 },
  'suzhou': { name: '苏州', lat: 31.3251, lon: 120.6296 },
  'zhengzhou': { name: '郑州', lat: 34.7466, lon: 113.6253 },
  'changsha': { name: '长沙', lat: 28.2280, lon: 112.9388 },
  'nanchang': { name: '南昌', lat: 28.6842, lon: 115.8922 },
  'kunming': { name: '昆明', lat: 25.0389, lon: 102.7183 },
  'harbin': { name: '哈尔滨', lat: 45.8038, lon: 126.5350 },
  'shenyang': { name: '沈阳', lat: 41.8045, lon: 123.4328 },
  'dalian': { name: '大连', lat: 38.9140, lon: 121.6147 },
  'qingdao': { name: '青岛', lat: 36.0671, lon: 120.3826 },
  'hong kong': { name: '香港', lat: 22.3193, lon: 114.1694 },
  'macao': { name: '澳门', lat: 22.1987, lon: 113.5439 },
  'taipei': { name: '台北', lat: 25.0330, lon: 121.5654 },
  'tokyo': { name: '东京', lat: 35.6762, lon: 139.6503 },
  'seoul': { name: '首尔', lat: 37.5665, lon: 126.9780 },
  'new york': { name: '纽约', lat: 40.7128, lon: -74.0060 },
  'london': { name: '伦敦', lat: 51.5074, lon: -0.1278 },
  'paris': { name: '巴黎', lat: 48.8566, lon: 2.3522 },
  'berlin': { name: '柏林', lat: 52.5200, lon: 13.4050 },
  'sydney': { name: '悉尼', lat: -33.8688, lon: 151.2093 },
  'moscow': { name: '莫斯科', lat: 55.7558, lon: 37.6173 },
  'singapore': { name: '新加坡', lat: 1.3521, lon: 103.8198 },
  'bangkok': { name: '曼谷', lat: 13.7563, lon: 100.5018 },
  'dubai': { name: '迪拜', lat: 25.2048, lon: 55.2708 },
  'los angeles': { name: '洛杉矶', lat: 34.0522, lon: -118.2437 },
  'chicago': { name: '芝加哥', lat: 41.8781, lon: -87.6298 },
  'san francisco': { name: '旧金山', lat: 37.7749, lon: -122.4194 },
  'toronto': { name: '多伦多', lat: 43.6532, lon: -79.3832 },
  'vancouver': { name: '温哥华', lat: 49.2827, lon: -123.1207 },
  'auckland': { name: '奥克兰', lat: -36.8485, lon: 174.7633 },
  'mumbai': { name: '孟买', lat: 19.0760, lon: 72.8777 },
  'delhi': { name: '新德里', lat: 28.6139, lon: 77.2090 },
  'cairo': { name: '开罗', lat: 30.0444, lon: 31.2357 },
  'capetown': { name: '开普敦', lat: -33.9249, lon: 18.4241 }
};

function getWeatherIcon(code) {
  if (code >= 0 && code <= 3) return '☀️';
  if (code >= 45 && code <= 48) return '🌫️';
  if (code >= 51 && code <= 67) return '🌧️';
  if (code >= 71 && code <= 84) return '❄️';
  if (code >= 85 && code <= 86) return '🌨️';
  if (code >= 95 && code <= 99) return '⛈️';
  return '☁️';
}

function getWeatherCondition(code) {
  const conditions = {
    0: '晴朗', 1: '晴', 2: '多云', 3: '阴天',
    45: '雾', 48: '霜雾',
    51: '小雨', 53: '中雨', 55: '大雨', 56: '冻雨', 57: '冻雨',
    61: '小雨', 63: '中雨', 65: '大雨', 66: '冻雨', 67: '冻雨',
    71: '小雪', 73: '中雪', 75: '大雪', 77: '雪粒',
    80: '阵雨', 81: '阵雨', 82: '强阵雨',
    85: '阵雪', 86: '强阵雪',
    95: '雷暴', 96: '雷暴伴冰雹', 99: '雷暴伴冰雹'
  };
  return conditions[code] || '未知';
}

function getCurrentTime() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${year}年${month}月${day}日 ${hours}:${minutes}`;
}

function showLoading() {
  document.getElementById('loading').classList.remove('hidden');
  document.getElementById('weather-content').style.display = 'none';
  document.getElementById('error-message').classList.add('hidden');
}

function hideLoading() {
  document.getElementById('loading').classList.add('hidden');
}

function showError(message) {
  const errorEl = document.getElementById('error-text');
  if (errorEl) errorEl.textContent = message;
  document.getElementById('error-message').classList.remove('hidden');
  document.getElementById('weather-content').style.display = 'none';
}

function hideError() {
  document.getElementById('error-message').classList.add('hidden');
}

function showWeather() {
  document.getElementById('weather-content').style.display = '';
}

function updateWeatherUI(data) {
  const cityEl = document.getElementById('city-name');
  const timeEl = document.getElementById('current-time');
  const iconEl = document.getElementById('weather-icon');
  const conditionEl = document.getElementById('weather-condition');
  const tempEl = document.getElementById('current-temp');
  const humidityEl = document.getElementById('humidity');
  const windEl = document.getElementById('wind-speed');
  const feelsEl = document.getElementById('feels-like');
  const visibilityEl = document.getElementById('visibility');

  if (cityEl) cityEl.textContent = data.city;
  if (timeEl) timeEl.textContent = data.currentTime;
  if (iconEl) iconEl.textContent = data.icon;
  if (conditionEl) conditionEl.textContent = data.condition;
  if (tempEl) tempEl.textContent = data.temp;
  if (humidityEl) humidityEl.textContent = data.humidity + '%';
  if (windEl) windEl.textContent = data.windSpeed + ' m/s';
  if (feelsEl) feelsEl.textContent = data.feelsLike + '°C';
  if (visibilityEl) visibilityEl.textContent = data.visibility + ' km';

  if (data.forecast) {
    data.forecast.forEach((day, index) => {
      const prefix = `day${index + 1}`;
      const highEl = document.getElementById(`${prefix}-high`);
      const lowEl = document.getElementById(`${prefix}-low`);
      const precipEl = document.getElementById(`${prefix}-precip`);
      const iconDayEl = document.getElementById(`${prefix}-icon`);

      if (highEl) highEl.textContent = day.high;
      if (lowEl) lowEl.textContent = day.low;
      if (precipEl) precipEl.textContent = day.precip;
      if (iconDayEl) iconDayEl.textContent = day.icon;
    });
  }

  showWeather();
}

async function fetchWeather(lat, lon, cityName) {
  const cacheKey = `${lat},${lon}`;
  const cached = weatherCache[cacheKey];

  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,visibility,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&timezone=auto&forecast_days=4`,
      { signal: controller.signal }
    );

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error('天气数据获取失败');
    }

    const data = await response.json();

    if (!data.current || !data.daily) {
      throw new Error('天气数据格式异常');
    }

    const result = {
      city: cityName,
      currentTime: getCurrentTime(),
      temp: Math.round(data.current.temperature_2m),
      humidity: data.current.relative_humidity_2m,
      feelsLike: Math.round(data.current.apparent_temperature),
      windSpeed: Math.round(data.current.wind_speed_10m),
      visibility: Math.round(data.current.visibility / 1000),
      icon: getWeatherIcon(data.current.weather_code),
      condition: getWeatherCondition(data.current.weather_code),
      forecast: []
    };

    for (let i = 1; i <= 3; i++) {
      result.forecast.push({
        high: Math.round(data.daily.temperature_2m_max[i]),
        low: Math.round(data.daily.temperature_2m_min[i]),
        precip: data.daily.precipitation_probability_max[i],
        icon: getWeatherIcon(data.daily.weather_code[i])
      });
    }

    weatherCache[cacheKey] = {
      timestamp: Date.now(),
      data: result
    };

    return result;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('请求超时，请检查网络连接后重试');
    }
    throw new Error(error.message || '获取天气数据失败，请检查网络连接');
  }
}

function searchCity(query) {
  const lowerQuery = query.toLowerCase().trim();

  for (const [key, city] of Object.entries(cityNames)) {
    if (key.includes(lowerQuery) || city.name.includes(query)) {
      return city;
    }
  }

  return null;
}

function showSuggestions(query) {
  const suggestions = [];
  const lowerQuery = query.toLowerCase().trim();

  for (const [key, city] of Object.entries(cityNames)) {
    if (key.includes(lowerQuery) || city.name.includes(query)) {
      suggestions.push(city);
    }
  }

  const container = document.getElementById('search-suggestions');

  if (!container || suggestions.length === 0 || !query) {
    if (container) container.classList.add('hidden');
    return;
  }

  container.innerHTML = suggestions.slice(0, 5).map(city => `
    <div class="suggestion-item px-4 py-3 hover:bg-blue-50 dark:hover:bg-gray-700 cursor-pointer flex items-center gap-3">
      <i class="fas fa-map-marker-alt text-blue-500 w-4"></i>
      <span class="text-gray-800 dark:text-white text-sm">${city.name}</span>
    </div>
  `).join('');

  container.classList.remove('hidden');

  container.querySelectorAll('.suggestion-item').forEach((div, index) => {
    div.addEventListener('click', () => {
      const inputEl = document.getElementById('search-input');
      if (inputEl) inputEl.value = suggestions[index].name;
      container.classList.add('hidden');
      handleSearch(suggestions[index]);
    });
  });
}

function debounceSearch(e) {
  clearTimeout(searchTimeout);
  const query = e.target.value;

  if (query.trim()) {
    searchTimeout = setTimeout(() => {
      showSuggestions(query);
    }, 500);
  } else {
    const container = document.getElementById('search-suggestions');
    if (container) container.classList.add('hidden');
  }
}

async function handleSearch(city) {
  if (!city) return;

  lastSearchedCity = city;
  showLoading();
  hideError();

  try {
    const weatherData = await fetchWeather(city.lat, city.lon, city.name);
    updateWeatherUI(weatherData);
  } catch (error) {
    showError(error.message || '未知错误');
  } finally {
    hideLoading();
  }
}

function handleSearchButton() {
  const inputEl = document.getElementById('search-input');
  if (!inputEl) return;

  const query = inputEl.value.trim();
  const city = searchCity(query);

  if (city) {
    const container = document.getElementById('search-suggestions');
    if (container) container.classList.add('hidden');
    handleSearch(city);
  } else {
    showError('未找到该城市，请尝试其他城市名称（如：北京、Shanghai）');
  }
}

function initTheme() {
  const isDarkMode = localStorage.getItem('darkMode') === 'true' ||
    (!localStorage.getItem('darkMode') && window.matchMedia('(prefers-color-scheme: dark)').matches);

  if (isDarkMode) {
    document.documentElement.classList.add('dark');
    const icon = document.getElementById('theme-icon');
    if (icon) {
      icon.classList.remove('fa-moon');
      icon.classList.add('fa-sun');
    }
  }
}

function toggleTheme() {
  const isDark = document.documentElement.classList.toggle('dark');
  localStorage.setItem('darkMode', isDark);

  const icon = document.getElementById('theme-icon');
  if (icon) {
    if (isDark) {
      icon.classList.remove('fa-moon');
      icon.classList.add('fa-sun');
    } else {
      icon.classList.remove('fa-sun');
      icon.classList.add('fa-moon');
    }
  }
}

function init() {
  initTheme();

  const searchInput = document.getElementById('search-input');
  const searchBtn = document.getElementById('search-btn');
  const themeToggle = document.getElementById('theme-toggle');
  const retryBtn = document.getElementById('retry-btn');

  if (searchInput) {
    searchInput.addEventListener('input', debounceSearch);
    searchInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        handleSearchButton();
      }
    });
  }

  if (searchBtn) {
    searchBtn.addEventListener('click', handleSearchButton);
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
  }

  if (retryBtn) {
    retryBtn.addEventListener('click', () => {
      if (lastSearchedCity) {
        handleSearch(lastSearchedCity);
      }
    });
  }

  document.addEventListener('click', (e) => {
    const container = document.getElementById('search-suggestions');
    if (container && !e.target.closest('.relative')) {
      container.classList.add('hidden');
    }
  });

  handleSearch({ name: '北京', lat: 39.9042, lon: 116.4074 });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
