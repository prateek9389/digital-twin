import React, { useState, useRef, Suspense } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Text, Environment, Stars } from '@react-three/drei';
import { useAppContext } from '../context/AppContext';
import {
  Box as BoxIcon, X, ChevronRight, Layers, BedDouble,
  Ambulance as AmbulanceIcon, HeartPulse, Building2, Users,
  Wind, Zap,
} from 'lucide-react';

/* ══════════════════════════════════════════════════════
   SHARED PRIMITIVE COMPONENTS
══════════════════════════════════════════════════════ */
const WindowPane = ({ position, rotation = [0, 0, 0], w = 1.4, h = 1.2, lit = false }) => (
  <mesh position={position} rotation={rotation}>
    <boxGeometry args={[w, h, 0.05]} />
    <meshStandardMaterial color={lit ? '#7dd3fc' : '#bae6fd'} emissive={lit ? '#0369a1' : '#1e4a7a'}
      emissiveIntensity={lit ? 1.2 : 0.3} roughness={0.1} metalness={0.4} transparent opacity={0.85} />
  </mesh>
);

const Door = ({ position, rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    <mesh position={[0, 1.2, 0]}>
      <boxGeometry args={[1.6, 2.4, 0.08]} />
      <meshStandardMaterial color="#1e3a5f" roughness={0.4} metalness={0.6} />
    </mesh>
    <mesh position={[0, 1.5, 0]}>
      <boxGeometry args={[1.2, 1.2, 0.04]} />
      <meshStandardMaterial color="#7dd3fc" emissive="#0284c7" emissiveIntensity={0.4} transparent opacity={0.7} />
    </mesh>
  </group>
);

const Person = ({ position, rotation = [0, 0, 0], color = '#cbd5e1' }) => (
  <group position={position} rotation={rotation}>
    <mesh position={[0, 0.5, 0]}>
      <cylinderGeometry args={[0.12, 0.18, 0.9, 12]} />
      <meshStandardMaterial color={color} roughness={0.8} />
    </mesh>
    <mesh position={[0, 1.1, 0]}>
      <sphereGeometry args={[0.13, 12, 12]} />
      <meshStandardMaterial color="#fde68a" roughness={0.5} />
    </mesh>
  </group>
);

const Tree = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.8, 0]}>
      <cylinderGeometry args={[0.15, 0.2, 1.6, 8]} />
      <meshStandardMaterial color="#92400e" roughness={0.9} />
    </mesh>
    <mesh position={[0, 2.5, 0]}><coneGeometry args={[1.0, 2.5, 10]} /><meshStandardMaterial color="#166534" roughness={0.8} /></mesh>
    <mesh position={[0, 3.5, 0]}><coneGeometry args={[0.7, 1.8, 10]} /><meshStandardMaterial color="#15803d" roughness={0.7} /></mesh>
  </group>
);

const Bench = ({ position, rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    <mesh position={[0, 0.4, 0]}>
      <boxGeometry args={[1.4, 0.08, 0.45]} />
      <meshStandardMaterial color="#7c3aed" roughness={0.7} />
    </mesh>
    {[-0.55, 0.55].map((x, i) => (
      <mesh key={i} position={[x, 0.2, 0]}>
        <boxGeometry args={[0.08, 0.4, 0.45]} />
        <meshStandardMaterial color="#4c1d95" roughness={0.8} />
      </mesh>
    ))}
  </group>
);

/* ══════════════════════════════════════════════════════
   DETAIL SCENE COMPONENTS (rendered inside modal canvas)
══════════════════════════════════════════════════════ */

/** Rotating wrapper for detail scenes */
const AutoRotateGroup = ({ children, speed = 0.3 }) => {
  const ref = useRef();
  useFrame((_, delta) => { if (ref.current) ref.current.rotation.y += speed * delta; });
  return <group ref={ref}>{children}</group>;
};

/** ═══════════════════════════════════════════════════
 *  FULL HOSPITAL ROOM — detailed interior
 * ═══════════════════════════════════════════════════ */
const RoomDetailScene = ({ bed }) => {
  const isOccupied = bed?.status === 'occupied';
  const isReserved = bed?.status === 'reserved';
  const statusColor = isOccupied ? '#f43f5e' : isReserved ? '#fbbf24' : '#2dd4bf';

  // room dims:  W=9  H=3.6  D=8   (all from origin = floor level)
  const W = 9, H = 3.6, D = 8;
  const hw = W / 2, hd = D / 2;

  return (
    <group position={[0, 0, 0]}>

      {/* ── FLOOR – light vinyl tiles ── */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.4} metalness={0.05} />
      </mesh>
      {/* tile grid lines */}
      <gridHelper args={[W, 9, '#cbd5e1', '#cbd5e1']} position={[0, 0.005, 0]} />

      {/* ── CEILING ── */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, H, 0]}>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.9} />
      </mesh>

      {/* ── WALLS ── */}
      {/* back wall */}
      <mesh position={[0, H / 2, -hd]}>
        <boxGeometry args={[W, H, 0.12]} />
        <meshStandardMaterial color="#dbeafe" roughness={0.9} />
      </mesh>
      {/* left wall */}
      <mesh position={[-hw, H / 2, 0]}>
        <boxGeometry args={[0.12, H, D]} />
        <meshStandardMaterial color="#e0f2fe" roughness={0.9} />
      </mesh>
      {/* right wall (partial – door gap at front right) */}
      <mesh position={[hw, H / 2, 0]}>
        <boxGeometry args={[0.12, H, D]} />
        <meshStandardMaterial color="#e0f2fe" roughness={0.9} />
      </mesh>
      {/* front wall left section */}
      <mesh position={[-2.5, H / 2, hd]}>
        <boxGeometry args={[4, H, 0.12]} />
        <meshStandardMaterial color="#e0f2fe" roughness={0.9} />
      </mesh>
      {/* front wall right section */}
      <mesh position={[3.5, H / 2, hd]}>
        <boxGeometry args={[2, H, 0.12]} />
        <meshStandardMaterial color="#e0f2fe" roughness={0.9} />
      </mesh>
      {/* front wall transom / sidelight above door */}
      <mesh position={[1.0, 3.2, hd]}>
        <boxGeometry args={[2, 0.4, 0.12]} />
        <meshStandardMaterial color="#e0f2fe" roughness={0.9} />
      </mesh>

      {/* ── DOOR (front wall gap) ── */}
      <group position={[1.0, 0, hd - 0.04]}>
        {/* door leaf */}
        <mesh position={[0, 1.35, 0]}>
          <boxGeometry args={[1.9, 2.7, 0.06]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.4} metalness={0.3} />
        </mesh>
        {/* door glass panel */}
        <mesh position={[0, 1.6, 0.032]}>
          <boxGeometry args={[1.1, 0.9, 0.02]} />
          <meshStandardMaterial color="#bae6fd" emissive="#38bdf8" emissiveIntensity={0.15} transparent opacity={0.7} />
        </mesh>
        {/* door handle */}
        <mesh position={[0.75, 1.35, 0.05]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.025, 0.025, 0.35, 8]} />
          <meshStandardMaterial color="#f8fafc" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>

      {/* ── WINDOW (back wall, left side) ── */}
      <group position={[-2, 2.2, -hd + 0.07]}>
        {/* frame */}
        <mesh><boxGeometry args={[2.8, 1.6, 0.1]} /><meshStandardMaterial color="#94a3b8" metalness={0.5} roughness={0.3} /></mesh>
        {/* glass */}
        <mesh position={[0, 0, 0.06]}>
          <boxGeometry args={[2.5, 1.3, 0.04]} />
          <meshStandardMaterial color="#bae6fd" emissive="#0ea5e9" emissiveIntensity={0.4} transparent opacity={0.55} />
        </mesh>
        {/* blinds slats */}
        {Array.from({ length: 8 }).map((_, i) => (
          <mesh key={i} position={[0, 0.55 - i * 0.16, 0.09]}>
            <boxGeometry args={[2.4, 0.05, 0.015]} />
            <meshStandardMaterial color="#e2e8f0" />
          </mesh>
        ))}
        {/* daylight glow */}
        <pointLight position={[0, 0, 0.5]} intensity={6} distance={5} color="#fef9c3" />
      </group>

      {/* ── CEILING FLUORESCENT LIGHTS ── */}
      {[[-2, 0], [2, 0]].map(([x, z], i) => (
        <group key={i} position={[x, H - 0.06, z]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <boxGeometry args={[0.25, 1.6, 0.06]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.4} metalness={0.3} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <boxGeometry args={[0.2, 1.5, 0.01]} />
            <meshStandardMaterial color="#fffbeb" emissive="#fffbeb" emissiveIntensity={2.5} />
          </mesh>
          <pointLight position={[0, -0.15, 0]} intensity={5} distance={6} color="#fff8f0" />
          <rectAreaLight
            position={[0, -0.12, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            width={1.5} height={0.2}
            intensity={8}
            color="#fff8f0"
          />
        </group>
      ))}

      {/* ── EXAMINATION OVERHEAD LIGHT (above bed) ── */}
      <group position={[0, H - 0.1, -1.5]}>
        <mesh>
          <cylinderGeometry args={[0.45, 0.55, 0.18, 20]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.2} />
        </mesh>
        <mesh position={[0, -0.2, 0]}>
          <cylinderGeometry args={[0.4, 0.4, 0.06, 20]} />
          <meshStandardMaterial color="#fef9c3" emissive="#fef9c3" emissiveIntensity={2} />
        </mesh>
        {/* arm */}
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.5, 8]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.6} />
        </mesh>
        <spotLight position={[0, -0.3, 0]} target-position={[0, -3, -1.5]} intensity={15} angle={0.5} penumbra={0.3} distance={6} color="#fff8f0" />
      </group>

      {/* ── HOSPITAL BED ── */}
      <group position={[0, 0, -1.5]}>
        {/* Bed frame – 4 legs */}
        {[[-0.95, 1.5], [0.95, 1.5], [-0.95, -1.5], [0.95, -1.5]].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.2, z]}>
            <cylinderGeometry args={[0.04, 0.04, 0.4, 8]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.2} />
          </mesh>
        ))}
        {/* Frame rails (longitudinal) */}
        {[-0.95, 0.95].map((x, i) => (
          <mesh key={i} position={[x, 0.38, 0]}>
            <boxGeometry args={[0.05, 0.06, 3.1]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
          </mesh>
        ))}
        {/* Frame rails (lateral) */}
        {[1.56, -1.56].map((z, i) => (
          <mesh key={i} position={[0, 0.38, z]}>
            <boxGeometry args={[1.9, 0.06, 0.05]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
          </mesh>
        ))}
        {/* Mattress base */}
        <mesh position={[0, 0.46, 0]}>
          <boxGeometry args={[1.8, 0.12, 3.0]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.8} />
        </mesh>
        {/* Mattress foam */}
        <mesh position={[0, 0.56, 0.1]}>
          <boxGeometry args={[1.75, 0.16, 2.7]} />
          <meshStandardMaterial color="#ffffff" roughness={0.9} />
        </mesh>
        {/* Status glow strip on mattress edge */}
        <mesh position={[0.9, 0.52, 0.1]}>
          <boxGeometry args={[0.04, 0.06, 2.7]} />
          <meshStandardMaterial color={statusColor} emissive={statusColor} emissiveIntensity={2.5} />
        </mesh>
        {/* Pillow */}
        <mesh position={[0, 0.75, -1.1]}>
          <boxGeometry args={[1.5, 0.18, 0.7]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.85} />
        </mesh>
        {/* Blanket / sheet */}
        {isOccupied || isReserved ? (
          <mesh position={[0, 0.67, 0.35]}>
            <boxGeometry args={[1.74, 0.1, 1.8]} />
            <meshStandardMaterial color="#bfdbfe" roughness={0.9} />
          </mesh>
        ) : (
          <mesh position={[0, 0.67, 0.1]}>
            <boxGeometry args={[1.74, 0.08, 2.7]} />
            <meshStandardMaterial color="#dbeafe" roughness={0.85} />
          </mesh>
        )}
        {/* Headboard */}
        <mesh position={[0, 1.2, -1.56]}>
          <boxGeometry args={[1.85, 1.5, 0.1]} />
          <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.4} />
        </mesh>
        {/* Headboard panel screen */}
        <mesh position={[0, 1.45, -1.5]}>
          <boxGeometry args={[1.0, 0.55, 0.06]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0, 1.45, -1.46]}>
          <planeGeometry args={[0.88, 0.43]} />
          <meshStandardMaterial color="#0ea5e9" emissive="#0ea5e9" emissiveIntensity={0.6} />
        </mesh>
        {/* Side safety rails */}
        {[-0.95, 0.95].map((x, i) => (
          <group key={i} position={[x, 0.82, 0]}>
            <mesh><boxGeometry args={[0.03, 0.32, 2.1]} /><meshStandardMaterial color="#cbd5e1" metalness={0.7} /></mesh>
            {/* rail horizontal bar */}
            <mesh position={[0, 0.15, 0]}><boxGeometry args={[0.03, 0.03, 2.1]} /><meshStandardMaterial color="#94a3b8" metalness={0.7} /></mesh>
            <mesh position={[0, -0.14, 0]}><boxGeometry args={[0.03, 0.03, 2.1]} /><meshStandardMaterial color="#94a3b8" metalness={0.7} /></mesh>
          </group>
        ))}
        {/* Foot board */}
        <mesh position={[0, 0.85, 1.55]}>
          <boxGeometry args={[1.85, 0.7, 0.08]} />
          <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.4} />
        </mesh>
        {/* Castors */}
        {[[-0.85, 1.45], [0.85, 1.45], [-0.85, -1.45], [0.85, -1.45]].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.06, z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 0.12, 10]} />
            <meshStandardMaterial color="#1e293b" roughness={0.9} />
          </mesh>
        ))}

        {/* PATIENT lying in bed if occupied */}
        {isOccupied && (
          <group position={[0, 0.8, 0.1]}>
            {/* body */}
            <mesh position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <capsuleGeometry args={[0.25, 1.5, 8, 16]} />
              <meshStandardMaterial color="#bfdbfe" roughness={0.9} />
            </mesh>
            {/* head */}
            <mesh position={[0, 0.22, -0.9]}>
              <sphereGeometry args={[0.19, 12, 12]} />
              <meshStandardMaterial color="#fde68a" roughness={0.6} />
            </mesh>
          </group>
        )}
        {/* Waiting patient (reserved) */}
        {isReserved && (
          <group position={[0, 0.8, 0.1]}>
            <mesh position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <capsuleGeometry args={[0.25, 1.5, 8, 16]} />
              <meshStandardMaterial color="#fef3c7" roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.22, -0.9]}>
              <sphereGeometry args={[0.19, 12, 12]} />
              <meshStandardMaterial color="#fde68a" roughness={0.6} />
            </mesh>
          </group>
        )}
      </group>

      {/* ── IV POLE (beside bed) ── */}
      <group position={[1.4, 0, -2.6]}>
        {/* base */}
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.28, 0.28, 0.08, 16]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.6} />
        </mesh>
        {/* 5-prong star base */}
        {Array.from({length:5}).map((_,i) => (
          <mesh key={i} position={[Math.cos(i*Math.PI*2/5)*0.22, 0.04, Math.sin(i*Math.PI*2/5)*0.22]} rotation={[0, i*Math.PI*2/5, 0]}>
            <boxGeometry args={[0.22, 0.04, 0.04]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.6} /></mesh>
        ))}
        {/* pole */}
        <mesh position={[0, 0.95, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 1.9, 10]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.15} />
        </mesh>
        {/* top hook crossbar */}
        <mesh position={[0, 1.9, 0]}>
          <boxGeometry args={[0.55, 0.025, 0.025]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} />
        </mesh>
        {/* IV bags */}
        <group position={[-0.18, 1.72, 0]}>
          <mesh><boxGeometry args={[0.14, 0.24, 0.06]} /><meshStandardMaterial color="#bae6fd" transparent opacity={0.82} />
          </mesh>
          <mesh position={[0, -0.13, 0]}><cylinderGeometry args={[0.012, 0.012, 0.15, 8]} /><meshStandardMaterial color="#94a3b8" /></mesh>
        </group>
        <group position={[0.18, 1.69, 0]}>
          <mesh><boxGeometry args={[0.13, 0.2, 0.06]} /><meshStandardMaterial color="#d9f99d" transparent opacity={0.82} /></mesh>
          <mesh position={[0, -0.11, 0]}><cylinderGeometry args={[0.012, 0.012, 0.12, 8]} /><meshStandardMaterial color="#94a3b8" /></mesh>
        </group>
        {/* drip tube to bed */}
        <mesh position={[-0.18, 1.3, 0.03]} rotation={[0.6, 0, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.7, 6]} />
          <meshStandardMaterial color="#bae6fd" transparent opacity={0.6} />
        </mesh>
      </group>

      {/* ── VITAL SIGNS MONITOR ── */}
      <group position={[hw - 0.15, 1.8, -2.2]}>
        {/* wall arm */}
        <mesh position={[-0.3, 0, 0]}>
          <boxGeometry args={[0.6, 0.06, 0.06]} />
          <meshStandardMaterial color="#64748b" metalness={0.7} />
        </mesh>
        {/* monitor body */}
        <mesh position={[-0.65, 0, 0]}>
          <boxGeometry args={[0.65, 0.48, 0.12]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.4} />
        </mesh>
        {/* bezel */}
        <mesh position={[-0.65, 0, 0.062]}>
          <boxGeometry args={[0.62, 0.44, 0.02]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        {/* screen */}
        <mesh position={[-0.65, 0.02, 0.075]}>
          <planeGeometry args={[0.52, 0.36]} />
          <meshStandardMaterial color="#0d1117" emissive="#0d1117" emissiveIntensity={1} />
        </mesh>
        {/* ECG waveform lines */}
        {[
          { y:  0.09, color:'#10b981', label:'ECG' },
          { y:  0.00, color:'#38bdf8', label:'SPO2' },
          { y: -0.09, color:'#f59e0b', label:'BP' },
        ].map(({ y, color, label }) => (
          <group key={label} position={[-0.65, y, 0.08]}>
            <mesh><planeGeometry args={[0.46, 0.001]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2} />
            </mesh>
            {/* spike */}
            <mesh position={[0.05, 0.025, 0]}>
              <planeGeometry args={[0.015, 0.05]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={3} />
            </mesh>
            <mesh position={[0.07, -0.025, 0]}>
              <planeGeometry args={[0.015, 0.05]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={3} />
            </mesh>
          </group>
        ))}
        {/* glow */}
        <pointLight position={[-0.65, 0, 0.2]} intensity={1.5} distance={1.5} color="#10b981" />
      </group>

      {/* ── WALL MEDICAL PANEL (O2/suction/power) ── */}
      <group position={[hw - 0.07, 1.55, -1.0]}>
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <boxGeometry args={[0.55, 0.7, 0.06]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.6} />
        </mesh>
        {/* O2 outlet – green */}
        <mesh position={[-0.04, 0.18, 0]} rotation={[0, Math.PI / 2, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.08, 10]} />
          <meshStandardMaterial color="#16a34a" emissive="#16a34a" emissiveIntensity={0.6} />
        </mesh>
        {/* Suction outlet – yellow */}
        <mesh position={[-0.04, 0.0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.08, 10]} />
          <meshStandardMaterial color="#ca8a04" emissive="#ca8a04" emissiveIntensity={0.6} />
        </mesh>
        {/* Air outlet – blue */}
        <mesh position={[-0.04, -0.18, 0]} rotation={[0, Math.PI / 2, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.08, 10]} />
          <meshStandardMaterial color="#2563eb" emissive="#2563eb" emissiveIntensity={0.6} />
        </mesh>
        {/* Power socket */}
        <mesh position={[0.18, 0.0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <boxGeometry args={[0.12, 0.12, 0.06]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
      </group>

      {/* ── BEDSIDE CABINET / NIGHTSTAND ── */}
      <group position={[-1.65, 0, -2.4]}>
        <mesh position={[0, 0.45, 0]}>
          <boxGeometry args={[0.6, 0.85, 0.55]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.6} metalness={0.1} />
        </mesh>
        {/* top surface */}
        <mesh position={[0, 0.89, 0]}>
          <boxGeometry args={[0.62, 0.04, 0.57]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.4} />
        </mesh>
        {/* drawer handle */}
        <mesh position={[0.31, 0.55, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.018, 0.018, 0.18, 8]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} />
        </mesh>
        {/* items on top – water jug */}
        <mesh position={[0.1, 1.02, 0]}>
          <cylinderGeometry args={[0.07, 0.09, 0.22, 12]} />
          <meshStandardMaterial color="#bae6fd" transparent opacity={0.75} />
        </mesh>
        {/* cup */}
        <mesh position={[-0.12, 1.0, 0.08]}>
          <cylinderGeometry args={[0.04, 0.05, 0.14, 10]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.7} />
        </mesh>
      </group>

      {/* ── WHEELCHAIR (parked by wall when reserved or occupied) ── */}
      {(isOccupied || isReserved) && (
        <group position={[-hw + 0.5, 0, hd - 1.0]} rotation={[0, Math.PI / 4, 0]}>
          {/* seat */}
          <mesh position={[0, 0.55, 0]}>
            <boxGeometry args={[0.55, 0.08, 0.5]} />
            <meshStandardMaterial color="#334155" roughness={0.7} />
          </mesh>
          {/* back */}
          <mesh position={[0, 0.9, -0.24]}>
            <boxGeometry args={[0.55, 0.7, 0.06]} />
            <meshStandardMaterial color="#1e3a5f" roughness={0.7} />
          </mesh>
          {/* big wheels */}
          {[-0.28, 0.28].map((x, i) => (
            <mesh key={i} position={[x, 0.38, 0]} rotation={[0, 0, Math.PI / 2]}>
              <torusGeometry args={[0.28, 0.04, 8, 24]} />
              <meshStandardMaterial color="#0f172a" roughness={0.9} />
            </mesh>
          ))}
          {/* front casters */}
          {[-0.22, 0.22].map((x, i) => (
            <mesh key={i} position={[x, 0.1, 0.22]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.08, 0.08, 0.06, 10]} />
              <meshStandardMaterial color="#1e293b" roughness={0.9} />
            </mesh>
          ))}
          {/* foot rests */}
          {[-0.22, 0.22].map((x, i) => (
            <mesh key={i} position={[x, 0.18, 0.3]}>
              <boxGeometry args={[0.12, 0.04, 0.2]} />
              <meshStandardMaterial color="#475569" />
            </mesh>
          ))}
        </group>
      )}

      {/* ── NURSE FIGURE (present when occupied) ── */}
      {isOccupied && (
        <group position={[1.8, 0, -0.8]} rotation={[0, -Math.PI * 0.7, 0]}>
          {/* body/scrubs */}
          <mesh position={[0, 0.6, 0]}>
            <cylinderGeometry args={[0.14, 0.18, 1.0, 12]} />
            <meshStandardMaterial color="#22d3ee" roughness={0.8} />
          </mesh>
          {/* head */}
          <mesh position={[0, 1.25, 0]}>
            <sphereGeometry args={[0.14, 12, 12]} />
            <meshStandardMaterial color="#fde68a" roughness={0.6} />
          </mesh>
          {/* nurse cap */}
          <mesh position={[0, 1.42, 0]}>
            <boxGeometry args={[0.28, 0.08, 0.22]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.7} />
          </mesh>
          {/* clipboard */}
          <mesh position={[0.25, 0.85, 0.1]} rotation={[0.3, 0, 0.2]}>
            <boxGeometry args={[0.2, 0.28, 0.03]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.6} />
          </mesh>
        </group>
      )}

      {/* ── VISITOR CHAIR (by bed) ── */}
      <group position={[-1.75, 0, -0.5]}>
        <mesh position={[0, 0.48, 0]}>
          <boxGeometry args={[0.5, 0.07, 0.48]} />
          <meshStandardMaterial color="#4f46e5" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.78, -0.23]}>
          <boxGeometry args={[0.5, 0.6, 0.07]} />
          <meshStandardMaterial color="#4338ca" roughness={0.7} />
        </mesh>
        {[[-0.2, 0.2], [0.2, 0.2], [-0.2, -0.2], [0.2, -0.2]].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.24, z]}>
            <cylinderGeometry args={[0.03, 0.03, 0.48, 8]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.7} />
          </mesh>
        ))}
        {/* visitor if occupied */}
        {isOccupied && (
          <group position={[0, 0.48, 0.1]}>
            <mesh position={[0, 0.42, 0]}>
              <cylinderGeometry args={[0.12, 0.16, 0.78, 12]} />
              <meshStandardMaterial color="#a78bfa" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.96, 0]}>
              <sphereGeometry args={[0.13, 12, 12]} />
              <meshStandardMaterial color="#fde68a" roughness={0.5} />
            </mesh>
          </group>
        )}
      </group>

      {/* ── CALL BELL on bed rail ── */}
      <mesh position={[0.95, 0.78, 0.3]}>
        <boxGeometry args={[0.1, 0.1, 0.07]} />
        <meshStandardMaterial color="#f97316" emissive="#f97316" emissiveIntensity={0.7} />
      </mesh>

      {/* ── STATUS indicator light strip (in ceiling cornice) ── */}
      <mesh position={[0, H - 0.08, -hd + 0.08]}>
        <boxGeometry args={[W - 0.5, 0.06, 0.06]} />
        <meshStandardMaterial color={statusColor} emissive={statusColor} emissiveIntensity={2.5} />
      </mesh>
      <pointLight position={[0, H - 0.2, -hd + 0.3]} intensity={3} distance={4} color={statusColor} />

      {/* ── AMBIENT ROOM LIGHT ── */}
      <ambientLight intensity={0.5} color="#f0f9ff" />
    </group>
  );
};

/** Floor plan scene — shows a row of rooms from bird's eye */
const FloorDetailScene = ({ floorNum, beds }) => {
  const floorBeds = beds.filter(b => b.floor === floorNum);
  const statusColor = (s) => s === 'occupied' ? '#f43f5e' : s === 'reserved' ? '#fbbf24' : '#2dd4bf';
  const label = floorNum === 0 ? 'GROUND FLOOR · RECEPTION & OPD'
    : floorNum === 1 ? '1ST FLOOR · ICU & CRITICAL CARE'
    : floorNum === 2 ? '2ND FLOOR · GENERAL WARD'
    : '3RD FLOOR · SURGERY & THEATRE';

  return (
    <group position={[0, -1, 0]}>
      {/* Floor slab */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 12]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <gridHelper args={[30, 15, '#1e293b', '#0f172a']} position={[0, 0.01, 0]} />
      {/* Corridor strip */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 2.5]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      {/* Rooms – left row */}
      {floorBeds.slice(0, 6).map((bed, i) => {
        const col = statusColor(bed.status);
        return (
          <group key={bed.id} position={[-13 + i * 4.5, 0, -3.5]}>
            <mesh position={[0, 1.0, 0]}><boxGeometry args={[3.5, 2, 4]} /><meshStandardMaterial color="#1e293b" roughness={0.7} transparent opacity={0.6} /></mesh>
            <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[3.4, 3.8]} /><meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.5} /></mesh>
            <Text position={[0, 2.1, 0]} fontSize={0.4} color="#ffffff" outlineWidth={0.02}>R{bed.id}</Text>
          </group>
        );
      })}
      {/* Rooms – right row */}
      {floorBeds.slice(6).map((bed, i) => {
        const col = statusColor(bed.status);
        return (
          <group key={bed.id} position={[-13 + i * 4.5, 0, 3.5]}>
            <mesh position={[0, 1.0, 0]}><boxGeometry args={[3.5, 2, 4]} /><meshStandardMaterial color="#1e293b" roughness={0.7} transparent opacity={0.6} /></mesh>
            <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[3.4, 3.8]} /><meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.5} /></mesh>
            <Text position={[0, 2.1, 0]} fontSize={0.4} color="#ffffff" outlineWidth={0.02}>R{bed.id}</Text>
          </group>
        );
      })}
      <Text position={[0, 0.1, -6.5]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.9} color="#38bdf8" outlineWidth={0.03}>{label}</Text>
      <pointLight position={[0, 5, 0]} intensity={8} distance={30} color="#38bdf8" />
    </group>
  );
};

/** Ambulance detail */
const AmbulanceDetailScene = () => (
  <group position={[0, -1, 0]}>
    <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[18, 10]} />
      <meshStandardMaterial color="#0f172a" roughness={0.9} />
    </mesh>
    <gridHelper args={[18, 9, '#1e293b', '#0f172a']} position={[0, 0.01, 0]} />
    {/* Ambulance body */}
    <group>
      <mesh position={[0, 1.0, 0]}><boxGeometry args={[3.5, 2.0, 1.8]} /><meshStandardMaterial color="#f8fafc" roughness={0.3} metalness={0.2} /></mesh>
      <mesh position={[-1.4, 1.6, 0]}><boxGeometry args={[0.8, 1.4, 1.8]} /><meshStandardMaterial color="#e2e8f0" roughness={0.3} /></mesh>
      {/* Windows */}
      <mesh position={[-1.82, 2.0, 0]}><boxGeometry args={[0.05, 0.7, 1.2]} /><meshStandardMaterial color="#7dd3fc" emissive="#0284c7" emissiveIntensity={0.6} transparent opacity={0.8} /></mesh>
      {/* Red cross */}
      <mesh position={[0.3, 1.0, 0.92]}><boxGeometry args={[0.2, 0.9, 0.05]} /><meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.8} /></mesh>
      <mesh position={[0.3, 1.0, 0.92]}><boxGeometry args={[0.9, 0.2, 0.05]} /><meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.8} /></mesh>
      <mesh position={[0.3, 1.0, -0.92]}><boxGeometry args={[0.2, 0.9, 0.05]} /><meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.8} /></mesh>
      <mesh position={[0.3, 1.0, -0.92]}><boxGeometry args={[0.9, 0.2, 0.05]} /><meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.8} /></mesh>
      {/* Wheels */}
      {[[-1.1, 0, 0.9], [1.1, 0, 0.9], [-1.1, 0, -0.9], [1.1, 0, -0.9]].map((wp, i) => (
        <mesh key={i} position={wp} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.4, 0.4, 0.25, 16]} />
          <meshStandardMaterial color="#1e293b" roughness={0.9} />
        </mesh>
      ))}
      {/* Beacon */}
      <mesh position={[-1.4, 2.4, 0]}><boxGeometry args={[0.3, 0.15, 0.3]} /><meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={3} /></mesh>
      <pointLight position={[-1.4, 2.7, 0]} intensity={4} distance={5} color="#ef4444" />
    </group>
    <Text position={[0, -0.05, 5.5]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.85} color="#ef4444" outlineWidth={0.03}>EMERGENCY AMBULANCE</Text>
  </group>
);

/** Helipad + helicopter detail */
const HelipadDetailScene = () => {
  const rotorRef = useRef();
  useFrame((_, delta) => { if (rotorRef.current) rotorRef.current.rotation.y += 4 * delta; });
  return (
    <group position={[0, -1, 0]}>
      {/* Roof slab */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[24, 18]} />
        <meshStandardMaterial color="#374151" roughness={0.8} />
      </mesh>
      {/* Helipad circle */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[6.5, 48]} />
        <meshStandardMaterial color="#1e293b" roughness={0.9} />
      </mesh>
      {/* H marking */}
      {[[-1.3, 0], [1.3, 0]].map(([x], i) => (
        <mesh key={i} position={[x, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.55, 3.8]} />
          <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.6} />
        </mesh>
      ))}
      <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.6, 0.55]} />
        <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[5.8, 6.5, 48]} />
        <meshStandardMaterial color="#f8fafc" emissive="#f8fafc" emissiveIntensity={0.25} />
      </mesh>
      {/* Helicopter body */}
      <group position={[0, 0.3, 0]}>
        <mesh position={[0, 0.5, 0]}><capsuleGeometry args={[0.55, 2.6, 8, 16]} /><meshStandardMaterial color="#ffffff" roughness={0.3} metalness={0.5} /></mesh>
        <mesh position={[1.9, 0.3, 0]} rotation={[0, 0, 0.15]}><cylinderGeometry args={[0.11, 0.06, 2.6, 8]} /><meshStandardMaterial color="#e2e8f0" /></mesh>
        {/* Main rotor */}
        <group ref={rotorRef} position={[0, 1.15, 0]}>
          <mesh><boxGeometry args={[5.5, 0.07, 0.22]} /><meshStandardMaterial color="#94a3b8" metalness={0.7} /></mesh>
          <mesh rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[5.5, 0.07, 0.22]} /><meshStandardMaterial color="#94a3b8" metalness={0.7} /></mesh>
        </group>
        {/* Tail rotor */}
        <mesh position={[3.1, 0.5, 0.32]} rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[1.2, 0.06, 0.14]} /><meshStandardMaterial color="#94a3b8" metalness={0.7} /></mesh>
        {/* Skids */}
        {[-0.5, 0.5].map((z, i) => (
          <mesh key={i} position={[0, 0, z]}><boxGeometry args={[2.2, 0.08, 0.08]} /><meshStandardMaterial color="#64748b" metalness={0.6} /></mesh>
        ))}
        {/* Red cross on body */}
        <mesh position={[0, 0.5, 0.57]}><boxGeometry args={[0.08, 0.5, 0.1]} /><meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1} /></mesh>
        <mesh position={[0, 0.5, 0.57]}><boxGeometry args={[0.08, 0.1, 0.5]} /><meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1} /></mesh>
      </group>
      {/* Roof extras */}
      {[[-5, 4], [5, 4], [-5, -4], [5, -4]].map(([x, z], i) => (
        <group key={i} position={[x, 0.02, z]}>
          <mesh><boxGeometry args={[2, 1.4, 1.6]} /><meshStandardMaterial color="#475569" roughness={0.7} /></mesh>
          <mesh position={[0, 0.9, 0]}><cylinderGeometry args={[0.45, 0.45, 0.28, 12]} /><meshStandardMaterial color="#334155" /></mesh>
        </group>
      ))}
      <Text position={[0, 0.06, 8.5]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.8} color="#94a3b8" outlineWidth={0.03}>ROOFTOP HELIPAD</Text>
      <pointLight position={[0, 3, 0]} intensity={5} distance={18} color="#fbbf24" />
    </group>
  );
};

/** Reception area detail */
const ReceptionDetailScene = () => (
  <group position={[0, -1, 0]}>
    <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[22, 14]} />
      <meshStandardMaterial color="#0c1a2e" roughness={0.5} />
    </mesh>
    <gridHelper args={[22, 11, '#1e293b', '#0c1a2e']} position={[0, 0.01, 0]} />
    {/* Reception counter */}
    <mesh position={[0, 1.5, -1]}>
      <boxGeometry args={[10, 1.4, 1.2]} />
      <meshStandardMaterial color="#0ea5e9" metalness={0.5} roughness={0.2} />
    </mesh>
    <mesh position={[0, 2.22, -1]}>
      <boxGeometry args={[10.3, 0.06, 1.4]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.1} metalness={0.8} />
    </mesh>
    {/* Cross signs */}
    {[-4, 0, 4].map((x, i) => (
      <group key={i} position={[x, 2.3, -1]}>
        <mesh><boxGeometry args={[0.12, 0.55, 0.12]} /><meshStandardMaterial color="#2dd4bf" emissive="#2dd4bf" emissiveIntensity={1.5} /></mesh>
        <mesh><boxGeometry args={[0.55, 0.12, 0.12]} /><meshStandardMaterial color="#2dd4bf" emissive="#2dd4bf" emissiveIntensity={1.5} /></mesh>
      </group>
    ))}
    {/* Staff behind desk */}
    <Person position={[0, 0, -2.2]} rotation={[0, 0, 0]} color="#14b8a6" />
    <Person position={[-2.5, 0, -2.2]} rotation={[0, 0.2, 0]} color="#14b8a6" />
    {/* Visitors */}
    <Person position={[2, 0, 1.5]} rotation={[0, Math.PI, 0]} color="#64748b" />
    <Person position={[-1.5, 0, 2]} rotation={[0, Math.PI / 4, 0]} color="#64748b" />
    <Person position={[4, 0, 1]} rotation={[0, -Math.PI / 3, 0]} color="#a78bfa" />
    {/* Waiting chairs */}
    {[-5, -3, -1, 1, 3, 5].map((x, i) => (
      <group key={i} position={[x, 0, 3.5]}>
        <mesh position={[0, 0.45, 0]}><boxGeometry args={[0.8, 0.1, 0.8]} /><meshStandardMaterial color="#1e3a5f" /></mesh>
        <mesh position={[0, 0.85, -0.35]}><boxGeometry args={[0.8, 0.8, 0.1]} /><meshStandardMaterial color="#1e3a5f" /></mesh>
        {i % 2 === 0 && <Person position={[0, 0, 0]} rotation={[0, Math.PI, 0]} color="#475569" />}
      </group>
    ))}
    {/* Potted plants */}
    <Tree position={[-8, 0, 3.5]} />
    <Tree position={[8, 0, 3.5]} />
    <Text position={[0, 3.2, -1]} fontSize={0.7} color="#38bdf8" outlineWidth={0.03}>MAIN RECEPTION HUB</Text>
    <Text position={[0, 0.05, -5.5]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.6} color="#0ea5e9" outlineWidth={0.02}>REGISTRATION · ENQUIRY · VISITOR MANAGEMENT</Text>
    <pointLight position={[0, 4, 0]} intensity={8} distance={25} color="#38bdf8" />
  </group>
);

/** Surgery / Theatre detail */
const SurgeryDetailScene = () => (
  <group position={[0, -1, 0]}>
    <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[16, 14]} />
      <meshStandardMaterial color="#0f2230" roughness={0.5} />
    </mesh>
    {/* Operating table */}
    <mesh position={[0, 0.6, 0]}><boxGeometry args={[2.2, 0.3, 5]} /><meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.2} /></mesh>
    <mesh position={[0, 0.77, -0.5]}><boxGeometry args={[2.0, 0.06, 3.5]} /><meshStandardMaterial color="#bae6fd" emissive="#38bdf8" emissiveIntensity={0.3} /></mesh>
    {/* Overhead light */}
    <mesh position={[0, 4.5, 0]}><cylinderGeometry args={[0.8, 1.2, 0.3, 20]} /><meshStandardMaterial color="#e2e8f0" metalness={0.6} /></mesh>
    <mesh position={[0, 4.2, 0]}><sphereGeometry args={[0.6, 16, 16]} /><meshStandardMaterial color="#fef9c3" emissive="#fef9c3" emissiveIntensity={1.5} /></mesh>
    <pointLight position={[0, 4.0, 0]} intensity={12} distance={12} color="#fff9f0" />
    {/* Monitor stack */}
    <group position={[3, 0, -1]}>
      {[0, 1, 2].map(i => (
        <group key={i} position={[0, 0.8 + i * 0.9, 0]}>
          <mesh><boxGeometry args={[0.7, 0.5, 0.12]} /><meshStandardMaterial color="#0f172a" /></mesh>
          <mesh position={[0, 0, 0.065]}>
            <planeGeometry args={[0.58, 0.38]} />
            <meshStandardMaterial color={['#10b981','#38bdf8','#f59e0b'][i]} emissive={['#10b981','#38bdf8','#f59e0b'][i]} emissiveIntensity={0.8} />
          </mesh>
        </group>
      ))}
    </group>
    {/* Surgeons */}
    <Person position={[-1.5, 0, 0]} rotation={[0, Math.PI / 2, 0]} color="#22d3ee" />
    <Person position={[1.5, 0, 1]} rotation={[0, -Math.PI / 2, 0]} color="#22d3ee" />
    <Person position={[0, 0, 2.5]} rotation={[0, Math.PI, 0]} color="#a78bfa" />
    <Text position={[0, 0.05, -6]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.85} color="#f472b6" outlineWidth={0.03}>OPERATING THEATRE</Text>
  </group>
);

/* ══════════════════════════════════════════════════════
   CAMERA CONTROLLER (main campus view)
══════════════════════════════════════════════════════ */
const CameraController = ({ reset }) => {
  const { camera, controls } = useThree();
  const camPos = useRef(new THREE.Vector3(60, 55, 60));
  const tgt = useRef(new THREE.Vector3(0, 8, 0));
  useFrame((_, delta) => {
    if (!controls) return;
    camera.position.lerp(camPos.current, 2 * delta);
    controls.target.lerp(tgt.current, 2 * delta);
    controls.update();
  });
  return null;
};

/* ══════════════════════════════════════════════════════
   BUILDING CONSTANTS
══════════════════════════════════════════════════════ */
const FLOOR_H = 5;
const FLOORS = 4;
const MB_W = 28;
const MB_D = 20;
const WG_W = 12;
const WG_D = 16;
const WALL_COLOR = '#cbd5e1';
const ACCENT_COLOR = '#0ea5e9';

/* ══════════════════════════════════════════════════════
   FULL HOSPITAL BUILDING (main scene)
══════════════════════════════════════════════════════ */
const HospitalBuilding = ({ beds, onSelect }) => {
  const totalH = FLOOR_H * FLOORS;

  const WindowGrid = ({ cols, rows, colSpacing, rowSpacing, startX, startY, z, axis = 'z', litChance = 0.6 }) => {
    const items = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const lit = Math.sin(r * 7 + c * 13) > (1 - 2 * litChance);
        const px = startX + c * colSpacing;
        const py = startY + r * rowSpacing;
        if (axis === 'z') {
          items.push(<WindowPane key={`${r}-${c}`} position={[px, py, z]} lit={lit} />);
        } else {
          items.push(<WindowPane key={`${r}-${c}`} position={[z, py, px]} rotation={[0, Math.PI / 2, 0]} lit={lit} />);
        }
      }
    }
    return <>{items}</>;
  };

  const FrontWindowBand = ({ y, w, depth }) => {
    const cols = Math.floor(w / 2.8);
    const spacing = w / (cols + 1);
    return <WindowGrid cols={cols} rows={1} colSpacing={spacing} rowSpacing={0} startX={-(w / 2) + spacing} startY={y} z={depth / 2 + 0.05} axis="z" litChance={0.65} />;
  };
  const BackWindowBand = ({ y, w, depth }) => {
    const cols = Math.floor(w / 2.8);
    const spacing = w / (cols + 1);
    return <WindowGrid cols={cols} rows={1} colSpacing={spacing} rowSpacing={0} startX={-(w / 2) + spacing} startY={y} z={-(depth / 2 + 0.05)} axis="z" litChance={0.55} />;
  };
  const SideWindowBand = ({ y, d, xSign }) => {
    const cols = Math.floor(d / 2.8);
    const spacing = d / (cols + 1);
    return <WindowGrid cols={cols} rows={1} colSpacing={spacing} rowSpacing={0} startX={-(d / 2) + spacing} startY={y} z={xSign * (MB_W / 2 + 0.05)} axis="x" litChance={0.6} />;
  };

  const statusColor = (s) => s === 'occupied' ? '#f43f5e' : s === 'reserved' ? '#fbbf24' : '#2dd4bf';
  const floor1Beds = beds.filter(b => b.floor === 1);
  const floor2Beds = beds.filter(b => b.floor === 2);

  /* Clickable room status panels */
  const RoomPanels = ({ floorBeds, xCenter, baseY }) => {
    const left = floorBeds.filter((_, i) => i < Math.ceil(floorBeds.length / 2));
    const right = floorBeds.filter((_, i) => i >= Math.ceil(floorBeds.length / 2));
    return (
      <group>
        {left.map((bed, i) => {
          const col = statusColor(bed.status);
          const pz = -WG_D / 2 + 1.8 + i * (WG_D / (left.length + 1));
          return (
            <mesh key={bed.id} position={[xCenter, baseY + FLOOR_H / 2, pz]}
              onClick={(e) => { e.stopPropagation(); onSelect({ kind: 'room', bed, label: `Room ${bed.id}` }); }}
              onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
              onPointerOut={() => { document.body.style.cursor = 'default'; }}>
              <boxGeometry args={[0.28, 2.0, 1.8]} />
              <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.9} />
            </mesh>
          );
        })}
        {right.map((bed, i) => {
          const col = statusColor(bed.status);
          const pz = -WG_D / 2 + 1.8 + i * (WG_D / (right.length + 1));
          return (
            <mesh key={bed.id} position={[xCenter, baseY + FLOOR_H / 2, pz]}
              onClick={(e) => { e.stopPropagation(); onSelect({ kind: 'room', bed, label: `Room ${bed.id}` }); }}
              onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
              onPointerOut={() => { document.body.style.cursor = 'default'; }}>
              <boxGeometry args={[0.28, 2.0, 1.8]} />
              <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.9} />
            </mesh>
          );
        })}
      </group>
    );
  };

  /* Clickable floor label planes */
  const FloorLabel = ({ y, text, floorNum }) => (
    <group>
      <mesh position={[0, y, MB_D / 2 + 0.15]}
        onClick={(e) => { e.stopPropagation(); onSelect({ kind: 'floor', floorNum, label: text }); }}
        onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'default'; }}>
        <planeGeometry args={[MB_W - 2, 1.8]} />
        <meshStandardMaterial color="#0ea5e9" emissive="#0ea5e9" emissiveIntensity={0.08} transparent opacity={0.25} />
      </mesh>
      <Text position={[0, y, MB_D / 2 + 0.3]} fontSize={0.55} color="#0f172a" outlineWidth={0.01} maxWidth={26} textAlign="center">
        {text}
      </Text>
    </group>
  );

  return (
    <group>
      {/* Ground */}
      <mesh position={[0, -0.15, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[220, 160]} />
        <meshStandardMaterial color="#0f172a" roughness={0.9} />
      </mesh>
      {/* Grass */}
      {[[-55, -35], [55, -35], [-55, 35], [55, 35]].map(([x, z], i) => (
        <mesh key={i} position={[x, -0.1, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[28, 20]} /><meshStandardMaterial color="#14532d" roughness={0.95} />
        </mesh>
      ))}
      {/* Road */}
      <mesh position={[0, -0.08, 40]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[100, 14]} /><meshStandardMaterial color="#1e293b" roughness={0.9} />
      </mesh>
      {/* Lane markings */}
      {[-3, 0, 3, 6, 9, 12, 15].map((dx, i) => (
        <mesh key={i} position={[dx * 6 - 45, -0.06, 40]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3, 0.3]} /><meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.3} />
        </mesh>
      ))}
      {/* Trees */}
      {[[-45,-25],[-45,25],[45,-25],[45,25],[-60,0],[60,0],[-35,-42],[35,-42],[-20,-42],[20,-42],[0,-42]].map(([x,z],i) => <Tree key={i} position={[x,0,z]} />)}
      {/* Benches */}
      {[[-12,32],[12,32],[0,38]].map(([x,z],i) => <Bench key={i} position={[x,0,z]} rotation={[0, i===2?0:Math.PI/2, 0]} />)}
      {/* People */}
      {[[-15,26],[5,29],[18,28],[-8,35],[10,36]].map(([x,z],i) => (
        <Person key={i} position={[x,0,z]} rotation={[0, i*1.2, 0]} color={['#0ea5e9','#14b8a6','#a78bfa','#f472b6','#fbbf24'][i]} />
      ))}

      {/* Ambulances – clickable */}
      {[[-18, 28, Math.PI/2], [18, 28, -Math.PI/2]].map(([x, z, ry], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, ry, 0]}
          onClick={(e) => { e.stopPropagation(); onSelect({ kind: 'ambulance', label: `Ambulance Bay ${i+1}` }); }}
          onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
          onPointerOut={() => { document.body.style.cursor = 'default'; }}>
          <mesh position={[0,1.0,0]}><boxGeometry args={[3.5,2.0,1.8]} /><meshStandardMaterial color="#f8fafc" roughness={0.3} metalness={0.2} /></mesh>
          <mesh position={[-1.4,1.6,0]}><boxGeometry args={[0.8,1.4,1.8]} /><meshStandardMaterial color="#e2e8f0" roughness={0.3} /></mesh>
          <mesh position={[0.3,1.0,0.92]}><boxGeometry args={[0.2,0.8,0.04]} /><meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.7} /></mesh>
          <mesh position={[0.3,1.0,0.92]}><boxGeometry args={[0.8,0.2,0.04]} /><meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.7} /></mesh>
          {[[-1.1,0,0.9],[1.1,0,0.9],[-1.1,0,-0.9],[1.1,0,-0.9]].map((wp, wi) => (
            <mesh key={wi} position={wp} rotation={[0,0,Math.PI/2]}>
              <cylinderGeometry args={[0.4,0.4,0.25,16]} /><meshStandardMaterial color="#1e293b" roughness={0.9} />
            </mesh>
          ))}
          <mesh position={[-1.4,2.4,0]}><boxGeometry args={[0.3,0.15,0.3]} /><meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={2.5} /></mesh>
        </group>
      ))}

      {/* Sign board */}
      <mesh position={[0, 4, 50]}><boxGeometry args={[18, 3.5, 0.3]} /><meshStandardMaterial color="#0c4a6e" roughness={0.4} /></mesh>
      <Text position={[0, 4.2, 50.2]} fontSize={1.1} color="#38bdf8" outlineWidth={0.04}>CITY GENERAL HOSPITAL</Text>
      <Text position={[0, 3.0, 50.2]} fontSize={0.5} color="#94a3b8" outlineWidth={0.02}>Digital Twin Management System</Text>
      <mesh position={[-7.5,2,50]}><cylinderGeometry args={[0.12,0.12,4,8]} /><meshStandardMaterial color="#475569" /></mesh>
      <mesh position={[7.5,2,50]}><cylinderGeometry args={[0.12,0.12,4,8]} /><meshStandardMaterial color="#475569" /></mesh>

      {/* Entrance canopy */}
      <mesh position={[0, 5.5, MB_D/2+5]}>
        <boxGeometry args={[18, 0.3, 10]} /><meshStandardMaterial color="#7dd3fc" emissive="#0284c7" emissiveIntensity={0.25} transparent opacity={0.78} />
      </mesh>
      {[-7,0,7].map((x,i) => (
        <mesh key={i} position={[x, 2.8, MB_D/2+9.5]}>
          <cylinderGeometry args={[0.22,0.22,5.8,10]} /><meshStandardMaterial color="#e2e8f0" metalness={0.6} />
        </mesh>
      ))}
      <mesh position={[0,6.4,MB_D/2+0.26]}><boxGeometry args={[0.6,2.5,0.15]} /><meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.5} /></mesh>
      <mesh position={[0,6.4,MB_D/2+0.26]}><boxGeometry args={[2.5,0.6,0.15]} /><meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.5} /></mesh>

      {/* Entrance doors – clickable → reception */}
      <group onClick={(e) => { e.stopPropagation(); onSelect({ kind: 'reception', label: 'Main Reception Hub' }); }}
        onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'default'; }}>
        <Door position={[-2.5, 0, MB_D/2]} />
        <Door position={[1.0, 0, MB_D/2]} />
      </group>

      {/* Emergency label */}
      <mesh position={[MB_W/2+WG_W*0.5, 2.5, 4]}>
        <boxGeometry args={[0.3,2,5]} /><meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.6} />
      </mesh>
      <Text position={[MB_W/2+WG_W+1.5, 4, 4]} rotation={[0,-Math.PI/2,0]} fontSize={0.8} color="#ef4444" outlineWidth={0.03}>EMERGENCY</Text>

      {/* ── MAIN BLOCK ── */}
      <mesh position={[0, totalH/2, 0]}>
        <boxGeometry args={[MB_W, totalH, MB_D]} />
        <meshStandardMaterial color={WALL_COLOR} roughness={0.65} />
      </mesh>
      {/* Accent ledges */}
      {Array.from({length:FLOORS}).map((_,f) => (
        <mesh key={f} position={[0,(f+1)*FLOOR_H,0]}>
          <boxGeometry args={[MB_W+0.5,0.3,MB_D+0.5]} />
          <meshStandardMaterial color={ACCENT_COLOR} emissive={ACCENT_COLOR} emissiveIntensity={0.2} />
        </mesh>
      ))}
      {/* Window bands */}
      {Array.from({length:FLOORS}).map((_,f) => (
        <group key={f}>
          <FrontWindowBand y={f*FLOOR_H+FLOOR_H*0.55} w={MB_W} depth={MB_D} />
          <BackWindowBand  y={f*FLOOR_H+FLOOR_H*0.55} w={MB_W} depth={MB_D} />
          <SideWindowBand  y={f*FLOOR_H+FLOOR_H*0.55} d={MB_D} xSign={-1} />
          <SideWindowBand  y={f*FLOOR_H+FLOOR_H*0.55} d={MB_D} xSign={1} />
        </group>
      ))}
      {/* Clickable floor labels */}
      <FloorLabel y={FLOOR_H*0.28}  text="GROUND FLOOR  ·  RECEPTION & OPD"     floorNum={0} />
      <FloorLabel y={FLOOR_H*1.28}  text="1ST FLOOR  ·  ICU & CRITICAL CARE"     floorNum={1} />
      <FloorLabel y={FLOOR_H*2.28}  text="2ND FLOOR  ·  GENERAL WARD"            floorNum={2} />
      <FloorLabel y={FLOOR_H*3.28}  text="3RD FLOOR  ·  SURGERY & THEATRE"       floorNum={3} />

      {/* ── LEFT WING ── */}
      <mesh position={[-(MB_W/2+WG_W/2), totalH/2, (MB_D-WG_D)/2-MB_D/2+WG_D/2]}>
        <boxGeometry args={[WG_W,totalH,WG_D]} /><meshStandardMaterial color="#c8d6e5" roughness={0.65} />
      </mesh>
      {Array.from({length:FLOORS}).map((_,f) => (
        <mesh key={f} position={[-(MB_W/2+WG_W/2),(f+1)*FLOOR_H,(MB_D-WG_D)/2-MB_D/2+WG_D/2]}>
          <boxGeometry args={[WG_W+0.4,0.3,WG_D+0.4]} /><meshStandardMaterial color="#7c3aed" emissive="#7c3aed" emissiveIntensity={0.2} />
        </mesh>
      ))}
      {Array.from({length:FLOORS}).map((_,f) => (
        <group key={f}>
          {Array.from({length:3}).map((__,c) => <WindowPane key={c} position={[-(MB_W/2+WG_W)-0.06, f*FLOOR_H+FLOOR_H*0.55, -WG_D/2+2+c*(WG_D/3.5)]} rotation={[0,Math.PI/2,0]} lit={Math.sin(f*5+c*11)>0} />)}
        </group>
      ))}
      <Text position={[-(MB_W/2+WG_W/2), totalH*0.5, -WG_D/2-0.5]} rotation={[0,Math.PI,0]} fontSize={0.75} color="#0f172a" outlineWidth={0.02} maxWidth={11} textAlign="center">ICU WING</Text>
      <RoomPanels floorBeds={floor1Beds} xCenter={-(MB_W/2+WG_W/2)-0.16} baseY={FLOOR_H} />

      {/* ── RIGHT WING ── */}
      <mesh position={[(MB_W/2+WG_W/2), totalH/2, (MB_D-WG_D)/2-MB_D/2+WG_D/2]}>
        <boxGeometry args={[WG_W,totalH,WG_D]} /><meshStandardMaterial color="#c8d6e5" roughness={0.65} />
      </mesh>
      {Array.from({length:FLOORS}).map((_,f) => (
        <mesh key={f} position={[(MB_W/2+WG_W/2),(f+1)*FLOOR_H,(MB_D-WG_D)/2-MB_D/2+WG_D/2]}>
          <boxGeometry args={[WG_W+0.4,0.3,WG_D+0.4]} /><meshStandardMaterial color="#0891b2" emissive="#0891b2" emissiveIntensity={0.2} />
        </mesh>
      ))}
      {Array.from({length:FLOORS}).map((_,f) => (
        <group key={f}>
          {Array.from({length:3}).map((__,c) => <WindowPane key={c} position={[(MB_W/2+WG_W)+0.06, f*FLOOR_H+FLOOR_H*0.55, -WG_D/2+2+c*(WG_D/3.5)]} rotation={[0,Math.PI/2,0]} lit={Math.sin(f*4+c*9)>0} />)}
        </group>
      ))}
      <Text position={[(MB_W/2+WG_W/2), totalH*0.5, -WG_D/2-0.5]} rotation={[0,Math.PI,0]} fontSize={0.75} color="#0f172a" outlineWidth={0.02} maxWidth={11} textAlign="center">GENERAL WARD</Text>
      <RoomPanels floorBeds={floor2Beds} xCenter={(MB_W/2+WG_W/2)+0.16} baseY={FLOOR_H*2} />

      {/* ── ROOF ── */}
      <mesh position={[0,totalH+0.3,0]}><boxGeometry args={[MB_W,0.6,MB_D]} /><meshStandardMaterial color="#64748b" roughness={0.8} /></mesh>
      {[[0,totalH+1.0,MB_D/2,MB_W,1.4,0.35],[0,totalH+1.0,-MB_D/2,MB_W,1.4,0.35],[-MB_W/2,totalH+1.0,0,0.35,1.4,MB_D],[MB_W/2,totalH+1.0,0,0.35,1.4,MB_D]].map(([x,y,z,w,h,d],i) => (
        <mesh key={i} position={[x,y,z]}><boxGeometry args={[w,h,d]} /><meshStandardMaterial color="#94a3b8" roughness={0.7} /></mesh>
      ))}

      {/* HELIPAD – clickable */}
      <group onClick={(e) => { e.stopPropagation(); onSelect({ kind: 'helipad', label: 'Rooftop Helipad' }); }}
        onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'default'; }}>
        <mesh position={[0,totalH+0.65,-4]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[6,48]} /><meshStandardMaterial color="#1e293b" roughness={0.9} /></mesh>
        {[[-1.2,0],[1.2,0]].map(([x],i) => (
          <mesh key={i} position={[x,totalH+0.72,-4]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.5,3.5]} /><meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.5} /></mesh>
        ))}
        <mesh position={[0,totalH+0.72,-4]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[2.4,0.5]} /><meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.5} /></mesh>
        <mesh position={[0,totalH+0.69,-4]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[5.5,6,48]} /><meshStandardMaterial color="#f8fafc" emissive="#f8fafc" emissiveIntensity={0.2} /></mesh>
        {/* Helicopter (static) */}
        <group position={[0,totalH+0.75,-4]}>
          <mesh position={[0,0.5,0]}><capsuleGeometry args={[0.5,2.5,8,16]} /><meshStandardMaterial color="#ffffff" roughness={0.3} metalness={0.5} /></mesh>
          <mesh position={[1.8,0.3,0]} rotation={[0,0,0.15]}><cylinderGeometry args={[0.1,0.05,2.5,8]} /><meshStandardMaterial color="#e2e8f0" /></mesh>
          <mesh position={[0,1.1,0]}><boxGeometry args={[5,0.06,0.2]} /><meshStandardMaterial color="#94a3b8" metalness={0.7} /></mesh>
          {[-0.45,0.45].map((z,i) => <mesh key={i} position={[0,0,z]}><boxGeometry args={[2.0,0.07,0.07]} /><meshStandardMaterial color="#64748b" metalness={0.6} /></mesh>)}
        </group>
        <Text position={[0,totalH+0.75,0]} rotation={[-Math.PI/2,0,0]} fontSize={0.5} color="#94a3b8">HELIPAD</Text>
      </group>

      {/* HVAC units */}
      {[[-8,4],[8,4],[-8,-4],[8,-4]].map(([x,z],i) => (
        <group key={i} position={[x,totalH+0.85,z]}>
          <mesh><boxGeometry args={[2.5,1.5,1.8]} /><meshStandardMaterial color="#475569" roughness={0.7} /></mesh>
          <mesh position={[0,1.0,0]}><cylinderGeometry args={[0.5,0.5,0.3,12]} /><meshStandardMaterial color="#334155" /></mesh>
        </group>
      ))}

      {/* Wing roofs */}
      {[-1,1].map(s => (
        <mesh key={s} position={[s*(MB_W/2+WG_W/2),totalH+0.3,(MB_D-WG_D)/2-MB_D/2+WG_D/2]}>
          <boxGeometry args={[WG_W,0.6,WG_D]} /><meshStandardMaterial color="#64748b" roughness={0.8} />
        </mesh>
      ))}

      {/* Reception counter inside */}
      <group onClick={(e) => { e.stopPropagation(); onSelect({ kind: 'reception', label: 'Main Reception Hub' }); }}
        onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'default'; }}>
        <mesh position={[0,1.8,MB_D/2-4]}><boxGeometry args={[10,1.4,1.2]} /><meshStandardMaterial color="#0ea5e9" metalness={0.4} roughness={0.3} /></mesh>
        <mesh position={[0,2.58,MB_D/2-4]}><boxGeometry args={[10.3,0.06,1.4]} /><meshStandardMaterial color="#f8fafc" roughness={0.1} metalness={0.7} /></mesh>
        <Text position={[0,3.5,MB_D/2-4]} fontSize={0.65} color="#38bdf8" outlineWidth={0.03}>MAIN RECEPTION</Text>
      </group>

      {/* Department banners */}
      {[
        {y:2.5, label:'OPD · PHARMACY · RADIOLOGY', color:'#22d3ee'},
        {y:7.5, label:'ICU · CRITICAL CARE', color:'#a78bfa'},
        {y:12.5, label:'GENERAL WARD', color:'#34d399'},
        {y:17.5, label:'SURGERY · THEATRE', color:'#f472b6'},
      ].map(({y,label,color}) => (
        <group key={y}>
          <mesh position={[-MB_W/2-0.08,y,0]} rotation={[0,Math.PI/2,0]}>
            <planeGeometry args={[MB_D-2,1.4]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.12} side={THREE.DoubleSide} />
          </mesh>
          <Text position={[-MB_W/2-0.25,y,0]} rotation={[0,Math.PI/2,0]} fontSize={0.55} color="#ffffff" outlineWidth={0.02} maxWidth={18} textAlign="center">{label}</Text>
        </group>
      ))}

      {/* Street lights */}
      {[[-30,35],[30,35],[-30,45],[30,45]].map(([x,z],i) => (
        <group key={i} position={[x,0,z]}>
          <mesh position={[0,3,0]}><cylinderGeometry args={[0.1,0.1,6,8]} /><meshStandardMaterial color="#475569" /></mesh>
          <mesh position={[0.8,5.9,0]}><sphereGeometry args={[0.25,12,12]} /><meshStandardMaterial color="#fef3c7" emissive="#fef3c7" emissiveIntensity={1.5} /></mesh>
          <pointLight position={[0.8,5.8,0]} intensity={8} distance={18} color="#fef3c7" />
        </group>
      ))}

      {/* Neon base strip */}
      <mesh position={[0,0.15,MB_D/2+0.1]}><boxGeometry args={[MB_W,0.12,0.1]} /><meshStandardMaterial color="#0ea5e9" emissive="#0ea5e9" emissiveIntensity={2} /></mesh>
      <mesh position={[0,0.15,-(MB_D/2+0.1)]}><boxGeometry args={[MB_W,0.12,0.1]} /><meshStandardMaterial color="#0ea5e9" emissive="#0ea5e9" emissiveIntensity={2} /></mesh>
      <pointLight position={[0,4,MB_D/2+1]} intensity={3} distance={30} color="#0ea5e9" />
    </group>
  );
};

/* ══════════════════════════════════════════════════════
   FULL-SCREEN 3D DETAIL MODAL
══════════════════════════════════════════════════════ */
const kindMeta = {
  room:      { icon: BedDouble,    color: '#2dd4bf', accent: '#0f766e' },
  floor:     { icon: Layers,       color: '#38bdf8', accent: '#0369a1' },
  ambulance: { icon: AmbulanceIcon,color: '#f43f5e', accent: '#9f1239' },
  helipad:   { icon: Wind,         color: '#fbbf24', accent: '#92400e' },
  reception: { icon: Users,        color: '#a78bfa', accent: '#5b21b6' },
  surgery:   { icon: HeartPulse,   color: '#f472b6', accent: '#9d174d' },
};

const DetailModal = ({ detail, patients, beds, onClose }) => {
  if (!detail) return null;
  const meta = kindMeta[detail.kind] || kindMeta.room;
  const Icon = meta.icon;

  const getPatient = (bedId) => patients.find(p => p.bedAssigned === bedId);

  const renderScene = () => {
    switch (detail.kind) {
      case 'room':      return <RoomDetailScene bed={detail.bed} />;
      case 'floor':     return <FloorDetailScene floorNum={detail.floorNum} beds={beds} />;
      case 'ambulance': return <AmbulanceDetailScene />;
      case 'helipad':   return <HelipadDetailScene />;
      case 'reception': return <ReceptionDetailScene />;
      default:          return <SurgeryDetailScene />;
    }
  };

  const statusColor = (s) => s === 'occupied' ? 'text-red-400 border-red-500/40 bg-red-500/10'
    : s === 'reserved' ? 'text-amber-400 border-amber-500/40 bg-amber-500/10'
    : 'text-teal-400 border-teal-500/40 bg-teal-500/10';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(2,6,23,0.88)', backdropFilter: 'blur(12px)' }}>
      {/* Animated glow ring */}
      <div className="absolute inset-0 pointer-events-none">
        <div style={{
          position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-50%)',
          width:'880px', height:'680px', borderRadius:'24px',
          boxShadow: `0 0 80px 10px ${meta.color}22, 0 0 200px 30px ${meta.accent}18`
        }} />
      </div>

      <div className="relative w-full max-w-6xl h-[82vh] flex flex-col rounded-2xl overflow-hidden border shadow-2xl"
        style={{ background: 'linear-gradient(135deg,#0f172a 0%,#020617 100%)', borderColor: `${meta.color}40` }}>

        {/* ── Header bar ── */}
        <div className="flex items-center justify-between px-6 py-4 border-b shrink-0"
          style={{ borderColor: `${meta.color}25`, background: `linear-gradient(90deg,${meta.accent}18 0%,transparent 60%)` }}>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl" style={{ background: `${meta.color}18`, border: `1px solid ${meta.color}40` }}>
              <Icon size={22} style={{ color: meta.color }} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-100 tracking-wide">{detail.label}</h2>
              <p className="text-xs text-slate-400 font-mono mt-0.5 uppercase tracking-widest">
                {detail.kind === 'room' ? `Floor ${detail.bed?.floor} · Bay ${detail.bed?.id}` :
                 detail.kind === 'floor' ? `Hospital Level ${detail.floorNum}` :
                 detail.kind === 'helipad' ? 'Rooftop Level · Medevac Operations' :
                 detail.kind === 'ambulance' ? 'Emergency Bay · Ground Level' :
                 detail.kind === 'reception' ? 'Ground Floor · Main Entrance' : 'Level 3 · Surgery Wing'}
              </p>
            </div>
          </div>
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-[11px] text-slate-500 font-mono mr-6">
            <span>Hospital</span><ChevronRight size={12} /><span style={{ color: meta.color }}>{detail.label}</span>
          </div>
          <button onClick={onClose}
            className="p-2 rounded-xl border transition-all hover:scale-110"
            style={{ borderColor: `${meta.color}30`, background: `${meta.color}10`, color: meta.color }}
            title="Close (Esc)">
            <X size={20} />
          </button>
        </div>

        {/* ── Body ── */}
        <div className="flex flex-1 overflow-hidden">

          {/* 3D Canvas – big screen */}
          <div className="flex-1 relative" style={{ cursor: 'grab' }}>
            <Canvas
              camera={detail.kind === 'room'
                ? { position: [6, 5, 7], fov: 52 }          // interior corner view
                : detail.kind === 'floor'
                ? { position: [0, 18, 8], fov: 48 }          // bird's eye for floor plan
                : { position: [8, 8, 12], fov: 42 }           // default angled
              }
              style={{ width:'100%', height:'100%' }}
            >
              {detail.kind === 'room' ? (
                // Room – natural interior lighting
                <>
                  <ambientLight intensity={0.55} color="#f0f9ff" />
                  <directionalLight position={[-3, 6, 5]} intensity={1.4} color="#fff8f0" castShadow />
                  <directionalLight position={[5, 4, -3]} intensity={0.6} color="#bfdbfe" />
                  <pointLight position={[0, 3.2, 0]} intensity={6} distance={10} color="#fff8f0" />
                </>
              ) : (
                // Other detail scenes
                <>
                  <ambientLight intensity={0.7} color="#e0f2fe" />
                  <directionalLight position={[10, 20, 10]} intensity={2.0} color="#fff8f0" castShadow />
                  <directionalLight position={[-8, 10, -8]} intensity={0.5} color="#bfdbfe" />
                  <pointLight position={[0, 15, 0]} intensity={3} distance={40} color={meta.color} />
                  <fog attach="fog" args={['#020617', 40, 80]} />
                </>
              )}

              <Suspense fallback={null}>
                {detail.kind === 'room'
                  ? renderScene()                                              // no rotation – interior POV
                  : detail.kind === 'floor' || detail.kind === 'reception'
                  ? renderScene()
                  : <AutoRotateGroup speed={0.28}>{renderScene()}</AutoRotateGroup>
                }
              </Suspense>

              <OrbitControls
                enablePan enableZoom
                minDistance={detail.kind === 'room' ? 2 : 3}
                maxDistance={detail.kind === 'room' ? 18 : 40}
                target={detail.kind === 'room' ? [0, 1.8, -1.5] : [0, 0, 0]}
              />
            </Canvas>

            {/* Canvas hint */}
            <div className="absolute bottom-3 left-3 text-[10px] uppercase font-bold tracking-widest text-slate-500 bg-slate-950/70 px-3 py-1.5 rounded-lg border border-slate-800/60 backdrop-blur-sm pointer-events-none">
              Drag · Scroll to inspect
            </div>
            {/* Accent corner glow */}
            <div className="absolute inset-0 pointer-events-none rounded-none"
              style={{ boxShadow: `inset 0 0 60px 4px ${meta.accent}20` }} />
          </div>

          {/* ── Info panel ── */}
          <div className="w-72 shrink-0 border-l overflow-y-auto p-5 space-y-4"
            style={{ borderColor: `${meta.color}20`, background: '#050e1a' }}>

            {/* Status badge */}
            {detail.kind === 'room' && (
              <>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">Bed Status</p>
                  <span className={`inline-flex items-center px-4 py-2 rounded-lg text-sm font-bold uppercase border ${statusColor(detail.bed?.status)}`}>
                    {detail.bed?.status || 'N/A'}
                  </span>
                </div>
                {detail.bed?.status === 'occupied' && (
                  <div className="p-4 rounded-xl border space-y-3" style={{ borderColor:`${meta.color}20`, background:`${meta.color}08` }}>
                    <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: meta.color }}>Patient Record</p>
                    {getPatient(detail.bed?.id) ? (
                      <>
                        {[['Name', getPatient(detail.bed.id).name],
                          ['Condition', getPatient(detail.bed.id).disease],
                          ['Doctor', getPatient(detail.bed.id).doctorAssigned]
                        ].map(([k,v]) => (
                          <div key={k}>
                            <p className="text-[10px] text-slate-500 uppercase mb-0.5">{k}</p>
                            <p className="text-sm font-semibold text-slate-200">{v || '—'}</p>
                          </div>
                        ))}
                      </>
                    ) : (
                      <p className="text-xs text-slate-500 italic">No patient record linked.</p>
                    )}
                  </div>
                )}
                {detail.bed?.status !== 'occupied' && (
                  <p className="text-xs font-mono animate-pulse px-3 py-2 rounded-lg border border-teal-500/20 bg-teal-500/5 text-teal-400">
                    ✓ Room ready for admission
                  </p>
                )}
              </>
            )}

            {detail.kind === 'floor' && (
              <>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">Floor Overview</p>
                  {['available','occupied','reserved'].map(s => {
                    const fl = beds.filter(b => b.floor === detail.floorNum);
                    const count = fl.filter(b => b.status === s).length;
                    const col = s==='occupied'?'#f43f5e':s==='reserved'?'#fbbf24':'#2dd4bf';
                    return (
                      <div key={s} className="flex justify-between items-center py-2 border-b border-slate-800/60">
                        <span className="text-xs capitalize" style={{color:col}}>{s}</span>
                        <span className="text-sm font-bold text-slate-200">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {detail.kind === 'ambulance' && (
              <div className="space-y-3">
                {[['Unit ID','AMB-0' + (detail.label.includes('1')?'1':'2')],
                  ['Status','Active · Ready'],
                  ['Crew','2 Paramedics'],
                  ['Equipment','Full ALS Kit'],
                  ['Location','Emergency Bay']
                ].map(([k,v]) => (
                  <div key={k} className="flex flex-col border-b border-slate-800/50 pb-2">
                    <span className="text-[10px] text-slate-500 uppercase">{k}</span>
                    <span className="text-sm font-semibold text-slate-200">{v}</span>
                  </div>
                ))}
              </div>
            )}

            {detail.kind === 'helipad' && (
              <div className="space-y-3">
                {[['Status','Operational'],['Designation','H-1 Medevac'],['Aircraft','Bell 407 GXi'],['Weight Limit','3,200 kg'],['Beacon','Active']].map(([k,v]) => (
                  <div key={k} className="flex flex-col border-b border-slate-800/50 pb-2">
                    <span className="text-[10px] text-slate-500 uppercase">{k}</span>
                    <span className="text-sm font-semibold text-slate-200">{v}</span>
                  </div>
                ))}
              </div>
            )}

            {detail.kind === 'reception' && (
              <div className="space-y-3">
                {[['Status','Active · Staffed'],['Staff On Duty','3 Coordinators'],['Queue','12 Patients'],['Waiting Area','40 Seats'],['Language Support','6 Languages']].map(([k,v]) => (
                  <div key={k} className="flex flex-col border-b border-slate-800/50 pb-2">
                    <span className="text-[10px] text-slate-500 uppercase">{k}</span>
                    <span className="text-sm font-semibold text-slate-200">{v}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Close button */}
            <button onClick={onClose}
              className="w-full py-3 rounded-xl border text-xs font-bold uppercase tracking-widest transition-all hover:brightness-110 mt-auto"
              style={{ borderColor:`${meta.color}40`, background:`${meta.color}12`, color: meta.color }}>
              ← Back to Hospital
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ══════════════════════════════════════════════════════
   LEGEND
══════════════════════════════════════════════════════ */
const Legend = () => (
  <div className="absolute bottom-4 left-4 text-[10px] uppercase font-bold tracking-widest pointer-events-none bg-slate-900/85 p-3 rounded-xl border border-slate-700/50 backdrop-blur-md space-y-2">
    <div className="text-slate-400 mb-2">Room Status</div>
    {[['bg-teal-400','Available'],['bg-red-400','Occupied'],['bg-amber-400','Reserved']].map(([bg,lbl]) => (
      <div key={lbl} className="flex items-center gap-2">
        <span className={`w-2.5 h-2.5 rounded-full ${bg}`} />
        <span className="text-slate-300">{lbl}</span>
      </div>
    ))}
    <div className="pt-2 border-t border-slate-700 text-slate-500">Click floor labels · rooms · helipad · doors · ambulances</div>
  </div>
);

/* ══════════════════════════════════════════════════════
   PAGE
══════════════════════════════════════════════════════ */
const ThreeDView = () => {
  const { beds, patients } = useAppContext();
  const [detail, setDetail] = useState(null);

  // Close on Escape key
  React.useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') setDetail(null); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <div className="max-w-7xl mx-auto h-[calc(100vh-8rem)] flex flex-col space-y-4">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-100 flex items-center">
            <BoxIcon className="mr-3 text-cyan-400" /> 3D Hospital Building
          </h2>
          <p className="text-sm font-medium text-slate-400 mt-1">
            Click any floor label, room panel, door, ambulance, or helipad to open a detailed 3D view.
          </p>
        </div>
        <div className="flex space-x-4 bg-slate-900/80 backdrop-blur-md px-5 py-2.5 rounded-lg border border-slate-700/50 shadow-lg text-[10px] font-bold uppercase tracking-widest text-slate-300">
          <span>4 Floors</span>
          <span className="text-slate-600">|</span>
          <span>H-Shape Campus</span>
          <span className="text-slate-600">|</span>
          <span>Live Bed Status</span>
        </div>
      </div>

      {/* Main Canvas */}
      <div className="flex-1 bg-gradient-to-t from-slate-950 to-slate-900 rounded-2xl overflow-hidden relative shadow-2xl border border-slate-800/80">
        <Canvas camera={{ position: [60, 55, 60], fov: 38 }} style={{ width:'100%', height:'100%' }}>
          <ambientLight intensity={0.65} color="#e0f2fe" />
          <directionalLight position={[40, 80, 40]} intensity={1.8} color="#fff8f0" castShadow />
          <directionalLight position={[-40, 40, -40]} intensity={0.4} color="#bfdbfe" />
          <pointLight position={[0, 30, 30]} intensity={4} distance={80} color="#38bdf8" />
          <fog attach="fog" args={['#0f172a', 100, 260]} />

          <HospitalBuilding beds={beds} onSelect={setDetail} />
          <CameraController reset={!detail} />

          <OrbitControls makeDefault autoRotate={false} enablePan enableZoom enableRotate
            minDistance={8} maxDistance={200} maxPolarAngle={Math.PI / 2 - 0.02} />
        </Canvas>

        <Legend />

        {/* Click hint pulse */}
        {!detail && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 text-[11px] uppercase tracking-widest font-bold text-cyan-400/70 bg-slate-900/70 px-4 py-1.5 rounded-full border border-cyan-400/20 backdrop-blur-sm pointer-events-none animate-pulse">
            Click any element to open 3D detail view
          </div>
        )}
      </div>

      {/* Full-Screen Detail Modal */}
      <DetailModal detail={detail} patients={patients} beds={beds} onClose={() => setDetail(null)} />
    </div>
  );
};

export default ThreeDView;
