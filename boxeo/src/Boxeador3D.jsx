import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// Convierte un punto del dibujo 2D a coordenadas 3D (z = lado del cuerpo)
const v = ([x, y], z) => new THREE.Vector3((x - 100) / 50, (222 - y) / 50, z);
const ARRIBA = new THREE.Vector3(0, 1, 0);

function articulaciones(p, abre) {
  const cabeza = v(p.cab, 0), cadera = v(p.cad, 0);
  const cuello = v([p.cab[0] - 5, p.cab[1] + 24], 0);
  return {
    cabeza, cadera, cuello,
    hombroI: v([p.cab[0] - 2, p.cab[1] + 33], -0.36),
    hombroD: v([p.cab[0] - 8, p.cab[1] + 33], 0.36),
    codoI: v(p.ci, abre ? -0.9 : -0.42), punoI: v(p.pi, abre ? -0.1 : -0.2),
    codoD: v(p.cd, 0.45), punoD: v(p.pd, 0.2),
    caderaI: v([p.cad[0] + 4, p.cad[1]], -0.22), caderaD: v([p.cad[0] - 4, p.cad[1]], 0.22),
    rodillaI: v([132, 176], -0.3), pieI: v([134, 216], -0.32),
    rodillaD: v([66, 176], 0.34), pieD: v([54, 216], 0.4),
  };
}

export default function Boxeador3D({ p, abre }) {
  const caja = useRef(null);
  const meta = useRef(null);
  meta.current = articulaciones(p, abre);

  useEffect(() => {
    const escena = new THREE.Scene();
    escena.background = new THREE.Color("#05070a");
    escena.fog = new THREE.Fog("#05070a", 6, 10);
    const camara = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camara.position.set(-2.2, 2.9, -3.6);
    const render = new THREE.WebGLRenderer({ antialias: true });
    render.setSize(520, 520, false);
    render.shadowMap.enabled = true;
    render.toneMapping = THREE.ACESFilmicToneMapping;
    Object.assign(render.domElement.style, { width: "100%", maxWidth: "420px", borderRadius: "10px", touchAction: "none" });
    caja.current.appendChild(render.domElement);

    const controles = new OrbitControls(camara, render.domElement);
    controles.target.set(0.3, 2.3, 0);
    controles.enableZoom = false;
    controles.enablePan = false;
    controles.maxPolarAngle = Math.PI / 2;

    escena.add(new THREE.HemisphereLight("#cfe8ee", "#05070a", 0.9));
    const sol = new THREE.DirectionalLight("#ffffff", 2);
    sol.position.set(2, 6, -3);
    sol.castShadow = true;
    escena.add(sol);
    // Luces de borde, como en un estudio
    for (const [color, x, y, z] of [["#35d0e0", 3, 3, 2.5], ["#ff4455", -3, 2, 2]]) {
      const borde = new THREE.DirectionalLight(color, 3);
      borde.position.set(x, y, z);
      escena.add(borde);
    }

    const material = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.6 });
    const piel = material("#737b80"), rojo = new THREE.MeshPhysicalMaterial({ color: "#d9121f", roughness: 0.25, clearcoat: 1 }), blanco = material("#f6f1e7"),
      negro = material("#20202a"), pelo = piel;
    const poner = (geo, mat, padre = escena) => {
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = true;
      padre.add(m);
      return m;
    };
    const piso = poner(new THREE.CircleGeometry(2.6, 48), material("#0b0e12"));
    piso.rotation.x = -Math.PI / 2;
    piso.receiveShadow = true;
    piso.castShadow = false;

    // Cada hueso es un cilindro con una esfera en cada punta
    const huesos = [
      ["cadera", "cuello", 0.3, 0.42, piel], ["cuello", "cabeza", 0.13, 0.12, piel],
      ["hombroI", "codoI", 0.14, 0.17, piel], ["codoI", "punoI", 0.09, 0.13, piel],
      ["hombroD", "codoD", 0.14, 0.17, piel], ["codoD", "punoD", 0.09, 0.13, piel],
      ["hombroI", "hombroD", 0.19, 0.19, piel],
      ["caderaI", "rodillaI", 0.14, 0.23, negro], ["rodillaI", "pieI", 0.09, 0.14, piel],
      ["caderaD", "rodillaD", 0.14, 0.23, negro], ["rodillaD", "pieD", 0.09, 0.14, piel],
      ["caderaI", "caderaD", 0.24, 0.24, negro],
    ].map(([a, b, rb, ra, mat]) => ({
      a, b,
      tubo: poner(new THREE.CylinderGeometry(rb, ra, 1, 20), mat),
      puntaA: poner(new THREE.SphereGeometry(ra, 20, 16), mat),
      puntaB: poner(new THREE.SphereGeometry(rb, 20, 16), mat),
    }));

    const cabeza = new THREE.Group();
    escena.add(cabeza);
    poner(new THREE.SphereGeometry(0.31, 32, 24), piel, cabeza);
    poner(new THREE.SphereGeometry(0.33, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2.4), pelo, cabeza);
    const guante = () => {
      const g = new THREE.Group();
      escena.add(g);
      poner(new THREE.SphereGeometry(0.23, 32, 24), rojo, g).scale.set(1, 1.2, 0.95);
      poner(new THREE.SphereGeometry(0.1, 16, 12), rojo, g).position.set(0.14, -0.02, 0);
      poner(new THREE.CylinderGeometry(0.13, 0.13, 0.18, 20), blanco, g).position.y = -0.27;
      return g;
    };
    const musculos = [["hombroI", 0.23, 0, 0], ["hombroD", 0.23, 0, 0], ["cuello", 0.24, -0.16, 0.19], ["cuello", 0.24, -0.16, -0.19]].map(
      ([n, radio, dy, dz]) => ({ n, dy, dz, m: poner(new THREE.SphereGeometry(radio, 24, 18), piel) })
    );
    const guantes = [["codoI", "punoI", guante()], ["codoD", "punoD", guante()]];
    const zapatos = ["pieI", "pieD"].map((n) => [n, poner(new THREE.BoxGeometry(0.45, 0.2, 0.24), negro)]);

    const actual = {};
    for (const n in meta.current) actual[n] = meta.current[n].clone();
    const dir = new THREE.Vector3();

    render.setAnimationLoop(() => {
      for (const n in actual) actual[n].lerp(meta.current[n], 0.14);
      for (const h of huesos) {
        const a = actual[h.a], b = actual[h.b];
        dir.subVectors(b, a);
        h.tubo.scale.y = dir.length();
        h.tubo.position.addVectors(a, b).multiplyScalar(0.5);
        h.tubo.quaternion.setFromUnitVectors(ARRIBA, dir.normalize());
        h.puntaA.position.copy(a);
        h.puntaB.position.copy(b);
      }
      for (const { n, dy, dz, m } of musculos) {
        m.position.copy(actual[n]);
        m.position.y += dy;
        m.position.z += dz;
      }
      cabeza.position.copy(actual.cabeza);
      for (const [codo, puno, g] of guantes) {
        g.position.copy(actual[puno]);
        g.quaternion.setFromUnitVectors(ARRIBA, dir.subVectors(actual[puno], actual[codo]).normalize());
      }
      for (const [n, z] of zapatos) z.position.set(actual[n].x + 0.1, actual[n].y, actual[n].z);
      render.render(escena, camara);
    });

    return () => {
      render.setAnimationLoop(null);
      controles.dispose();
      escena.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
      render.dispose();
      render.domElement.remove();
    };
  }, []);

  return (
    <div ref={caja} aria-label="Boxeador en 3D mostrando el movimiento">
      <p><small>Arrastra para girarlo.</small></p>
    </div>
  );
}
