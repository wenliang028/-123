# 天气预报网站

一个基于 Open-Meteo API 构建的轻量级天气预报查询网站，支持中文/英文城市搜索、实时天气展示、未来3天预报、暗黑/浅色模式切换等功能。

## 功能特性

- 🌍 **城市搜索**: 支持中文和英文城市名称搜索
- 🌡️ **实时天气**: 显示当前温度、天气状况、湿度、风力、体感温度、能见度
- 📅 **未来预报**: 展示未来3天的天气预报（最高/最低温、天气图标、降水概率）
- 🎨 **动态图标**: 根据天气状况显示相应的天气图标
- 📱 **响应式设计**: 完美适配手机、平板、电脑等各种设备
- 🌙 **主题切换**: 支持暗黑模式和浅色模式，可手动切换或跟随系统设置
- ⚡ **数据缓存**: 10分钟内重复查询不调用API，提升性能
- ⏱️ **搜索防抖**: 500ms防抖，避免频繁请求
- ❌ **错误处理**: 城市不存在、网络错误、API超时等异常情况提示

## 技术栈

- **前端**: HTML5 + JavaScript (ES6+)
- **样式**: TailwindCSS 3
- **图标**: Font Awesome 6
- **API**: Open-Meteo (无需API密钥)
- **部署**: Vercel

## 支持的城市

国内城市：北京、上海、广州、深圳、成都、杭州、武汉、西安、南京、重庆、天津、苏州、郑州、长沙、南昌、昆明、哈尔滨、沈阳、大连、青岛、香港、澳门、台北

国际城市：东京、首尔、纽约、伦敦、巴黎、柏林、悉尼、莫斯科、新加坡、曼谷、迪拜、洛杉矶、芝加哥、旧金山、多伦多、温哥华、奥克兰、孟买、新德里、开罗、开普敦

## 快速开始

### 安装依赖

```bash
npm install
```

### 本地开发

```bash
npm run dev
```

启动后访问 `http://localhost:3000`

### 构建生产版本

```bash
npm run build
```

构建产物将生成在 `dist` 目录

### 预览生产版本

```bash
npm run preview
```

## 项目结构

```
weather-app/
├── index.html          # 主页面
├── app.js              # 核心JavaScript逻辑
├── package.json        # 项目配置
├── vercel.json         # Vercel部署配置
└── README.md           # 项目说明文档
```

## Vercel 一键部署

点击下方按钮即可一键部署到 Vercel：

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-username/weather-app)

### 手动部署步骤

1. 安装 Vercel CLI：
```bash
npm install -g vercel
```

2. 登录 Vercel：
```bash
vercel login
```

3. 部署项目：
```bash
vercel
```

## 使用说明

1. 在搜索框中输入城市名称（支持中文或英文）
2. 点击搜索按钮或按回车键查询天气
3. 搜索时会显示相关城市建议，点击建议可快速选择
4. 点击右上角图标切换暗黑/浅色模式
5. 页面会自动缓存天气数据10分钟

## API 说明

本项目使用 Open-Meteo API 获取天气数据：

- **API 地址**: `https://api.open-meteo.com/v1/forecast`
- **特点**: 免费、无需API密钥、全球覆盖
- **数据更新频率**: 每小时更新

## 浏览器兼容性

- Chrome (推荐)
- Firefox
- Safari
- Edge

## License

MIT