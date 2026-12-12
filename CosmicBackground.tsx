import { useEffect, useRef } from 'react';
import * as THREE from 'three';

type View = 'home' | 'panchang' | 'saved' | 'about' | 'category' | 'ask' | 'horoscope';

interface CosmicBackgroundProps {
  view: View;
  tithiIndex: number;
  pakshaIndex: number;
}

const CAMERA_TARGETS: Record<View, { position: THREE.Vector3; lookAt: THREE.Vector3 }> = {
  home: { position: new THREE.Vector3(0, 0, 15), lookAt: new THREE.Vector3(0, 0, 0) },
  panchang: { position: new THREE.Vector3(0.8, -0.35, 14.8), lookAt: new THREE.Vector3(-0.2, 0.2, 0) },
  saved: { position: new THREE.Vector3(-0.65, -0.2, 15), lookAt: new THREE.Vector3(0.1, 0.1, 0) },
  about: { position: new THREE.Vector3(0.25, 0.5, 15.2), lookAt: new THREE.Vector3(0, -0.15, 0) },
  category: { position: new THREE.Vector3(0.5, 0.25, 14.7), lookAt: new THREE.Vector3(-0.15, -0.15, 0) },
  ask: { position: new THREE.Vector3(-0.55, 0.35, 15.1), lookAt: new THREE.Vector3(0.15, -0.1, 0) },
  horoscope: { position: new THREE.Vector3(-0.45, 0.5, 14.9), lookAt: new THREE.Vector3(0.1, -0.1, 0) }
};

const createGlowTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext('2d');
  if (!context) return null;

  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(255, 215, 120, 0.72)');
  gradient.addColorStop(0.25, 'rgba(255, 153, 0, 0.28)');
  gradient.addColorStop(1, 'rgba(255, 80, 20, 0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
};

const createEarthTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const context = canvas.getContext('2d');
  if (!context) return null;

  const ocean = context.createLinearGradient(0, 0, 0, canvas.height);
  ocean.addColorStop(0, '#18385d');
  ocean.addColorStop(0.5, '#126078');
  ocean.addColorStop(1, '#102c54');
  context.fillStyle = ocean;
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.strokeStyle = 'rgba(188, 219, 255, 0.13)';
  context.lineWidth = 1;
  for (let latitude = -0.8; latitude <= 0.8; latitude += 0.4) {
    context.beginPath();
    const y = 256 + latitude * 256;
    context.moveTo(0, y);
    context.quadraticCurveTo(512, y + latitude * 92, 1024, y);
    context.stroke();
  }
  for (let longitude = 1; longitude < 12; longitude += 1) {
    context.beginPath();
    context.ellipse(512, 256, longitude * 42, 255, 0, 0, Math.PI * 2);
    context.stroke();
  }

  const continents = [
    [[0.04, 0.24], [0.09, 0.15], [0.15, 0.12], [0.18, 0.18], [0.22, 0.21], [0.20, 0.30], [0.16, 0.33], [0.15, 0.42], [0.11, 0.48], [0.09, 0.39], [0.05, 0.35]],
    [[0.18, 0.48], [0.23, 0.51], [0.24, 0.59], [0.22, 0.68], [0.20, 0.77], [0.17, 0.72], [0.16, 0.62], [0.14, 0.55]],
    [[0.38, 0.19], [0.43, 0.15], [0.47, 0.20], [0.50, 0.27], [0.47, 0.33], [0.43, 0.31], [0.41, 0.25]],
    [[0.43, 0.34], [0.49, 0.34], [0.53, 0.43], [0.52, 0.55], [0.48, 0.67], [0.44, 0.62], [0.42, 0.51], [0.40, 0.42]],
    [[0.51, 0.22], [0.57, 0.18], [0.64, 0.20], [0.71, 0.17], [0.78, 0.21], [0.83, 0.28], [0.79, 0.34], [0.72, 0.31], [0.69, 0.37], [0.62, 0.34], [0.58, 0.41], [0.54, 0.34]],
    [[0.61, 0.40], [0.67, 0.42], [0.69, 0.51], [0.66, 0.62], [0.63, 0.71], [0.60, 0.65], [0.58, 0.53]],
    [[0.77, 0.58], [0.82, 0.56], [0.86, 0.61], [0.84, 0.68], [0.79, 0.68]],
    [[0.87, 0.30], [0.91, 0.32], [0.93, 0.38], [0.89, 0.42], [0.86, 0.37]]
  ];
  const land = context.createLinearGradient(0, 40, 0, 450);
  land.addColorStop(0, '#a99559');
  land.addColorStop(0.45, '#3e9b69');
  land.addColorStop(1, '#8e9b5b');
  context.fillStyle = land;
  context.strokeStyle = 'rgba(229, 207, 135, 0.38)';
  context.lineWidth = 2;
  continents.forEach((points) => {
    context.beginPath();
    points.forEach(([x, y], index) => {
      if (index === 0) context.moveTo(x * canvas.width, y * canvas.height);
      else context.lineTo(x * canvas.width, y * canvas.height);
    });
    context.closePath();
    context.fill();
    context.stroke();
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};

const createCloudTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const context = canvas.getContext('2d');
  if (!context) return null;

  let seed = 41;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let index = 0; index < 140; index += 1) {
    const x = random() * canvas.width;
    const y = random() * canvas.height;
    const radius = 4 + random() * 18;
    context.fillStyle = `rgba(255, 255, 255, ${0.08 + random() * 0.2})`;
    context.beginPath();
    context.ellipse(x, y, radius * 1.8, radius * 0.55, random() * Math.PI, 0, Math.PI * 2);
    context.fill();
  }

  return new THREE.CanvasTexture(canvas);
};

const createMoonTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const context = canvas.getContext('2d');
  if (!context) return null;

  context.fillStyle = '#aaa49a';
  context.fillRect(0, 0, canvas.width, canvas.height);
  let seed = 73;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let index = 0; index < 75; index += 1) {
    const radius = 2 + random() * 10;
    context.fillStyle = `rgba(55, 53, 52, ${0.08 + random() * 0.22})`;
    context.beginPath();
    context.arc(random() * canvas.width, random() * canvas.height, radius, 0, Math.PI * 2);
    context.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};

const addOrbit = (parent: THREE.Object3D, radius: number, color: number, opacity: number) => {
  const points = Array.from({ length: 161 }, (_, index) => {
    const angle = (index / 160) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
  });
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity,
    depthWrite: false
  });
  const orbit = new THREE.LineLoop(geometry, material);
  parent.add(orbit);
  return orbit;
};

const CosmicBackground = ({ view, tithiIndex, pakshaIndex }: CosmicBackgroundProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const destinationPosition = useRef(CAMERA_TARGETS.home.position.clone());
  const destinationLookAt = useRef(CAMERA_TARGETS.home.lookAt.clone());
  const lunarPhase = (tithiIndex % 15) + (pakshaIndex === 0 ? 0.5 : 15.5);
  const moonAngle = Math.PI / 2 + (lunarPhase / 30) * Math.PI * 2;
  const moonAngleRef = useRef(moonAngle);

  useEffect(() => {
    destinationPosition.current.copy(CAMERA_TARGETS[view].position);
    destinationLookAt.current.copy(CAMERA_TARGETS[view].lookAt);
  }, [view]);

  useEffect(() => {
    moonAngleRef.current = moonAngle;
  }, [moonAngle]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = null;
    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
    camera.position.set(0, 0, 15);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch (error) {
      console.warn('WebGL is unavailable; showing the cosmic CSS background instead.', error);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.domElement.className = 'absolute inset-0 h-full w-full pointer-events-auto cursor-grab touch-none';
    renderer.domElement.style.pointerEvents = 'auto';
    renderer.domElement.style.touchAction = 'none';
    container.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight('#a6a2c6', 0.42);
    scene.add(ambientLight);

    const glowTexture = createGlowTexture();
    const sunPosition = new THREE.Vector3(0, 4.8, -0.5);
    const sunlight = new THREE.DirectionalLight('#fff0c1', 3.2);
    sunlight.position.copy(sunPosition);
    scene.add(sunlight);

    if (glowTexture) {
      const nebulae = [
        { position: [-5.5, 1.5, -8], scale: [10, 7, 1], color: '#781a36', opacity: 0.18 },
        { position: [5, -2.5, -9], scale: [9, 7, 1], color: '#63213d', opacity: 0.13 },
        { position: [0, 6, -10], scale: [12, 5, 1], color: '#7b2632', opacity: 0.1 }
      ];
      nebulae.forEach(({ position, scale, color, opacity }) => {
        const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
          map: glowTexture,
          color,
          transparent: true,
          opacity,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        }));
        sprite.position.set(position[0], position[1], position[2]);
        sprite.scale.set(scale[0], scale[1], scale[2]);
        scene.add(sprite);
      });
    }

    const starsGeometry = new THREE.BufferGeometry();
    const starPositions = new Float32Array(1500 * 3);
    let seed = 101;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let index = 0; index < 1500; index += 1) {
      starPositions[index * 3] = (random() - 0.5) * 34;
      starPositions[index * 3 + 1] = (random() - 0.5) * 30;
      starPositions[index * 3 + 2] = -12 + random() * 10;
    }
    starsGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const stars = new THREE.Points(starsGeometry, new THREE.PointsMaterial({
      color: '#fff0d4',
      size: 0.045,
      transparent: true,
      opacity: 0.82,
      sizeAttenuation: true,
      depthWrite: false
    }));
    scene.add(stars);

    const sun = new THREE.Group();
    sun.position.copy(sunPosition);
    const sunMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.56, 48, 32),
      new THREE.MeshBasicMaterial({ color: '#ffd77a' })
    );
    sun.add(sunMesh);
    if (glowTexture) {
      const corona = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glowTexture,
        color: '#ff9900',
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      }));
      corona.scale.set(3.2, 3.2, 1);
      sun.add(corona);
      const outerGlow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glowTexture,
        color: '#d4af37',
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      }));
      outerGlow.scale.set(5.5, 5.5, 1);
      sun.add(outerGlow);
    }
    scene.add(sun);

    const solarSystem = new THREE.Group();
    solarSystem.position.copy(sunPosition);
    solarSystem.position.z = -0.5;
    scene.add(solarSystem);
    const earthOrbit = new THREE.Group();
    solarSystem.add(earthOrbit);
    addOrbit(earthOrbit, 3.2, 0xd4af37, 0.16);
    const earthSystem = new THREE.Group();
    earthSystem.position.y = -3.2;
    earthOrbit.add(earthSystem);

    const earthTexture = createEarthTexture();
    const earthGeometry = new THREE.SphereGeometry(1.05, 64, 48);
    const earthMaterial = new THREE.MeshPhongMaterial({
      color: '#c4e3ff',
      map: earthTexture ?? undefined,
      emissive: '#102c54',
      emissiveIntensity: 0.14,
      shininess: 28,
      specular: '#92c9ff'
    });
    const earth = new THREE.Mesh(earthGeometry, earthMaterial);
    earth.rotation.z = 0.24;
    earthSystem.add(earth);

    const cloudTexture = createCloudTexture();
    if (cloudTexture) {
      const clouds = new THREE.Mesh(
        new THREE.SphereGeometry(1.065, 48, 32),
        new THREE.MeshPhongMaterial({
          map: cloudTexture,
          transparent: true,
          opacity: 0.24,
          depthWrite: false,
          shininess: 8
        })
      );
      earth.add(clouds);
    }

    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.095, 48, 32),
      new THREE.MeshBasicMaterial({
        color: '#56aaff',
        transparent: true,
        opacity: 0.09,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    earth.add(atmosphere);

    const moonPivot = new THREE.Group();
    moonPivot.rotation.z = moonAngleRef.current;
    earthSystem.add(moonPivot);
    const moonTexture = createMoonTexture();
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(0.27, 40, 32),
      new THREE.MeshPhongMaterial({
        color: '#e8e4d8',
        map: moonTexture ?? undefined,
        shininess: 3
      })
    );
    moon.position.x = 2.25;
    moonPivot.add(moon);
    addOrbit(earthSystem, 2.25, 0xd4af37, 0.24);

    const planetSpecs = [
      { radius: 2.9, size: 0.1, color: '#ad6548', speed: 0.12, angle: 0.7 },
      { radius: 3.55, size: 0.12, color: '#8ac6c0', speed: -0.09, angle: 2.45 },
      { radius: 4.2, size: 0.2, color: '#dfb578', speed: 0.055, angle: 4.2 },
      { radius: 4.85, size: 0.14, color: '#e0a7bd', speed: -0.042, angle: 5.2 },
      { radius: 5.5, size: 0.18, color: '#c6a575', speed: 0.032, angle: 3.25 }
    ];
    const planets = planetSpecs.map((spec) => {
      addOrbit(solarSystem, spec.radius, 0xd4af37, 0.1);
      const pivot = new THREE.Group();
      pivot.rotation.z = spec.angle;
      solarSystem.add(pivot);
      const planet = new THREE.Mesh(
        new THREE.SphereGeometry(spec.size, 24, 16),
        new THREE.MeshPhongMaterial({ color: spec.color, shininess: 22 })
      );
      planet.position.x = spec.radius;
      pivot.add(planet);
      return { pivot, speed: spec.speed };
    });

    const zodiac = new THREE.Group();
    zodiac.rotation.x = 0.16;
    zodiac.position.z = -0.8;
    solarSystem.add(zodiac);
    addOrbit(zodiac, 6.05, 0xd4af37, 0.13);
    addOrbit(zodiac, 6.22, 0xd4af37, 0.06);
    for (let index = 0; index < 12; index += 1) {
      const angle = (index / 12) * Math.PI * 2;
      const marker = new THREE.Mesh(
        new THREE.OctahedronGeometry(index % 3 === 0 ? 0.11 : 0.075, 0),
        new THREE.MeshBasicMaterial({
          color: index % 3 === 0 ? '#d4af37' : '#f0d894',
          transparent: true,
          opacity: 0.68
        })
      );
      marker.position.set(Math.cos(angle) * 6.13, Math.sin(angle) * 6.13, 0);
      zodiac.add(marker);
    }

    let activePointerId: number | null = null;
    let previousPointerX = 0;
    let previousPointerY = 0;
    const handlePointerDown = (event: PointerEvent) => {
      activePointerId = event.pointerId;
      previousPointerX = event.clientX;
      previousPointerY = event.clientY;
      renderer.domElement.setPointerCapture(event.pointerId);
      renderer.domElement.style.cursor = 'grabbing';
    };
    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerId !== activePointerId) return;
      solarSystem.rotation.y += (event.clientX - previousPointerX) * 0.005;
      solarSystem.rotation.x = THREE.MathUtils.clamp(
        solarSystem.rotation.x + (event.clientY - previousPointerY) * 0.005,
        -Math.PI / 3,
        Math.PI / 3
      );
      previousPointerX = event.clientX;
      previousPointerY = event.clientY;
    };
    const handlePointerEnd = (event: PointerEvent) => {
      if (event.pointerId !== activePointerId) return;
      activePointerId = null;
      renderer.domElement.style.cursor = 'grab';
      if (renderer.domElement.hasPointerCapture(event.pointerId)) {
        renderer.domElement.releasePointerCapture(event.pointerId);
      }
    };
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerup', handlePointerEnd);
    renderer.domElement.addEventListener('pointercancel', handlePointerEnd);

    let currentLookAt = new THREE.Vector3();
    let frameId = 0;
    const animationStart = performance.now();
    let previousTime = animationStart;
    const animate = () => {
      frameId = window.requestAnimationFrame(animate);
      const currentTime = performance.now();
      const elapsed = (currentTime - animationStart) / 1000;
      const delta = Math.min((currentTime - previousTime) / 1000, 0.05);
      previousTime = currentTime;
      earth.rotation.y = elapsed * 0.075;
      earthOrbit.rotation.z = elapsed * 0.004;
      const cloudLayer = earth.children.find((child) => child instanceof THREE.Mesh) as THREE.Mesh | undefined;
      if (cloudLayer) cloudLayer.rotation.y = elapsed * 0.095;
      moonPivot.rotation.z += (moonAngleRef.current - moonPivot.rotation.z) * Math.min(delta * 3, 1) + delta * 0.0005;
      planets.forEach(({ pivot, speed }) => {
        pivot.rotation.z += speed * delta;
      });
      zodiac.rotation.z = elapsed * 0.006;
      sun.scale.setScalar(1 + Math.sin(elapsed * 1.7) * 0.025);
      (stars.material as THREE.PointsMaterial).opacity = 0.66 + Math.sin(elapsed * 1.5) * 0.12;
      camera.position.lerp(destinationPosition.current, 0.025);
      currentLookAt.lerp(destinationLookAt.current, 0.025);
      camera.lookAt(currentLookAt);
      renderer.render(scene, camera);
    };
    animate();

    const resize = () => {
      const { clientWidth, clientHeight } = container;
      if (!clientWidth || !clientHeight) return;
      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(clientWidth, clientHeight);
    };
    window.addEventListener('resize', resize);

    return () => {
      window.removeEventListener('resize', resize);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerup', handlePointerEnd);
      renderer.domElement.removeEventListener('pointercancel', handlePointerEnd);
      window.cancelAnimationFrame(frameId);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points || object instanceof THREE.Line) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => {
            Object.values(material).forEach((value) => {
              if (value instanceof THREE.Texture) value.dispose();
            });
            material.dispose();
          });
        } else if (object instanceof THREE.Sprite) {
          object.material.map?.dispose();
          object.material.dispose();
        }
      });
      glowTexture?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
      aria-hidden="true"
      style={{
        background:
          'radial-gradient(ellipse at 50% 40%, rgba(89, 22, 40, 0.78), transparent 60%), radial-gradient(ellipse at 20% 5%, rgba(107, 28, 38, 0.52), transparent 42%), linear-gradient(180deg, #100307 0%, #21060d 52%, #100307 100%)'
      }}
    />
  );
};

export default CosmicBackground;
