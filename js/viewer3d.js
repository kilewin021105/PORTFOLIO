/* Lazy-loaded interactive 3D model viewer for .fbx, .glb, .gltf, and .obj files.
   Imported on demand by js/main.js when a visitor opens a 3D preview. */

const THREE_VERSION = '0.170.0';
const CDN_BASE = `https://esm.sh/three@${THREE_VERSION}`;

let libsPromise = null;

function loadLibs() {
  if (!libsPromise) {
    libsPromise = Promise.all([
      import(CDN_BASE),
      import(`${CDN_BASE}/examples/jsm/controls/OrbitControls.js`),
      import(`${CDN_BASE}/examples/jsm/loaders/FBXLoader.js`),
      import(`${CDN_BASE}/examples/jsm/loaders/GLTFLoader.js`),
      import(`${CDN_BASE}/examples/jsm/loaders/OBJLoader.js`)
    ]).then(([THREE, controlsMod, fbxMod, gltfMod, objMod]) => ({
      THREE,
      OrbitControls: controlsMod.OrbitControls,
      FBXLoader: fbxMod.FBXLoader,
      GLTFLoader: gltfMod.GLTFLoader,
      OBJLoader: objMod.OBJLoader
    }));
  }
  return libsPromise;
}

export async function mount3DViewer(container, fileUrl, ext, hooks = {}) {
  const { onProgress, onReady, onError } = hooks;

  if (location.protocol === 'file:') {
    const err = new Error('3D preview requires HTTP/HTTPS (run the local server or host the site online).');
    if (onError) onError(err);
    throw err;
  }

  let disposed = false;
  let rafId = 0;
  let resizeObserver = null;
  let renderer = null;
  let scene = null;
  let controls = null;
  let camera = null;
  let gridHelper = null;
  let modelRoot = null;
  let defaultCamPos = null;
  let defaultTarget = null;

  const controller = {
    setWireframe(enabled) {
      if (!modelRoot) return;
      modelRoot.traverse((child) => {
        if (!child.isMesh || !child.material) return;
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        mats.forEach((m) => { m.wireframe = Boolean(enabled); });
      });
    },
    setAutoRotate(enabled) {
      if (controls) controls.autoRotate = Boolean(enabled);
    },
    setGrid(enabled) {
      if (gridHelper) gridHelper.visible = Boolean(enabled);
    },
    resetView() {
      if (!camera || !controls || !defaultCamPos || !defaultTarget) return;
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    },
    dispose() {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (resizeObserver) resizeObserver.disconnect();
      if (controls) controls.dispose();
      if (scene) {
        scene.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((mat) => {
              for (const key of Object.keys(mat)) {
                const val = mat[key];
                if (val && typeof val.dispose === 'function') val.dispose();
              }
              mat.dispose();
            });
          }
        });
      }
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement && renderer.domElement.parentNode) {
          renderer.domElement.parentNode.removeChild(renderer.domElement);
        }
      }
    }
  };

  try {
    const { THREE, OrbitControls, FBXLoader, GLTFLoader, OBJLoader } = await loadLibs();
    if (disposed) return controller;

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 260);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    scene = new THREE.Scene();

    camera = new THREE.PerspectiveCamera(42, width / height, 0.05, 200);
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.1;
    controls.minDistance = 0.6;
    controls.maxDistance = 30;

    // Studio lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0x222228, 1.35);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff6f0, 2.1);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdbe8ff, 0.9);
    fillLight.position.set(-5, 3, -2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xe63946, 0.65);
    rimLight.position.set(0, 2.5, -5);
    scene.add(rimLight);

    gridHelper = new THREE.GridHelper(6, 12, 0x444444, 0x222222);
    gridHelper.position.y = 0;
    scene.add(gridHelper);

    const format = String(ext || '').toLowerCase();
    const loadingManager = new THREE.LoadingManager();
    const progressHandler = (xhr) => {
      if (!onProgress || !xhr || !xhr.lengthComputable) return;
      onProgress(Math.round((xhr.loaded / xhr.total) * 100));
    };

    const loadObject = () => new Promise((resolve, reject) => {
      if (format === 'fbx') {
        const loader = new FBXLoader(loadingManager);
        loader.load(fileUrl, resolve, progressHandler, reject);
      } else if (format === 'glb' || format === 'gltf') {
        const loader = new GLTFLoader(loadingManager);
        loader.load(fileUrl, (gltf) => resolve(gltf.scene), progressHandler, reject);
      } else if (format === 'obj') {
        const loader = new OBJLoader(loadingManager);
        loader.load(fileUrl, resolve, progressHandler, reject);
      } else {
        reject(new Error(`Unsupported 3D format: .${format}`));
      }
    });

    const loaded = await loadObject();
    if (disposed) {
      controller.dispose();
      return controller;
    }

    // Ensure every mesh has a visible material
    loaded.traverse((child) => {
      if (!child.isMesh) return;
      if (!child.material) {
        child.material = new THREE.MeshStandardMaterial({ color: 0xc8c8cc, roughness: 0.55, metalness: 0.1 });
      } else {
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        mats.forEach((m) => {
          m.side = THREE.DoubleSide;
          if (m.color && m.color.r === 0 && m.color.g === 0 && m.color.b === 0 && !m.map) {
            m.color.setHex(0x8a8a92);
          }
        });
      }
    });

    // Normalize scale & sit model on the ground plane (y = 0)
    const box = new THREE.Box3().setFromObject(loaded);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = 2.6 / maxDim;

    modelRoot = new THREE.Group();
    loaded.scale.multiplyScalar(scale);
    loaded.position.set(
      -center.x * scale,
      -box.min.y * scale,
      -center.z * scale
    );
    modelRoot.add(loaded);
    scene.add(modelRoot);

    const scaledBox = new THREE.Box3().setFromObject(modelRoot);
    const scaledSize = new THREE.Vector3();
    const scaledCenter = new THREE.Vector3();
    scaledBox.getSize(scaledSize);
    scaledBox.getCenter(scaledCenter);

    const dist = Math.max(scaledSize.x, scaledSize.y, scaledSize.z, 1.5) * 1.65;
    defaultTarget = scaledCenter.clone();
    defaultCamPos = new THREE.Vector3(
      scaledCenter.x + dist * 0.72,
      scaledCenter.y + dist * 0.42,
      scaledCenter.z + dist * 0.85
    );

    camera.position.copy(defaultCamPos);
    controls.target.copy(defaultTarget);
    controls.update();

    container.appendChild(renderer.domElement);

    resizeObserver = new ResizeObserver(() => {
      if (disposed || !renderer || !camera) return;
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const animate = () => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    if (onReady) onReady();
    return controller;
  } catch (err) {
    if (!disposed && onError) onError(err);
    controller.dispose();
    throw err;
  }
}
