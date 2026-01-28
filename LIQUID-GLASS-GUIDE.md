# Liquid Glass 效果使用指南

## 📖 简介

Liquid Glass 是一个基于物理折射计算的玻璃态效果库，可以为 UI 组件添加真实的液体玻璃质感。

## 🎯 核心原理

通过 SVG 滤镜实现：
1. **位移贴图（Displacement Map）** - 基于物理折射计算生成
2. **高斯模糊（Gaussian Blur）** - 模拟玻璃的模糊效果
3. **镜面高光（Specular Highlight）** - 增强玻璃质感
4. **饱和度增强** - 让颜色更鲜艳

---

## 🚀 快速开始

### 1. 引入文件

```html
<!DOCTYPE html>
<html>
<head>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <!-- 你的内容 -->
  
  <script src="liquid-glass.js" defer></script>
  <script src="your-init-script.js" defer></script>
</body>
</html>
```

### 2. HTML 结构

为需要应用效果的元素添加 ID：

```html
<!-- 按钮示例 -->
<button class="my-button" id="glass-button-1">
  点击我
</button>

<!-- 卡片示例 -->
<div class="card" id="glass-card-1">
  <h3>标题</h3>
  <p>内容</p>
</div>

<!-- 导航栏示例 -->
<nav class="navbar" id="glass-navbar">
  <!-- 导航项 -->
</nav>
```

### 3. CSS 样式

添加基础的玻璃态样式：

```css
/* 基础玻璃态样式 */
.my-button {
  background: rgba(255, 255, 255, 0.6);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  border-radius: 12px;
  padding: 12px 24px;
}

.card {
  background: rgba(255, 255, 255, 0.6);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  border-radius: 16px;
  padding: 20px;
}

.navbar {
  background: rgba(255, 255, 255, 0.6);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.3);
}
```

### 4. JavaScript 初始化

```javascript
document.addEventListener('DOMContentLoaded', function() {
  // 检查 liquid-glass.js 是否加载
  if (typeof createLiquidGlassFilter === 'undefined') {
    console.error('liquid-glass.js 未加载');
    return;
  }

  // 应用滤镜到按钮
  applyLiquidGlass('glass-button-1', {
    width: 120,
    height: 44,
    radius: 22,
    bezelWidth: 20
  });

  // 应用滤镜到卡片
  applyLiquidGlass('glass-card-1', {
    width: 300,
    height: 200,
    radius: 16,
    bezelWidth: 20
  });

  // 应用滤镜到导航栏
  applyLiquidGlass('glass-navbar', {
    width: 390,
    height: 60,
    radius: 30,
    bezelWidth: 25
  });
});

// 辅助函数：应用 Liquid Glass 滤镜
function applyLiquidGlass(elementId, customParams = {}) {
  const element = document.getElementById(elementId);
  if (!element) {
    console.warn(`元素 #${elementId} 未找到`);
    return;
  }

  // 默认参数
  const defaultParams = {
    glassThickness: 70,
    refractiveIndex: 1.5,
    bezelType: 'convex',
    blur: 1,
    scaleRatio: 0.7,
    specularOpacity: 0.2,
    specularSaturation: 4
  };

  // 合并参数
  const params = { ...defaultParams, ...customParams };
  const filterId = `lg-filter-${elementId}`;
  params.id = filterId;

  // 创建滤镜
  const filter = createLiquidGlassFilter(params);
  
  // 移除旧滤镜（如果存在）
  const oldFilter = document.getElementById(filterId);
  if (oldFilter) {
    oldFilter.parentElement.remove();
  }

  // 添加新滤镜到 DOM
  document.body.appendChild(filter);
  
  // 应用滤镜到元素
  element.style.backdropFilter = `url(#${filterId})`;
  element.style.webkitBackdropFilter = `url(#${filterId})`;
}
```

---

## ⚙️ 参数详解

### 必需参数

| 参数 | 类型 | 说明 | 示例 |
|------|------|------|------|
| `width` | Number | 元素宽度（像素） | `300` |
| `height` | Number | 元素高度（像素） | `200` |
| `radius` | Number | 圆角半径（像素） | `16` |
| `bezelWidth` | Number | 边框宽度（像素） | `20` |

### 可选参数

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `id` | String | `'liquid-glass-filter'` | 滤镜的唯一 ID |
| `glassThickness` | Number | `70` | 玻璃厚度 |
| `refractiveIndex` | Number | `1.5` | 折射率（1.0-2.0） |
| `bezelType` | String | `'convex'` | 表面类型：`'convex'`, `'concave'`, `'lip'`, `'convexCircle'` |
| `blur` | Number | `1` | 模糊程度（0-5） |
| `scaleRatio` | Number | `0.7` | 折射强度（0-1） |
| `specularOpacity` | Number | `0.2` | 高光透明度（0-1） |
| `specularSaturation` | Number | `4` | 高光饱和度（0-10） |
| `specularAngle` | Number | `Math.PI / 3` | 高光角度（弧度） |

---

## 📐 尺寸计算指南

### 如何确定参数？

1. **width & height**: 元素的实际尺寸
2. **radius**: 元素的 `border-radius` 值
3. **bezelWidth**: 通常设置为 `radius - 2` 到 `radius + 5` 之间

### 常见组件尺寸参考

```javascript
// 小按钮
{
  width: 80,
  height: 36,
  radius: 18,
  bezelWidth: 16
}

// 中等按钮
{
  width: 120,
  height: 44,
  radius: 22,
  bezelWidth: 20
}

// 大按钮/输入框
{
  width: 300,
  height: 48,
  radius: 24,
  bezelWidth: 22
}

// 卡片
{
  width: 300,
  height: 200,
  radius: 16,
  bezelWidth: 20
}

// 导航栏
{
  width: 390,
  height: 60,
  radius: 30,
  bezelWidth: 25
}

// 标签/芯片
{
  width: 100,
  height: 40,
  radius: 20,
  bezelWidth: 18
}
```

---

## 🎨 样式最佳实践

### 1. 背景颜色

```css
/* 浅色玻璃 */
background: rgba(255, 255, 255, 0.6);

/* 深色玻璃 */
background: rgba(0, 0, 0, 0.6);

/* 彩色玻璃 */
background: rgba(100, 150, 255, 0.5);
```

### 2. 边框

```css
/* 浅色边框 */
border: 1px solid rgba(255, 255, 255, 0.3);

/* 深色边框 */
border: 1px solid rgba(0, 0, 0, 0.1);
```

### 3. 阴影

```css
/* 轻微阴影 */
box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);

/* 中等阴影 */
box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);

/* 强烈阴影 */
box-shadow: 0 12px 32px rgba(0, 0, 0, 0.18);
```

### 4. 完整示例

```css
.glass-component {
  /* 背景 */
  background: rgba(255, 255, 255, 0.6);
  
  /* 模糊效果 */
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  
  /* 边框 */
  border: 1px solid rgba(255, 255, 255, 0.3);
  
  /* 圆角 */
  border-radius: 16px;
  
  /* 阴影 */
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  
  /* 过渡动画 */
  transition: all 0.3s ease;
}

.glass-component:hover {
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.18);
  transform: translateY(-2px);
}
```

---

## 🎭 表面类型对比

### convex（凸面）- 默认
最常用，适合大多数场景，边缘有轻微的放大效果。

```javascript
bezelType: 'convex'
```

### concave（凹面）
边缘有收缩效果，适合内嵌式设计。

```javascript
bezelType: 'concave'
```

### lip（唇形）
边缘有明显的凸起，适合需要强调边界的场景。

```javascript
bezelType: 'lip'
```

### convexCircle（圆形凸面）
更圆润的凸面效果。

```javascript
bezelType: 'convexCircle'
```

---

## 🔧 高级用法

### 动态更新滤镜

```javascript
function updateFilter(elementId, newParams) {
  const element = document.getElementById(elementId);
  if (!element) return;

  // 获取当前参数
  const currentParams = {
    width: 300,
    height: 200,
    radius: 16,
    bezelWidth: 20,
    // ... 其他参数
  };

  // 合并新参数
  const params = { ...currentParams, ...newParams };
  
  // 重新应用滤镜
  applyLiquidGlass(elementId, params);
}

// 使用示例
updateFilter('glass-card-1', {
  blur: 2,
  scaleRatio: 0.8
});
```

### 响应式设计

```javascript
function applyResponsiveGlass(elementId) {
  const element = document.getElementById(elementId);
  if (!element) return;

  // 获取元素实际尺寸
  const rect = element.getBoundingClientRect();
  
  applyLiquidGlass(elementId, {
    width: rect.width,
    height: rect.height,
    radius: 16,
    bezelWidth: 20
  });
}

// 监听窗口大小变化
window.addEventListener('resize', () => {
  applyResponsiveGlass('glass-card-1');
});
```

### 批量应用

```javascript
function applyGlassToMultiple(selector, params) {
  const elements = document.querySelectorAll(selector);
  
  elements.forEach((element, index) => {
    // 为每个元素添加唯一 ID（如果没有）
    if (!element.id) {
      element.id = `glass-element-${index}`;
    }
    
    applyLiquidGlass(element.id, params);
  });
}

// 使用示例
applyGlassToMultiple('.glass-button', {
  width: 120,
  height: 44,
  radius: 22,
  bezelWidth: 20
});
```

---

## 🎯 实战案例

### 案例 1: 玻璃态导航栏

```html
<nav class="glass-navbar" id="main-navbar">
  <div class="nav-item">首页</div>
  <div class="nav-item">关于</div>
  <div class="nav-item">联系</div>
</nav>
```

```css
.glass-navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  padding: 0 24px;
  gap: 24px;
  z-index: 1000;
}
```

```javascript
applyLiquidGlass('main-navbar', {
  width: window.innerWidth,
  height: 60,
  radius: 0,
  bezelWidth: 25
});
```

### 案例 2: 玻璃态卡片网格

```html
<div class="card-grid">
  <div class="glass-card" id="card-1">
    <h3>卡片 1</h3>
    <p>内容...</p>
  </div>
  <div class="glass-card" id="card-2">
    <h3>卡片 2</h3>
    <p>内容...</p>
  </div>
  <div class="glass-card" id="card-3">
    <h3>卡片 3</h3>
    <p>内容...</p>
  </div>
</div>
```

```css
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 24px;
  padding: 24px;
}

.glass-card {
  background: rgba(255, 255, 255, 0.6);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.glass-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.18);
}
```

```javascript
['card-1', 'card-2', 'card-3'].forEach(id => {
  applyLiquidGlass(id, {
    width: 280,
    height: 200,
    radius: 16,
    bezelWidth: 20
  });
});
```

### 案例 3: 玻璃态模态框

```html
<div class="modal-overlay" id="modal-overlay">
  <div class="glass-modal" id="glass-modal">
    <h2>标题</h2>
    <p>这是一个玻璃态模态框</p>
    <button class="glass-button" id="modal-button">确定</button>
  </div>
</div>
```

```css
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.glass-modal {
  width: 400px;
  max-width: 90vw;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 24px;
  padding: 32px;
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.2);
}

.glass-button {
  width: 100%;
  height: 48px;
  background: rgba(0, 0, 0, 0.8);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: none;
  border-radius: 12px;
  color: white;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.glass-button:hover {
  background: rgba(0, 0, 0, 0.9);
  transform: scale(1.02);
}
```

```javascript
applyLiquidGlass('glass-modal', {
  width: 400,
  height: 300,
  radius: 24,
  bezelWidth: 22,
  blur: 2
});

applyLiquidGlass('modal-button', {
  width: 336,
  height: 48,
  radius: 12,
  bezelWidth: 15
});
```

---

## ⚠️ 注意事项

### 1. 性能考虑

- SVG 滤镜会消耗一定的 GPU 资源
- 不建议在一个页面中应用超过 20 个滤镜
- 对于列表项，考虑只对可见区域应用滤镜

### 2. 浏览器兼容性

- 现代浏览器（Chrome 76+, Safari 9+, Firefox 70+）
- 需要 `backdrop-filter` 支持
- iOS Safari 需要 `-webkit-backdrop-filter` 前缀

### 3. 背景要求

- 效果在有颜色变化的背景上最明显
- 纯色背景可能看不出折射效果
- 建议使用渐变或图片背景

### 4. 尺寸精确度

- 确保 CSS 中的尺寸与 JS 参数一致
- 动态尺寸的元素需要在尺寸确定后再应用滤镜
- 响应式设计需要监听 resize 事件

---

## 🐛 常见问题

### Q: 为什么看不到效果？

A: 检查以下几点：
1. `liquid-glass.js` 是否正确加载
2. 元素是否有背景（需要有颜色变化的背景）
3. 浏览器是否支持 `backdrop-filter`
4. 滤镜 ID 是否唯一

### Q: 效果太强/太弱怎么办？

A: 调整以下参数：
- `blur`: 控制模糊程度
- `scaleRatio`: 控制折射强度
- `specularOpacity`: 控制高光强度

### Q: 如何提高性能？

A: 
1. 减少同时应用滤镜的元素数量
2. 使用较小的 `blur` 值
3. 避免在动画中频繁更新滤镜
4. 考虑使用 CSS `will-change` 属性

### Q: 移动端效果不佳？

A: 
1. 确保使用 `-webkit-backdrop-filter` 前缀
2. 适当降低 `blur` 和 `scaleRatio` 值
3. 测试目标设备的性能

---

## 📚 API 参考

### createLiquidGlassFilter(params)

创建一个 Liquid Glass SVG 滤镜。

**参数:**
- `params` (Object): 配置对象

**返回:**
- SVG 元素

**示例:**
```javascript
const filter = createLiquidGlassFilter({
  id: 'my-filter',
  width: 300,
  height: 200,
  radius: 16,
  bezelWidth: 20
});
document.body.appendChild(filter);
```

### surfaceFunctions

可用的表面函数对象。

```javascript
surfaceFunctions.convex      // 凸面
surfaceFunctions.concave     // 凹面
surfaceFunctions.lip         // 唇形
surfaceFunctions.convexCircle // 圆形凸面
```

---

## 🎓 学习资源

### 相关概念
- **折射率**: 光线通过不同介质时的弯曲程度
- **位移贴图**: 通过图像数据改变像素位置的技术
- **SVG 滤镜**: 可应用于 HTML 元素的图形效果

### 推荐阅读
- [MDN: backdrop-filter](https://developer.mozilla.org/en-US/docs/Web/CSS/backdrop-filter)
- [MDN: SVG Filters](https://developer.mozilla.org/en-US/docs/Web/SVG/Element/filter)
- [CSS Tricks: Glassmorphism](https://css-tricks.com/glassmorphism/)

---

## 📝 总结

Liquid Glass 效果的核心是：

1. **CSS 基础样式**: 半透明背景 + backdrop-filter
2. **SVG 滤镜**: 物理折射计算生成的位移贴图
3. **JavaScript 初始化**: 创建并应用滤镜到元素

记住三个关键步骤：
1. 添加 CSS 玻璃态样式
2. 为元素添加唯一 ID
3. 调用 `applyLiquidGlass()` 应用滤镜

---

**Happy Coding! 🎉**
