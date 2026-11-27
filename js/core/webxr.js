/* Copyright Nafiuw Ebna Nebir */
/* WebXR VR manager: Enter VR button, controller rays, seated/room-scale modes, teleportation, and fallback messaging. */

import * as THREE from "three";
import { XRControllerModelFactory } from "three/addons/webxr/XRControllerModelFactory.js";
import { loadState, updateSettings } from "./storage.js";

/**
 * Configures WebXR on a Three.js stage with:
 * - Clear "Enter VR" button and unsupported fallback banner
 * - Hand controller ray and grip visualization
 * - Seated (local) and Room-Scale (local-floor) reference spaces
 * - Teleport locomotion onto a floor ring or seated rotation
 */
export async function setupWebXR(stage, uiConfig) {
  const { renderer, scene, camera } = stage;
  const { buttonEl, statusEl, modeSelectEl, onInspectTarget } = uiConfig;

  // Rig group allows smooth teleport or seated offset in WebXR
  const xrRig = new THREE.Group();
  xrRig.name = "XRCameraRig";
  scene.add(xrRig);

  // Teleport marker ring (visible during VR trigger aim)
  const teleportRing = new THREE.Mesh(
    new THREE.RingGeometry(0.18, 0.28, 32),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide })
  );
  teleportRing.rotation.x = -Math.PI / 2;
  teleportRing.visible = false;
  scene.add(teleportRing);

  // Invisible floor plane for teleport raycasting
  const floorPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  floorPlane.rotation.x = -Math.PI / 2;
  floorPlane.position.y = -1.6;
  scene.add(floorPlane);

  // Controller laser geometry
  const rayGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0, -6)
  ]);
  const rayMat = new THREE.LineBasicMaterial({ color: 0x38bdf8 });

  const controllerModelFactory = new XRControllerModelFactory();
  const raycaster = new THREE.Raycaster();
  const tempMatrix = new THREE.Matrix4();

  const controllers = [0, 1].map((index) => {
    const controller = renderer.xr.getController(index);
    const line = new THREE.Line(rayGeo.clone(), rayMat.clone());
    line.name = `ControllerRay_${index}`;
    controller.add(line);
    xrRig.add(controller);

    const grip = renderer.xr.getControllerGrip(index);
    grip.add(controllerModelFactory.createControllerModel(grip));
    xrRig.add(grip);

    controller.addEventListener("selectstart", () => {
      tempMatrix.identity().extractRotation(controller.matrixWorld);
      raycaster.ray.origin.setFromMatrixPosition(controller.matrixWorld);
      raycaster.ray.direction.set(0, 0, -1).applyMatrix4(tempMatrix);

      const floorHits = raycaster.intersectObject(floorPlane);
      if (floorHits.length > 0) {
        const pt = floorHits[0].point;
        if (loadState().settings.vrReferenceSpace === "local-floor") {
          xrRig.position.set(pt.x, 0, pt.z);
        } else {
          xrRig.rotation.y += Math.PI / 6;
        }
        teleportRing.position.set(pt.x, -1.58, pt.z);
        teleportRing.visible = true;
      } else if (onInspectTarget) {
        onInspectTarget();
      }
    });

    controller.addEventListener("selectend", () => {
      teleportRing.visible = false;
    });

    return controller;
  });

  if (modeSelectEl) {
    modeSelectEl.value = loadState().settings.vrReferenceSpace || "local-floor";
    modeSelectEl.addEventListener("change", () => {
      updateSettings({ vrReferenceSpace: modeSelectEl.value });
      if (statusEl) {
        statusEl.textContent =
          modeSelectEl.value === "local-floor"
            ? "VR locomotion mode set to Room-Scale with trigger teleport."
            : "VR locomotion mode set to Seated with comfort snap-turn.";
      }
    });
  }

  let currentSession = null;

  if (!("xr" in navigator)) {
    if (buttonEl) {
      buttonEl.disabled = true;
      buttonEl.textContent = "VR Unavailable on This Browser";
    }
    if (statusEl) {
      statusEl.textContent =
        "WebXR is not supported in this browser. Desktop mouse, touch drag, and keyboard arrow controls are active as a full fallback.";
    }
    return { supported: false, xrRig, controllers };
  }

  let isSupported = false;
  try {
    isSupported = await navigator.xr.isSessionSupported("immersive-vr");
  } catch (err) {
    isSupported = false;
  }

  if (!isSupported) {
    if (buttonEl) {
      buttonEl.disabled = true;
      buttonEl.textContent = "VR Headset Not Detected";
    }
    if (statusEl) {
      statusEl.textContent =
        "No WebXR headset detected. You can still inspect every 3D layer with mouse, touch, or keyboard navigation.";
    }
    return { supported: false, xrRig, controllers };
  }

  if (buttonEl) {
    buttonEl.disabled = false;
    buttonEl.textContent = "Enter VR";
    buttonEl.addEventListener("click", async () => {
      if (currentSession) {
        await currentSession.end();
        return;
      }
      const refSpace = loadState().settings.vrReferenceSpace || "local-floor";
      try {
        const session = await navigator.xr.requestSession("immersive-vr", {
          optionalFeatures: ["local-floor", "bounded-floor", "hand-tracking"]
        });
        renderer.xr.setReferenceSpaceType(refSpace);
        await renderer.xr.setSession(session);
        xrRig.add(camera);
        currentSession = session;
        buttonEl.textContent = "Exit VR";
        if (statusEl) {
          statusEl.textContent = `WebXR session active (${refSpace}). Use controller trigger to teleport or inspect layers.`;
        }
        session.addEventListener("end", () => {
          currentSession = null;
          scene.add(camera);
          buttonEl.textContent = "Enter VR";
          if (statusEl) {
            statusEl.textContent = "Exited VR session. Desktop controls restored.";
          }
        });
      } catch (err) {
        if (statusEl) {
          statusEl.textContent = "Could not start WebXR session. Desktop controls remain active.";
        }
        console.warn("WebXR session start failed:", err);
      }
    });
  }

  if (statusEl) {
    statusEl.textContent =
      "WebXR is ready on this device. Select Room-Scale or Seated mode, then click Enter VR.";
  }

  return { supported: true, xrRig, controllers };
}
