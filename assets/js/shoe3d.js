/* ===================================================================
   BABA FOOTWEAR — Interactive 3D sneaker (Three.js, procedural)
   No external model files needed. Builds a stylised low-top sneaker
   from extruded profiles so it works fully offline / any host.

   Usage:
     const v = BABA.Shoe3D.mount(containerEl, {
        colors:{ body:'#e2502b', sole:'#2a2a2a', accent:'#ffcf6b' },
        autoRotate:true, controls:true
     });
     v.setColors({...}); v.resize(); v.dispose();
   =================================================================== */
window.BABA = window.BABA || {};

BABA.Shoe3D = (function () {
  const hasThree = typeof window.THREE !== 'undefined';

  /* Build a low-top sneaker side profile (XY plane, toe toward +X) */
  function sneakerProfile() {
    const s = new THREE.Shape();
    s.moveTo(0.00, 0.02);
    s.lineTo(2.55, 0.02);
    s.quadraticCurveTo(2.82, 0.10, 2.78, 0.42);
    s.quadraticCurveTo(2.74, 0.60, 2.45, 0.64);
    s.lineTo(1.75, 0.66);           // vamp
    s.quadraticCurveTo(1.35, 0.68, 1.18, 0.80);
    s.quadraticCurveTo(1.02, 1.02, 0.92, 1.18);  // ankle front rise
    s.quadraticCurveTo(0.78, 1.24, 0.58, 1.12);  // collar opening dip
    s.quadraticCurveTo(0.34, 1.16, 0.16, 1.06);  // heel top
    s.quadraticCurveTo(-0.06, 0.92, -0.02, 0.55);
    s.quadraticCurveTo(-0.04, 0.18, 0.00, 0.02);
    return s;
  }

  /* Sole side profile (slightly longer, sits below upper) */
  function soleProfile() {
    const s = new THREE.Shape();
    s.moveTo(-0.08, 0.0);
    s.lineTo(2.60, 0.0);
    s.quadraticCurveTo(2.95, 0.05, 2.92, 0.36);
    s.quadraticCurveTo(2.90, 0.44, 2.62, 0.42);
    s.lineTo(0.0, 0.40);
    s.quadraticCurveTo(-0.16, 0.40, -0.14, 0.20);
    s.quadraticCurveTo(-0.14, 0.05, -0.08, 0.0);
    return s;
  }

  function extrude(shape, depth, bevel) {
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 4,
      curveSegments: 24,
      steps: 1,
    });
    geo.center();
    return geo;
  }

  function buildShoe(colors) {
    const group = new THREE.Group();
    const c = colors || {};
    const bodyCol = new THREE.Color(c.body || '#e2502b');
    const soleCol = new THREE.Color(c.sole || '#2a2a2a');
    const accCol  = new THREE.Color(c.accent || '#ffcf6b');

    const matBody = new THREE.MeshStandardMaterial({ color: bodyCol, roughness: 0.55, metalness: 0.05 });
    const matSole = new THREE.MeshStandardMaterial({ color: soleCol, roughness: 0.75, metalness: 0.02 });
    const matAcc  = new THREE.MeshStandardMaterial({ color: accCol,  roughness: 0.4,  metalness: 0.1  });
    const matDark = new THREE.MeshStandardMaterial({ color: 0x15181f, roughness: 0.6 });
    const matLace = new THREE.MeshStandardMaterial({ color: accCol, roughness: 0.5 });

    const width = 1.05;

    // Upper
    const upper = new THREE.Mesh(extrude(sneakerProfile(), width, 0.14), matBody);
    upper.position.y = 0.42;
    group.add(upper);

    // Sole (midsole)
    const sole = new THREE.Mesh(extrude(soleProfile(), width + 0.06, 0.12), matSole);
    sole.position.y = 0.02;
    group.add(sole);

    // Outsole strip (dark, thin) under the sole
    const outsoleShape = soleProfile();
    const outsole = new THREE.Mesh(
      new THREE.ExtrudeGeometry(outsoleShape, { depth: width, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 3, curveSegments: 20, steps: 1 }),
      matDark
    );
    outsole.geometry.center();
    outsole.scale.set(1.0, 0.34, 1.0);
    outsole.position.y = -0.16;
    group.add(outsole);

    // Toe cap accent
    const toe = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 20), matAcc);
    toe.scale.set(0.7, 0.6, width / 1.4);
    toe.position.set(1.15, 0.28, 0);
    group.add(toe);

    // Heel counter accent
    const heel = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 18), matAcc);
    heel.scale.set(0.55, 0.9, width / 1.5);
    heel.position.set(-0.9, 0.55, 0);
    group.add(heel);

    // Tongue
    const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, width * 0.62), matBody);
    tongue.position.set(0.55, 0.78, 0);
    tongue.rotation.z = -0.5;
    group.add(tongue);

    // Laces (a few crossing bars)
    for (let i = 0; i < 4; i++) {
      const lace = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, width * 0.66, 12), matLace);
      lace.rotation.x = Math.PI / 2;
      lace.rotation.z = 0.32;
      lace.position.set(0.35 + i * 0.28, 0.86 + i * 0.06, 0);
      group.add(lace);
    }

    // Side accent stripe (swoosh-like) both sides
    for (const side of [1, -1]) {
      const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 10, 24, Math.PI * 0.9), matAcc);
      stripe.position.set(0.85, 0.5, side * (width / 2 + 0.02));
      stripe.rotation.set(Math.PI / 2, 0, -0.6);
      stripe.scale.set(1.1, 0.7, 1);
      group.add(stripe);
    }

    // Ankle collar ring (dark padding)
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.1, 12, 28), matDark);
    collar.position.set(0.35, 1.08, 0);
    collar.rotation.set(Math.PI / 2, 0.2, 0);
    collar.scale.set(1, 0.7, width / 1.2);
    group.add(collar);

    group.userData.materials = { matBody, matSole, matAcc, matLace };
    group.position.y = 0.2;

    // store for coloring
    group.userData.setColors = function (nc) {
      if (nc.body)   matBody.color.set(nc.body);
      if (nc.sole)   matSole.color.set(nc.sole);
      if (nc.accent) { matAcc.color.set(nc.accent); matLace.color.set(nc.accent); }
    };
    return group;
  }

  function mount(container, opts) {
    opts = opts || {};
    // Graceful fallback if Three.js failed to load (offline CDN)
    if (!hasThree) {
      container.innerHTML =
        '<div class="viewer-loading" style="flex-direction:column">' +
        '<div style="font-size:110px">' + (opts.emoji || '👟') + '</div>' +
        '<div>3D viewer needs an internet connection to load</div></div>';
      return { setColors() {}, resize() {}, dispose() {} };
    }

    container.innerHTML = '';
    const loading = document.createElement('div');
    loading.className = 'viewer-loading';
    loading.innerHTML = '<div class="spinner"></div><div>Loading 3D model…</div>';
    container.appendChild(loading);

    const W = () => container.clientWidth || 400;
    const H = () => container.clientHeight || 400;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, W() / H(), 0.1, 100);
    camera.position.set(4.2, 2.4, 5.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W(), H());
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    if ('outputEncoding' in renderer) renderer.outputEncoding = THREE.sRGBEncoding;
    container.appendChild(renderer.domElement);

    // Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 1.15);
    key.position.set(5, 8, 6);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 1; key.shadow.camera.far = 30;
    key.shadow.camera.left = -6; key.shadow.camera.right = 6;
    key.shadow.camera.top = 6; key.shadow.camera.bottom = -6;
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xffd9a8, 0.5); fill.position.set(-6, 3, -3); scene.add(fill);
    const rim  = new THREE.PointLight(0xff9a5a, 0.7, 30); rim.position.set(-3, 4, 5); scene.add(rim);
    const rim2 = new THREE.PointLight(0x6ba8ff, 0.4, 30); rim2.position.set(4, 2, -4); scene.add(rim2);

    // Ground shadow catcher
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(6, 48),
      new THREE.ShadowMaterial({ opacity: 0.32 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.55;
    ground.receiveShadow = true;
    scene.add(ground);

    // Subtle glow disc under shoe
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(2.2, 48),
      new THREE.MeshBasicMaterial({ color: 0xf5b544, transparent: true, opacity: 0.06 })
    );
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = -0.54;
    scene.add(disc);

    // Shoe
    const shoe = buildShoe(opts.colors);
    shoe.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; } });
    // face the toe slightly toward the camera
    shoe.rotation.y = -0.5;
    scene.add(shoe);

    // Controls
    let controls = null;
    if (opts.controls !== false && THREE.OrbitControls) {
      controls = new THREE.OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.enablePan = false;
      controls.minDistance = 3.2;
      controls.maxDistance = 9;
      controls.minPolarAngle = 0.35;
      controls.maxPolarAngle = Math.PI / 1.9;
      controls.autoRotate = opts.autoRotate !== false;
      controls.autoRotateSpeed = opts.autoRotateSpeed || 1.6;
      controls.target.set(0, 0.3, 0);
    }

    loading.remove();

    let raf = null, disposed = false;
    function animate() {
      if (disposed) return;
      raf = requestAnimationFrame(animate);
      if (controls) controls.update();
      else shoe.rotation.y += 0.006;
      renderer.render(scene, camera);
    }
    animate();

    // pause autorotate while user interacts, resume after idle
    if (controls && opts.autoRotate !== false) {
      let idle;
      renderer.domElement.addEventListener('pointerdown', () => {
        controls.autoRotate = false; clearTimeout(idle);
      });
      renderer.domElement.addEventListener('pointerup', () => {
        clearTimeout(idle);
        idle = setTimeout(() => { controls.autoRotate = true; }, 2500);
      });
    }

    function resize() {
      const w = W(), h = H();
      camera.aspect = w / h; camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    const onWin = () => resize();
    window.addEventListener('resize', onWin);

    function dispose() {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('resize', onWin);
      if (controls) controls.dispose();
      scene.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          if (Array.isArray(o.material)) o.material.forEach(m => m.dispose());
          else o.material.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    }

    return {
      setColors: (nc) => shoe.userData.setColors(nc),
      resize,
      dispose,
      toggleRotate: (v) => { if (controls) controls.autoRotate = v; },
    };
  }

  return { mount, available: hasThree };
})();
