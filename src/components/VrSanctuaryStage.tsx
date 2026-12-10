import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Volume2, VolumeX, RotateCcw } from 'lucide-react';
import { SHORTS_FRAMES } from '../data/guruContent';
import { ResilientImage } from './ResilientImage';

type CameraPresetId = 'sanctum' | 'vr360' | 'focus' | 'mandala';
type VfxMoodId = 'dawn' | 'aura' | 'lunar';

interface CameraPreset {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'sanctum',
    label: 'Sanctum Wide',
    position: [0, 3.6, 10.2],
    target: [0, 2.0, 0],
    fov: 46,
  },
  {
    id: 'vr360',
    label: '360° VR Look',
    position: [0, 2.15, 2.35],
    target: [0, 2.05, 0],
    fov: 68,
  },
  {
    id: 'focus',
    label: 'Meditation Focus',
    position: [2.6, 2.35, 4.1],
    target: [0, 2.1, 0],
    fov: 42,
  },
  {
    id: 'mandala',
    label: 'Overhead Mandala',
    position: [0.1, 12.2, 2.4],
    target: [0, 0.8, 0],
    fov: 48,
  },
];

const VFX_MOODS: Record<
  VfxMoodId,
  {
    label: string;
    bgHex: number;
    fogDensity: number;
    keyColor: number;
    keyIntensity: number;
    hemiSky: number;
    hemiGround: number;
    lampColor: number;
    lampIntensity: number;
    beamColor: [number, number, number];
    emberSpeed: number;
  }
> = {
  dawn: {
    label: 'Dawn Rays',
    bgHex: 0x09090d,
    fogDensity: 0.032,
    keyColor: 0xffe0a6,
    keyIntensity: 2.35,
    hemiSky: 0x6c80ad,
    hemiGround: 0x1a1511,
    lampColor: 0xf0aa42,
    lampIntensity: 4.5,
    beamColor: [0.92, 0.72, 0.34],
    emberSpeed: 1.0,
  },
  aura: {
    label: 'Golden Aura',
    bgHex: 0x0d0907,
    fogDensity: 0.028,
    keyColor: 0xffc66e,
    keyIntensity: 2.75,
    hemiSky: 0x8f6b47,
    hemiGround: 0x22150c,
    lampColor: 0xffb338,
    lampIntensity: 6.4,
    beamColor: [1.0, 0.76, 0.28],
    emberSpeed: 1.65,
  },
  lunar: {
    label: 'Lunar Silence',
    bgHex: 0x06080f,
    fogDensity: 0.035,
    keyColor: 0xc2d4f5,
    keyIntensity: 1.9,
    hemiSky: 0x4b6396,
    hemiGround: 0x0f121a,
    lampColor: 0xe6bc78,
    lampIntensity: 3.4,
    beamColor: [0.68, 0.78, 0.96],
    emberSpeed: 0.55,
  },
};

// Pre-allocated math helpers outside render loop (zero GC)
const _dummy = new THREE.Object3D();
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _bgTarget = new THREE.Color();
const _keyTarget = new THREE.Color();
const _lampTarget = new THREE.Color();

function createProceduralStoneTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#18181d';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle concentric sanctuary stone paving rings & stone grain
    ctx.strokeStyle = 'rgba(217, 164, 65, 0.14)';
    ctx.lineWidth = 1.5;
    for (let r = 48; r <= 240; r += 48) {
      ctx.beginPath();
      ctx.arc(256, 256, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(256 + Math.cos(a) * 48, 256 + Math.sin(a) * 48);
      ctx.lineTo(256 + Math.cos(a) * 246, 256 + Math.sin(a) * 246);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.stroke();
    }

    // Subtle mineral speckle
    for (let i = 0; i < 2400; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const v = 18 + Math.floor(Math.random() * 24);
      ctx.fillStyle = `rgba(${v}, ${v}, ${v + 4}, 0.35)`;
      ctx.fillRect(x, y, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function VrSanctuaryStage() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activePreset, setActivePreset] = useState<CameraPresetId>('sanctum');
  const [activeMood, setActiveMood] = useState<VfxMoodId>('dawn');
  const [dockOpen, setDockOpen] = useState(true);
  const [audioOn, setAudioOn] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  // Mutable refs so React UI updates never re-initialize the WebGL scene
  const presetRef = useRef<CameraPresetId>('sanctum');
  const moodRef = useRef<VfxMoodId>('dawn');
  const transitionActiveRef = useRef<boolean>(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);

  const selectPreset = (id: CameraPresetId) => {
    setActivePreset(id);
    presetRef.current = id;
    transitionActiveRef.current = true;
  };

  const selectMood = (id: VfxMoodId) => {
    setActiveMood(id);
    moodRef.current = id;
  };

  // Keyboard shortcut H to hide/show bottom dock
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key.toLowerCase() === 'h' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        setDockOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Procedural Web Audio API harmonic meditation drone (zero external audio files)
  const toggleAmbientDrone = () => {
    if (audioOn) {
      if (masterGainRef.current && audioCtxRef.current) {
        masterGainRef.current.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.25);
      }
      setAudioOn(false);
      return;
    }

    try {
      let ctx = audioCtxRef.current;
      if (!ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        ctx = new AudioCtx();
        audioCtxRef.current = ctx;

        const master = ctx.createGain();
        master.gain.value = 0;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 420;
        filter.Q.value = 1.4;

        filter.connect(master);
        master.connect(ctx.destination);
        masterGainRef.current = master;

        // Sacred fifth tanpura harmonic drone (C# / G# / C#)
        const freqs = [138.59, 207.65, 277.18, 277.75];
        freqs.forEach((f, idx) => {
          const osc = ctx!.createOscillator();
          const g = ctx!.createGain();
          osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
          osc.frequency.value = f;
          g.gain.value = idx === 0 ? 0.28 : 0.12;
          osc.connect(g);
          g.connect(filter);
          osc.start();
        });
      }

      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      if (masterGainRef.current) {
        masterGainRef.current.gain.setTargetAtTime(0.16, ctx.currentTime, 0.6);
      }
      setAudioOn(true);
    } catch {
      setAudioOn(false);
    }
  };

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    };
  }, []);

  // Three.js WebGL Sanctuary initialization (runs once)
  useEffect(() => {
    const mountEl = containerRef.current;
    if (!mountEl) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Detect software WebGL strictly via GPU renderer string
    const isSoftwareGl = (() => {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = Math.max(320, mountEl.clientWidth);
    const height = Math.max(460, mountEl.clientHeight);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    mountEl.innerHTML = '';
    mountEl.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const onContextRestored = () => {
      setWebglUnavailable(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    const initialMood = VFX_MOODS[moodRef.current];
    scene.background = new THREE.Color(initialMood.bgHex);
    scene.fog = new THREE.FogExp2(initialMood.bgHex, initialMood.fogDensity);

    // Procedural RoomEnvironment reflections for realistic brushed bronze & gold
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const initialPreset = CAMERA_PRESETS[0];
    const camera = new THREE.PerspectiveCamera(initialPreset.fov, width / height, 0.1, 120);
    camera.position.set(...initialPreset.position);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initialPreset.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.055;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.minPolarAngle = 0.18;
    controls.minDistance = 1.6;
    controls.maxDistance = 18;
    controls.enablePan = false;
    controls.update();

    const onControlStart = () => {
      transitionActiveRef.current = false;
    };
    controls.addEventListener('start', onControlStart);

    // 3-Point Warm/Cool Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(
      initialMood.hemiSky,
      initialMood.hemiGround,
      0.85,
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(
      initialMood.keyColor,
      initialMood.keyIntensity,
    );
    keyLight.position.set(7.5, 11.5, 6.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -10;
    keyLight.shadow.camera.right = 10;
    keyLight.shadow.camera.top = 10;
    keyLight.shadow.camera.bottom = -10;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x8fa8d6, 0.75);
    rimLight.position.set(-8, 6, -7);
    scene.add(rimLight);

    const lampLight = new THREE.PointLight(
      initialMood.lampColor,
      initialMood.lampIntensity,
      16,
      1.6,
    );
    lampLight.position.set(0, 2.35, 0);
    scene.add(lampLight);

    // Shared PBR Materials with varied roughness/metalness (>= 0.25 contrast)
    const stoneTex = createProceduralStoneTexture();
    stoneTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const basaltMat = new THREE.MeshStandardMaterial({
      color: 0x1e1e24,
      map: stoneTex,
      roughness: 0.82,
      metalness: 0.08,
    });

    const carvedStoneMat = new THREE.MeshStandardMaterial({
      color: 0x26252c,
      roughness: 0.74,
      metalness: 0.12,
    });

    const brushedGoldMat = new THREE.MeshPhysicalMaterial({
      color: 0xd9a441,
      metalness: 0.92,
      roughness: 0.2,
      clearcoat: 0.35,
    });

    const darkBronzeMat = new THREE.MeshStandardMaterial({
      color: 0x6d5027,
      metalness: 0.78,
      roughness: 0.34,
    });

    const waterMirrorMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b0e14,
      metalness: 0.25,
      roughness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    const flameCoreMat = new THREE.MeshStandardMaterial({
      color: 0xffe4a8,
      emissive: 0xffad33,
      emissiveIntensity: 2.2,
      roughness: 0.15,
      metalness: 0.1,
    });

    const disposables: { dispose: () => void }[] = [
      envTex,
      stoneTex,
      basaltMat,
      carvedStoneMat,
      brushedGoldMat,
      darkBronzeMat,
      waterMirrorMat,
      flameCoreMat,
    ];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      disposables.push(g);
      return g;
    };

    // === 1. Outer Landscape Ground & Sanctum Courtyard (Composite Architecture) ===
    const sanctumGroup = new THREE.Group();
    scene.add(sanctumGroup);

    const outerTerrain = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(34, 38, 0.5, 48)),
      basaltMat,
    );
    outerTerrain.position.y = -0.25;
    outerTerrain.receiveShadow = true;
    sanctumGroup.add(outerTerrain);

    // Still black water reflecting ring (offset >= 0.02 above terrain)
    const waterPool = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(3.25, 6.4, 64)),
      waterMirrorMat,
    );
    waterPool.rotation.x = -Math.PI / 2;
    waterPool.position.y = 0.04;
    waterPool.receiveShadow = true;
    sanctumGroup.add(waterPool);

    // Outer stone curb ring
    const outerCurb = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(6.45, 0.16, 12, 64)),
      carvedStoneMat,
    );
    outerCurb.rotation.x = Math.PI / 2;
    outerCurb.position.y = 0.12;
    sanctumGroup.add(outerCurb);

    // Stepped Octagonal Meditation Dais (3 concentric tiers)
    const daisTier1 = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(3.25, 3.48, 0.24, 8)),
      carvedStoneMat,
    );
    daisTier1.position.y = 0.12;
    daisTier1.receiveShadow = true;
    daisTier1.castShadow = true;
    sanctumGroup.add(daisTier1);

    const daisTier2 = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(2.45, 2.65, 0.22, 8)),
      basaltMat,
    );
    daisTier2.position.y = 0.35;
    daisTier2.receiveShadow = true;
    daisTier2.castShadow = true;
    sanctumGroup.add(daisTier2);

    const daisGoldTrim = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(2.48, 0.035, 12, 64)),
      brushedGoldMat,
    );
    daisGoldTrim.rotation.x = Math.PI / 2;
    daisGoldTrim.position.y = 0.47;
    sanctumGroup.add(daisGoldTrim);

    // === 2. Eight Temple Colonnade Pillars (Multi-part composite) ===
    const pillarBaseGeo = trackGeo(new THREE.BoxGeometry(0.68, 0.32, 0.68));
    const pillarShaftGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.22, 4.4, 12));
    const pillarCollarGeo = trackGeo(new THREE.TorusGeometry(0.22, 0.035, 10, 24));
    const pillarCapGeo = trackGeo(new THREE.BoxGeometry(0.76, 0.26, 0.76));

    const pillarRadius = 6.55;
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const pGroup = new THREE.Group();
      pGroup.position.set(Math.cos(angle) * pillarRadius, 0, Math.sin(angle) * pillarRadius);
      pGroup.rotation.y = -angle;

      const base = new THREE.Mesh(pillarBaseGeo, carvedStoneMat);
      base.position.y = 0.16;
      base.castShadow = true;
      base.receiveShadow = true;
      pGroup.add(base);

      const shaft = new THREE.Mesh(pillarShaftGeo, basaltMat);
      shaft.position.y = 2.52;
      shaft.castShadow = true;
      pGroup.add(shaft);

      const collar = new THREE.Mesh(pillarCollarGeo, darkBronzeMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.y = 4.42;
      pGroup.add(collar);

      const cap = new THREE.Mesh(pillarCapGeo, carvedStoneMat);
      cap.position.y = 4.85;
      cap.castShadow = true;
      pGroup.add(cap);

      sanctumGroup.add(pGroup);
    }

    // Overhead Octagonal Temple Ring Architrave
    const architrave = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(pillarRadius, 0.24, 8, 8)),
      carvedStoneMat,
    );
    architrave.rotation.x = Math.PI / 2;
    architrave.rotation.z = Math.PI / 8;
    architrave.position.y = 5.1;
    sanctumGroup.add(architrave);

    // === 3. Central Composite Kerala Nilavilakku & Meditative Lotus Altar ===
    const altarGroup = new THREE.Group();
    altarGroup.position.y = 0.46;
    sanctumGroup.add(altarGroup);

    // Turned bronze lamp column via LatheGeometry
    const lathePoints = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.56, 0.0),
      new THREE.Vector2(0.48, 0.14),
      new THREE.Vector2(0.22, 0.34),
      new THREE.Vector2(0.11, 0.55),
      new THREE.Vector2(0.14, 0.92),
      new THREE.Vector2(0.09, 1.24),
      new THREE.Vector2(0.36, 1.44),
      new THREE.Vector2(0.44, 1.56),
      new THREE.Vector2(0.28, 1.62),
      new THREE.Vector2(0.06, 1.72),
      new THREE.Vector2(0.0, 1.92),
    ];
    const lampStem = new THREE.Mesh(
      trackGeo(new THREE.LatheGeometry(lathePoints, 32)),
      darkBronzeMat,
    );
    lampStem.castShadow = true;
    altarGroup.add(lampStem);

    // Sculpted Lotus Petals around the base (12 curved petals)
    const petalShape = new THREE.Shape();
    petalShape.moveTo(0, 0);
    petalShape.quadraticCurveTo(0.22, 0.18, 0, 0.56);
    petalShape.quadraticCurveTo(-0.22, 0.18, 0, 0);
    const petalGeo = trackGeo(
      new THREE.ExtrudeGeometry(petalShape, {
        depth: 0.035,
        bevelEnabled: true,
        bevelThickness: 0.015,
        bevelSize: 0.015,
        bevelSegments: 2,
      }),
    );

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const petal = new THREE.Mesh(petalGeo, brushedGoldMat);
      petal.position.set(Math.cos(a) * 0.52, 0.04, Math.sin(a) * 0.52);
      petal.rotation.y = -a + Math.PI / 2;
      petal.rotation.x = 0.65;
      altarGroup.add(petal);
    }

    // Glowing Sacred Flame Teardrop
    const flameCore = new THREE.Mesh(
      trackGeo(new THREE.OctahedronGeometry(0.14, 2)),
      flameCoreMat,
    );
    flameCore.scale.set(0.75, 1.55, 0.75);
    flameCore.position.y = 2.08;
    altarGroup.add(flameCore);

    // === 4. Levitating Sacred Geometry Gyroscopic Mandala (VFX centerpiece) ===
    const mandalaGroup = new THREE.Group();
    mandalaGroup.position.set(0, 2.55, 0);
    scene.add(mandalaGroup);

    const ringOuter = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.55, 0.022, 16, 96)),
      brushedGoldMat,
    );
    mandalaGroup.add(ringOuter);

    const ringMiddle = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.18, 0.018, 16, 80)),
      darkBronzeMat,
    );
    mandalaGroup.add(ringMiddle);

    const ringInner = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.82, 0.014, 14, 64)),
      brushedGoldMat,
    );
    mandalaGroup.add(ringInner);

    // === 5. Custom GLSL Volumetric Temple Light Beam Shader ===
    const beamUniforms = {
      uTime: { value: 0 },
      uColor: { value: new THREE.Vector3(...initialMood.beamColor) },
    };
    const beamMat = new THREE.ShaderMaterial({
      uniforms: beamUniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vUv = uv;
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColor;
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vec3 viewDir = normalize(vViewPos);
          float fresnel = pow(abs(dot(viewDir, vNormal)), 1.6);
          float verticalFade = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.25, vUv.y);
          float shimmer = 0.82 + 0.18 * sin(vUv.x * 18.0 + uTime * 0.7) * cos(vUv.y * 8.0 - uTime * 0.4);
          float alpha = fresnel * verticalFade * shimmer * 0.24;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
    });
    disposables.push(beamMat);

    const lightBeam = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.35, 3.15, 9.2, 40, 1, true)),
      beamMat,
    );
    lightBeam.position.y = 4.6;
    scene.add(lightBeam);

    // === 6. Instanced Floating Golden Prana Embers (260 instances, zero GC) ===
    const emberCount = 260;
    const emberGeo = trackGeo(new THREE.OctahedronGeometry(0.032, 0));
    const emberMat = new THREE.MeshBasicMaterial({
      color: 0xffd584,
      transparent: true,
      opacity: 0.82,
    });
    disposables.push(emberMat);

    const emberMesh = new THREE.InstancedMesh(emberGeo, emberMat, emberCount);
    emberMesh.frustumCulled = false;

    const emberData = new Float32Array(emberCount * 4);
    for (let i = 0; i < emberCount; i++) {
      const r = 0.8 + Math.random() * 7.8;
      const theta = Math.random() * Math.PI * 2;
      const y = 0.2 + Math.random() * 6.8;
      const speed = 0.22 + Math.random() * 0.55;
      emberData[i * 4] = r;
      emberData[i * 4 + 1] = theta;
      emberData[i * 4 + 2] = y;
      emberData[i * 4 + 3] = speed;
    }
    scene.add(emberMesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Visibility gating so offscreen 3D canvas pauses cleanly
    let isVisible = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.05 },
    );
    io.observe(mountEl);

    const onResize = () => {
      if (!mountEl) return;
      const w = Math.max(320, mountEl.clientWidth);
      const h = Math.max(460, mountEl.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(mountEl);

    // Software WebGL afterDraw pacing (per Three.js skill)
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();

      if (isVisible) {
        const mood = VFX_MOODS[moodRef.current];

        // Smooth VFX atmosphere interpolation
        _bgTarget.setHex(mood.bgHex);
        (scene.background as THREE.Color).lerp(_bgTarget, 1 - Math.exp(-3.5 * delta));
        if (scene.fog instanceof THREE.FogExp2) {
          scene.fog.color.copy(scene.background as THREE.Color);
          scene.fog.density = THREE.MathUtils.damp(scene.fog.density, mood.fogDensity, 3.5, delta);
        }

        _keyTarget.setHex(mood.keyColor);
        keyLight.color.lerp(_keyTarget, 1 - Math.exp(-3.5 * delta));
        keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, mood.keyIntensity, 3.5, delta);

        _lampTarget.setHex(mood.lampColor);
        lampLight.color.lerp(_lampTarget, 1 - Math.exp(-3.5 * delta));
        const flicker = prefersReduced ? 1 : 0.94 + Math.sin(elapsed * 5.2) * 0.06;
        lampLight.intensity =
          THREE.MathUtils.damp(lampLight.intensity, mood.lampIntensity, 4, delta) * flicker;

        beamUniforms.uTime.value = elapsed;
        beamUniforms.uColor.value.set(
          THREE.MathUtils.damp(beamUniforms.uColor.value.x, mood.beamColor[0], 3.5, delta),
          THREE.MathUtils.damp(beamUniforms.uColor.value.y, mood.beamColor[1], 3.5, delta),
          THREE.MathUtils.damp(beamUniforms.uColor.value.z, mood.beamColor[2], 3.5, delta),
        );

        // Animate Sacred Geometry Gyroscopic Mandala
        if (!prefersReduced) {
          ringOuter.rotation.y = elapsed * 0.18;
          ringOuter.rotation.x = Math.sin(elapsed * 0.25) * 0.35 + 0.4;
          ringMiddle.rotation.x = -elapsed * 0.26;
          ringMiddle.rotation.z = elapsed * 0.14;
          ringInner.rotation.y = -elapsed * 0.42;
          ringInner.rotation.z = Math.cos(elapsed * 0.32) * 0.5;
          mandalaGroup.position.y = 2.55 + Math.sin(elapsed * 0.9) * 0.09;
          flameCore.scale.y = 1.5 + Math.sin(elapsed * 6.5) * 0.14;
        }

        // Update 260 instanced floating prana embers
        const speedMul = prefersReduced ? 0 : mood.emberSpeed;
        for (let i = 0; i < emberCount; i++) {
          const r = emberData[i * 4];
          let theta = emberData[i * 4 + 1];
          let y = emberData[i * 4 + 2];
          const spd = emberData[i * 4 + 3];

          theta += delta * 0.12 * speedMul * spd;
          y += delta * 0.38 * speedMul * spd;
          if (y > 7.2) y = 0.25;

          emberData[i * 4 + 1] = theta;
          emberData[i * 4 + 2] = y;

          const s = 0.65 + 0.45 * Math.sin(elapsed * 2.2 + i);
          _dummy.position.set(Math.cos(theta) * r, y, Math.sin(theta) * r);
          _dummy.rotation.set(elapsed + i, elapsed * 0.7, 0);
          _dummy.scale.setScalar(s);
          _dummy.updateMatrix();
          emberMesh.setMatrixAt(i, _dummy.matrix);
        }
        emberMesh.instanceMatrix.needsUpdate = true;

        // Smooth damped camera preset transitions
        if (transitionActiveRef.current) {
          const targetPreset =
            CAMERA_PRESETS.find((p) => p.id === presetRef.current) || CAMERA_PRESETS[0];
          _targetPos.set(...targetPreset.position);
          _targetLook.set(...targetPreset.target);

          camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 4.5, delta);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 4.5, delta);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 4.5, delta);

          controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 4.5, delta);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 4.5, delta);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 4.5, delta);

          camera.fov = THREE.MathUtils.damp(camera.fov, targetPreset.fov, 4.5, delta);
          camera.updateProjectionMatrix();

          if (
            camera.position.distanceTo(_targetPos) < 0.04 &&
            controls.target.distanceTo(_targetLook) < 0.04
          ) {
            transitionActiveRef.current = false;
          }
        }

        controls.update();
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      io.disconnect();
      ro.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, []);

  return (
    <section
      id="vr-sanctuary"
      className="relative border-b border-white/[0.08] bg-[#070709] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        {/* Section Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] text-[#D9A441]">
              Interactive 3D &amp; 360° VR Experience
            </p>
            <h2
              className="mt-2 font-display text-3xl font-medium text-[#F4F1EA] sm:text-4xl lg:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              The Virtual Meditation Sanctuary
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#A6A29A]">
            Drag anywhere to look around in 360 degrees, switch volumetric VFX lighting moods, or
            enable harmonic resonance to sit inside Guru Rahesh’s architectural sanctum.
          </p>
        </div>

        {/* Unobstructed Full-Width 3D Viewport with Collapsible Bottom Dock */}
        <div className="relative h-[540px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#09090D] sm:h-[620px]">
          {webglUnavailable ? (
            <div className="relative h-full w-full">
              <ResilientImage
                src={SHORTS_FRAMES.lotusRadiance}
                alt="Guru Rahesh Meditation Sanctuary"
                className="h-full w-full object-cover object-[50%_24%]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070709]/85 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 max-w-md text-sm text-[#F4F1EA]">
                Interactive 3D preview is resting on this display. Explore Guru Rahesh’s golden
                lotus radiance above.
              </div>
            </div>
          ) : (
            <div ref={containerRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
          )}

          {/* Minimal Top-Left Static Orientation Label (No backdrop-blur over WebGL, no pulsing dots) */}
          <div className="pointer-events-none absolute top-4 left-5 z-10 rounded-md bg-[#0B0B10]/85 px-3 py-1.5 text-xs text-[#D8D4CC] border border-white/10">
            Drag to orbit · Scroll to zoom · Press H for full view
          </div>

          {/* Unified Collapsible Bottom Control Dock (Zero Viewport Occlusion, solid rgba surface) */}
          <div className="absolute bottom-5 left-1/2 z-20 flex w-[min(920px,94%)] -translate-x-1/2 flex-col items-center">
            <button
              type="button"
              onClick={() => setDockOpen((prev) => !prev)}
              aria-expanded={dockOpen}
              className="mb-2 inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-white/15 bg-[#0B0B10]/92 px-3.5 py-1.5 text-xs font-medium text-[#D8D4CC] transition-colors hover:text-[#D9A441] cursor-pointer whitespace-nowrap"
            >
              {dockOpen ? (
                <>
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hide Controls</span>
                </>
              ) : (
                <>
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Show Controls</span>
                </>
              )}
            </button>

            {dockOpen && (
              <div className="flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-white/12 bg-[#0B0B10]/94 px-4 py-3">
                {/* Camera & VR View Presets */}
                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Camera views">
                  {CAMERA_PRESETS.map((preset) => {
                    const active = activePreset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => selectPreset(preset.id)}
                        className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[#D9A441] text-[#070709]'
                            : 'bg-white/[0.04] text-[#D8D4CC] hover:bg-white/[0.1] hover:text-[#F4F1EA]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                {/* VFX Atmosphere Selector */}
                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="VFX lighting presets">
                  {(Object.keys(VFX_MOODS) as VfxMoodId[]).map((moodKey) => {
                    const active = activeMood === moodKey;
                    return (
                      <button
                        key={moodKey}
                        type="button"
                        onClick={() => selectMood(moodKey)}
                        className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'border-[#D9A441] bg-[#D9A441]/15 text-[#F4F1EA]'
                            : 'border-white/10 bg-transparent text-[#A6A29A] hover:border-white/25 hover:text-[#F4F1EA]'
                        }`}
                      >
                        {VFX_MOODS[moodKey].label}
                      </button>
                    );
                  })}
                </div>

                {/* Sound & Reset Utilities */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={toggleAmbientDrone}
                    aria-pressed={audioOn}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      audioOn
                        ? 'border-[#D9A441] bg-[#D9A441]/15 text-[#D9A441]'
                        : 'border-white/10 text-[#D8D4CC] hover:border-white/25'
                    }`}
                  >
                    {audioOn ? (
                      <>
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Sound On</span>
                      </>
                    ) : (
                      <>
                        <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Resonance</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => selectPreset('sanctum')}
                    aria-label="Reset camera view"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/10 text-[#A6A29A] transition-colors hover:border-white/25 hover:text-[#F4F1EA] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
