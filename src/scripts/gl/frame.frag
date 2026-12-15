#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform vec4 uRect;
uniform sampler2D uA;
uniform sampler2D uB;
uniform vec2 uSA, uSB, uFA, uFB, uPtr;
uniform float uMix, uTime, uVel, uMode, uNight, uDusk, uPtrOn;
uniform vec3 uInk;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
}
// object-fit: cover with object-position = focus
vec2 cover(vec2 uv, vec2 box, vec2 img, vec2 focus) {
  float rb = box.x / box.y, ri = img.x / img.y;
  vec2 s = ri > rb ? vec2(rb / ri, 1.) : vec2(1., ri / rb);
  return uv * s + (1. - s) * focus;
}
vec3 A(vec2 uv, vec2 box) { return texture2D(uA, clamp(cover(uv, box, uSA, uFA), .0005, .9995)).rgb; }
vec3 B(vec2 uv, vec2 box) { return texture2D(uB, clamp(cover(uv, box, uSB, uFB), .0005, .9995)).rgb; }

void main() {
  vec2 P = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 box = uRect.zw;
  vec2 uv = (P - uRect.xy) / box;
  if (uv.x < 0. || uv.y < 0. || uv.x > 1. || uv.y > 1.) { gl_FragColor = vec4(0.); return; }
  float asp = box.x / box.y;
  vec2 q = (uv - .5) * vec2(asp, 1.);
  vec2 toUv = vec2(1. / asp, 1.);
  float v = clamp(abs(uVel) / 45., 0., 1.);
  float m = uMix;
  float live = step(.0005, m) * step(m, .9995);
  vec3 col;
  int mode = int(uMode + .5);

  if (mode == 0) {
    // HOTELS — water. The next photo opens as a moon gate from the lower middle; its rim refracts like a pool edge.
    vec2 c = vec2(0., .2);
    float d = length(q - c);
    float R = m * (length(vec2(asp * .5, .7)) + .12);
    float edge = d - R + (noise(q * 5. + uTime * .35) - .5) * .045 * live;
    float inside = 1. - smoothstep(-.01, .01, edge);
    float rim = exp(-edge * edge * 700.) * live;
    vec2 dir = normalize(q - c + 1e-4) * toUv;
    vec2 sway = vec2(sin(uv.y * 21. + uTime * 1.6), cos(uv.x * 17. + uTime * 1.25)) * (.0009 + .0055 * v);
    float pd = length((P - uPtr) / box.y);
    vec2 pdir = normalize(P - uPtr + 1e-4) / box * box.y;
    vec2 ripple = pdir * sin(pd * 70. - uTime * 5.) * exp(-pd * 7.) * .0045 * uPtrOn;
    vec3 a = A(uv + sway + ripple + dir * rim * .03, box);
    vec3 b = B(uv + sway * 1.2 + ripple - dir * rim * .02, box);
    col = mix(a, b, inside) + rim * .07;
  } else if (mode == 1) {
    // SOOS — sound. Waves travel out from the centre while you scroll; the next photo arrives in rings.
    float d = length(q);
    vec2 dir = normalize(q + 1e-4) * toUv;
    float wave = sin(d * 58. - uTime * 8.) * exp(-d * 1.2);
    vec2 off = dir * wave * (.0008 + .011 * v);
    float R = m * (length(vec2(asp * .5, .5)) + .12);
    float ring = step(.5, fract(d * 16.));
    float inside = step(d + .045 * ring * live, R);
    float rim = exp(-pow((d - R) * 14., 2.)) * live;
    vec3 a = A(uv + off + dir * rim * .025, box);
    vec3 b = B(uv + off - dir * rim * .018, box);
    col = mix(a, b, inside);
  } else if (mode == 2) {
    // MIRIAM — the collage. Nine cells; each turns over like a sheet of paper, in its own order.
    vec2 g = vec2(3.);
    vec2 cell = floor(uv * g);
    vec2 cuv = fract(uv * g);
    float order = mod((cell.y * 3. + cell.x) * 4., 9.);
    float lp = clamp((m - order / 9. * .55) / .45, 0., 1.);
    lp = lp * lp * (3. - 2. * lp);
    float mask = step(1. - lp, cuv.y);
    vec2 drift = vec2(0., (cell.x - 1.) * .0035 * v);
    vec3 a = A(uv + drift, box);
    vec3 b = B(uv + drift + vec2(0., (1. - lp) * .05 / g.y), box);
    float shade = 1. - .06 * exp(-pow((cuv.y - (1. - lp)) * 40., 2.)) * live;
    col = mix(a, b, mask) * shade;
  } else if (mode == 3) {
    // LOVELAB — light you can wear. A 32° diagonal wipe with a specular edge; a glint runs along it as you scroll.
    float an = radians(32.);
    vec2 dir = vec2(cos(an), -sin(an));
    float rng = abs(dir.x) * asp * .5 + abs(dir.y) * .5;
    float sn = (dot(q, dir) + rng) / (2. * rng);
    float e = m * 1.24 - .12;
    float mask = 1. - smoothstep(e - .012, e + .012, sn);
    float band = exp(-pow((sn - e) / .045, 2.)) * live;
    vec2 off = dir * toUv * band * .018;
    vec3 a = A(uv + off, box), b = B(uv - off, box);
    col = mix(a, b, mask) + band * .18;
    float gpos = fract(uTime * .07);
    col += exp(-pow((sn - gpos * 1.4 + .2) / .035, 2.)) * v * .16;
  } else {
    // APOLLO — glass. The next photo is seen through a growing lens; café by day, wine bar by night.
    float d = length(q);
    float R = m * (length(vec2(asp * .5, .5)) + .12);
    float inside = 1. - smoothstep(R - .008, R + .008, d);
    float rim = exp(-pow((d - R) * 20., 2.)) * live;
    float k = clamp(d / max(R, .001), 0., 1.);
    vec2 uvL = (q * (1. - .16 * k * k * (1. - m))) * toUv + .5;
    vec2 haze = vec2(noise(uv * 7. + uTime * .5) - .5, noise(uv * 7. - uTime * .45 + 3.) - .5) * .007 * v;
    vec3 a = A(uv + haze, box), b = B(mix(uv, uvL, inside) + haze, box);
    col = mix(a, b, inside) + rim * .05;
  }
  col *= mix(vec3(1.), vec3(.64, .56, .54), uNight);
  col = mix(col, uInk, uDusk);
  gl_FragColor = vec4(col, 1.);
}
