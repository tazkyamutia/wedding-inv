import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { claimWebGLCanvasSlot, releaseWebGLCanvasSlot } from '../../lib/capability';

export interface Envelope3DCanvasProps {
  isOpen: boolean;
  paused: boolean;
  envelopeColor: string;
  cardColor: string;
  accentColor: string;
  onCardClick: () => void;
}

interface EnvelopeSceneProps extends Envelope3DCanvasProps {
  pointerTarget: React.MutableRefObject<{ x: number; y: number }>;
}

const EnvelopeSceneDisposer: React.FC = () => {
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

const EnvelopeMeshGroup: React.FC<EnvelopeSceneProps> = ({
  isOpen,
  paused,
  envelopeColor,
  cardColor,
  accentColor,
  pointerTarget,
  onCardClick,
}) => {
  const { invalidate } = useThree();
  const rootGroupRef = useRef<THREE.Group | null>(null);
  const flapGroupRef = useRef<THREE.Group | null>(null);
  const cardGroupRef = useRef<THREE.Group | null>(null);
  const sealMeshRef = useRef<THREE.Group | null>(null);

  // Track animated scalar states for demand-driven rendering
  const animState = useRef({
    flapAngle: 0, // 0 closed -> -2.75 rad open
    cardY: 0, // 0 inside -> 0.88 risen
    rotX: 0,
    rotY: 0,
  });

  // Procedural 2D shapes for envelope pocket & top flap
  const { pocketGeometry, flapGeometry } = useMemo(() => {
    const pocketShape = new THREE.Shape();
    pocketShape.moveTo(-1.4, -0.85);
    pocketShape.lineTo(1.4, -0.85);
    pocketShape.lineTo(1.4, 0.75);
    pocketShape.lineTo(0, -0.15);
    pocketShape.lineTo(-1.4, 0.75);
    pocketShape.closePath();

    const pGeo = new THREE.ExtrudeGeometry(pocketShape, {
      depth: 0.03,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2,
    });

    const flapShape = new THREE.Shape();
    flapShape.moveTo(-1.4, 0);
    flapShape.lineTo(1.4, 0);
    flapShape.lineTo(0, -1.05);
    flapShape.closePath();

    const fGeo = new THREE.ExtrudeGeometry(flapShape, {
      depth: 0.025,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
    });

    return { pocketGeometry: pGeo, flapGeometry: fGeo };
  }, []);

  // Materials with explicit cleanup on unmount
  const materials = useMemo(() => {
    const envMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(envelopeColor),
      roughness: 0.75,
      metalness: 0.08,
    });
    const cardMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(cardColor),
      roughness: 0.5,
      metalness: 0.05,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(accentColor),
      roughness: 0.28,
      metalness: 0.78,
    });
    return { envMat, cardMat, goldMat };
  }, [envelopeColor, cardColor, accentColor]);

  // Dispose geometries and materials when unmounted
  useEffect(() => {
    return () => {
      pocketGeometry.dispose();
      flapGeometry.dispose();
      materials.envMat.dispose();
      materials.cardMat.dispose();
      materials.goldMat.dispose();
    };
  }, [pocketGeometry, flapGeometry, materials]);

  // Trigger demand loop whenever isOpen or pause changes
  useEffect(() => {
    if (!paused) {
      invalidate();
    }
  }, [isOpen, paused, invalidate]);

  useFrame((_, delta) => {
    if (paused) return;

    const dt = Math.min(delta, 0.05);
    const state = animState.current;

    const targetFlap = isOpen ? -2.7 : 0;
    const targetCardY = isOpen && state.flapAngle < -1.2 ? 0.85 : 0;
    const targetRotY = pointerTarget.current.x * 0.28;
    const targetRotX = -pointerTarget.current.y * 0.18;

    state.flapAngle = THREE.MathUtils.damp(state.flapAngle, targetFlap, 6, dt);
    state.cardY = THREE.MathUtils.damp(state.cardY, targetCardY, 5, dt);
    state.rotY = THREE.MathUtils.damp(state.rotY, targetRotY, 6, dt);
    state.rotX = THREE.MathUtils.damp(state.rotX, targetRotX, 6, dt);

    if (flapGroupRef.current) {
      flapGroupRef.current.rotation.x = state.flapAngle;
    }
    if (cardGroupRef.current) {
      cardGroupRef.current.position.y = state.cardY;
    }
    if (rootGroupRef.current) {
      rootGroupRef.current.rotation.y = state.rotY;
      rootGroupRef.current.rotation.x = state.rotX;
    }
    if (sealMeshRef.current) {
      const sealScale = isOpen ? Math.max(0, 1 + state.flapAngle * 0.5) : 1;
      sealMeshRef.current.scale.setScalar(sealScale);
    }

    const stillMoving =
      Math.abs(state.flapAngle - targetFlap) > 0.005 ||
      Math.abs(state.cardY - targetCardY) > 0.005 ||
      Math.abs(state.rotY - targetRotY) > 0.005 ||
      Math.abs(state.rotX - targetRotX) > 0.005;

    if (stillMoving) {
      invalidate();
    }
  });

  return (
    <group ref={rootGroupRef} onClick={onCardClick}>
      {/* 1. Envelope Back Panel */}
      <mesh position={[0, 0, -0.04]} material={materials.envMat}>
        <boxGeometry args={[2.82, 1.72, 0.04]} />
      </mesh>

      {/* 2. Inner Rising Invitation Card (Multi-part: Card + Gold Trim Border) */}
      <group ref={cardGroupRef} position={[0, 0, 0.01]}>
        <mesh material={materials.cardMat}>
          <boxGeometry args={[2.46, 1.48, 0.025]} />
        </mesh>
        {/* Gold Inner Frame Strip */}
        <mesh position={[0, 0, 0.016]} material={materials.goldMat}>
          <ringGeometry args={[0.42, 0.45, 32]} />
        </mesh>
      </group>

      {/* 3. Front Folded Pocket */}
      <mesh
        geometry={pocketGeometry}
        material={materials.envMat}
        position={[0, 0, 0.03]}
      />

      {/* 4. Hinged Top Flap (pivoted along top edge y = 0.85) */}
      <group ref={flapGroupRef} position={[0, 0.85, 0.06]}>
        <mesh geometry={flapGeometry} material={materials.envMat} />

        {/* 5. Composite Wax Seal at the tip of the flap */}
        <group ref={sealMeshRef} position={[0, -0.96, 0.035]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh material={materials.goldMat}>
            <cylinderGeometry args={[0.2, 0.22, 0.04, 28]} />
          </mesh>
          <mesh position={[0, 0.022, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.goldMat}>
            <torusGeometry args={[0.14, 0.018, 12, 24]} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

const Envelope3DCanvas: React.FC<Envelope3DCanvasProps> = (props) => {
  const pointerTarget = useRef({ x: 0, y: 0 });
  const [slotGranted, setSlotGranted] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);

  useEffect(() => {
    const granted = claimWebGLCanvasSlot('envelope-3d-cover');
    setSlotGranted(granted);
    return () => {
      releaseWebGLCanvasSlot('envelope-3d-cover');
    };
  }, []);

  useEffect(() => {
    const onVisChange = () => setIsTabHidden(document.hidden);
    onVisChange();
    document.addEventListener('visibilitychange', onVisChange);
    return () => document.removeEventListener('visibilitychange', onVisChange);
  }, []);

  if (!slotGranted) return null;

  return (
    <div
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerTarget.current = {
          x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
          y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
        };
      }}
      onPointerLeave={() => {
        pointerTarget.current = { x: 0, y: 0 };
      }}
      className="w-full h-64 sm:h-72 cursor-pointer"
    >
      <Canvas
        frameloop="demand"
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.15, 3.8], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <EnvelopeSceneDisposer />
        <ambientLight intensity={0.75} />
        <hemisphereLight args={['#ffffff', '#d8cfc4', 0.65]} />
        <directionalLight position={[3, 4, 5]} intensity={1.35} />
        <directionalLight position={[-3, -2, 2]} intensity={0.45} />
        <EnvelopeMeshGroup
          {...props}
          paused={props.paused || isTabHidden}
          pointerTarget={pointerTarget}
        />
      </Canvas>
    </div>
  );
};

export default Envelope3DCanvas;
