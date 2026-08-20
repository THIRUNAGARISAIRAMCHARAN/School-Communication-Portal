'use client';
import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, MeshDistortMaterial, Float, Text } from '@react-three/drei';
import * as THREE from 'three';

/* ─── Animated Blob Avatar ─── */
function AvatarBlob({ state = 'idle', colors, mouthOpen }) {
  const meshRef = useRef();
  const mouthRef = useRef();

  // Animations based on state
  useFrame((_, delta) => {
    if (!meshRef.current) return;

    switch (state) {
      case 'thinking':
        meshRef.current.rotation.y += delta * 0.5;
        meshRef.current.rotation.z = Math.sin(Date.now() * 0.002) * 0.1;
        break;
      case 'talking':
        meshRef.current.rotation.y += delta * 0.2;
        meshRef.current.scale.x = 1 + Math.sin(Date.now() * 0.008) * 0.03;
        meshRef.current.scale.y = 1 + Math.cos(Date.now() * 0.008) * 0.03;
        break;
      case 'nodding':
        meshRef.current.rotation.x = Math.sin(Date.now() * 0.005) * 0.15;
        break;
      case 'smiling':
        meshRef.current.rotation.z = Math.sin(Date.now() * 0.001) * 0.05;
        break;
      case 'waving':
        meshRef.current.rotation.z = Math.sin(Date.now() * 0.006) * 0.2;
        break;
      default: // idle
        meshRef.current.rotation.y += delta * 0.1;
        meshRef.current.rotation.x = Math.sin(Date.now() * 0.001) * 0.02;
        break;
    }

    // Mouth animation
    if (mouthRef.current) {
      const targetScale = mouthOpen ? 1 : 0.2;
      mouthRef.current.scale.y = THREE.MathUtils.lerp(
        mouthRef.current.scale.y,
        targetScale,
        delta * 8
      );
    }
  });

  const primaryColor = useMemo(() => new THREE.Color(colors.primary), [colors.primary]);
  const secondaryColor = useMemo(() => new THREE.Color(colors.secondary), [colors.secondary]);

  return (
    <Float speed={2} rotationIntensity={0.3} floatIntensity={0.5}>
      <group ref={meshRef}>
        {/* Main body */}
        <Sphere args={[1, 64, 64]}>
          <MeshDistortMaterial
            color={primaryColor}
            roughness={0.1}
            metalness={0.3}
            distort={state === 'thinking' ? 0.4 : 0.2}
            speed={state === 'talking' ? 4 : 2}
            envMapIntensity={0.8}
          />
        </Sphere>

        {/* Eyes */}
        <group position={[0, 0.2, 0.85]}>
          {/* Left eye */}
          <mesh position={[-0.28, 0, 0]}>
            <sphereGeometry args={[0.12, 16, 16]} />
            <meshStandardMaterial color="white" />
          </mesh>
          <mesh position={[-0.28, 0, 0.06]}>
            <sphereGeometry args={[0.06, 16, 16]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>

          {/* Right eye */}
          <mesh position={[0.28, 0, 0]}>
            <sphereGeometry args={[0.12, 16, 16]} />
            <meshStandardMaterial color="white" />
          </mesh>
          <mesh position={[0.28, 0, 0.06]}>
            <sphereGeometry args={[0.06, 16, 16]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
        </group>

        {/* Mouth */}
        <mesh ref={mouthRef} position={[0, -0.15, 0.9]}>
          <boxGeometry args={[0.25, 0.12, 0.05]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>

        {/* Glow ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -1.1, 0]}>
          <ringGeometry args={[1.1, 1.3, 64]} />
          <meshBasicMaterial
            color={secondaryColor}
            transparent
            opacity={state === 'thinking' ? 0.5 : 0.2}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </Float>
  );
}

/* ─── Status indicator ─── */
function StatusLabel({ state }) {
  const labels = {
    idle: '',
    thinking: '🤔 Thinking...',
    talking: '💬 Speaking...',
    smiling: '😊',
    nodding: '👍',
    waving: '👋 Hello!',
  };
  return labels[state] || '';
}

/* ─── Main Avatar3D Component ─── */
export default function Avatar3D({
  state = 'idle',
  colors = { primary: '#6366f1', secondary: '#818cf8', glow: 'rgba(99,102,241,0.4)' },
  avatarName = 'Buddy',
  mouthOpen = false,
  compact = false,
}) {
  const size = compact ? 'h-32 w-32' : 'h-48 w-48 sm:h-56 sm:w-56';
  const statusText = StatusLabel({ state });

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={`${size} rounded-full overflow-hidden relative`}
        style={{
          boxShadow: `0 0 30px ${colors.glow}, 0 0 60px ${colors.glow}`,
        }}
      >
        <Canvas
          camera={{ position: [0, 0, 3.2], fov: 50 }}
          gl={{ antialias: true, alpha: true }}
          style={{ background: 'transparent' }}
        >
          <ambientLight intensity={0.6} />
          <directionalLight position={[2, 3, 5]} intensity={1.2} />
          <pointLight
            position={[-3, -2, 4]}
            intensity={0.5}
            color={colors.primary}
          />
          <AvatarBlob
            state={state}
            colors={colors}
            mouthOpen={mouthOpen}
          />
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate={false}
            maxPolarAngle={Math.PI / 1.8}
            minPolarAngle={Math.PI / 2.5}
          />
        </Canvas>
      </div>

      {!compact && (
        <>
          <p className="text-sm font-medium text-surface-200">{avatarName}</p>
          {statusText && (
            <p className="text-xs text-surface-400 animate-fade-in">{statusText}</p>
          )}
        </>
      )}
    </div>
  );
}
