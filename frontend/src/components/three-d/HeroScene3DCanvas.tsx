import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import { claimWebGLCanvasSlot, releaseWebGLCanvasSlot } from '../../lib/capability';

export interface HeroScene3DCanvasProps {
  isPaused: boolean;
  onReady?: () => void;
}

interface PetalSpec {
  id: number;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  color: string;
  speed: number;
  floatIntensity: number;
  rotationIntensity: number;
}

const PETAL_SPECS: PetalSpec[] = [
  { id: 1, position: [-2.1, 1.25, -0.5], rotation: [0.4, 0.2, 0.3], scale: 0.22, color: '#E8B4AE', speed: 1.3, floatIntensity: 0.85, rotationIntensity: 0.6 },
  { id: 2, position: [2.05, 1.15, -0.4], rotation: [-0.3, 0.5, -0.2], scale: 0.2, color: '#F3D5CE', speed: 1.1, floatIntensity: 0.75, rotationIntensity: 0.55 },
  { id: 3, position: [-1.85, -1.05, -0.3], rotation: [0.2, -0.4, 0.5], scale: 0.19, color: '#D98E84', speed: 1.4, floatIntensity: 0.9, rotationIntensity: 0.65 },
  { id: 4, position: [1.9, -1.0, -0.5], rotation: [-0.5, 0.3, 0.2], scale: 0.21, color: '#EBC2BC', speed: 1.2, floatIntensity: 0.8, rotationIntensity: 0.5 },
  { id: 5, position: [-1.15, 1.55, -0.8], rotation: [0.3, 0.6, -0.4], scale: 0.16, color: '#F5DFD9', speed: 1.0, floatIntensity: 0.7, rotationIntensity: 0.45 },
  { id: 6, position: [1.2, 1.5, -0.7], rotation: [-0.2, -0.5, 0.4], scale: 0.17, color: '#E2A49C', speed: 1.25, floatIntensity: 0.8, rotationIntensity: 0.5 },
  { id: 7, position: [-2.35, 0.15, -0.6], rotation: [0.6, 0.1, -0.3], scale: 0.18, color: '#EDD0CA', speed: 1.15, floatIntensity: 0.75, rotationIntensity: 0.55 },
  { id: 8, position: [2.3, 0.1, -0.6], rotation: [-0.4, -0.2, 0.5], scale: 0.18, color: '#D89187', speed: 1.35, floatIntensity: 0.85, rotationIntensity: 0.6 },
  { id: 9, position: [-0.95, -1.45, -0.7], rotation: [0.25, 0.45, -0.25], scale: 0.15, color: '#F0CFC9', speed: 1.05, floatIntensity: 0.65, rotationIntensity: 0.45 },
  { id: 10, position: [1.0, -1.4, -0.65], rotation: [-0.35, 0.25, 0.35], scale: 0.16, color: '#E5B0A8', speed: 1.2, floatIntensity: 0.7, rotationIntensity: 0.5 },
];

/**
 * Membersihkan seluruh resource GPU/WebGL (scene geometries, materials, renderLists, renderer)
 * saat <Canvas> unmount ketika berpindah halaman agar bebas kebocoran memori.
 */
const WebGLSceneDisposer: React.FC = () => {
  const { gl, scene } = useThree();

  useEffect(() => {
    return () => {
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) {
          mesh.geometry.dispose();
        }
        if (mesh.material) {
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material.dispose();
          }
        }
      });
      gl.renderLists?.dispose();
      gl.dispose();
    };
  }, [gl, scene]);

  return null;
};

/**
 * Geometri prosedural kelopak bunga & sepasang cincin nikah dari TorusGeometry
 * dengan pencahayaan manual hangat (tanpa HDR/glTF/tekstur eksternal).
 * Seluruh geometry & material di-dispose secara eksplisit saat unmount.
 */
const WeddingRingsAndPetalsScene: React.FC<{
  isPaused: boolean;
  onFirstFrame?: () => void;
}> = ({ isPaused, onFirstFrame }) => {
  const ringsGroupRef = useRef<THREE.Group | null>(null);
  const ringGoldRef = useRef<THREE.Mesh | null>(null);
  const ringRoseRef = useRef<THREE.Mesh | null>(null);
  const firstFrameFiredRef = useRef(false);

  // Buat geometry dan material secara memoized agar mudah di-dispose saat unmount
  const resources = useMemo(() => {
    // 1. TorusGeometry untuk cincin nikah pria (emas hangat) & wanita (rose-gold)
    const goldRingGeo = new THREE.TorusGeometry(0.56, 0.068, 28, 72);
    const roseRingGeo = new THREE.TorusGeometry(0.5, 0.06, 28, 72);
    const diamondGeo = new THREE.OctahedronGeometry(0.085, 1);

    // 2. Geometri kelopak bunga organik dari ShapeGeometry bezier sederhana
    const petalShape = new THREE.Shape();
    petalShape.moveTo(0, -0.5);
    petalShape.bezierCurveTo(0.48, -0.35, 0.55, 0.32, 0, 0.65);
    petalShape.bezierCurveTo(-0.55, 0.32, -0.48, -0.35, 0, -0.5);
    const petalGeo = new THREE.ExtrudeGeometry(petalShape, {
      depth: 0.025,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.015,
      bevelThickness: 0.015,
    });
    petalGeo.center();

    // 3. Material emas hangat, rose gold, permata, dan kelopak bunga
    const goldRingMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#D4AF37'),
      emissive: new THREE.Color('#4A3210'),
      emissiveIntensity: 0.14,
      roughness: 0.22,
      metalness: 0.85,
    });

    const roseRingMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#C98276'),
      emissive: new THREE.Color('#421E18'),
      emissiveIntensity: 0.12,
      roughness: 0.26,
      metalness: 0.78,
    });

    const diamondMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#FFFDF9'),
      emissive: new THREE.Color('#FFE8D6'),
      emissiveIntensity: 0.35,
      roughness: 0.08,
      metalness: 0.2,
    });

    const petalMaterials = PETAL_SPECS.map(
      (spec) =>
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(spec.color),
          roughness: 0.62,
          metalness: 0.05,
          side: THREE.DoubleSide,
        })
    );

    return {
      geometries: [goldRingGeo, roseRingGeo, diamondGeo, petalGeo],
      materials: [goldRingMat, roseRingMat, diamondMat, ...petalMaterials],
      goldRingGeo,
      roseRingGeo,
      diamondGeo,
      petalGeo,
      goldRingMat,
      roseRingMat,
      diamondMat,
      petalMaterials,
    };
  }, []);

  // Dispose semua geometry & material saat unmount
  useEffect(() => {
    return () => {
      resources.geometries.forEach((geo) => geo.dispose());
      resources.materials.forEach((mat) => mat.dispose());
    };
  }, [resources]);

  useFrame(({ clock }) => {
    if (!firstFrameFiredRef.current) {
      firstFrameFiredRef.current = true;
      onFirstFrame?.();
    }
    if (isPaused) return;

    const t = clock.getElapsedTime();
    if (ringsGroupRef.current) {
      ringsGroupRef.current.rotation.y = Math.sin(t * 0.45) * 0.28;
      ringsGroupRef.current.position.y = Math.sin(t * 0.8) * 0.06;
    }
    if (ringGoldRef.current) {
      ringGoldRef.current.rotation.z = t * 0.18;
    }
    if (ringRoseRef.current) {
      ringRoseRef.current.rotation.z = -t * 0.15;
    }
  });

  return (
    <group>
      {/* Sepasang Cincin Nikah Tautan Abadi */}
      <Float
        speed={isPaused ? 0 : 1.4}
        rotationIntensity={isPaused ? 0 : 0.25}
        floatIntensity={isPaused ? 0 : 0.45}
      >
        <group ref={ringsGroupRef} position={[0, 0.05, 0]}>
          {/* Cincin Emas Hangat */}
          <mesh
            ref={ringGoldRef}
            geometry={resources.goldRingGeo}
            material={resources.goldRingMat}
            position={[-0.24, 0.04, 0]}
            rotation={[0.55, 0.32, 0.15]}
          />

          {/* Cincin Rose-Gold dengan Permata Kecil */}
          <group position={[0.22, -0.05, 0.08]} rotation={[-0.45, 0.38, -0.2]}>
            <mesh
              ref={ringRoseRef}
              geometry={resources.roseRingGeo}
              material={resources.roseRingMat}
            />
            <mesh
              geometry={resources.diamondGeo}
              material={resources.diamondMat}
              position={[0, 0.55, 0]}
              rotation={[0, Math.PI / 4, 0]}
            />
          </group>
        </group>
      </Float>

      {/* 10 Kelopak Bunga Romantis Mengambang Pelan (<Float> dari @react-three/drei) */}
      {PETAL_SPECS.map((spec, idx) => (
        <Float
          key={spec.id}
          speed={isPaused ? 0 : spec.speed}
          rotationIntensity={isPaused ? 0 : spec.rotationIntensity}
          floatIntensity={isPaused ? 0 : spec.floatIntensity}
        >
          <mesh
            geometry={resources.petalGeo}
            material={resources.petalMaterials[idx]}
            position={spec.position}
            rotation={spec.rotation}
            scale={spec.scale}
          />
        </Float>
      ))}
    </group>
  );
};

export const HeroScene3DCanvas: React.FC<HeroScene3DCanvasProps> = ({
  isPaused,
  onReady,
}) => {
  const [slotGranted, setSlotGranted] = useState(false);

  useEffect(() => {
    const granted = claimWebGLCanvasSlot('hero-scene-3d');
    setSlotGranted(granted);
    return () => {
      releaseWebGLCanvasSlot('hero-scene-3d');
    };
  }, []);

  if (!slotGranted) {
    return null;
  }

  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={isPaused ? 'demand' : 'always'}
      camera={{ position: [0, 0, 4.2], fov: 40 }}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      }}
    >
      <WebGLSceneDisposer />
      {/* Pencahayaan manual hangat tanpa HDR eksternal */}
      <ambientLight intensity={1.45} color="#FFF8F0" />
      <directionalLight position={[4, 5, 4]} intensity={1.8} color="#FFE4C4" />
      <directionalLight position={[-4, -3, 3]} intensity={0.95} color="#F5D0C5" />
      <pointLight position={[0, 1.8, 2.2]} intensity={1.1} color="#FFF3E0" distance={6} />

      <WeddingRingsAndPetalsScene isPaused={isPaused} onFirstFrame={onReady} />
    </Canvas>
  );
};

export default HeroScene3DCanvas;
