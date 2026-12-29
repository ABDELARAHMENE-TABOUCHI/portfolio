import * as THREE from "three";
// Model coordinates in cm. Positive Z points towards the front wing.
export function motor(textureSource) {
  const c = document.createElement("canvas");
  const gl = c.getContext("webgl2", { alpha: true, antialias: true });
  if (!gl) return null;
  const renderer = new THREE.WebGLRenderer({
    canvas: c,
    context: gl,
    alpha: true,
    antialias: true,
  });
  const scene = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(37, 1, 5, 2100);
  const group = new THREE.Group();
  scene.add(group);
  const texture = new THREE.CanvasTexture(textureSource);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const surface = (color, gloss = 0.38, metal = 0.18) =>
    new THREE.MeshStandardMaterial({
      color,
      roughness: gloss,
      metalness: metal,
      side: THREE.DoubleSide,
    });
  const carbon = surface(0x22242c),
    rim = surface(0x747887, 0.24, 0.65),
    black = surface(0x202129, 0.52),
    red = surface(0xff5015, 0.27),
    gold = surface(0xffac3a, 0.22);
  const paint = surface(0xffffff, 0.27, 0.08);
  paint.map = texture;
  function mesh(geometry, mat, x = 0, y = 0, z = 0) {
    const item = new THREE.Mesh(geometry, mat);
    group.add(item);
    item.position.set(x, y, z);
    return item;
  }
  function box(w, h, d, m, x, y, z) {
    const g = new THREE.BoxGeometry(w, h, d);
    if (m === paint) map(g, x, z);
    return mesh(g, m, x, y, z);
  }
  function map(g, x, z) {
    const { position, uv } = g.attributes;
    for (let i = 0; i < uv.count; i++)
      uv.setXY(
        i,
        0.5 + (x + position.getX(i)) / 260,
        0.5 - (z + position.getZ(i)) / 592,
      );
  }
  function rod(a, b, r, m) {
    const start = new THREE.Vector3(...a),
      end = new THREE.Vector3(...b),
      dir = end.clone().sub(start);
    const o = mesh(new THREE.CylinderGeometry(r, r, dir.length(), 10), m);
    o.position.lerpVectors(start, end, 0.5);
    o.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.normalize(),
    );
  }
  // Cross sections specify station, half width, height of crown and floor.
  function fairing(sections, offset = 0) {
    const xyz = [],
      idx = [];
    sections.forEach(([z, w, h, base], i) => {
      for (let j = 0; j < 32; j++) {
        const a = (j * Math.PI) / 16;
        xyz.push(
          offset + w * Math.cos(a),
          base + (h - base) * (0.5 + 0.5 * Math.sin(a)),
          z,
        );
        if (i) {
          const k = i * 32 + j,
            l = i * 32 + ((j + 1) % 32);
          idx.push(k - 32, l - 32, k, k, l - 32, l);
        }
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(xyz, 3));
    g.setAttribute(
      "uv",
      new THREE.Float32BufferAttribute(
        new Float32Array((xyz.length / 3) * 2),
        2,
      ),
    );
    g.setIndex(idx);
    g.computeVertexNormals();
    map(g, 0, 0);
    mesh(g, paint);
  }
  fairing([
    [-232, 3, 19, 12],
    [-185, 13, 38, 7],
    [-121, 20, 56, 6],
    [-48, 32, 83, 6],
    [-28, 34, 81, 5],
    [0, 38, 59, 5],
    [43, 34, 57, 6],
    [68, 27, 54, 10],
    [136, 19, 48, 14],
    [184, 15, 36, 12],
    [229, 11, 25, 8],
    [256, 6, 21, 10],
    [259, 1, 17, 12],
  ]);
  box(163, 5, 185, paint, 0, 5, -35);
  box(46, 8, 103, carbon, 0, 10, -180);
  box(116, 9, 48, paint, 0, 82, -231);
  box(110, 7, 37, carbon, 0, 60, -225);
  for (let i = 0; i < 4; i++)
    box(171, 3, 13, paint, 0, 8 + i * 4, 260 - i * 12).rotation.x = 0.25;
  for (const s of [-1, 1]) {
    fairing(
      [
        [-150, 1, 9, 8],
        [-112, 9, 21, 7],
        [-56, 22, 37, 7],
        [7, 30, 49, 7],
        [39, 26, 49, 9],
        [61, 12, 35, 10],
        [65, 1, 20, 10],
      ],
      s * 40,
    );
    box(3, 41, 60, carbon, 57 * s, 67, -231);
    box(5, 65, 6, carbon, 11 * s, 46, -222);
    box(4, 26, 53, red, 86 * s, 15, 240);
    rod([s * 24, 45, 22], [s * 52, 54, 41], 1.7, carbon);
    box(13, 7, 9, red, s * 53, 55, 42);
    for (const z of [-169, 162]) {
      const rear = z < 0,
        w = rear ? 40 : 34,
        r = rear ? 37 : 34,
        x = s * (rear ? 79 : 82);
      for (const h of [21, 39])
        for (const d of [-43, 41])
          rod([s * 12, h, z + d], [x, 32, z], 2.5, rim);
      const tire = mesh(
        new THREE.CylinderGeometry(r, r, w, 48),
        black,
        x,
        r,
        z,
      );
      tire.rotation.z = Math.PI / 2;
      for (const side of [-1, 1]) {
        mesh(
          new THREE.CylinderGeometry(r + 0.2, r + 0.2, 0.85, 48),
          rim,
          x + side * (w / 2 - 0.8),
          r,
          z,
        ).rotation.z = Math.PI / 2;
      }
      for (const [rad, t, m] of [
        [27, 1.2, red],
        [21, 2, rim],
        [8, 1, gold],
      ]) {
        const ring = mesh(
          new THREE.TorusGeometry(rad, t, 8, 44),
          m,
          x + s * (w / 2 + 0.4),
          r,
          z,
        );
        ring.rotation.y = Math.PI / 2;
      }
      for (const d of [-1, 1])
        mesh(
          new THREE.CylinderGeometry(r + 0.35, r + 0.35, 1.7, 48),
          carbon,
          x + d * w * 0.32,
          r,
          z,
        ).rotation.z = Math.PI / 2;
    }
  }
  const oval = (w, h, d, m, y, z) =>
    mesh(new THREE.SphereGeometry(1, 32, 16), m, 0, y, z).scale.set(w, h, d);
  oval(22, 9, 31, black, 55, 11);
  oval(13, 13, 15, red, 65, 5);
  oval(13, 6, 11, rim, 67, 11);
  const hoop = mesh(new THREE.TorusGeometry(23, 2.7, 8, 42), carbon, 0, 73, 10);
  hoop.rotation.x = Math.PI / 2;
  hoop.scale.y = 1.41;
  rod([0, 53, 48], [0, 73, 41], 2.7, carbon);
  const sun = new THREE.DirectionalLight(0xfff2e1, 2);
  sun.position.set(200, 410, 80);
  scene.add(sun);
  const edge = new THREE.DirectionalLight(0xff7531, 2.7);
  edge.position.set(-350, 90, -50);
  scene.add(edge, new THREE.HemisphereLight(0xfffaff, 0x465573, 1.42));
  let size = 0;
  return {
    frame(res, tilt, yaw, time) {
      if (gl.isContextLost()) return null;
      if (size !== res) {
        size = res;
        renderer.setSize(res, res, false);
      }
      sun.position.x = 200 + Math.sin(time * 6.28) * 130;
      camera.position.set(
        925 * Math.sin(tilt) * Math.cos(yaw),
        35 + 925 * Math.cos(tilt),
        925 * Math.sin(tilt) * Math.sin(yaw),
      );
      camera.up.set(0, 0, -1);
      camera.lookAt(0, 35, 0);
      renderer.render(scene, camera);
      return c;
    },
    dispose() {
      group.children.forEach((o) => {
        o.geometry.dispose();
        o.material.dispose();
      });
      texture.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
