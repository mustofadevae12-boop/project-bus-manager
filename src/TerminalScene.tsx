import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, MapControls, RoundedBox } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import type { Bus } from './store';

interface SceneProps {
  buses: Bus[];
  lobby?: boolean;
  day: boolean;
  quality: 'Low' | 'Med' | 'High';
  onBusSelect?: (bus: Bus) => void;
  poName?: string;
}

function BusModel({ bus, position, onClick, moving = false, liveryName }: {
  bus?: Bus;
  position: [number, number, number];
  onClick?: () => void;
  moving?: boolean;
  liveryName?: string;
}) {
  const group = useRef<THREE.Group>(null);
  const livery = bus?.name ?? liveryName ?? 'BUS ANTARKOTA';
  const liveryTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 72;
    const context = canvas.getContext('2d');
    if (context) {
      context.fillStyle = '#27332f';
      context.beginPath();
      context.roundRect(0, 0, canvas.width, canvas.height, 14);
      context.fill();
      context.fillStyle = '#f4ead1';
      context.font = '700 35px Arial, sans-serif';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(livery.toUpperCase(), canvas.width / 2, canvas.height / 2, 480);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, [livery]);
  useFrame(({ clock }) => {
    if (moving && group.current) {
      group.current.position.x = position[0] + Math.sin(clock.elapsedTime * 0.22) * 3.5;
    }
  });
  const color = bus?.color ?? '#e9b55b';
  const height = bus?.kind === 'Double Decker' ? 2.45 : bus?.kind === 'Sleeper' ? 2.05 : 1.8;
  return (
    <group ref={group} position={position} onClick={(event) => {
      event.stopPropagation();
      onClick?.();
    }}>
      <RoundedBox args={[4.5, height, 1.45]} radius={0.24} smoothness={5} position={[0, height / 2 + 0.4, 0]}>
        <meshStandardMaterial color={color} roughness={0.28} metalness={0.26} />
      </RoundedBox>
      <RoundedBox args={[3.55, height * 0.34, 1.49]} radius={0.14} smoothness={4} position={[0.2, height * 0.93, 0]}>
        <meshStandardMaterial color="#b9e8e5" emissive="#6bc8cf" emissiveIntensity={0.12} roughness={0.2} />
      </RoundedBox>
      <RoundedBox args={[4.18, 0.15, 1.5]} radius={0.07} smoothness={3} position={[0, 0.75, 0]}>
        <meshStandardMaterial color="#f4f3e7" />
      </RoundedBox>
      <mesh position={[-0.1, 1.05, 0.755]}>
        <planeGeometry args={[1.18, 0.16]} />
        <meshBasicMaterial map={liveryTexture} toneMapped={false} />
      </mesh>
      {[ -1.42, 1.42 ].map((x) => [-0.62, 0.62].map((z) => (
        <mesh key={`${x}-${z}`} position={[x, 0.48, z]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.32, 0.32, 0.16, 24]} />
          <meshStandardMaterial color="#17222b" roughness={0.86} />
        </mesh>
      )))}
      <mesh position={[2.12, 0.88, 0.48]}>
        <sphereGeometry args={[0.11, 16, 12]} />
        <meshBasicMaterial color="#fff4c9" />
      </mesh>
    </group>
  );
}

function Rain() {
  const points = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const values = new Float32Array(240 * 3);
    for (let index = 0; index < 240; index += 1) {
      values[index * 3] = (Math.random() - 0.5) * 34;
      values[index * 3 + 1] = Math.random() * 14;
      values[index * 3 + 2] = (Math.random() - 0.5) * 28;
    }
    return values;
  }, []);
  useFrame((_, delta) => {
    const attribute = points.current?.geometry.getAttribute('position') as THREE.BufferAttribute | undefined;
    if (!attribute) return;
    const values = attribute.array as Float32Array;
    for (let index = 0; index < values.length; index += 3) {
      values[index + 1] -= delta * 6;
      if (values[index + 1] < 0) values[index + 1] = 14;
    }
    attribute.needsUpdate = true;
  });
  return <points ref={points} position={[0, 0, 0]}>
    <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
    <pointsMaterial color="#b4d2df" size={0.035} transparent opacity={0.36} sizeAttenuation depthWrite={false} />
  </points>;
}

function CinematicCamera() {
  const { camera } = useThree();
  useFrame(({ clock }) => {
    const angle = clock.elapsedTime * 0.018;
    camera.position.x = 15 * Math.cos(angle) - 2;
    camera.position.z = 18 * Math.sin(angle) + 2;
    camera.lookAt(0, 1, 0);
  });
  return null;
}

function TerminalWorld({ buses, lobby, day, onBusSelect, poName }: Omit<SceneProps, 'quality'>) {
  const wet = useMemo(() => new THREE.Color(day ? '#465a60' : '#121e28'), [day]);
  return (
    <>
      <color attach="background" args={[day ? '#253943' : '#09141f']} />
      <fog attach="fog" args={[day ? '#253943' : '#09141f', 22, 68]} />
      <ambientLight intensity={day ? 1.05 : 0.42} color={day ? '#cce0d4' : '#87a8c8'} />
      <directionalLight position={[5, 12, 7]} intensity={day ? 2.2 : 1.15} color={day ? '#fff1cb' : '#b8ccff'} castShadow />
      <pointLight position={[-8, 8, 4]} intensity={22} color="#f6c777" distance={22} />
      <pointLight position={[8, 7, -4]} intensity={18} color="#70d7d0" distance={20} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial color={wet} roughness={0.45} metalness={0.18} />
      </mesh>
      <RoundedBox args={[32, 0.12, 17]} radius={0.28} smoothness={4} position={[0, 0.04, 0]}>
        <meshStandardMaterial color="#35434b" roughness={0.8} />
      </RoundedBox>
      {[-5.25, -1.75, 1.75, 5.25].map((x, i) => (
        <group key={x}>
          <RoundedBox args={[3.1, 0.1, 6.4]} radius={0.16} smoothness={3} position={[x, 0.15, -2.6]}>
            <meshStandardMaterial color="#3d4c50" roughness={0.6} />
          </RoundedBox>
          <RoundedBox args={[0.06, 0.025, 5.8]} radius={0.025} smoothness={3} position={[x, 0.22, -2.65]}>
            <meshBasicMaterial color="#e6c982" />
          </RoundedBox>
          {buses[i] && (
            <BusModel bus={buses[i]} position={[x, 0, -3.2]} onClick={() => onBusSelect?.(buses[i])} />
          )}
        </group>
      ))}
      <RoundedBox args={[18, 0.45, 0.48]} radius={0.2} smoothness={4} position={[0, 3.1, -6.1]}>
        <meshStandardMaterial color="#243b43" />
      </RoundedBox>
      {[-8, -4, 0, 4, 8].map((x) => (
        <mesh key={x} position={[x, 3.15, -6.1]}>
          <sphereGeometry args={[0.18, 16, 12]} />
          <meshBasicMaterial color="#ffe5a0" />
        </mesh>
      ))}
      {[[-9, -3.5], [9, -3.5]].map(([x, z]) => (
        <group key={x} position={[x, 0, z]}>
          <RoundedBox args={[0.4, 4.2, 0.4]} radius={0.18} smoothness={4} position={[0, 2.1, 0]}>
            <meshStandardMaterial color="#435159" metalness={0.55} />
          </RoundedBox>
          <mesh position={[0, 4.15, 0]}>
            <sphereGeometry args={[0.28, 16, 12]} />
            <meshBasicMaterial color="#fff0b0" />
          </mesh>
          <pointLight position={[0, 4, 0]} intensity={14} color="#ffe7ad" distance={11} />
        </group>
      ))}
      <group position={[-10, 0, 4]}>
        <RoundedBox args={[4.4, 2.6, 3]} radius={0.28} smoothness={5} position={[0, 1.3, 0]}>
          <meshStandardMaterial color="#354d58" />
        </RoundedBox>
        <RoundedBox args={[4.55, 0.3, 3.2]} radius={0.16} smoothness={4} position={[0, 2.7, 0]}>
          <meshStandardMaterial color="#d89c57" />
        </RoundedBox>
        <RoundedBox args={[1.45, 0.75, 0.08]} radius={0.12} smoothness={4} position={[0, 1.55, 1.53]}>
          <meshStandardMaterial color="#16333b" emissive="#2b8a83" emissiveIntensity={0.4} />
        </RoundedBox>
      </group>
      <group position={[10, 0, 4]}>
        <RoundedBox args={[3.6, 1.55, 2.4]} radius={0.24} smoothness={5} position={[0, 0.78, 0]}>
          <meshStandardMaterial color="#566268" />
        </RoundedBox>
        <RoundedBox args={[3.9, 0.25, 2.7]} radius={0.16} smoothness={4} position={[0, 1.6, 0]}>
          <meshStandardMaterial color="#9b6150" />
        </RoundedBox>
      </group>
      <RoundedBox args={[0.2, 1.9, 0.24]} radius={0.1} smoothness={3} position={[6.3, 0.95, 4]}>
        <meshStandardMaterial color="#d9e2dd" />
      </RoundedBox>
      <RoundedBox args={[0.2, 1.9, 0.24]} radius={0.1} smoothness={3} position={[8.5, 0.95, 4]}>
        <meshStandardMaterial color="#d9e2dd" />
      </RoundedBox>
      <RoundedBox args={[2.2, 0.13, 0.18]} radius={0.08} smoothness={3} position={[7.4, 1.5, 4]}>
        <meshStandardMaterial color="#de9258" />
      </RoundedBox>
      {lobby && <BusModel position={[-1, 0, 7]} moving liveryName={poName} />}
      {lobby && <Rain />}
      <ContactShadows position={[0, 0.16, 0]} opacity={0.4} scale={42} blur={2.2} far={10} />
    </>
  );
}

export default function TerminalScene({ buses, lobby = false, day, quality, onBusSelect, poName }: SceneProps) {
  return (
    <Canvas
      shadows={quality !== 'Low'}
      dpr={quality === 'High' ? [1, 1.6] : [1, 1.15]}
      camera={{ position: lobby ? [15, 12, 18] : [18, 20, 22], fov: 43 }}
      gl={{ antialias: quality !== 'Low', alpha: false }}
    >
      <TerminalWorld buses={buses} lobby={lobby} day={day} onBusSelect={onBusSelect} poName={poName} />
      {lobby && <CinematicCamera />}
      {!lobby && <MapControls makeDefault enableDamping dampingFactor={0.08} minDistance={12} maxDistance={38} maxPolarAngle={Math.PI / 2.15} touches={{ ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE }} />}
      {quality !== 'Low' && (
        <EffectComposer multisampling={quality === 'High' ? 4 : 0}>
          <Bloom intensity={0.55} luminanceThreshold={0.72} mipmapBlur />
          <Vignette eskil={false} offset={0.16} darkness={0.48} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
