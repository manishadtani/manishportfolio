/* ============================================================
   3D GLOBE — Realistic Earth
   Three.js | Bump Map | Dual Atmosphere | Labels
   Bounce entrance → Markers reveal → Auto-rotate
   ============================================================ */

class GlobeScene {
  constructor(container) {
    this.container = container;
    this.autoRotate = true;
    this.isDragging = false;
    this.markerRings = [];
    this.markerObjects = [];
    this.labelData = [];
    this.labelsVisible = false;
    this.clock = new THREE.Clock();

    this.locations = [
      { name: 'Delhi, India', lat: 28.6139, lng: 77.2090, label: 'HQ — Auxara & Head Field', color: 0xe8642c, size: 0.03 },
      { name: 'New York, USA', lat: 40.7128, lng: -74.0060, label: 'Global IT Clients', color: 0x38bdf8, size: 0.022 },
      { name: 'London, UK', lat: 51.5074, lng: -0.1278, label: 'Remote Projects', color: 0x38bdf8, size: 0.022 },
      { name: 'Dubai, UAE', lat: 25.2048, lng: 55.2708, label: 'Middle East Clients', color: 0xf0845a, size: 0.018 },
      { name: 'Singapore', lat: 1.3521, lng: 103.8198, label: 'APAC Region', color: 0x38bdf8, size: 0.016 },
    ];

    this.init();
  }

  /* ───── Setup ───── */
  init() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;

    this.scene = new THREE.Scene();

    // Camera slightly above and to the side = 3D depth feel
    this.camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 1000);
    this.camera.position.set(0.15, 0.35, 2.4);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    this.container.appendChild(this.renderer.domElement);

    this.createLights();
    this.createGlobe();
    this.createAtmosphere();
    this.createStars();
    this.createMarkers();
    this.createArcs();
    this.createLabels();
    this.setupDrag();

    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize);

    this.animate();
  }

  /* ───── Lights ───── */
  createLights() {
    const ambient = new THREE.AmbientLight(0x223355, 0.35);
    this.scene.add(ambient);

    // Main sun — warm, from upper-right
    const sun = new THREE.DirectionalLight(0xffeedd, 1.0);
    sun.position.set(4, 3, 5);
    this.scene.add(sun);

    // Blue rim from behind-left for depth
    const rim = new THREE.DirectionalLight(0x38bdf8, 0.25);
    rim.position.set(-4, -1, -3);
    this.scene.add(rim);

    // Subtle bottom fill for underside
    const bottom = new THREE.DirectionalLight(0x443355, 0.1);
    bottom.position.set(0, -4, 2);
    this.scene.add(bottom);
  }

  /* ───── Globe ───── */
  createGlobe() {
    const geo = new THREE.SphereGeometry(1, 64, 64);

    this.globeMat = new THREE.MeshPhongMaterial({
      color: 0x142850,
      emissive: 0x061020,
      specular: new THREE.Color(0x555566),
      shininess: 18,
    });

    this.globe = new THREE.Mesh(geo, this.globeMat);
    // Show India by default: -(90° + 77°E) × π/180 ≈ -2.91 rad
    this.globe.rotation.y = -2.91;
    this.globe.rotation.x = 0.12; // slight tilt for 3D feel
    this.scene.add(this.globe);

    // Textures
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');
    const BASE = 'https://unpkg.com/three-globe@2.31.1/example/img/';

    // Earth dark
    loader.load(BASE + 'earth-dark.jpg', (tex) => {
      tex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
      this.globeMat.map = tex;
      this.globeMat.color.set(0xcccccc);
      this.globeMat.emissive.set(0x030308);
      this.globeMat.needsUpdate = true;
    }, undefined, () => {});

    // Bump map — terrain height
    loader.load(BASE + 'earth-topology.png', (tex) => {
      this.globeMat.bumpMap = tex;
      this.globeMat.bumpScale = 0.014;
      this.globeMat.needsUpdate = true;
    });

    // Specular — ocean shine
    loader.load(BASE + 'earth-water.png', (tex) => {
      this.globeMat.specularMap = tex;
      this.globeMat.shininess = 28;
      this.globeMat.needsUpdate = true;
    });
  }

  /* ───── Atmosphere (Dual Layer) ───── */
  createAtmosphere() {
    // Inner edge glow
    const innerGeo = new THREE.SphereGeometry(1.006, 64, 64);
    const innerMat = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        void main() {
          float i = pow(0.65 - dot(vNormal, vec3(0,0,1)), 3.0);
          gl_FragColor = vec4(0.91, 0.39, 0.17, i * 0.15);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.FrontSide,
      depthWrite: false,
    });
    this.scene.add(new THREE.Mesh(innerGeo, innerMat));

    // Outer halo
    const outerGeo = new THREE.SphereGeometry(1.18, 64, 64);
    const outerMat = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        void main() {
          float i = pow(0.48 - dot(vNormal, vec3(0,0,1)), 2.0);
          vec3 ember = vec3(0.91, 0.39, 0.17);
          vec3 ice = vec3(0.22, 0.74, 0.97);
          gl_FragColor = vec4(mix(ember, ice, i * 0.7), i * 0.22);
        }
      `,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    });
    this.scene.add(new THREE.Mesh(outerGeo, outerMat));
  }

  /* ───── Stars ───── */
  createStars() {
    const count = 400;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 12 + Math.random() * 30;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffffff, size: 0.03, transparent: true, opacity: 0.25, sizeAttenuation: true,
    });
    this.stars = new THREE.Points(geo, mat);
    this.scene.add(this.stars);
  }

  /* ───── Lat/Lng → 3D ───── */
  latLngToXYZ(lat, lng, r) {
    r = r || 1.02;
    const phi = (90 - lat) * Math.PI / 180;
    const theta = (lng + 180) * Math.PI / 180;
    return new THREE.Vector3(
      -(r * Math.sin(phi) * Math.cos(theta)),
      r * Math.cos(phi),
      r * Math.sin(phi) * Math.sin(theta)
    );
  }

  /* ───── Markers (start hidden, revealed later) ───── */
  createMarkers() {
    this.locations.forEach(loc => {
      const pos = this.latLngToXYZ(loc.lat, loc.lng);

      // Dot
      const dotGeo = new THREE.SphereGeometry(loc.size, 16, 16);
      const dotMat = new THREE.MeshBasicMaterial({ color: loc.color });
      const dot = new THREE.Mesh(dotGeo, dotMat);
      dot.position.copy(pos);
      dot.scale.set(0, 0, 0); // Hidden initially
      this.globe.add(dot);

      // Pulse ring
      const ringGeo = new THREE.RingGeometry(loc.size * 1.8, loc.size * 2.8, 32);
      const ringMat = new THREE.MeshBasicMaterial({
        color: loc.color, transparent: true, opacity: 0.35, side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.copy(pos);
      ring.lookAt(0, 0, 0);
      ring.scale.set(0, 0, 0); // Hidden initially
      this.globe.add(ring);
      this.markerRings.push(ring);

      // Point light
      const pl = new THREE.PointLight(loc.color, 0, 0.35); // intensity 0 initially
      pl.position.copy(pos);
      this.globe.add(pl);

      this.markerObjects.push({ dot, ring, light: pl });
    });
  }

  /* ───── Reveal markers with elastic pop (called externally) ───── */
  revealMarkers() {
    this.markerObjects.forEach((obj, i) => {
      setTimeout(() => {
        const start = performance.now();
        const dur = 900;

        const tick = (now) => {
          const p = Math.min((now - start) / dur, 1);

          // Elastic ease-out
          let t;
          if (p === 1) {
            t = 1;
          } else {
            t = Math.pow(2, -10 * p) * Math.sin((p * 10 - 0.75) * (2 * Math.PI / 3)) + 1;
          }

          obj.dot.scale.setScalar(t);
          obj.ring.scale.setScalar(t);
          obj.light.intensity = t * 0.5;

          if (p < 1) requestAnimationFrame(tick);
        };

        requestAnimationFrame(tick);
      }, i * 280); // stagger each marker
    });

    // Show labels after all markers popped
    setTimeout(() => {
      this.labelsVisible = true;
    }, this.markerObjects.length * 280 + 600);
  }

  /* ───── Arcs ───── */
  createArcs() {
    this.createArc(this.locations[0], this.locations[1], 0xe8642c, 0.3);
    this.createArc(this.locations[0], this.locations[2], 0x38bdf8, 0.25);
    this.createArc(this.locations[0], this.locations[3], 0xf0845a, 0.18);
  }

  createArc(from, to, color, elevate) {
    const start = this.latLngToXYZ(from.lat, from.lng, 1.02);
    const end = this.latLngToXYZ(to.lat, to.lng, 1.02);
    const mid = start.clone().add(end).multiplyScalar(0.5);
    const dist = start.distanceTo(end);
    mid.normalize().multiplyScalar(1 + dist * (elevate || 0.25));

    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    const pts = curve.getPoints(64);
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.2 });
    this.globe.add(new THREE.Line(geo, mat));
  }

  /* ───── HTML Labels ───── */
  createLabels() {
    this.locations.forEach(loc => {
      const el = document.createElement('div');
      el.className = 'globe__label';
      el.innerHTML = `
        <div class="globe__label-connector">
          <div class="globe__label-dot"></div>
          <div class="globe__label-line"></div>
          <span class="globe__label-name">${loc.name}</span>
        </div>
        <span class="globe__label-info">${loc.label}</span>
      `;
      this.container.appendChild(el);

      const dotEl = el.querySelector('.globe__label-dot');
      const hex = '#' + new THREE.Color(loc.color).getHexString();
      dotEl.style.background = hex;
      dotEl.style.boxShadow = '0 0 6px ' + hex;

      this.labelData.push({
        el,
        position: this.latLngToXYZ(loc.lat, loc.lng, 1.07),
      });
    });
  }

  updateLabels() {
    if (!this.labelsVisible) return; // Don't show until revealed

    const w = this.container.clientWidth;
    const h = this.container.clientHeight;

    this.labelData.forEach(item => {
      const worldPos = item.position.clone();
      this.globe.localToWorld(worldPos);

      const dot = worldPos.clone().normalize()
        .dot(this.camera.position.clone().normalize());

      if (dot > 0.18) {
        const projected = worldPos.clone().project(this.camera);
        const x = (projected.x * 0.5 + 0.5) * w;
        const y = (-projected.y * 0.5 + 0.5) * h;
        const alpha = Math.min(1, (dot - 0.18) * 2.5);

        item.el.style.transform = `translate(${x + 12}px, ${y - 14}px)`;
        item.el.style.opacity = alpha.toFixed(2);
      } else {
        item.el.style.opacity = '0';
      }
    });
  }

  /* ───── Drag ───── */
  setupDrag() {
    const el = this.renderer.domElement;
    let prevX = 0, prevY = 0, momentumX = 0;

    const start = (x, y) => {
      this.isDragging = true;
      this.autoRotate = false;
      prevX = x; prevY = y; momentumX = 0;
    };

    const move = (x, y) => {
      if (!this.isDragging) return;
      const dx = x - prevX, dy = y - prevY;
      this.globe.rotation.y += dx * 0.005;
      this.globe.rotation.x = Math.max(-0.6, Math.min(0.6,
        this.globe.rotation.x + dy * 0.004
      ));
      momentumX = dx * 0.004;
      prevX = x; prevY = y;
    };

    const end = () => {
      this.isDragging = false;
      const decay = () => {
        if (this.isDragging || Math.abs(momentumX) < 0.00008) {
          setTimeout(() => { this.autoRotate = true; }, 2000);
          return;
        }
        this.globe.rotation.y += momentumX;
        momentumX *= 0.96;
        requestAnimationFrame(decay);
      };
      decay();
    };

    el.addEventListener('mousedown', e => { e.preventDefault(); start(e.clientX, e.clientY); });
    window.addEventListener('mousemove', e => move(e.clientX, e.clientY));
    window.addEventListener('mouseup', end);
    el.addEventListener('touchstart', e => start(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
    el.addEventListener('touchmove', e => { e.preventDefault(); move(e.touches[0].clientX, e.touches[0].clientY); }, { passive: false });
    el.addEventListener('touchend', end);
  }

  /* ───── Render Loop ───── */
  animate() {
    requestAnimationFrame(() => this.animate());
    const t = this.clock.getElapsedTime();

    if (this.autoRotate && !this.isDragging) {
      this.globe.rotation.y += 0.001;
    }

    // Pulse visible marker rings
    this.markerRings.forEach((ring, i) => {
      if (ring.scale.x < 0.01) return; // Skip hidden
      const s = 1 + Math.sin(t * 2.5 + i * 1.8) * 0.45;
      ring.scale.setScalar(ring.scale.x > 0 ? s : 0);
      ring.material.opacity = 0.35 - Math.sin(t * 2.5 + i * 1.8) * 0.25;
    });

    this.updateLabels();

    if (this.stars) {
      this.stars.rotation.y += 0.00006;
    }

    this.renderer.render(this.scene, this.camera);
  }

  /* ───── Resize ───── */
  resize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (w === 0 || h === 0) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  destroy() {
    window.removeEventListener('resize', this._onResize);
    this.renderer.dispose();
  }
}
