import React, { Component, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';

class WebGLGuard extends Component {
  constructor(props) {
    super(props);
    this.state = { err: false };
  }
  static getDerivedStateFromError() {
    return { err: true };
  }
  render() {
    if (this.state.err) return this.props.fallback;
    return this.props.children;
  }
}

const POT_HEX = {
  terracotta: '#C66B4D',
  sage: '#8FA98F',
  cream: '#EFE8DC',
  charcoal: '#374151',
};

function PottedPlant3D({ potStyle = 'cream' }) {
  const groupRef = useRef();
  const haloRef = useRef();
  const potHex = POT_HEX[potStyle] || POT_HEX.cream;

  const haloSpores = useMemo(() => {
    const arr = new Float32Array(55 * 3);
    for (let i = 0; i < 55; i += 1) {
      const ang = (i / 55) * Math.PI * 2;
      const rad = 1.05 + (i % 5) * 0.12;
      arr[i * 3] = Math.cos(ang) * rad;
      arr[i * 3 + 1] = 0.25 + ((i * 7) % 13) * 0.1;
      arr[i * 3 + 2] = Math.sin(ang) * rad;
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.45;
    }
    if (haloRef.current) {
      haloRef.current.rotation.y = -t * 0.25;
    }
  });

  return (
    <group>
      <points ref={haloRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={haloSpores.length / 3}
            array={haloSpores}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial size={0.045} color="#FDE68A" transparent opacity={0.78} sizeAttenuation />
      </points>

      <group ref={groupRef} position={[0, -0.5, 0]}>
      {/* Planter Pot */}
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.62, 0.46, 0.72, 28]} />
        <meshStandardMaterial color={potHex} roughness={potStyle === 'sage' ? 0.8 : 0.55} />
      </mesh>
      {/* Pot Rim Collar */}
      <mesh position={[0, 0.68, 0]}>
        <cylinderGeometry args={[0.65, 0.62, 0.08, 28]} />
        <meshStandardMaterial color={potHex} roughness={0.5} />
      </mesh>
      {/* Soil */}
      <mesh position={[0, 0.7, 0]}>
        <cylinderGeometry args={[0.56, 0.56, 0.06, 20]} />
        <meshStandardMaterial color="#4E342E" roughness={0.95} />
      </mesh>
      {/* Stems & Foliage Leaves */}
      {[
        [0, 1.1, 0, 0, 0, '#2E7D32'],
        [0.25, 1.0, 0.15, 0.4, 0.6, '#4CAF50'],
        [-0.25, 1.02, -0.1, -0.45, -0.5, '#1B4332'],
        [0.12, 1.15, -0.22, -0.35, 0.3, '#66BB6A'],
        [-0.15, 1.12, 0.22, 0.35, -0.3, '#43A047'],
      ].map(([x, y, z, rx, rz, color], idx) => (
        <group key={idx} position={[x, y, z]} rotation={[rx, idx * 0.8, rz]}>
          <mesh position={[0, -0.2, 0]}>
            <cylinderGeometry args={[0.025, 0.035, 0.55, 8]} />
            <meshStandardMaterial color="#1B4332" />
          </mesh>
          <mesh position={[0, 0.18, 0]} scale={[1, 1.4, 0.25]}>
            <sphereGeometry args={[0.28, 14, 14]} />
            <meshStandardMaterial color={color} roughness={0.5} />
          </mesh>
        </group>
      ))}
      </group>
    </group>
  );
}

export default function Product3DViewer({ fallbackImage, potStyle = 'cream' }) {
  return (
    <WebGLGuard
      fallback={
        <img src={fallbackImage} alt="Plant 3D Fallback" className="h-full w-full object-cover" />
      }
    >
      <div className="h-full w-full bg-[radial-gradient(circle_at_50%_30%,#103325,#040D09)]">
        <Canvas camera={{ position: [0, 1.1, 3.1], fov: 45 }} dpr={[1, 1.5]}>
          <ambientLight intensity={0.65} />
          <directionalLight position={[4, 6, 4]} intensity={1.45} color="#FFF8E1" />
          <pointLight position={[-3, 2, -2]} intensity={2.2} color="#FBBF24" />
          <pointLight position={[3, 2, -2]} intensity={1.9} color="#34D399" />
          <PottedPlant3D potStyle={potStyle} />
          <OrbitControls enableZoom={false} enablePan={false} />
        </Canvas>
      </div>
    </WebGLGuard>
  );
}
