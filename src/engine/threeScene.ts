import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { ELEMENTS } from '../data/elements';
import { MoleculeInstance, ReactionVFX, RenderMode } from '../types/chemistry';
import { ChemistryEngine, ReactionOutcome } from './chemistryEngine';
import {
  buildMoleculeElectronArcs,
  disposeElectronSystem,
  MoleculeElectronSystem,
  updateElectronSystem
} from './electronArcs';

interface Particle3D {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  kind: 'flame' | 'spark' | 'smoke' | 'bubble' | 'precipitate';
  baseScale: number;
}

interface Bolt3D {
  line: THREE.Line;
  life: number;
  maxLife: number;
}

interface Shockwave3D {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
  maxScale: number;
}

interface CollidingReactant3D {
  group: THREE.Group;
  startPos: THREE.Vector3;
  targetPos: THREE.Vector3;
  startRot: THREE.Euler;
  life: number;
  maxLife: number;
  flashFired: boolean;
  flashColor: string;
}

interface ProductEmergence {
  cx: number;
  cy: number;
  cz: number;
  tx: number;
  ty: number;
  tz: number;
  life: number;
  maxLife: number;
}

interface MoleculeMeshEntry {
  group: THREE.Group;
  orbitals: THREE.Group[];
  electronSystem: MoleculeElectronSystem | null;
  formula: string;
  renderMode: RenderMode;
  isLight: boolean;
}

export class ThreeChemistryScene {
  private container: HTMLElement;
  private engine: ChemistryEngine;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;

  private hemiLight: THREE.HemisphereLight;
  private keyLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;
  private flashLight: THREE.PointLight;
  private heatFloorMesh: THREE.Mesh;
  private aqueousCylinder: THREE.Mesh;
  private aqueousSurface: THREE.Mesh;
  private glassVessel: THREE.Mesh;
  private stageGrid: THREE.Group;
  private selectionHalo: THREE.Mesh;

  private molEntries = new Map<number, MoleculeMeshEntry>();
  private particles: Particle3D[] = [];
  private particlePool: THREE.Mesh[] = [];
  private bolts: Bolt3D[] = [];
  private shockwaves: Shockwave3D[] = [];
  private collidingReactants: CollidingReactant3D[] = [];
  private productEmergence = new Map<number, ProductEmergence>();
  private labelCache = new Map<string, THREE.CanvasTexture>();

  private sphereGeo = new THREE.SphereGeometry(1, 28, 22);
  private bondGeo = new THREE.CylinderGeometry(0.085, 0.085, 1, 12);
  private electronGeo = new THREE.SphereGeometry(0.09, 10, 8);
  private particleGeo = new THREE.SphereGeometry(0.16, 8, 6);
  private shockwaveGeo = new THREE.RingGeometry(0.45, 0.62, 48);

  public renderMode: RenderMode = 'ballstick';
  public showElectronFlow = true;
  public timeScale = 1.0; // 0 = pause, 0.25 = slow-mo, 1 = normal, 2 = fast
  public autoRotate = true;
  public selectedMolId: number | null = null;
  private isLightTheme = false;
  private prefersReducedMotion = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  private shake = 0;
  private flashIntensity = 0;
  private animId = 0;
  private lastTime = performance.now();
  private lastReactCheck = 0;

  private raycaster = new THREE.Raycaster();
  private ptrDownPos = { x: 0, y: 0 };

  public onSelectMolecule: ((mol: MoleculeInstance | null) => void) | null = null;
  public onPeriodicReactionCheck: (() => void) | null = null;

  constructor(container: HTMLElement, engine: ChemistryEngine) {
    this.container = container;
    this.engine = engine;

    this.scene = new THREE.Scene();

    const w = Math.max(300, container.clientWidth);
    const h = Math.max(300, container.clientHeight);
    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 140);
    this.camera.position.set(0, 5.2, 16.5);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
    this.controls.enablePan = false;
    this.controls.minDistance = 6.5;
    this.controls.maxDistance = 30;
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 0.85;

    // Studio Lighting
    this.hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.95);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xffffff, 1.85);
    this.keyLight.position.set(8, 14, 10);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 38;
    const d = 10;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0x60a5fa, 0.65);
    this.rimLight.position.set(-10, 6, -10);
    this.scene.add(this.rimLight);

    this.flashLight = new THREE.PointLight(0xffffff, 0, 28, 1.5);
    this.scene.add(this.flashLight);

    // Stage floor & concentric laboratory measurement rings
    this.stageGrid = new THREE.Group();
    const floorGeo = new THREE.CircleGeometry(7.2, 64);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.28 });
    const shadowFloor = new THREE.Mesh(floorGeo, floorMat);
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.y = -4.6;
    shadowFloor.receiveShadow = true;
    this.stageGrid.add(shadowFloor);

    for (const r of [2.4, 4.7, 7.0]) {
      const ringGeo = new THREE.RingGeometry(r - 0.03, r + 0.03, 72);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.24, side: THREE.DoubleSide });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = -4.58;
      this.stageGrid.add(ring);
    }
    this.scene.add(this.stageGrid);

    // Thermal heating floor glow
    const heatGeo = new THREE.CircleGeometry(6.8, 48);
    const heatMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0, depthWrite: false });
    this.heatFloorMesh = new THREE.Mesh(heatGeo, heatMat);
    this.heatFloorMesh.rotation.x = -Math.PI / 2;
    this.heatFloorMesh.position.y = -4.56;
    this.scene.add(this.heatFloorMesh);

    // Subtle glass beaker containment vessel (visible in Aqueous mode)
    const vesselGeo = new THREE.CylinderGeometry(6.85, 6.85, 8.8, 48, 1, true);
    const vesselMat = new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.1,
      roughness: 0.08,
      metalness: 0.05,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    this.glassVessel = new THREE.Mesh(vesselGeo, vesselMat);
    this.glassVessel.position.y = -0.2;
    this.glassVessel.visible = false;
    this.scene.add(this.glassVessel);

    // Aqueous liquid volume (tint shifts live with pH & indicator!)
    const liqGeo = new THREE.CylinderGeometry(6.72, 6.72, 6.6, 48);
    const liqMat = new THREE.MeshPhysicalMaterial({
      color: 0x22c55e,
      transparent: true,
      opacity: 0.16,
      roughness: 0.15,
      metalness: 0.0,
      depthWrite: false
    });
    this.aqueousCylinder = new THREE.Mesh(liqGeo, liqMat);
    this.aqueousCylinder.position.y = -1.28;
    this.aqueousCylinder.visible = false;
    this.scene.add(this.aqueousCylinder);

    const surfGeo = new THREE.CircleGeometry(6.72, 48);
    const surfMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false });
    this.aqueousSurface = new THREE.Mesh(surfGeo, surfMat);
    this.aqueousSurface.rotation.x = -Math.PI / 2;
    this.aqueousSurface.position.y = 2.02;
    this.aqueousSurface.visible = false;
    this.scene.add(this.aqueousSurface);

    // Selection highlight halo
    const haloGeo = new THREE.TorusGeometry(1.6, 0.045, 12, 48);
    const haloMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 });
    this.selectionHalo = new THREE.Mesh(haloGeo, haloMat);
    this.selectionHalo.visible = false;
    this.scene.add(this.selectionHalo);

    // Click raycasting on molecules
    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', (e) => {
      this.ptrDownPos = { x: e.clientX, y: e.clientY };
    });
    dom.addEventListener('pointerup', (e) => {
      const dist = Math.hypot(e.clientX - this.ptrDownPos.x, e.clientY - this.ptrDownPos.y);
      if (dist < 6) {
        this.handleClickPick(e.clientX, e.clientY);
      }
    });

    window.addEventListener('resize', this.handleResize);
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => this.handleResize());
      ro.observe(this.container);
    }
    this.start();
  }

  public resize(): void {
    this.handleResize();
  }

  private handleResize = (): void => {
    const w = Math.max(200, this.container.clientWidth);
    const h = Math.max(160, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private disposeGhostGroup(group: THREE.Group): void {
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.Material) {
        obj.material.dispose();
      }
      if (obj instanceof THREE.Sprite && obj.material instanceof THREE.Material) {
        obj.material.dispose();
      }
    });
  }

  private clearCollisionAnimations(): void {
    for (const c of this.collidingReactants) {
      this.scene.remove(c.group);
      this.disposeGhostGroup(c.group);
    }
    this.collidingReactants = [];
    this.productEmergence.clear();
  }

  private clearMoleculeEntries(): void {
    this.clearCollisionAnimations();
    this.molEntries.forEach(entry => {
      if (entry.electronSystem) disposeElectronSystem(entry.electronSystem);
      this.scene.remove(entry.group);
    });
    this.molEntries.clear();
  }

  public setTheme(isLight: boolean): void {
    const changed = this.isLightTheme !== isLight;
    this.isLightTheme = isLight;
    this.hemiLight.intensity = isLight ? 1.25 : 0.95;
    this.hemiLight.groundColor.setHex(isLight ? 0xcbd5e1 : 0x1e293b);
    this.scene.background = null; // lets CSS radial studio backdrop shine cleanly
    if (changed) {
      this.clearMoleculeEntries();
      this.syncMolecules();
    }
  }

  public setRenderMode(mode: RenderMode): void {
    this.renderMode = mode;
    this.clearMoleculeEntries();
    this.syncMolecules();
  }

  public setElectronFlow(on: boolean): void {
    this.showElectronFlow = on;
  }

  public replayElectronAnimation(): void {
    for (const m of this.engine.molecules) {
      if (m.bonds.length > 0) {
        m.transitionTimer = 1.4;
        m.glow = Math.max(m.glow, 0.75);
        const entry = this.molEntries.get(m.id);
        if (entry?.electronSystem) {
          for (const arc of entry.electronSystem.arcs) {
            if (arc.oneWay) arc.impactFired = false;
          }
        }
      }
    }
  }

  public setAutoRotate(on: boolean): void {
    this.autoRotate = on;
    this.controls.autoRotate = on;
  }

  public zoomStep(delta: number): void {
    const dir = new THREE.Vector3().subVectors(this.camera.position, this.controls.target);
    const newLen = Math.max(6.5, Math.min(28, dir.length() + delta));
    dir.setLength(newLen);
    this.camera.position.copy(this.controls.target).add(dir);
  }

  public resetCamera(): void {
    this.camera.position.set(0, 5.2, 16.5);
    this.controls.target.set(0, 0, 0);
    this.controls.update();
  }

  public captureSnapshot(titleText: string, equationText: string): string {
    this.renderer.render(this.scene, this.camera);
    const src = this.renderer.domElement;
    const out = document.createElement('canvas');
    out.width = src.width;
    out.height = src.height;
    const ctx = out.getContext('2d')!;

    // Paint studio gradient backdrop
    const grad = ctx.createRadialGradient(out.width * 0.5, out.height * 0.42, 20, out.width * 0.5, out.height * 0.5, Math.max(out.width, out.height) * 0.72);
    if (this.isLightTheme) {
      grad.addColorStop(0, '#f8fafc');
      grad.addColorStop(1, '#dbeafe');
    } else {
      grad.addColorStop(0, '#162033');
      grad.addColorStop(1, '#090e1a');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(src, 0, 0);

    // Stamp sleek watermark & reaction equation card
    const pad = Math.round(out.width * 0.025);
    ctx.fillStyle = this.isLightTheme ? 'rgba(255,255,255,0.88)' : 'rgba(15,23,42,0.82)';
    const boxW = Math.min(out.width - pad * 2, 520);
    const boxH = 68;
    ctx.beginPath();
    ctx.roundRect(pad, out.height - boxH - pad, boxW, boxH, 12);
    ctx.fill();
    ctx.fillStyle = this.isLightTheme ? '#0f172a' : '#f8fafc';
    ctx.font = '700 18px system-ui, sans-serif';
    ctx.fillText(titleText || 'Chemistry 3D Lab', pad + 16, out.height - boxH - pad + 28);
    ctx.fillStyle = this.isLightTheme ? '#475569' : '#94a3b8';
    ctx.font = '600 14px ui-monospace, monospace';
    ctx.fillText(equationText || '3D Molecular Reaction Simulator', pad + 16, out.height - boxH - pad + 52);

    return out.toDataURL('image/png');
  }

  private getLabelTexture(symbol: string, charge: string): THREE.CanvasTexture {
    const key = `${symbol}_${charge}`;
    const existing = this.labelCache.get(key);
    if (existing) return existing;

    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, 128, 128);
    ctx.font = '700 54px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // Crisp outline for readability on any sphere color
    ctx.lineWidth = 8;
    ctx.strokeStyle = 'rgba(15,23,42,0.72)';
    ctx.strokeText(symbol, 64, 66);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(symbol, 64, 66);

    if (charge) {
      ctx.font = '700 30px system-ui, sans-serif';
      ctx.strokeText(charge, 98, 34);
      ctx.fillStyle = '#fef08a';
      ctx.fillText(charge, 98, 34);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    this.labelCache.set(key, tex);
    return tex;
  }

  private espColor(partialCharge = 0): THREE.Color {
    // Blue = positive δ+, White = neutral, Red = negative δ−
    const clamped = Math.max(-1, Math.min(1, partialCharge));
    if (clamped >= 0) {
      return new THREE.Color('#e2e8f0').lerp(new THREE.Color('#2563eb'), clamped);
    }
    return new THREE.Color('#e2e8f0').lerp(new THREE.Color('#ef4444'), -clamped);
  }

  private buildMoleculeMesh(mol: MoleculeInstance): MoleculeMeshEntry {
    const group = new THREE.Group();
    group.userData.molId = mol.id;
    const orbitals: THREE.Group[] = [];
    const radiusMult = this.renderMode === 'spacefill' ? 1.56 : 1.0;

    // Atoms
    mol.atoms.forEach((a, idx) => {
      const el = ELEMENTS[a.el];
      const baseColor = this.renderMode === 'esp'
        ? this.espColor(a.partialCharge ?? 0)
        : new THREE.Color(el?.color ?? '#94a3b8');

      const mat = new THREE.MeshPhysicalMaterial({
        color: baseColor,
        metalness: this.renderMode === 'esp' ? 0.1 : (el?.metalness ?? 0.2),
        roughness: this.renderMode === 'esp' ? 0.35 : (el?.roughness ?? 0.25),
        clearcoat: 0.45,
        clearcoatRoughness: 0.18,
        emissive: new THREE.Color(mol.glowColor || '#000000'),
        emissiveIntensity: 0
      });

      const r = (el?.r ?? 0.62) * radiusMult;
      const mesh = new THREE.Mesh(this.sphereGeo, mat);
      mesh.scale.setScalar(r);
      mesh.position.set(a.lx, a.ly, a.lz);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData.molId = mol.id;
      group.add(mesh);

      // Floating crisp element symbol sprite slightly in front
      const spMat = new THREE.SpriteMaterial({
        map: this.getLabelTexture(a.el, a.charge),
        transparent: true,
        depthTest: false
      });
      const sprite = new THREE.Sprite(spMat);
      sprite.position.set(a.lx, a.ly, a.lz);
      sprite.scale.setScalar(r * 1.35);
      sprite.renderOrder = 10;
      group.add(sprite);

      // Orbital Mode: translucent 3D orbital rings + orbiting electrons
      if (this.renderMode === 'orbital') {
        const orbGroup = new THREE.Group();
        orbGroup.position.set(a.lx, a.ly, a.lz);
        const orbitR = r * 1.55;
        const ringGeo = new THREE.TorusGeometry(orbitR, 0.016, 8, 40);
        const ringMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.32 });
        const ring1 = new THREE.Mesh(ringGeo, ringMat);
        ring1.rotation.x = Math.PI / 3;
        ring1.rotation.y = idx * 0.7;
        orbGroup.add(ring1);

        const valCount = Math.min(6, el?.val ?? 2);
        const eMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
        for (let e = 0; e < valCount; e++) {
          const ang = (e / valCount) * Math.PI * 2;
          const em = new THREE.Mesh(this.electronGeo, eMat);
          em.position.set(Math.cos(ang) * orbitR, Math.sin(ang) * orbitR * 0.5, Math.sin(ang) * orbitR * 0.86);
          orbGroup.add(em);
        }
        group.add(orbGroup);
        orbitals.push(orbGroup);
      }
    });

    // Bonds (skip in spacefill mode)
    if (this.renderMode !== 'spacefill') {
      for (const b of mol.bonds) {
        const a1 = mol.atoms[b.a];
        const a2 = mol.atoms[b.b];
        if (!a1 || !a2) continue;
        const p1 = new THREE.Vector3(a1.lx, a1.ly, a1.lz);
        const p2 = new THREE.Vector3(a2.lx, a2.ly, a2.lz);
        const dir = new THREE.Vector3().subVectors(p2, p1);
        const len = dir.length();
        if (len < 0.05) continue;

        const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
        const up = new THREE.Vector3(0, 1, 0);
        const quat = new THREE.Quaternion().setFromUnitVectors(up, dir.clone().normalize());

        if (b.style === 'ionic') {
          // Dotted translucent ionic attraction segments
          const segs = 4;
          const iMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.6 });
          for (let s = 0; s < segs; s++) {
            const t = (s + 0.5) / segs;
            const dot = new THREE.Mesh(this.electronGeo, iMat);
            dot.scale.setScalar(0.7);
            dot.position.lerpVectors(p1, p2, t);
            group.add(dot);
          }
          continue;
        }

        // Perpendicular offset vector for double/triple bonds
        const perp = new THREE.Vector3(0, 0, 1);
        if (Math.abs(dir.clone().normalize().dot(perp)) > 0.9) perp.set(1, 0, 0);
        perp.crossVectors(dir, perp).normalize();

        const offsets = b.order === 3 ? [-0.15, 0, 0.15] : b.order === 2 ? [-0.11, 0.11] : [0];
        const radScale = b.order === 3 ? 0.62 : b.order === 2 ? 0.78 : 1.0;
        const bondMat = new THREE.MeshStandardMaterial({
          color: b.style === 'metallic' ? 0xfbbf24 : 0xcbd5e1,
          metalness: b.style === 'metallic' ? 0.85 : 0.35,
          roughness: 0.25
        });

        for (const off of offsets) {
          const cyl = new THREE.Mesh(this.bondGeo, bondMat);
          cyl.scale.set(radScale, len, radScale);
          cyl.quaternion.copy(quat);
          cyl.position.copy(mid).addScaledVector(perp, off);
          cyl.userData.molId = mol.id;
          group.add(cyl);
        }
      }
    }

    // Inter-atomic bonding electron arcs (sigma figure-8, pi arches, ionic Bezier transfer, metallic sea, lone pairs)
    let electronSystem: MoleculeElectronSystem | null = null;
    if (this.renderMode !== 'spacefill' && mol.bonds.length > 0) {
      electronSystem = buildMoleculeElectronArcs(mol, this.isLightTheme);
      electronSystem.group.visible = this.showElectronFlow || this.renderMode === 'orbital' || mol.transitionTimer > 0.01;
      group.add(electronSystem.group);
    }

    return {
      group,
      orbitals,
      electronSystem,
      formula: mol.formula,
      renderMode: this.renderMode,
      isLight: this.isLightTheme
    };
  }

  public syncMolecules(): void {
    const aliveIds = new Set<number>();
    for (const m of this.engine.molecules) {
      aliveIds.add(m.id);
      let entry = this.molEntries.get(m.id);
      if (!entry || entry.renderMode !== this.renderMode || entry.isLight !== this.isLightTheme) {
        if (entry) {
          if (entry.electronSystem) disposeElectronSystem(entry.electronSystem);
          this.scene.remove(entry.group);
        }
        entry = this.buildMoleculeMesh(m);
        this.scene.add(entry.group);
        this.molEntries.set(m.id, entry);
      }
      entry.group.position.set(m.x, m.y, m.z);
      entry.group.rotation.set(m.rx, m.ry, m.rz);
      entry.group.scale.setScalar(m.scale);

      // Dynamic emissive glow during reactions / plasma excitation
      entry.group.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshPhysicalMaterial) {
          obj.material.emissive.set(m.glow > 0.04 ? m.glowColor : '#000000');
          obj.material.emissiveIntensity = Math.min(1.6, m.glow * 0.85);
        }
      });
    }

    // Remove consumed molecules
    for (const [id, entry] of this.molEntries.entries()) {
      if (!aliveIds.has(id)) {
        if (entry.electronSystem) disposeElectronSystem(entry.electronSystem);
        this.scene.remove(entry.group);
        this.molEntries.delete(id);
        if (this.selectedMolId === id) {
          this.selectedMolId = null;
          this.selectionHalo.visible = false;
          this.onSelectMolecule?.(null);
        }
      }
    }
  }

  public spawnBurst(x: number, y: number, z: number, count: number, kind: Particle3D['kind'], color1: string, color2: string, scale = 1): void {
    for (let i = 0; i < count; i++) {
      const col = Math.random() < 0.55 ? color1 : color2;
      let mesh = this.particlePool.pop();
      if (mesh) {
        const mat = mesh.material as THREE.MeshBasicMaterial;
        mat.color.set(col);
        mat.opacity = kind === 'smoke' ? 0.35 : 0.88;
        mesh.visible = true;
      } else {
        const mat = new THREE.MeshBasicMaterial({
          color: col,
          transparent: true,
          opacity: kind === 'smoke' ? 0.35 : 0.88,
          depthWrite: false
        });
        mesh = new THREE.Mesh(this.particleGeo, mat);
      }
      const baseScale = (kind === 'smoke' ? 2.4 + Math.random() * 2.2 : kind === 'spark' ? 0.38 + Math.random() * 0.45 : kind === 'bubble' ? 0.55 + Math.random() * 0.65 : 0.7 + Math.random() * 1.1) * scale;
      mesh.scale.setScalar(baseScale);
      mesh.position.set(x + (Math.random() - 0.5) * 0.8, y + (Math.random() - 0.5) * 0.8, z + (Math.random() - 0.5) * 0.8);
      if (!mesh.parent) this.scene.add(mesh);

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = (kind === 'spark' ? 9.5 : kind === 'smoke' ? 1.8 : kind === 'bubble' ? 2.4 : kind === 'precipitate' ? 1.5 : 5.5) * (0.4 + Math.random() * 0.8) * scale;
      this.particles.push({
        mesh,
        vx: Math.sin(phi) * Math.cos(theta) * speed,
        vy: kind === 'bubble' ? Math.abs(Math.cos(phi) * speed) + 1.8 : kind === 'precipitate' ? -Math.abs(Math.cos(phi) * speed) - 0.9 : Math.cos(phi) * speed,
        vz: Math.sin(phi) * Math.sin(theta) * speed,
        life: 0,
        maxLife: kind === 'smoke' || kind === 'precipitate' ? 2.1 + Math.random() * 1.2 : 0.5 + Math.random() * 0.55,
        kind,
        baseScale
      });
    }
  }

  public spawnLightning(p1: THREE.Vector3, p2: THREE.Vector3, colorHex = '#7dd3fc'): void {
    const pts: THREE.Vector3[] = [];
    const segs = 10;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const pt = new THREE.Vector3().lerpVectors(p1, p2, t);
      if (i > 0 && i < segs) {
        const j = 1.15 * Math.sin(t * Math.PI);
        pt.x += (Math.random() - 0.5) * j;
        pt.y += (Math.random() - 0.5) * j;
        pt.z += (Math.random() - 0.5) * j;
      }
      pts.push(pt);
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 1 });
    const line = new THREE.Line(geo, mat);
    this.scene.add(line);
    this.bolts.push({ line, life: 0, maxLife: 0.36 });
  }

  public triggerSparkVisual(): void {
    this.flashLight.color.set('#60a5fa');
    this.flashLight.position.set(0, 0, 0);
    this.flashIntensity = this.prefersReducedMotion ? 3.75 : 7.5;
    if (!this.prefersReducedMotion) {
      this.shake = Math.max(this.shake, 0.32);
    }

    for (let i = 0; i < 6; i++) {
      const a1 = Math.random() * Math.PI * 2;
      const a2 = a1 + Math.PI + (Math.random() - 0.5) * 1.2;
      this.spawnLightning(
        new THREE.Vector3(Math.cos(a1) * 6.5, (Math.random() - 0.5) * 4.2, Math.sin(a1) * 6.5),
        new THREE.Vector3(Math.cos(a2) * 6.5, (Math.random() - 0.5) * 4.2, Math.sin(a2) * 6.5),
        i % 2 === 0 ? '#7dd3fc' : '#ffffff'
      );
    }
    this.engine.molecules.forEach(m => {
      m.glow = Math.max(m.glow, 1.0);
      m.glowColor = '#7dd3fc';
      m.vx += (Math.random() - 0.5) * 2.4;
      m.vy += (Math.random() - 0.5) * 2.4;
      m.vz += (Math.random() - 0.5) * 2.4;
    });
  }

  private buildGhostMoleculeGroup(mol: MoleculeInstance): THREE.Group {
    const group = new THREE.Group();
    const radiusMult = this.renderMode === 'spacefill' ? 1.56 : 1.0;
    for (const a of mol.atoms) {
      const el = ELEMENTS[a.el];
      const col = this.renderMode === 'esp'
        ? this.espColor(a.partialCharge ?? 0)
        : new THREE.Color(el?.color ?? '#94a3b8');
      const mat = new THREE.MeshPhysicalMaterial({
        color: col,
        metalness: 0.15,
        roughness: 0.3,
        emissive: new THREE.Color('#fef08a'),
        emissiveIntensity: 0.25,
        transparent: true,
        opacity: 0.92
      });
      const mesh = new THREE.Mesh(this.sphereGeo, mat);
      mesh.scale.setScalar((el?.r ?? 0.6) * radiusMult);
      mesh.position.set(a.lx, a.ly, a.lz);
      group.add(mesh);
    }
    if (this.renderMode !== 'spacefill') {
      for (const b of mol.bonds) {
        const a1 = mol.atoms[b.a];
        const a2 = mol.atoms[b.b];
        if (!a1 || !a2) continue;
        const p1 = new THREE.Vector3(a1.lx, a1.ly, a1.lz);
        const p2 = new THREE.Vector3(a2.lx, a2.ly, a2.lz);
        const dir = new THREE.Vector3().subVectors(p2, p1);
        const len = dir.length();
        if (len < 0.05) continue;
        const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
        const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        const mat = new THREE.MeshBasicMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.8 });
        const cyl = new THREE.Mesh(this.bondGeo, mat);
        cyl.scale.set(0.85, len, 0.85);
        cyl.quaternion.copy(quat);
        cyl.position.copy(mid);
        group.add(cyl);
      }
    }
    group.position.set(mol.x, mol.y, mol.z);
    group.rotation.set(mol.rx, mol.ry, mol.rz);
    return group;
  }

  public triggerReactionOutcomeVFX(outcome: ReactionOutcome): void {
    const centerVec = new THREE.Vector3(outcome.center.x, outcome.center.y, outcome.center.z);
    const maxLife = this.prefersReducedMotion ? 0.16 : 0.36;

    // Converge up to 8 consumed reactant ghosts toward the reaction center (activated complex)
    if (outcome.consumed && outcome.consumed.length > 0 && !this.prefersReducedMotion) {
      const ghosts = outcome.consumed.slice(0, 8);
      for (const mol of ghosts) {
        const g = this.buildGhostMoleculeGroup(mol);
        this.scene.add(g);
        this.collidingReactants.push({
          group: g,
          startPos: new THREE.Vector3(mol.x, mol.y, mol.z),
          targetPos: centerVec.clone(),
          startRot: new THREE.Euler(mol.rx, mol.ry, mol.rz),
          life: 0,
          maxLife,
          flashFired: false,
          flashColor: outcome.vfx.flashColor || outcome.vfx.color1
        });
      }
    }

    // Spring created products smoothly outward from the activated-complex center
    for (const prod of outcome.created) {
      this.productEmergence.set(prod.id, {
        cx: outcome.center.x,
        cy: outcome.center.y,
        cz: outcome.center.z,
        tx: prod.x,
        ty: prod.y,
        tz: prod.z,
        life: 0,
        maxLife: this.prefersReducedMotion ? 0.18 : 0.42
      });
      prod.x = outcome.center.x;
      prod.y = outcome.center.y;
      prod.z = outcome.center.z;
    }

    this.triggerReactionVFX(outcome.vfx, outcome.center);
  }

  public triggerReactionVFX(vfx: ReactionVFX, center: { x: number; y: number; z: number }): void {
    this.flashLight.color.set(vfx.flashColor || vfx.color1);
    this.flashLight.position.set(center.x, center.y, center.z);
    const fullFlash = Math.min(12, 6 * (vfx.intensity || 1));
    this.flashIntensity = this.prefersReducedMotion ? fullFlash * 0.5 : fullFlash;
    if (!this.prefersReducedMotion) {
      this.shake = Math.max(this.shake, (vfx.shake || 5) * 0.04);
    }

    // Expanding 3D shockwave ring (shared geometry)
    if (['explosion', 'lightning', 'crystal', 'neon'].includes(vfx.type)) {
      const swMat = new THREE.MeshBasicMaterial({ color: vfx.color1, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
      const swMesh = new THREE.Mesh(this.shockwaveGeo, swMat);
      swMesh.position.set(center.x, center.y, center.z);
      swMesh.lookAt(this.camera.position);
      this.scene.add(swMesh);
      this.shockwaves.push({ mesh: swMesh, life: 0, maxLife: 0.68, maxScale: 10 * (vfx.intensity || 1) });
    }

    if (vfx.type === 'explosion') {
      this.spawnBurst(center.x, center.y, center.z, 36, 'flame', vfx.color1, vfx.color2, 1.2);
      this.spawnBurst(center.x, center.y, center.z, 28, 'spark', vfx.color2, '#ffffff', 1.15);
    } else if (vfx.type === 'lightning') {
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        this.spawnLightning(
          new THREE.Vector3(center.x + Math.cos(ang) * 5.8, center.y + 4.0, center.z + Math.sin(ang) * 5.8),
          new THREE.Vector3(center.x, center.y, center.z),
          vfx.color1
        );
      }
      this.spawnBurst(center.x, center.y, center.z, 28, 'spark', vfx.color1, vfx.color2, 1.1);
    } else if (vfx.type === 'sparkler') {
      this.spawnBurst(center.x, center.y, center.z, 48, 'spark', vfx.color1, vfx.color2, 1.3);
      this.spawnBurst(center.x, center.y, center.z, 18, 'flame', vfx.color1, '#ffffff', 0.9);
    } else if (vfx.type === 'smoke' || vfx.type === 'gas') {
      this.spawnBurst(center.x, center.y, center.z, 22, 'smoke', vfx.color1, vfx.color2, 1.2);
      this.spawnBurst(center.x, center.y, center.z, 14, 'flame', vfx.color1, vfx.color2, 0.8);
    } else if (vfx.type === 'bubbles') {
      this.spawnBurst(center.x, center.y, center.z, 32, 'bubble', vfx.color1, vfx.color2, 0.9);
    } else if (vfx.type === 'precipitate') {
      this.spawnBurst(center.x, center.y + 1.2, center.z, 42, 'precipitate', vfx.color1, vfx.color2, 0.95);
    } else {
      this.spawnBurst(center.x, center.y, center.z, 26, 'flame', vfx.color1, vfx.color2, 1.0);
      this.spawnBurst(center.x, center.y, center.z, 20, 'spark', '#ffffff', vfx.color1, 0.95);
    }
  }

  private handleClickPick(clientX: number, clientY: number): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    this.raycaster.setFromCamera(ndc, this.camera);
    const roots = Array.from(this.molEntries.values()).map(e => e.group);
    const hits = this.raycaster.intersectObjects(roots, true);
    if (hits.length > 0) {
      let obj: THREE.Object3D | null = hits[0].object;
      while (obj && obj.userData.molId === undefined) obj = obj.parent;
      const molId = obj?.userData.molId as number | undefined;
      if (molId !== undefined) {
        const found = this.engine.molecules.find(m => m.id === molId) ?? null;
        this.selectedMolId = found ? found.id : null;
        this.onSelectMolecule?.(found);
        return;
      }
    }
    this.selectedMolId = null;
    this.selectionHalo.visible = false;
    this.onSelectMolecule?.(null);
  }

  private stepPhysics(dtRaw: number, nowSec: number): void {
    const dt = dtRaw * this.timeScale;

    // Update Aqueous Beaker & pH Indicator tint
    this.glassVessel.visible = this.engine.aqueous;
    this.aqueousCylinder.visible = this.engine.aqueous;
    this.aqueousSurface.visible = this.engine.aqueous;
    if (this.engine.aqueous) {
      const targetCol = new THREE.Color(this.engine.getIndicatorColorHex());
      (this.aqueousCylinder.material as THREE.MeshPhysicalMaterial).color.lerp(targetCol, Math.min(1, dtRaw * 4));
      (this.aqueousSurface.material as THREE.MeshBasicMaterial).color.lerp(targetCol, Math.min(1, dtRaw * 4));
    }

    // Update heat floor glow
    const heatMat = this.heatFloorMesh.material as THREE.MeshBasicMaterial;
    heatMat.opacity = this.engine.temp > 250 ? Math.min(0.32, ((this.engine.temp - 250) / 1800) * 0.32) : 0;

    // Flash & camera shake decay
    this.flashIntensity = Math.max(0, this.flashIntensity - dtRaw * 16);
    this.flashLight.intensity = this.flashIntensity;
    this.shake = Math.max(0, this.shake - dtRaw * 1.6);

    if (dt <= 0) return;

    const thermal = Math.sqrt((this.engine.temp + 273) / 298);
    const boundR = 5.9;

    for (const m of this.engine.molecules) {
      m.scale += (1 - m.scale) * Math.min(1, dt * 8);
      m.glow = Math.max(0, m.glow - dt * 1.2);
      m.transitionTimer = Math.max(0, m.transitionTimer - dt);

      const jitter = (this.engine.temp > 300 ? (this.engine.temp - 200) * 0.002 : 0.14) / Math.sqrt(Math.max(2, m.mass));
      m.vx += (Math.random() - 0.5) * jitter * dt * 14;
      m.vy += (Math.random() - 0.5) * jitter * dt * 14;
      m.vz += (Math.random() - 0.5) * jitter * dt * 14;

      // Buoyancy / Precipitate settling
      if (m.isPrecipitate) {
        m.vy -= 1.8 * dt;
      } else if (m.rawEl === 'He' || m.rawEl === 'H') {
        m.vy += 0.65 * dt;
      } else if (m.isCrystal) {
        m.vy -= 0.45 * dt;
      }

      const maxSpd = (2.1 * thermal) / Math.pow(Math.max(2, m.mass), 0.33);
      const curSpd = Math.hypot(m.vx, m.vy, m.vz);
      if (curSpd > maxSpd) {
        const k = 1 - Math.min(0.85, dt * 3) + (maxSpd / curSpd) * Math.min(0.85, dt * 3);
        m.vx *= k; m.vy *= k; m.vz *= k;
      }

      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.z += m.vz * dt;

      const spinMult = Math.min(2.4, thermal * 0.85) * (m.transitionTimer > 0 ? 2.4 : 1.0);
      m.rx += m.wx * dt * spinMult;
      m.ry += m.wy * dt * spinMult;
      m.rz += m.wz * dt * spinMult;

      // Cylindrical/spherical containment
      const horizR = Math.hypot(m.x, m.z);
      if (horizR > boundR) {
        const nx = m.x / horizR, nz = m.z / horizR;
        m.x = nx * boundR; m.z = nz * boundR;
        const dot = m.vx * nx + m.vz * nz;
        if (dot > 0) { m.vx -= 1.85 * dot * nx; m.vz -= 1.85 * dot * nz; }
      }
      if (m.y < -3.65) { m.y = -3.65; m.vy = m.isPrecipitate ? 0 : Math.abs(m.vy) * 0.75; }
      if (m.y > 3.6) { m.y = 3.6; m.vy = -Math.abs(m.vy) * 0.8; }
    }

    // Soft molecule-molecule collision
    const mols = this.engine.molecules;
    for (let i = 0; i < mols.length; i++) {
      for (let j = i + 1; j < mols.length; j++) {
        const a = mols[i], b = mols[j];
        const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
        const d = Math.hypot(dx, dy, dz) || 0.01;
        const minD = 1.9 + (a.atoms.length + b.atoms.length) * 0.14;
        if (d < minD) {
          const push = (minD - d) * 0.45;
          const nx = dx / d, ny = dy / d, nz = dz / d;
          a.x -= nx * push * 0.35; a.y -= ny * push * 0.35; a.z -= nz * push * 0.35;
          b.x += nx * push * 0.35; b.y += ny * push * 0.35; b.z += nz * push * 0.35;
          const sep = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny + (b.vz - a.vz) * nz;
          if (sep < 0) {
            const imp = -sep * 0.85;
            a.vx -= nx * imp; a.vy -= ny * imp; a.vz -= nz * imp;
            b.vx += nx * imp; b.vy += ny * imp; b.vz += nz * imp;
          }
        }
      }
    }

    // Clear stale collision animations if chamber was reset
    if (this.engine.molecules.length === 0 && (this.collidingReactants.length > 0 || this.productEmergence.size > 0)) {
      this.clearCollisionAnimations();
    }

    // Animate converging reactant ghosts (activated-complex collision)
    for (let i = this.collidingReactants.length - 1; i >= 0; i--) {
      const c = this.collidingReactants[i];
      c.life += dt;
      const t = Math.min(1, c.life / c.maxLife);
      const eased = t * t * (3 - 2 * t);
      c.group.position.lerpVectors(c.startPos, c.targetPos, eased);
      c.group.rotation.set(
        c.startRot.x + eased * 1.4,
        c.startRot.y + eased * 1.8,
        c.startRot.z + eased * 0.9
      );
      const s = 1 - eased * 0.72;
      c.group.scale.setScalar(Math.max(0.05, s));
      if (!c.flashFired && c.life >= 0.24) {
        c.flashFired = true;
        this.spawnBurst(c.targetPos.x, c.targetPos.y, c.targetPos.z, 5, 'spark', c.flashColor, '#ffffff', 0.55);
      }
      c.group.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj.material instanceof THREE.Material && 'opacity' in obj.material) {
          (obj.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - eased);
        }
      });
      if (c.life >= c.maxLife) {
        this.scene.remove(c.group);
        this.disposeGhostGroup(c.group);
        this.collidingReactants.splice(i, 1);
      }
    }

    // Spring newly created products outward from activated-complex center
    for (const [id, em] of this.productEmergence.entries()) {
      const mol = this.engine.molecules.find(m => m.id === id);
      if (!mol) {
        this.productEmergence.delete(id);
        continue;
      }
      em.life += dt;
      const t = Math.min(1, em.life / em.maxLife);
      // Slight overshoot ease-out cubic
      const inv = 1 - t;
      const easeOut = 1 - inv * inv * inv;
      const overshoot = 1 + Math.sin(t * Math.PI) * 0.14;
      mol.x = em.cx + (em.tx - em.cx) * easeOut * overshoot;
      mol.y = em.cy + (em.ty - em.cy) * easeOut * overshoot;
      mol.z = em.cz + (em.tz - em.cz) * easeOut * overshoot;
      if (em.life >= em.maxLife) {
        this.productEmergence.delete(id);
      }
    }

    // Animate orbital rings & inter-atomic bonding electron arcs
    const showSteady = this.showElectronFlow || this.renderMode === 'orbital';
    const espDim = this.renderMode === 'esp';
    const molById = new Map<number, MoleculeInstance>();
    for (const m of this.engine.molecules) molById.set(m.id, m);

    for (const [id, entry] of this.molEntries.entries()) {
      for (const orb of entry.orbitals) {
        orb.rotation.y += dt * 2.4;
        orb.rotation.z += dt * 1.1;
      }
      if (entry.electronSystem) {
        const mol = molById.get(id);
        if (mol) {
          entry.group.updateMatrixWorld();
          updateElectronSystem(entry.electronSystem, mol, entry.group, dt, showSteady, (wp) => {
            this.spawnBurst(wp.x, wp.y, wp.z, 6, 'spark', '#fef08a', '#ffffff', 0.42);
          }, espDim);
        }
      }
    }

    // Update particles (pooled reuse up to 160 meshes)
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        if (this.particlePool.length < 160) {
          p.mesh.visible = false;
          this.particlePool.push(p.mesh);
        } else {
          this.scene.remove(p.mesh);
          (p.mesh.material as THREE.Material).dispose();
        }
        this.particles.splice(i, 1);
        continue;
      }
      const t = p.life / p.maxLife;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      if (p.kind === 'spark') p.vy -= 9.5 * dt;
      else if (p.kind === 'smoke') { p.vy += 0.8 * dt; p.vx *= 1 - dt; p.vz *= 1 - dt; }
      else if (p.kind === 'precipitate') { p.vy -= 1.5 * dt; p.vx *= 1 - dt * 1.5; p.vz *= 1 - dt * 1.5; }
      else { p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; p.vz *= 1 - dt * 2; }

      const mat = p.mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = p.kind === 'smoke' ? Math.sin(t * Math.PI) * 0.38 : (1 - t) * 0.9;
      p.mesh.scale.setScalar(p.baseScale * (p.kind === 'smoke' ? 0.7 + t * 1.2 : 1 - t * 0.55));
    }

    // Update bolts
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const b = this.bolts[i];
      b.life += dt;
      if (b.life >= b.maxLife) {
        this.scene.remove(b.line);
        b.line.geometry.dispose();
        (b.line.material as THREE.Material).dispose();
        this.bolts.splice(i, 1);
        continue;
      }
      (b.line.material as THREE.LineBasicMaterial).opacity = 1 - b.life / b.maxLife;
    }

    // Update shockwaves (keep shared shockwaveGeo alive)
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life += dt;
      if (sw.life >= sw.maxLife) {
        this.scene.remove(sw.mesh);
        (sw.mesh.material as THREE.Material).dispose();
        this.shockwaves.splice(i, 1);
        continue;
      }
      const t = sw.life / sw.maxLife;
      sw.mesh.scale.setScalar(1 + sw.maxScale * (1 - Math.pow(1 - t, 2.5)));
      sw.mesh.lookAt(this.camera.position);
      (sw.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.75;
    }

    // High-temp ambient embers
    if (this.engine.temp >= 900 && Math.random() < dt * 6) {
      this.spawnBurst((Math.random() - 0.5) * 9, -4.2, (Math.random() - 0.5) * 9, 1, 'flame', '#f97316', '#fde047', 0.45);
    }

    // Periodic reaction check
    if (nowSec - this.lastReactCheck > 0.45) {
      this.lastReactCheck = nowSec;
      if (this.engine.molecules.length >= 1 && performance.now() >= this.engine.cascadeCooldownUntil) {
        this.onPeriodicReactionCheck?.();
      }
    }
  }

  private animate = (nowMs: number): void => {
    this.animId = requestAnimationFrame(this.animate);
    const dtRaw = Math.min(0.05, (nowMs - this.lastTime) * 0.001);
    this.lastTime = nowMs;

    this.stepPhysics(dtRaw, nowMs * 0.001);
    this.syncMolecules();

    // Update selection halo position
    if (this.selectedMolId !== null) {
      const sel = this.engine.molecules.find(m => m.id === this.selectedMolId);
      if (sel) {
        this.selectionHalo.visible = true;
        this.selectionHalo.position.set(sel.x, sel.y, sel.z);
        this.selectionHalo.lookAt(this.camera.position);
      } else {
        this.selectionHalo.visible = false;
      }
    }

    this.controls.update();

    if (this.shake > 0.01 && !this.prefersReducedMotion) {
      const ox = (Math.random() - 0.5) * this.shake;
      const oy = (Math.random() - 0.5) * this.shake;
      this.camera.position.x += ox;
      this.camera.position.y += oy;
      this.renderer.render(this.scene, this.camera);
      this.camera.position.x -= ox;
      this.camera.position.y -= oy;
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  };

  public start(): void {
    this.lastTime = performance.now();
    this.animId = requestAnimationFrame(this.animate);
  }

  public dispose(): void {
    cancelAnimationFrame(this.animId);
    this.clearMoleculeEntries();
    for (const p of this.particles) {
      this.scene.remove(p.mesh);
      (p.mesh.material as THREE.Material).dispose();
    }
    this.particles = [];
    for (const m of this.particlePool) {
      this.scene.remove(m);
      (m.material as THREE.Material).dispose();
    }
    this.particlePool = [];
    this.shockwaveGeo.dispose();
    this.particleGeo.dispose();
    this.sphereGeo.dispose();
    this.bondGeo.dispose();
    this.electronGeo.dispose();
    window.removeEventListener('resize', this.handleResize);
    this.controls.dispose();
    this.renderer.dispose();
  }
}
