import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

interface TreeSceneProps {
  newMemoryUrl: string | null;
  onMemoryAdded: () => void;
}

const TreeScene: React.FC<TreeSceneProps> = ({ newMemoryUrl, onMemoryAdded }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const treeGroupRef = useRef<THREE.Group | null>(null);
  
  // Initialize Three.js Scene
  useEffect(() => {
    if (!mountRef.current) return;

    // --- Setup ---
    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.fog = new THREE.FogExp2(0x000000, 0.02);

    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    camera.position.set(0, 15, 30);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    mountRef.current.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.0;
    controls.maxPolarAngle = Math.PI / 1.5;
    controls.minDistance = 10;
    controls.maxDistance = 60;

    // --- Lighting ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xd4af37, 2, 100);
    pointLight.position.set(10, 20, 10);
    scene.add(pointLight);

    // --- Christmas Tree Generation ---
    const treeGroup = new THREE.Group();
    treeGroupRef.current = treeGroup;
    scene.add(treeGroup);

    // 1. Tree Particles (Spiral Cone)
    const particleCount = 2500;
    const particleGeometry = new THREE.BufferGeometry();
    const positions = [];
    const colors = [];
    const colorInside = new THREE.Color(0x1a472a); // Deep Green
    const colorOutside = new THREE.Color(0xd4af37); // Gold

    for (let i = 0; i < particleCount; i++) {
      const y = Math.random() * 30; // Height of tree
      const radius = (30 - y) * 0.4; // Cone shape logic
      const angle = y * 5 + Math.random() * Math.PI * 2; // Spiral logic

      // Add some randomness to volume
      const r = radius + (Math.random() - 0.5) * 2;
      
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;

      positions.push(x, y - 15, z); // Offset y to center vertically

      // Color gradient based on radius (tips are gold, inside is green)
      const mixedColor = colorInside.clone().lerp(colorOutside, Math.random() * 0.3);
      colors.push(mixedColor.r, mixedColor.g, mixedColor.b);
    }

    particleGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    // Create a glow texture for particles
    const spriteMap = new THREE.TextureLoader().load('https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/sprites/spark1.png');

    const particleMaterial = new THREE.PointsMaterial({
      size: 0.8,
      map: spriteMap,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      opacity: 0.8
    });

    const treeSystem = new THREE.Points(particleGeometry, particleMaterial);
    treeGroup.add(treeSystem);

    // 2. Star on Top
    const starGeo = new THREE.OctahedronGeometry(1.5, 0);
    const starMat = new THREE.MeshBasicMaterial({ color: 0xffec8b, wireframe: true });
    const star = new THREE.Mesh(starGeo, starMat);
    star.position.set(0, 16, 0);
    treeGroup.add(star);

    // Add an inner glow light for the star
    const starLight = new THREE.PointLight(0xffec8b, 3, 20);
    starLight.position.set(0, 16, 0);
    treeGroup.add(starLight);

    // --- Animation Loop ---
    const clock = new THREE.Clock();

    const animate = () => {
      const time = clock.getElapsedTime();
      
      // Twinkle effect (scale particles slightly)
      // Note: updating attributes every frame is expensive, so we just rotate group or star here
      star.rotation.y = time * 0.5;
      star.rotation.z = Math.sin(time) * 0.2;

      controls.update();
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };
    animate();

    // Handle Resize
    const handleResize = () => {
      if (!mountRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      mountRef.current?.removeChild(renderer.domElement);
      renderer.dispose();
    };
  }, []);

  // Effect to add new memory ornament when URL changes
  useEffect(() => {
    if (newMemoryUrl && treeGroupRef.current && sceneRef.current) {
      const textureLoader = new THREE.TextureLoader();
      textureLoader.load(newMemoryUrl, (texture) => {
        
        // Create Sprite for the memory
        const material = new THREE.SpriteMaterial({ 
          map: texture, 
          transparent: true 
        });
        const sprite = new THREE.Sprite(material);

        // Random position on the cone surface
        const y = Math.random() * 25; // Height range
        const radius = (30 - y) * 0.4 + 1.0; // Slightly outside the leaves
        const angle = Math.random() * Math.PI * 2;

        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;

        sprite.position.set(x, y - 15, z);
        
        // Scale appropriately
        sprite.scale.set(3, 3, 1);

        treeGroupRef.current?.add(sprite);

        // Add a subtle light behind the memory
        const memoryLight = new THREE.PointLight(0xffffff, 0.5, 5);
        memoryLight.position.set(x, y - 15, z);
        treeGroupRef.current?.add(memoryLight);

        // Notify parent we are done adding
        onMemoryAdded();
      });
    }
  }, [newMemoryUrl, onMemoryAdded]);

  return <div ref={mountRef} className="w-full h-full" />;
};

export default TreeScene;