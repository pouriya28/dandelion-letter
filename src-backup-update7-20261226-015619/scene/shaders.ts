export const vertexShader = /* glsl */ `
  attribute vec3 color;
  attribute vec3 aPivot;
  attribute vec3 aDir;
  attribute vec4 aRand;
  uniform float uTime;
  uniform float uBlow; // ثانیه از لحظه‌ی فوت؛ منفی یعنی هنوز فوت نشده
  varying vec3 vColor;
  varying float vAlpha;

  vec3 rotateAxis(vec3 v, vec3 k, float a) {
    return v * cos(a) + cross(k, v) * sin(a) + k * dot(k, v) * (1.0 - cos(a));
  }

  void main() {
    // دانه‌های سمت رو به باد زودتر جدا می‌شوند
    float delay = (1.0 - (aDir.x * 0.5 + 0.5)) * 2.6 + aRand.x * 1.6;
    float t = max(uBlow - delay, 0.0);
    float go = smoothstep(0.0, 1.2, t);

    // چتر به‌آرامی رو به بالا می‌چرخد (مثل چتر نجات)
    vec3 axis = cross(aDir, vec3(0.0, 1.0, 0.0));
    axis = length(axis) < 0.001 ? vec3(1.0, 0.0, 0.0) : normalize(axis);
    float angle = acos(clamp(aDir.y, -1.0, 1.0)) * smoothstep(0.0, 3.0, t);
    angle += sin(t * 1.7 + aRand.y * 6.28) * 0.35 * go;

    vec3 p = aPivot + rotateAxis(position - aPivot, axis, angle);

    // مسیر باد همراه با تلاطم
    p.x += t * (0.18 + aRand.y * 0.3) * go + sin(t * 1.3 + aRand.z * 6.28) * 0.22 * go;
    p.y += t * (0.12 + aRand.z * 0.34) * go + sin(t * 0.9 + aRand.w * 6.28) * 0.18 * go;
    p.z += t * (aRand.w - 0.5) * 0.7 * go;

    // لرزش ریز قبل از جدا شدن
    p.x += sin(uTime * 1.4 + aRand.x * 6.28) * 0.006;

    vColor = color;
    vAlpha = 1.0 - smoothstep(5.0, 9.0, t);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

export const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    gl_FragColor = vec4(vColor, vAlpha * 0.55);
  }
`;
