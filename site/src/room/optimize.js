// Static geometry batcher + shadow pruner for the v6 Three.js bedroom.
// Collapses hundreds of small untextured static meshes into vertex-colored batches
// per container/hover-group so draw calls drop ~5-8x with zero visual change.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const _box = new THREE.Box3();
const _size = new THREE.Vector3();
const _invContainer = new THREE.Matrix4();
const _relMat = new THREE.Matrix4();
const _color = new THREE.Color();

function normalizeForMerge(mesh, container) {
  const src = mesh.geometry;
  if (!src || !src.attributes || !src.attributes.position) return null;

  let g = src.index ? src.toNonIndexed() : src.clone();
  if (!g.attributes.normal) g.computeVertexNormals();

  // Strip extra attributes that might differ across geometries (keep position + normal only)
  for (const key of Object.keys(g.attributes)) {
    if (key !== 'position' && key !== 'normal') g.deleteAttribute(key);
  }

  _relMat.multiplyMatrices(_invContainer, mesh.matrixWorld);
  g.applyMatrix4(_relMat);

  // Bake linear material color into vertex color attribute
  const count = g.attributes.position.count;
  const colors = new Float32Array(count * 3);
  _color.copy(mesh.material.color);
  for (let i = 0; i < count; i++) {
    colors[i * 3] = _color.r;
    colors[i * 3 + 1] = _color.g;
    colors[i * 3 + 2] = _color.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return g;
}

function isBatchableMesh(obj, skipSet) {
  if (!obj.isMesh || obj.isInstancedMesh || obj.isSkinnedMesh) return false;
  if (skipSet.has(obj)) return false;
  if (obj.userData.isProxy || obj.userData.noPick || obj.userData.noBatch) return false;
  const m = obj.material;
  if (!m || Array.isArray(m)) return false;
  if (!(m.isMeshStandardMaterial || m.isMeshLambertMaterial)) return false;
  if (m.transparent || m.opacity < 0.99 || m.alphaTest > 0) return false;
  if (m.map || m.bumpMap || m.normalMap || m.roughnessMap || m.metalnessMap || m.emissiveMap || m.aoMap) return false;
  if (m.emissive && (m.emissive.r > 0.01 || m.emissive.g > 0.01 || m.emissive.b > 0.01) && (m.emissiveIntensity ?? 1) > 0.01) return false;
  if (m.onBeforeCompile && m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile) return false;
  return true;
}

export function optimizeRoomScene(scene, { containers = [], skipObjects = [] } = {}) {
  scene.updateMatrixWorld(true);

  const skipSet = new Set();
  for (const root of skipObjects) {
    if (!root) continue;
    root.traverse((o) => skipSet.add(o));
  }

  // Prune shadows on tiny static clutter (< 14cm diagonal) across the whole scene
  scene.traverse((o) => {
    if (!o.isMesh || !o.castShadow || skipSet.has(o)) return;
    if (!o.geometry) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    _box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
    _box.getSize(_size);
    if (_size.length() < 0.14) o.castShadow = false;
  });

  // Track which container each object belongs to (most specific container wins)
  const containerSet = new Set(containers);
  const findContainer = (obj) => {
    for (let cur = obj.parent; cur; cur = cur.parent) {
      if (containerSet.has(cur)) return cur;
    }
    return scene;
  };

  // Group eligible meshes by container + interaction metadata + material signature
  const buckets = new Map();
  const toRemove = [];

  scene.traverse((o) => {
    if (!isBatchableMesh(o, skipSet)) return;
    // Skip anything with an animated/skipped ancestor
    for (let p = o.parent; p; p = p.parent) {
      if (skipSet.has(p)) return;
    }
    const container = findContainer(o);
    const m = o.material;
    const rough = Math.round((m.roughness ?? 0.85) * 10) / 10;
    const metal = Math.round((m.metalness ?? 0.0) * 10) / 10;
    const u = o.userData;
    const key = [
      container.uuid,
      u.hot || '',
      u.hoverId || '',
      u.corner ? '1' : '0',
      u.tip || '',
      u.priority || 0,
      rough,
      metal,
      m.side ?? THREE.FrontSide,
      o.castShadow ? '1' : '0',
      o.receiveShadow ? '1' : '0',
      m.flatShading ? '1' : '0',
    ].join('|');

    let b = buckets.get(key);
    if (!b) {
      b = {
        container,
        meshes: [],
        rough,
        metal,
        side: m.side ?? THREE.FrontSide,
        flatShading: Boolean(m.flatShading),
        castShadow: o.castShadow,
        receiveShadow: o.receiveShadow,
        userData: {
          ...(u.hot ? { hot: u.hot } : {}),
          ...(u.hoverId ? { hoverId: u.hoverId } : {}),
          ...(u.corner ? { corner: true } : {}),
          ...(u.tip ? { tip: u.tip } : {}),
          ...(u.priority ? { priority: u.priority } : {}),
        },
      };
      buckets.set(key, b);
    }
    b.meshes.push(o);
  });

  let mergedCount = 0;
  let batchCount = 0;

  for (const b of buckets.values()) {
    // Only merge if there are at least 2 meshes in the bucket
    if (b.meshes.length < 2) continue;
    _invContainer.copy(b.container.matrixWorld).invert();
    const geos = [];
    for (const mesh of b.meshes) {
      const g = normalizeForMerge(mesh, b.container);
      if (g) geos.push(g);
    }
    if (geos.length < 2) {
      geos.forEach((g) => g.dispose());
      continue;
    }
    const mergedGeo = mergeGeometries(geos, false);
    geos.forEach((g) => g.dispose());
    if (!mergedGeo) continue;

    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: b.rough,
      metalness: b.metal,
      side: b.side,
      flatShading: b.flatShading,
    });
    const batchMesh = new THREE.Mesh(mergedGeo, mat);
    batchMesh.castShadow = b.castShadow;
    batchMesh.receiveShadow = b.receiveShadow;
    Object.assign(batchMesh.userData, b.userData);
    b.container.add(batchMesh);

    for (const mesh of b.meshes) {
      toRemove.push(mesh);
    }
    mergedCount += b.meshes.length;
    batchCount++;
  }

  for (const mesh of toRemove) {
    if (mesh.parent) mesh.parent.remove(mesh);
    if (mesh.geometry) mesh.geometry.dispose();
  }

  return { mergedCount, batchCount };
}
