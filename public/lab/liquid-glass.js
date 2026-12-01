// Liquid Glass 效果实现
// 基于物理折射计算的位移贴图生成

// 表面形状函数
const surfaceFunctions = {
  convex: (x) => Math.pow(1 - Math.pow(1 - x, 4), 1 / 4),
  convexCircle: (x) => Math.sqrt(1 - (1 - x) ** 2),
  concave: (x) => 1 - Math.sqrt(1 - (1 - x) ** 2),
  lip: (x) => {
    const convex = Math.pow(1 - Math.pow(1 - x * 2, 4), 1 / 4);
    const concave = 1 - Math.sqrt(1 - (1 - x) ** 2) + 0.1;
    const smootherstep = 6 * x ** 5 - 15 * x ** 4 + 10 * x ** 3;
    return convex * (1 - smootherstep) + concave * smootherstep;
  }
};

// 计算预位移映射（基于物理折射）
function calculateDisplacementMap(
  glassThickness = 200,
  bezelWidth = 50,
  bezelHeightFn = surfaceFunctions.convex,
  refractiveIndex = 1.5,
  samples = 128
) {
  const eta = 1 / refractiveIndex;

  function refract(normalX, normalY) {
    const dot = normalY;
    const k = 1 - eta * eta * (1 - dot * dot);
    if (k < 0) {
      return null; // 全内反射
    }
    const kSqrt = Math.sqrt(k);
    return [
      -(eta * dot + kSqrt) * normalX,
      eta - (eta * dot + kSqrt) * normalY,
    ];
  }

  return Array.from({ length: samples }, (_, i) => {
    const x = i / samples;
    const y = bezelHeightFn(x);

    const dx = x < 1 ? 0.0001 : -0.0001;
    const y2 = bezelHeightFn(x + dx);
    const derivative = (y2 - y) / dx;
    const magnitude = Math.sqrt(derivative * derivative + 1);
    const normal = [-derivative / magnitude, -1 / magnitude];
    const refracted = refract(normal[0], normal[1]);

    if (!refracted) {
      return 0;
    } else {
      const remainingHeightOnBezel = y * bezelWidth;
      const remainingHeight = remainingHeightOnBezel + glassThickness;
      return refracted[0] * (remainingHeight / refracted[1]);
    }
  });
}

// 生成位移贴图图像数据
function calculateDisplacementMap2(
  canvasWidth,
  canvasHeight,
  objectWidth,
  objectHeight,
  radius,
  bezelWidth,
  maximumDisplacement,
  precomputedDisplacementMap,
  dpr = 2
) {
  const bufferWidth = canvasWidth * dpr;
  const bufferHeight = canvasHeight * dpr;
  const imageData = new ImageData(bufferWidth, bufferHeight);

  // 填充中性色（128, 128, 0, 255）
  const neutral = 0xff008080;
  new Uint32Array(imageData.data.buffer).fill(neutral);

  const radius_ = radius * dpr;
  const bezel = bezelWidth * dpr;

  const radiusSquared = radius_ ** 2;
  const radiusPlusOneSquared = (radius_ + 1) ** 2;
  const radiusMinusBezelSquared = (radius_ - bezel) ** 2;

  const objectWidth_ = objectWidth * dpr;
  const objectHeight_ = objectHeight * dpr;
  const widthBetweenRadiuses = objectWidth_ - radius_ * 2;
  const heightBetweenRadiuses = objectHeight_ - radius_ * 2;

  const objectX = (bufferWidth - objectWidth_) / 2;
  const objectY = (bufferHeight - objectHeight_) / 2;

  for (let y1 = 0; y1 < objectHeight_; y1++) {
    for (let x1 = 0; x1 < objectWidth_; x1++) {
      const idx = ((objectY + y1) * bufferWidth + objectX + x1) * 4;

      const isOnLeftSide = x1 < radius_;
      const isOnRightSide = x1 >= objectWidth_ - radius_;
      const isOnTopSide = y1 < radius_;
      const isOnBottomSide = y1 >= objectHeight_ - radius_;

      const x = isOnLeftSide
        ? x1 - radius_
        : isOnRightSide
        ? x1 - radius_ - widthBetweenRadiuses
        : 0;

      const y = isOnTopSide
        ? y1 - radius_
        : isOnBottomSide
        ? y1 - radius_ - heightBetweenRadiuses
        : 0;

      const distanceToCenterSquared = x * x + y * y;

      const isInBezel =
        distanceToCenterSquared <= radiusPlusOneSquared &&
        distanceToCenterSquared >= radiusMinusBezelSquared;

      if (isInBezel) {
        const opacity =
          distanceToCenterSquared < radiusSquared
            ? 1
            : 1 -
              (Math.sqrt(distanceToCenterSquared) - Math.sqrt(radiusSquared)) /
                (Math.sqrt(radiusPlusOneSquared) - Math.sqrt(radiusSquared));

        const distanceFromCenter = Math.sqrt(distanceToCenterSquared);
        const distanceFromSide = radius_ - distanceFromCenter;

        const cos = x / distanceFromCenter;
        const sin = y / distanceFromCenter;

        const bezelIndex =
          ((distanceFromSide / bezel) * precomputedDisplacementMap.length) | 0;
        const distance = precomputedDisplacementMap[bezelIndex] ?? 0;

        const dX = (-cos * distance) / maximumDisplacement;
        const dY = (-sin * distance) / maximumDisplacement;

        imageData.data[idx] = 128 + dX * 127 * opacity; // R
        imageData.data[idx + 1] = 128 + dY * 127 * opacity; // G
        imageData.data[idx + 2] = 0; // B
        imageData.data[idx + 3] = 255; // A
      }
    }
  }
  return imageData;
}

// 生成镜面高光贴图
function calculateRefractionSpecular(
  objectWidth,
  objectHeight,
  radius,
  bezelWidth,
  specularAngle = Math.PI / 3,
  dpr = 2
) {
  const bufferWidth = objectWidth * dpr;
  const bufferHeight = objectHeight * dpr;
  const imageData = new ImageData(bufferWidth, bufferHeight);

  const radius_ = radius * dpr;
  const bezel_ = bezelWidth * dpr;

  const specular_vector = [Math.cos(specularAngle), Math.sin(specularAngle)];

  const neutral = 0x00000000;
  new Uint32Array(imageData.data.buffer).fill(neutral);

  const radiusSquared = radius_ ** 2;
  const radiusPlusOneSquared = (radius_ + dpr) ** 2;
  const radiusMinusBezelSquared = (radius_ - bezel_) ** 2;

  const widthBetweenRadiuses = bufferWidth - radius_ * 2;
  const heightBetweenRadiuses = bufferHeight - radius_ * 2;

  for (let y1 = 0; y1 < bufferHeight; y1++) {
    for (let x1 = 0; x1 < bufferWidth; x1++) {
      const idx = (y1 * bufferWidth + x1) * 4;

      const isOnLeftSide = x1 < radius_;
      const isOnRightSide = x1 >= bufferWidth - radius_;
      const isOnTopSide = y1 < radius_;
      const isOnBottomSide = y1 >= bufferHeight - radius_;

      const x = isOnLeftSide
        ? x1 - radius_
        : isOnRightSide
        ? x1 - radius_ - widthBetweenRadiuses
        : 0;

      const y = isOnTopSide
        ? y1 - radius_
        : isOnBottomSide
        ? y1 - radius_ - heightBetweenRadiuses
        : 0;

      const distanceToCenterSquared = x * x + y * y;

      const isInBezel =
        distanceToCenterSquared <= radiusPlusOneSquared &&
        distanceToCenterSquared >= radiusMinusBezelSquared;

      if (isInBezel) {
        const distanceFromCenter = Math.sqrt(distanceToCenterSquared);
        const distanceFromSide = radius_ - distanceFromCenter;

        const opacity =
          distanceToCenterSquared < radiusSquared
            ? 1
            : 1 -
              (distanceFromCenter - Math.sqrt(radiusSquared)) /
                (Math.sqrt(radiusPlusOneSquared) - Math.sqrt(radiusSquared));

        const cos = x / distanceFromCenter;
        const sin = -y / distanceFromCenter;

        const dotProduct = Math.abs(
          cos * specular_vector[0] + sin * specular_vector[1]
        );

        const coefficient =
          dotProduct *
          Math.sqrt(1 - (1 - distanceFromSide / (1 * dpr)) ** 2);

        const color = 255 * coefficient;
        const finalOpacity = color * coefficient * opacity;

        imageData.data[idx] = color;
        imageData.data[idx + 1] = color;
        imageData.data[idx + 2] = color;
        imageData.data[idx + 3] = finalOpacity;
      }
    }
  }
  return imageData;
}

// 将 ImageData 转换为 Data URL
function imageDataToUrl(imageData) {
  const canvas = document.createElement('canvas');
  canvas.width = imageData.width;
  canvas.height = imageData.height;
  const ctx = canvas.getContext('2d');
  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL();
}

// 创建 Liquid Glass 滤镜
function createLiquidGlassFilter(params = {}) {
  const {
    id = 'liquid-glass-filter',
    width = 320,
    height = 56,
    radius = 28,
    bezelWidth = 27,
    glassThickness = 70,
    refractiveIndex = 1.5,
    bezelType = 'convex',
    blur = 1,
    scaleRatio = 0.7,
    specularOpacity = 0.2,
    specularSaturation = 4,
    specularAngle = Math.PI / 3
  } = params;

  // 选择表面函数
  const bezelHeightFn = surfaceFunctions[bezelType] || surfaceFunctions.convex;

  // 计算预位移映射
  const precomputedMap = calculateDisplacementMap(
    glassThickness,
    bezelWidth,
    bezelHeightFn,
    refractiveIndex
  );

  const maxDisplacement = Math.max(...precomputedMap.map((x) => Math.abs(x)));

  // 生成位移贴图
  const displacementMap = calculateDisplacementMap2(
    width,
    height,
    width,
    height,
    radius,
    bezelWidth,
    100,
    precomputedMap,
    2
  );

  // 生成镜面高光贴图
  const specularMap = calculateRefractionSpecular(
    width,
    height,
    radius,
    bezelWidth,
    specularAngle,
    2
  );

  // 转换为 Data URL
  const displacementMapUrl = imageDataToUrl(displacementMap);
  const specularMapUrl = imageDataToUrl(specularMap);

  // 计算最终缩放
  const scale = maxDisplacement * scaleRatio;

  // 创建 SVG 滤镜
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('style', 'display: none');
  svg.setAttribute('color-interpolation-filters', 'sRGB');

  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
  const filter = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
  filter.setAttribute('id', id);

  // 高斯模糊
  const blurEl = document.createElementNS('http://www.w3.org/2000/svg', 'feGaussianBlur');
  blurEl.setAttribute('in', 'SourceGraphic');
  blurEl.setAttribute('stdDeviation', blur.toString());
  blurEl.setAttribute('result', 'blurred_source');
  filter.appendChild(blurEl);

  // 位移贴图
  const displacementImage = document.createElementNS('http://www.w3.org/2000/svg', 'feImage');
  displacementImage.setAttribute('href', displacementMapUrl);
  displacementImage.setAttribute('x', '0');
  displacementImage.setAttribute('y', '0');
  displacementImage.setAttribute('width', width.toString());
  displacementImage.setAttribute('height', height.toString());
  displacementImage.setAttribute('result', 'displacement_map');
  filter.appendChild(displacementImage);

  // 应用位移
  const displacementMapEl = document.createElementNS('http://www.w3.org/2000/svg', 'feDisplacementMap');
  displacementMapEl.setAttribute('in', 'blurred_source');
  displacementMapEl.setAttribute('in2', 'displacement_map');
  displacementMapEl.setAttribute('scale', scale.toString());
  displacementMapEl.setAttribute('xChannelSelector', 'R');
  displacementMapEl.setAttribute('yChannelSelector', 'G');
  displacementMapEl.setAttribute('result', 'displaced');
  filter.appendChild(displacementMapEl);

  // 饱和度增强
  const saturate = document.createElementNS('http://www.w3.org/2000/svg', 'feColorMatrix');
  saturate.setAttribute('in', 'displaced');
  saturate.setAttribute('type', 'saturate');
  saturate.setAttribute('values', specularSaturation.toString());
  saturate.setAttribute('result', 'displaced_saturated');
  filter.appendChild(saturate);

  // 镜面高光贴图
  const specularImage = document.createElementNS('http://www.w3.org/2000/svg', 'feImage');
  specularImage.setAttribute('href', specularMapUrl);
  specularImage.setAttribute('x', '0');
  specularImage.setAttribute('y', '0');
  specularImage.setAttribute('width', width.toString());
  specularImage.setAttribute('height', height.toString());
  specularImage.setAttribute('result', 'specular_layer');
  filter.appendChild(specularImage);

  // 合成高光
  const composite = document.createElementNS('http://www.w3.org/2000/svg', 'feComposite');
  composite.setAttribute('in', 'displaced_saturated');
  composite.setAttribute('in2', 'specular_layer');
  composite.setAttribute('operator', 'in');
  composite.setAttribute('result', 'specular_saturated');
  filter.appendChild(composite);

  // 高光透明度
  const componentTransfer = document.createElementNS('http://www.w3.org/2000/svg', 'feComponentTransfer');
  componentTransfer.setAttribute('in', 'specular_layer');
  componentTransfer.setAttribute('result', 'specular_faded');
  const funcA = document.createElementNS('http://www.w3.org/2000/svg', 'feFuncA');
  funcA.setAttribute('type', 'linear');
  funcA.setAttribute('slope', specularOpacity.toString());
  componentTransfer.appendChild(funcA);
  filter.appendChild(componentTransfer);

  // 混合高光饱和度
  const blend1 = document.createElementNS('http://www.w3.org/2000/svg', 'feBlend');
  blend1.setAttribute('in', 'specular_saturated');
  blend1.setAttribute('in2', 'displaced');
  blend1.setAttribute('mode', 'normal');
  blend1.setAttribute('result', 'withSaturation');
  filter.appendChild(blend1);

  // 最终混合
  const blend2 = document.createElementNS('http://www.w3.org/2000/svg', 'feBlend');
  blend2.setAttribute('in', 'specular_faded');
  blend2.setAttribute('in2', 'withSaturation');
  blend2.setAttribute('mode', 'normal');
  filter.appendChild(blend2);

  defs.appendChild(filter);
  svg.appendChild(defs);

  return svg;
}

// 导出到全局作用域（用于浏览器环境）
if (typeof window !== 'undefined') {
  window.createLiquidGlassFilter = createLiquidGlassFilter;
  window.surfaceFunctions = surfaceFunctions;
  window.calculateDisplacementMap = calculateDisplacementMap;
  window.calculateDisplacementMap2 = calculateDisplacementMap2;
  window.calculateRefractionSpecular = calculateRefractionSpecular;
}

// 导出函数（用于 Node.js 环境）
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    createLiquidGlassFilter,
    surfaceFunctions,
    calculateDisplacementMap,
    calculateDisplacementMap2,
    calculateRefractionSpecular
  };
}

