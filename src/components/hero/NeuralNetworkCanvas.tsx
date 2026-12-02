"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { usePortfolioTheme } from "@/components/providers/PortfolioThemeProvider";

export function NeuralNetworkCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [fallbackMode, setFallbackMode] = useState(false);
  const { theme, reducedMotion } = usePortfolioTheme();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSmallScreen = window.innerWidth < 768;
    if (reducedMotion || theme === "recruiter" || isSmallScreen) {
      setFallbackMode(true);
      return;
    }

    // Test WebGL support gracefully
    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "default",
        failIfMajorPerformanceCaveat: false,
      });
    } catch {
      setFallbackMode(true);
      return;
    }

    setFallbackMode(false);
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);
    camera.position.z = 11;

    const group = new THREE.Group();
    scene.add(group);

    const cyanColor = theme === "terminal" ? 0x00ff88 : 0x00f5ff;
    const purpleColor = theme === "terminal" ? 0x10b981 : 0x8b5cf6;

    // Rotating wireframe geometric core
    const icoGeo = new THREE.IcosahedronGeometry(2.6, 1);
    const icoEdges = new THREE.EdgesGeometry(icoGeo);
    const icoMat = new THREE.LineBasicMaterial({
      color: purpleColor,
      transparent: true,
      opacity: 0.22,
    });
    const coreWireframe = new THREE.LineSegments(icoEdges, icoMat);
    coreWireframe.position.set(2.4, 0, -1);
    group.add(coreWireframe);

    // Neural nodes
    const nodeCount = 46;
    const nodes: THREE.Vector3[] = [];
    const nodePositions = new Float32Array(nodeCount * 3);
    for (let i = 0; i < nodeCount; i++) {
      const x = (Math.random() - 0.5) * 14;
      const y = (Math.random() - 0.5) * 8;
      const z = (Math.random() - 0.5) * 6;
      nodes.push(new THREE.Vector3(x, y, z));
      nodePositions[i * 3] = x;
      nodePositions[i * 3 + 1] = y;
      nodePositions[i * 3 + 2] = z;
    }

    const nodeGeo = new THREE.BufferGeometry();
    nodeGeo.setAttribute("position", new THREE.BufferAttribute(nodePositions, 3));
    const nodeMat = new THREE.PointsMaterial({
      color: cyanColor,
      size: 0.14,
      transparent: true,
      opacity: 0.85,
    });
    const nodePoints = new THREE.Points(nodeGeo, nodeMat);
    group.add(nodePoints);

    // Connected edges + data transmission pulses
    const edgePositions: number[] = [];
    const edgePairs: Array<[THREE.Vector3, THREE.Vector3]> = [];
    for (let i = 0; i < nodeCount; i++) {
      for (let j = i + 1; j < nodeCount; j++) {
        if (nodes[i].distanceTo(nodes[j]) < 3.4) {
          edgePositions.push(
            nodes[i].x,
            nodes[i].y,
            nodes[i].z,
            nodes[j].x,
            nodes[j].y,
            nodes[j].z
          );
          edgePairs.push([nodes[i], nodes[j]]);
        }
      }
    }

    const edgeGeo = new THREE.BufferGeometry();
    edgeGeo.setAttribute("position", new THREE.Float32BufferAttribute(edgePositions, 3));
    const edgeMat = new THREE.LineBasicMaterial({
      color: cyanColor,
      transparent: true,
      opacity: 0.16,
    });
    const edgeLines = new THREE.LineSegments(edgeGeo, edgeMat);
    group.add(edgeLines);

    // Animated signal pulses travelling along edges
    const pulseCount = Math.min(18, edgePairs.length);
    const pulsePositions = new Float32Array(pulseCount * 3);
    const pulseProgress = Array.from({ length: pulseCount }, () => Math.random());
    const pulseGeo = new THREE.BufferGeometry();
    pulseGeo.setAttribute("position", new THREE.BufferAttribute(pulsePositions, 3));
    const pulseMat = new THREE.PointsMaterial({
      color: 0x00ff88,
      size: 0.19,
      transparent: true,
      opacity: 0.95,
    });
    const pulsePoints = new THREE.Points(pulseGeo, pulseMat);
    group.add(pulsePoints);

    // Ambient floating particles
    const particleCount = 140;
    const particlePos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      particlePos[i * 3] = (Math.random() - 0.5) * 18;
      particlePos[i * 3 + 1] = (Math.random() - 0.5) * 11;
      particlePos[i * 3 + 2] = (Math.random() - 0.5) * 8 - 2;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(particlePos, 3));
    const particleMat = new THREE.PointsMaterial({
      color: purpleColor,
      size: 0.06,
      transparent: true,
      opacity: 0.45,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    let targetX = 0;
    let targetY = 0;
    const onMouseMove = (e: MouseEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 0.6;
      targetY = (e.clientY / window.innerHeight - 0.5) * 0.4;
    };
    window.addEventListener("mousemove", onMouseMove);

    const onResize = () => {
      if (!container || !renderer) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let animId = 0;
    let isDisposed = false;
    const clock = new THREE.Clock();

    const animate = () => {
      if (isDisposed) return;
      animId = requestAnimationFrame(animate);
      if (document.hidden) return;
      const elapsed = clock.getElapsedTime();

      group.rotation.y += (targetX * 0.65 - group.rotation.y) * 0.04 + 0.0012;
      group.rotation.x += (-targetY * 0.45 - group.rotation.x) * 0.04;
      coreWireframe.rotation.y = elapsed * 0.22;
      coreWireframe.rotation.x = elapsed * 0.14;
      particles.rotation.y = elapsed * 0.03;

      if (pulseCount > 0) {
        const attr = pulseGeo.getAttribute("position") as THREE.BufferAttribute;
        for (let i = 0; i < pulseCount; i++) {
          pulseProgress[i] = (pulseProgress[i] + 0.008) % 1;
          const [a, b] = edgePairs[i];
          const t = pulseProgress[i];
          attr.setXYZ(
            i,
            a.x + (b.x - a.x) * t,
            a.y + (b.y - a.y) * t,
            a.z + (b.z - a.z) * t
          );
        }
        attr.needsUpdate = true;
      }

      renderer?.render(scene, camera);
    };

    animate();

    return () => {
      isDisposed = true;
      cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", onResize);
      icoGeo.dispose();
      icoEdges.dispose();
      icoMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      edgeGeo.dispose();
      edgeMat.dispose();
      pulseGeo.dispose();
      pulseMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer?.dispose();
    };
  }, [theme, reducedMotion]);

  if (fallbackMode) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-24 right-0 h-96 w-96 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="absolute bottom-0 left-10 h-80 w-80 rounded-full bg-purple-600/15 blur-3xl" />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden opacity-90"
    />
  );
}
