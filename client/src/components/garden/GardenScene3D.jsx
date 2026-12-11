import React, { Component, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function Tree({ position, scale = 1 }) {
  const crownRef = useRef();
  useFrame(({ clock }) => {
    if (!crownRef.current) return;
    crownRef.current.rotation.z = Math.sin(clock.getElapsedTime() * 1.1 + position[0]) * 0.04;
  });

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.3, 0]}>
        <cylinderGeometry args={[0.18, 0.28, 2.6, 10]} />
        <meshStandardMaterial color="#5D4037" roughness={0.9} />
      </mesh>
      <group ref={crownRef} position={[0, 2.9, 0]}>
        <mesh position={[0, 0, 0]}>
          <dodecahedronGeometry args={[1.15, 1]} />
          <meshStandardMaterial color="#2E7D32" roughness={0.75} />
        </mesh>
        <mesh position={[0.6, 0.45, 0.25]}>
          <dodecahedronGeometry args={[0.75, 1]} />
          <meshStandardMaterial color="#43A047" roughness={0.75} />
        </mesh>
        <mesh position={[-0.55, 0.35, -0.2]}>
          <dodecahedronGeometry args={[0.8, 1]} />
          <meshStandardMaterial color="#1B4332" roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
}

function FlowerBud({ position, color = '#F48FB1', entering }) {
  const petalRef = useRef();
  useFrame(({ clock }) => {
    if (!petalRef.current) return;
    const t = clock.getElapsedTime();
    const targetScale = entering ? 1.45 : 1 + Math.sin(t * 1.4 + position[0]) * 0.12;
    petalRef.current.scale.setScalar(THREE.MathUtils.lerp(petalRef.current.scale.x, targetScale, 0.05));
    petalRef.current.rotation.y += 0.008;
  });

  return (
    <group position={position}>
      <mesh position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.03, 0.04, 0.56, 6]} />
        <meshStandardMaterial color="#2E7D32" />
      </mesh>
      <mesh ref={petalRef} position={[0, 0.6, 0]}>
        <icosahedronGeometry args={[0.18, 0]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.22} />
      </mesh>
    </group>
  );
}

function GardenGate({ entering }) {
  const leftGateRef = useRef();
  const rightGateRef = useRef();

  useFrame(() => {
    const targetAngle = entering ? -1.45 : 0;
    if (leftGateRef.current) {
      leftGateRef.current.rotation.y = THREE.MathUtils.lerp(
        leftGateRef.current.rotation.y,
        targetAngle,
        0.045
      );
    }
    if (rightGateRef.current) {
      rightGateRef.current.rotation.y = THREE.MathUtils.lerp(
        rightGateRef.current.rotation.y,
        -targetAngle,
        0.045
      );
    }
  });

  return (
    <group position={[0, 0, -2]}>
      {/* Pillars */}
      <mesh position={[-1.95, 1.4, 0]}>
        <boxGeometry args={[0.35, 2.8, 0.35]} />
        <meshStandardMaterial color="#4E342E" roughness={0.85} />
      </mesh>
      <mesh position={[1.95, 1.4, 0]}>
        <boxGeometry args={[0.35, 2.8, 0.35]} />
        <meshStandardMaterial color="#4E342E" roughness={0.85} />
      </mesh>
      {/* Top Arch */}
      <mesh position={[0, 2.85, 0]}>
        <torusGeometry args={[1.95, 0.12, 8, 24, Math.PI]} />
        <meshStandardMaterial color="#1B4332" roughness={0.6} />
      </mesh>

      {/* Left Gate Leaf */}
      <group ref={leftGateRef} position={[-1.75, 0, 0]}>
        <mesh position={[0.85, 1.15, 0]}>
          <boxGeometry args={[1.68, 2.1, 0.08]} />
          <meshStandardMaterial color="#2E7D32" transparent opacity={0.82} roughness={0.5} />
        </mesh>
      </group>

      {/* Right Gate Leaf */}
      <group ref={rightGateRef} position={[1.75, 0, 0]}>
        <mesh position={[-0.85, 1.15, 0]}>
          <boxGeometry args={[1.68, 2.1, 0.08]} />
          <meshStandardMaterial color="#2E7D32" transparent opacity={0.82} roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}

function CameraRig({ entering }) {
  useFrame(({ camera, clock }) => {
    if (entering) {
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, -8.5, 0.032);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, 1.85, 0.03);
      camera.lookAt(0, 1.4, -18);
    } else {
      camera.position.x = Math.sin(clock.getElapsedTime() * 0.4) * 0.32;
      camera.position.y = 2.2 + Math.sin(clock.getElapsedTime() * 0.6) * 0.08;
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, 6.2, 0.05);
      camera.lookAt(0, 1.4, -4);
    }
  });
  return null;
}

function GardenWorld({ entering }) {
  const stones = [-4, -2.5, -1, 0.5, 2, 3.5, 5];

  return (
    <>
      <fog attach="fog" args={['#DFF3E3', 8, 28]} />
      <ambientLight intensity={0.75} color="#FAFDF7" />
      <directionalLight position={[6, 12, 6]} intensity={1.35} color="#FFF8E1" />
      <pointLight position={[0, 3.5, -3]} intensity={1.1} color="#A5D6A7" />

      <CameraRig entering={entering} />

      {/* Meadow Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]}>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#81C784" roughness={0.95} />
      </mesh>

      {/* Garden Stone Pathway */}
      {stones.map((z, idx) => (
        <mesh key={idx} rotation={[-Math.PI / 2, 0, idx * 0.2]} position={[0, 0.02, z]}>
          <circleGeometry args={[0.68, 7]} />
          <meshStandardMaterial color="#D7CCC8" roughness={0.9} />
        </mesh>
      ))}

      <GardenGate entering={entering} />

      {/* Framing Trees */}
      <Tree position={[-3.8, 0, 1.5]} scale={1.1} />
      <Tree position={[3.9, 0, 1.2]} scale={1.05} />
      <Tree position={[-4.5, 0, -4.5]} scale={1.3} />
      <Tree position={[4.6, 0, -5.0]} scale={1.25} />
      <Tree position={[-3.2, 0, -9.5]} scale={1.15} />
      <Tree position={[3.4, 0, -10.2]} scale={1.2} />

      {/* Pathway Flower Buds */}
      <FlowerBud position={[-1.4, 0, 2.8]} color="#F06292" entering={entering} />
      <FlowerBud position={[1.45, 0, 2.4]} color="#FFD54F" entering={entering} />
      <FlowerBud position={[-1.6, 0, 0.4]} color="#FF8A65" entering={entering} />
      <FlowerBud position={[1.6, 0, 0.1]} color="#F48FB1" entering={entering} />
      <FlowerBud position={[-1.5, 0, -4.8]} color="#FFD54F" entering={entering} />
      <FlowerBud position={[1.5, 0, -5.2]} color="#BA68C8" entering={entering} />
    </>
  );
}

export default function GardenScene3D({ entering = false }) {
  const fallback = (
    <div className="absolute inset-0 bg-gradient-to-b from-forest via-leaf to-mint opacity-90" />
  );

  return (
    <WebGLErrorBoundary fallback={fallback}>
      <div className="absolute inset-0">
        <Canvas camera={{ position: [0, 2.2, 6.2], fov: 55 }} dpr={[1, 1.5]}>
          <GardenWorld entering={entering} />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
