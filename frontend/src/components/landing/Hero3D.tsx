"use client";

import React, { useRef, useMemo, useState, useEffect, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, PerspectiveCamera, Environment, MeshDistortMaterial, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { RefreshCw } from 'lucide-react';

const ResumeCard = () => {
    const cardRef = useRef<THREE.Group>(null);
    const scannerRef = useRef<THREE.Mesh>(null);
    const contentRef = useRef<THREE.Group>(null);
    const successBadgeRef = useRef<THREE.Group>(null);

    // Create dummy text lines for the resume
    const lines = useMemo(() => {
        return Array.from({ length: 8 }).map((_, i) => ({
            position: [0, 1.2 - i * 0.35, 0.01] as [number, number, number],
            width: Math.random() * 1.5 + 0.5,
            delay: i * 0.1
        }));
    }, []);

    useEffect(() => {
        if (!cardRef.current || !scannerRef.current || !successBadgeRef.current) return;

        const tl = gsap.timeline({ repeat: -1 });

        // 1. UPLOAD (0s - 1.5s)
        tl.fromTo(cardRef.current.position,
            { y: -5 },
            { y: 0, duration: 1.5, ease: "power2.out" }
        );

        // 2. SCAN (1.5s - 3.5s)
        tl.to(scannerRef.current.position, {
            y: -1.8,
            duration: 2,
            ease: "power1.inOut",
        }, 1.5);

        lines.forEach((_, i) => {
            const lineMesh = contentRef.current?.children[i] as THREE.Mesh;
            if (lineMesh) {
                const mat = lineMesh.material as THREE.MeshStandardMaterial;
                tl.to(lineMesh.scale, {
                    x: 1.1,
                    duration: 0.3,
                    yoyo: true,
                    repeat: 1,
                    ease: "sine.inOut"
                }, 1.8 + i * 0.15);

                tl.to(mat.color, {
                    r: 0.23, g: 0.51, b: 0.96, // #3b82f6
                    duration: 0.5
                }, 1.8 + i * 0.15);
            }
        });

        // 3. OPTIMIZE (3.5s - 5s)
        tl.to(cardRef.current.rotation, {
            y: Math.PI * 2,
            duration: 1,
            ease: "power2.inOut"
        }, 3.5);

        lines.forEach((_, i) => {
            const lineMesh = contentRef.current?.children[i] as THREE.Mesh;
            if (lineMesh) {
                const mat = lineMesh.material as THREE.MeshStandardMaterial;
                tl.to(mat.color, {
                    r: 0.06, g: 0.73, b: 0.51, // #10b981
                    duration: 0.5
                }, 4.5);
            }
        });

        // 4. SUCCESS (5s - 7s)
        tl.fromTo(successBadgeRef.current.scale,
            { x: 0, y: 0, z: 0 },
            { x: 1, y: 1, z: 1, duration: 0.5, ease: "back.out(2)" },
            5.2
        );

        tl.to(cardRef.current.position, {
            y: 0.2,
            duration: 1,
            yoyo: true,
            repeat: 1,
            ease: "sine.inOut"
        }, 5.5);

        tl.to(cardRef.current.position, {
            y: 5,
            duration: 1,
            ease: "power2.in"
        }, 7.5);

    }, [lines]);

    return (
        <group ref={cardRef}>
            <RoundedBox args={[2.2, 3.2, 0.05]} radius={0.05} smoothness={4}>
                <meshStandardMaterial color="white" roughness={0.1} metalness={0.1} transparent opacity={0.9} />
            </RoundedBox>

            <group ref={contentRef}>
                {lines.map((line, i) => (
                    <mesh key={i} position={line.position}>
                        <planeGeometry args={[line.width, 0.1]} />
                        <meshStandardMaterial color="#e5e7eb" transparent opacity={0.8} />
                    </mesh>
                ))}
            </group>

            <mesh ref={scannerRef} position={[0, 1.8, 0.03]}>
                <planeGeometry args={[2.4, 0.05]} />
                <meshStandardMaterial color="#3b82f6" emissive="#3b82f6" emissiveIntensity={5} transparent opacity={0.8} />
            </mesh>

            <group ref={successBadgeRef} position={[0.8, 1.3, 0.03]} scale={0}>
                <mesh>
                    <circleGeometry args={[0.25, 32]} />
                    <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={2} />
                </mesh>
            </group>
        </group>
    );
};

export const Hero3D = () => {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return null;

    return (
        <div className="w-full h-[600px] relative">
            <Suspense fallback={
                <div className="w-full h-full flex items-center justify-center bg-blue-900/10 rounded-3xl border border-blue-200/20 backdrop-blur-sm">
                    <RefreshCw className="w-8 h-8 animate-spin text-blue-500" />
                </div>
            }>
                <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 0, 8], fov: 35 }}>
                    <ambientLight intensity={0.8} />
                    <pointLight position={[10, 10, 10]} intensity={1.5} />
                    <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
                        <ResumeCard />
                    </Float>
                    <Environment preset="city" />
                    <mesh position={[0, 0, -2]}>
                        <planeGeometry args={[20, 20]} />
                        <MeshDistortMaterial color="#1e3a8a" speed={2} distort={0.2} radius={1} transparent opacity={0.5} />
                    </mesh>
                </Canvas>
            </Suspense>
        </div>
    );
};
