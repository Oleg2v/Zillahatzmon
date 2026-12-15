// Six service photos hung on the inside of a ring around you. Scroll turns the ring one photo at a time;
// the pointer (or phone tilt) lets you look around a little. Photos away from you sink into her ink.
import { WebGLRenderer, Scene, PerspectiveCamera, Mesh, PlaneGeometry, MeshBasicMaterial, CanvasTexture, Color, Group, SRGBColorSpace, LinearFilter } from 'three';
import { S, onFrame, finePointer } from './core';
import { svcState } from './services';

export function mount(box: HTMLElement, imgs: HTMLImageElement[], sec: HTMLElement) {
  let renderer: WebGLRenderer;
  try { renderer = new WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' }); }
  catch { return; }
  const ink = new Color('#372B29');
  renderer.setClearColor(ink, 1);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  box.append(renderer.domElement);
  const scene = new Scene();
  const cam = new PerspectiveCamera(50, 1, 0.1, 100);
  const ring = new Group();
  scene.add(ring);
  const n = imgs.length, R = 10, step = (Math.PI * 2) / n, gap = 0.12;
  const arc = (step - gap) * R, ht = arc * 1.25;
  const mats: MeshBasicMaterial[] = [];
  imgs.forEach((img, i) => {
    const geo = new PlaneGeometry(arc, ht, 40, 1);
    const pos = geo.attributes.position;
    for (let v = 0; v < pos.count; v++) {
      const x = pos.getX(v), a = i * step + x / R;
      pos.setXYZ(v, R * Math.sin(a), pos.getY(v), -R * Math.cos(a));
    }
    geo.computeBoundingSphere();
    const mat = new MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false });
    mats.push(mat);
    // no blank white panel while the photo is still on its way
    const mesh = new Mesh(geo, mat);
    mesh.visible = false;
    // An <img> chosen from a srcset reports its size in CSS px, not the pixels it decoded, so three
    // would allocate the wrong texture size. Copy the decoded pixels to a canvas of known size first.
    const apply = async () => {
      if (!img.naturalWidth) return;
      try {
        const bmp = await createImageBitmap(img);
        const k = Math.min(1, 1280 / bmp.width);
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k));
        c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
        bmp.close?.();
        const tex = new CanvasTexture(c);
        tex.colorSpace = SRGBColorSpace; tex.minFilter = LinearFilter; tex.generateMipmaps = false;
        const ia = c.width / c.height, pa = arc / ht;
        if (ia > pa) { tex.repeat.set(pa / ia, 1); tex.offset.set((1 - pa / ia) / 2, 0); }
        else { tex.repeat.set(1, ia / pa); tex.offset.set(0, (1 - ia / pa) / 2); }
        mat.map?.dispose(); mat.map = tex; mat.needsUpdate = true;
        mesh.visible = true;
        // the ring takes over from the flat photos once the photo facing you is on it
        if (i === 0) sec.classList.add('three');
      } catch { /* the DOM photo stays as the fallback */ }
    };
    if (img.complete) apply();
    img.addEventListener('load', apply);
    ring.add(mesh);
  });

  let w = 0, h = 0, yaw = 0, pitch = 0, rot = 0, fov = 50;
  const size = () => {
    const r = box.getBoundingClientRect();
    if (r.width === w && r.height === h) return;
    w = r.width; h = r.height;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    // stand further back on narrow screens so one photo fills the width
    const narrow = w / h < 0.9;
    cam.position.set(0, 0, narrow ? R * 0.78 : R * 0.18);
    fov = narrow ? 58 : 50;
    cam.updateProjectionMatrix();
  };
  onFrame(() => {
    if (!svcState.visible) return;
    size();
    rot += (svcState.s * step - rot) * 0.08;
    ring.rotation.y = rot;
    mats.forEach((m, i) => {
      let d = i * step - rot; d = Math.atan2(Math.sin(d), Math.cos(d));
      const f = Math.max(0, 1 - Math.abs(d) / (step * 1.15));
      m.opacity = 0.16 + 0.84 * f * f;
    });
    let tx = 0, ty = 0;
    if (S.hasTilt) { tx = S.tiltX; ty = S.tiltY; }
    else if (finePointer) { tx = (S.px / S.vw) * 2 - 1; ty = (S.py / S.vh) * 2 - 1; }
    yaw += (-tx * 0.09 - yaw) * 0.05; pitch += (-ty * 0.05 - pitch) * 0.05;
    cam.rotation.set(pitch, yaw, 0);
    const f = fov + Math.min(8, Math.abs(S.vel) * 0.12);
    if (Math.abs(cam.fov - f) > 0.01) { cam.fov += (f - cam.fov) * 0.1; cam.updateProjectionMatrix(); }
    renderer.render(scene, cam);
  });
}
