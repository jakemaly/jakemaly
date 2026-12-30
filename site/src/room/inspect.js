// Inspect: pick a keepsake up out of the room and turn it in your hands.
// A small scene of its own, drawn over the room: the room dims behind a soft backdrop, the object
// floats in front of it under a three-point light, turning slowly until you drag it.
import * as THREE from 'three';

export function createInspector(renderer) {
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(26, 1, 0.05, 40);
  cam.position.set(0, 0.32, 3.4);
  cam.lookAt(0, 0, 0);

  scene.add(new THREE.HemisphereLight(0xfff7ec, 0x8a7a66, 1.25));
  const key = new THREE.DirectionalLight(0xfff1dc, 2.6);
  key.position.set(1.6, 2.4, 2.2);
  const rim = new THREE.DirectionalLight(0xdfe9ff, 1.5);
  rim.position.set(-2.2, 1.2, -1.8);
  const low = new THREE.DirectionalLight(0xffe6cc, 0.55);
  low.position.set(0, -2, 1.5);
  scene.add(key, rim, low);

  // backdrop: a full-screen veil in the page's colour, soft vignette, drawn first
  const veilU = { uA: { value: 0 }, uCol: { value: new THREE.Color(0xf1ebe1) }, uEdge: { value: new THREE.Color(0xe2d8c8) } };
  const veil = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms: veilU,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: 'uniform float uA; uniform vec3 uCol; uniform vec3 uEdge; varying vec2 vUv; void main(){ float d = length((vUv - 0.5) * vec2(1.25, 1.0)); vec3 c = mix(uCol, uEdge, smoothstep(0.15, 0.85, d)); gl_FragColor = vec4(c, uA); }',
    })
  );
  veil.frustumCulled = false;
  // its own pass, before the object: a transparent mesh in the same scene would be drawn after (over) it
  const veilScene = new THREE.Scene();
  veilScene.add(veil);

  // a soft contact shadow under the object
  const shadowTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(60,45,30,0.42)');
    g.addColorStop(1, 'rgba(60,45,30,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, toneMapped: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.46;
  scene.add(shadow);

  const holder = new THREE.Group(); // turned by drag + idle spin
  const tilt = new THREE.Group(); // the object's own best angle
  holder.add(tilt);
  scene.add(holder);

  let obj = null;
  let open = 0; // 0..1 fade
  let target = 0;
  let spinY = 0;
  let spinX = 0;
  let velY = 0.35;
  let dragging = false;
  let lastDrag = -1e9;
  let frame = null; // { x, y, w, h } in CSS px: centre the object here
  let onDone = null;

  function dispose(o) {
    o.traverse((m) => {
      if (m.geometry) m.geometry.dispose();
      const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
      mats.forEach((mt) => { if (mt.map && mt.map.isCanvasTexture) mt.map.dispose(); mt.dispose(); });
    });
  }

  return {
    get active() { return open > 0.001 || target > 0; },
    get isOpen() { return target > 0; },
    setTheme(night) {
      veilU.uCol.value.set(night ? 0x14171d : 0xf1ebe1);
      veilU.uEdge.value.set(night ? 0x0b0d11 : 0xe2d8c8);
      shadow.material.color.set(night ? 0x000000 : 0xffffff);
    },
    setFrame(r) { frame = r; },
    // object: an Object3D built fresh for this; pose: [rx, ry, rz] that shows it best
    open(object, pose = [0, 0, 0]) {
      if (obj) { tilt.remove(obj); dispose(obj); }
      obj = object;
      const box = new THREE.Box3().setFromObject(obj);
      const size = box.getSize(new THREE.Vector3());
      const c = box.getCenter(new THREE.Vector3());
      obj.position.sub(c);
      const wrap = new THREE.Group();
      wrap.add(obj);
      wrap.scale.setScalar(0.72 / Math.max(size.x, size.y, size.z));
      tilt.rotation.set(pose[0], pose[1], pose[2]);
      tilt.clear();
      tilt.add(wrap);
      obj = wrap;
      obj.traverse((m) => { if (m.isMesh) { m.castShadow = false; m.receiveShadow = false; } });
      spinY = -0.5;
      spinX = 0;
      velY = 0.35;
      target = 1;
      onDone = null;
    },
    // putting something back is instant: it never hangs over the room on the way out
    close(done) {
      target = 0;
      open = 0;
      if (obj) { tilt.clear(); dispose(obj); obj = null; }
      veilU.uA.value = 0;
      shadow.material.opacity = 0;
      onDone = null;
      if (done) done();
    },
    drag(dx, dy) {
      dragging = true;
      lastDrag = performance.now();
      spinY += dx * 0.011;
      spinX = THREE.MathUtils.clamp(spinX + dy * 0.008, -0.9, 0.9);
      velY = dx * 0.011 * 60;
    },
    release() { dragging = false; },
    // returns true while anything is moving
    update(dt) {
      const k = 1 - Math.pow(0.0008, dt);
      open += (target - open) * k;
      if (Math.abs(target - open) < 0.002) open = target;
      if (open === 0 && target === 0 && obj) {
        tilt.clear();
        dispose(obj);
        obj = null;
        if (onDone) { const d = onDone; onDone = null; d(); }
      }
      if (!dragging) {
        // coast, then settle into a slow turn
        const idle = performance.now() - lastDrag > 1600;
        velY += ((idle ? 0.35 : 0) - velY) * Math.min(1, dt * 2.2);
        spinY += velY * dt;
        if (idle) spinX += (0 - spinX) * Math.min(1, dt * 1.5);
      }
      holder.rotation.set(spinX, spinY, 0);
      const e = open * open * (3 - 2 * open);
      holder.position.y = (1 - e) * -0.25;
      holder.scale.setScalar(0.82 + 0.18 * e);
      veilU.uA.value = 0.95 * e;
      shadow.material.opacity = e;
      return open > 0;
    },
    render() {
      if (open <= 0.001) return;
      const size = renderer.getSize(new THREE.Vector2());
      cam.aspect = size.x / size.y;
      // centre the object in the room's frame (the hero shows the room in part of the window)
      if (frame && frame.w > 0) {
        const cx = frame.x + frame.w / 2;
        const cy = frame.y + frame.h / 2;
        cam.setViewOffset(size.x, size.y, size.x / 2 - cx, size.y / 2 - cy, size.x, size.y);
        cam.zoom = Math.min(1.25, Math.max(0.62, Math.min(frame.w / size.x, frame.h / size.y) * 1.55));
      } else {
        cam.clearViewOffset();
        cam.zoom = 1;
      }
      // narrow windows: pull back so the object fits across
      if (cam.aspect < 1) cam.zoom *= Math.max(0.55, cam.aspect * 1.1);
      cam.updateProjectionMatrix();
      const ac = renderer.autoClear;
      renderer.autoClear = false;
      renderer.clearDepth();
      renderer.render(veilScene, cam);
      renderer.render(scene, cam);
      renderer.autoClear = ac;
    },
  };
}
