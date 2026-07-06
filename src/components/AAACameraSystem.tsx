'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export type CameraPreset = 
  | 'Rear Hero' | 'Front Hero' | 'Side Profile' | 'Top View' 
  | 'Hood' | 'Roof' | 'Driver' | 'Passenger' | 'Dashboard' 
  | 'Wheel' | 'Drone' | 'Chase' | 'Bumper' | 'Exhaust' | 'Cinematic Orbit' | 'Free';

export type DriveSequenceState = 'configurator' | 'entering_drive' | 'driving' | 'photo_mode';

interface AAACameraProps {
  carGroupRef: React.RefObject<THREE.Group>;
  carSpeedRef: React.RefObject<number>;
  preset: CameraPreset;
  driveState: DriveSequenceState;
  car?: any;
  onSequenceComplete?: () => void;
}

export default function AAACameraSystem({ carGroupRef, carSpeedRef, preset, driveState, car, onSequenceComplete }: AAACameraProps) {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3());
  const lookAtPos = useRef(new THREE.Vector3());
  const currentLookAt = useRef(new THREE.Vector3());
  const idealFOV = useRef(45);
  
  // Sequence timer for the 10-15s "Enter Drive" sequence
  const sequenceTimer = useRef(0);
  const sequenceStep = useRef(0);

  // Bounding box dimensions (calculated once when car loads)
  const dims = useRef({ length: 5, width: 2, height: 1.5, center: new THREE.Vector3(0, 0.75, 0) });
  const initializedDims = useRef(false);

  // Helper for spherical coordinates
  const spherical = new THREE.Spherical();

  // Inertia and physics states
  const previousSpeed = useRef(0);
  const cameraShake = useRef(new THREE.Vector3());

  useFrame((state, delta) => {
    if (!carGroupRef.current) return;
    
    // 1. Calculate Bounding Box if not done
    if (!initializedDims.current) {
      const box = new THREE.Box3().setFromObject(carGroupRef.current);
      if (box.isEmpty()) return; // Wait until model is fully loaded

      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      
      dims.current = { length: size.z, width: size.x, height: size.y, center };
      initializedDims.current = true;
    }

    const group = carGroupRef.current;
    const speed = carSpeedRef.current || 0;
    const accel = (speed - previousSpeed.current) / delta;
    previousSpeed.current = speed;

    const carWorldPos = group.position.clone();
    const carMatrix = group.matrixWorld;

    // Reset base FOV
    idealFOV.current = 45;

    // --------------------------------------------------------
    // STATE MACHINE: CONFIGURATOR
    // --------------------------------------------------------
    if (driveState === 'configurator' || driveState === 'photo_mode') {
      if (preset === 'Free') return; // Let OrbitControls take over

      lookAtPos.current.copy(carWorldPos).add(new THREE.Vector3(0, dims.current.height / 2, 0));

      const d = dims.current;
      switch (preset) {
        case 'Rear Hero':
          // Rear Left 3/4
          targetPos.current.set(d.width * 1.5, 1.6, d.length * 1.5).applyMatrix4(carMatrix);
          break;
        case 'Front Hero':
          // Front Right 3/4
          targetPos.current.set(-d.width * 1.5, 1.5, -d.length * 1.5).applyMatrix4(carMatrix);
          idealFOV.current = 50; // 50mm lens feel
          break;
        case 'Side Profile':
          targetPos.current.set(-6, 1.3, 0).applyMatrix4(carMatrix);
          break;
        case 'Top View':
          targetPos.current.set(0, 7, 0).applyMatrix4(carMatrix);
          break;
        case 'Wheel':
          targetPos.current.set(-d.width / 2 - 1.5, d.height / 4, d.length / 2 - 0.5).applyMatrix4(carMatrix);
          lookAtPos.current.set(-d.width / 2, d.height / 4, d.length / 2 - 0.5).applyMatrix4(carMatrix);
          break;
        case 'Cinematic Orbit':
          spherical.set(6, Math.PI / 2.5, state.clock.elapsedTime * 0.2); // Constant orbit speed
          targetPos.current.setFromSpherical(spherical).add(carWorldPos);
          targetPos.current.y = 1.7; // Height 1.7m
          break;
        default:
          // Default to Rear Hero
          targetPos.current.set(d.width * 1.5, 1.6, d.length * 1.5).applyMatrix4(carMatrix);
      }
    }

    // --------------------------------------------------------
    // STATE MACHINE: ENTERING DRIVE SEQUENCE (Cinematic Transition)
    // --------------------------------------------------------
    else if (driveState === 'entering_drive') {
      sequenceTimer.current += delta;
      const t = sequenceTimer.current;
      const d = dims.current;

      // The sequence is simulated via camera movements (illusion of entering car)
      if (t < 2) {
        // Step 1: Zoom to driver door (0-2s)
        targetPos.current.set(-d.width / 2 - 1, 1.4, 0).applyMatrix4(carMatrix);
        lookAtPos.current.copy(carWorldPos).add(new THREE.Vector3(-d.width / 2, 1.4, 0));
        idealFOV.current = 40;
      } else if (t < 4) {
        // Step 2: "Open Door" & Enter Cabin (2-4s)
        targetPos.current.set(-d.width / 4, 1.2, 0).applyMatrix4(carMatrix);
        lookAtPos.current.set(0, 1.2, -1).applyMatrix4(carMatrix); // Look at steering wheel
        idealFOV.current = 75; // True first person
      } else if (t < 6) {
        // Step 3: Seat adjustment (Head bob) (4-6s)
        targetPos.current.set(-d.width / 4, 1.15 + Math.sin(t * 10) * 0.02, 0).applyMatrix4(carMatrix);
      } else if (t < 9) {
        // Step 4: Look at Dashboard / Engine Start (6-9s)
        targetPos.current.set(-d.width / 4, 1.1, -0.2).applyMatrix4(carMatrix);
        lookAtPos.current.set(-d.width / 4, 1.0, -1).applyMatrix4(carMatrix); // Look closely at cluster
        
        if (t > 7) {
          // Engine rumble camera shake
          cameraShake.current.set(
            (Math.random() - 0.5) * 0.02,
            (Math.random() - 0.5) * 0.02,
            0
          );
        }
      } else if (t < 11) {
        // Step 5: Settle into Driver View, ready to drive (9-11s)
        targetPos.current.set(-d.width / 4, 1.25, 0).applyMatrix4(carMatrix);
        lookAtPos.current.set(-d.width / 4, 1.25, -5).applyMatrix4(carMatrix); // Look forward
      } else {
        // Sequence Complete
        if (onSequenceComplete) onSequenceComplete();
      }
    }

    // --------------------------------------------------------
    // STATE MACHINE: DRIVING
    // --------------------------------------------------------
    else if (driveState === 'driving') {
      const d = dims.current;
      
      // Speed-based FOV (60km/h -> 70deg, 200km/h -> 95deg)
      // Speed is in m/s (1 m/s = 3.6 km/h)
      const kmh = Math.abs(speed * 3.6);
      let targetFOV = 45;

      switch (preset) {
        case 'Chase': {
          // Distance 6m, Height 2m. Spring movement depending on accel.
          const leanY = accel * 0.05; // Lean back when accelerating
          
          if (car && car.chaseCameraOffset && car.chaseLookAt) {
            targetPos.current.set(car.chaseCameraOffset[0], car.chaseCameraOffset[1] - leanY, car.chaseCameraOffset[2]).applyMatrix4(carMatrix);
            lookAtPos.current.set(car.chaseLookAt[0], car.chaseLookAt[1], car.chaseLookAt[2]).applyMatrix4(carMatrix);
          } else {
            targetPos.current.set(0, 2 - leanY, d.length / 2 + 5).applyMatrix4(carMatrix);
            lookAtPos.current.set(0, 0.8, -5).applyMatrix4(carMatrix); // Look ahead
          }
          
          targetFOV = 45 + (kmh / 200) * (95 - 45);
          break;
        }
        case 'Drone':
          // Height 15m, follows smoothly
          targetPos.current.set(0, 15, d.length / 2 + 8).applyMatrix4(carMatrix);
          lookAtPos.current.copy(carWorldPos);
          targetFOV = 60;
          break;
        case 'Bumper':
          targetPos.current.set(0, 0.3, -d.length / 2).applyMatrix4(carMatrix);
          lookAtPos.current.set(0, 0.3, -10).applyMatrix4(carMatrix);
          targetFOV = 70 + (kmh / 200) * 30; // Aggressive speed warp
          break;
        case 'Hood':
          targetPos.current.set(0, d.height, -d.length / 4).applyMatrix4(carMatrix);
          lookAtPos.current.set(0, d.height, -10).applyMatrix4(carMatrix);
          targetFOV = 60 + (kmh / 200) * 20;
          break;
        case 'Roof':
          targetPos.current.set(0, d.height + 0.2, 0).applyMatrix4(carMatrix);
          lookAtPos.current.set(0, d.height + 0.2, -10).applyMatrix4(carMatrix);
          targetFOV = 65 + (kmh / 200) * 25;
          break;
        case 'Exhaust':
          targetPos.current.set(0, 0.4, d.length / 2 + 1.5).applyMatrix4(carMatrix);
          lookAtPos.current.set(0, 0.4, 0).applyMatrix4(carMatrix);
          targetFOV = 50;
          break;
        case 'Driver':
          targetPos.current.set(-d.width / 4, 1.25, 0).applyMatrix4(carMatrix);
          lookAtPos.current.set(-d.width / 4, 1.25, -10).applyMatrix4(carMatrix);
          targetFOV = 75;
          break;
        case 'Passenger':
          targetPos.current.set(d.width / 4, 1.25, 0).applyMatrix4(carMatrix);
          lookAtPos.current.set(-d.width / 8, 1.25, -10).applyMatrix4(carMatrix); // Look slightly toward driver
          targetFOV = 75;
          break;
        case 'Dashboard':
          targetPos.current.set(-d.width / 4, 1.1, -0.2).applyMatrix4(carMatrix);
          lookAtPos.current.set(-d.width / 4, 1.0, -1).applyMatrix4(carMatrix);
          targetFOV = 50;
          break;
        default:
          // Fallback to chase
          targetPos.current.set(0, 2, d.length / 2 + 5).applyMatrix4(carMatrix);
          lookAtPos.current.set(0, 0.8, -5).applyMatrix4(carMatrix);
          targetFOV = 45 + (kmh / 200) * 50;
      }

      idealFOV.current = Math.min(Math.max(targetFOV, 45), 110); // Clamp FOV

      // Road bump / vibration physics
      if (kmh > 0 && preset !== 'Drone') {
        const vibrationFreq = kmh * 0.5;
        const vibrationAmp = (kmh / 200) * 0.01;
        cameraShake.current.set(
          Math.sin(state.clock.elapsedTime * vibrationFreq) * vibrationAmp,
          Math.cos(state.clock.elapsedTime * vibrationFreq * 1.3) * vibrationAmp,
          0
        );
      } else {
        cameraShake.current.set(0, 0, 0);
      }
    }

    // --------------------------------------------------------
    // APPLY CAMERA PHYSICS (SMOOTH INTERPOLATION)
    // --------------------------------------------------------
    if (preset !== 'Free' || driveState === 'entering_drive') {
      // Use spring physics (lerp) for smooth movement
      const lerpSpeed = driveState === 'driving' ? 0.2 : 0.03; // Faster response when driving
      
      camera.position.lerp(targetPos.current, lerpSpeed);
      camera.position.add(cameraShake.current); // Apply high-freq shake after lerp

      // Smooth look-at
      currentLookAt.current.lerp(lookAtPos.current, lerpSpeed);
      camera.lookAt(currentLookAt.current);

      // Smooth FOV
      const cam = camera as THREE.PerspectiveCamera;
      cam.fov = THREE.MathUtils.lerp(cam.fov, idealFOV.current, 0.1);
      cam.updateProjectionMatrix();
    }
  });

  // Reset sequence timer when state changes
  useEffect(() => {
    if (driveState === 'entering_drive') {
      sequenceTimer.current = 0;
      sequenceStep.current = 0;
    }
  }, [driveState]);

  return null;
}
