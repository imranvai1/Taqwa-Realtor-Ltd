import * as THREE from 'three';
import type { ArchitecturalModelId } from '../../types/domain';

export interface ArchitecturalMaterials {
  travertine: THREE.MeshStandardMaterial;
  limestone: THREE.MeshStandardMaterial;
  champagneGold: THREE.MeshStandardMaterial;
  bronzeMetal: THREE.MeshStandardMaterial;
  architecturalGlass: THREE.MeshPhysicalMaterial;
  waterPool: THREE.MeshPhysicalMaterial;
  warmInteriorGlow: THREE.MeshStandardMaterial;
  darkSlate: THREE.MeshStandardMaterial;
  foliage: THREE.MeshStandardMaterial;
  trunk: THREE.MeshStandardMaterial;
  dispose: () => void;
}

function createTravertineTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  ctx.fillStyle = '#EAE2D2';
  ctx.fillRect(0, 0, size, size);

  // Subtle sedimentary travertine strata
  for (let y = 0; y < size; y += 4) {
    const shade = 224 + Math.round(Math.sin(y * 0.25) * 8);
    ctx.fillStyle = `rgb(${shade}, ${shade - 7}, ${shade - 18})`;
    ctx.fillRect(0, y, size, 3);
  }
  // Fine architectural ashlar block joints
  ctx.strokeStyle = 'rgba(184, 149, 82, 0.22)';
  ctx.lineWidth = 1;
  for (let y = 0; y < size; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
    const offset = (y / 32) % 2 === 0 ? 0 : 32;
    for (let x = offset; x < size; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 32);
      ctx.stroke();
    }
  }

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#888888';
  bCtx.fillRect(0, 0, size, size);
  bCtx.strokeStyle = '#505050';
  bCtx.lineWidth = 1.5;
  for (let y = 0; y < size; y += 32) {
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(size, y);
    bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 2);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 2);

  return { map, bumpMap };
}

export function createArchitecturalMaterials(
  maxAnisotropy: number,
  isSoftwareGl: boolean
): ArchitecturalMaterials {
  const { map, bumpMap } = createTravertineTextures();
  map.anisotropy = maxAnisotropy;
  bumpMap.anisotropy = maxAnisotropy;

  const travertine = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map,
    bumpMap,
    bumpScale: 0.025,
    roughness: 0.72,
    metalness: 0.04,
  });

  const limestone = new THREE.MeshStandardMaterial({
    color: 0xf4efe6,
    roughness: 0.82,
    metalness: 0.02,
  });

  const champagneGold = new THREE.MeshStandardMaterial({
    color: 0xd6b56d,
    roughness: 0.22,
    metalness: 0.9,
  });

  const bronzeMetal = new THREE.MeshStandardMaterial({
    color: 0x3b342b,
    roughness: 0.34,
    metalness: 0.82,
  });

  const architecturalGlass = new THREE.MeshPhysicalMaterial({
    color: 0xcfe2eb,
    roughness: 0.08,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    transparent: true,
    opacity: isSoftwareGl ? 0.56 : 0.48,
    transmission: isSoftwareGl ? 0 : 0.42,
    ior: 1.52,
  });

  const waterPool = new THREE.MeshPhysicalMaterial({
    color: 0x5c8b96,
    roughness: 0.06,
    metalness: 0.12,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.86,
  });

  const warmInteriorGlow = new THREE.MeshStandardMaterial({
    color: 0xfff0d4,
    emissive: 0xd6a656,
    emissiveIntensity: 0.85,
    roughness: 0.6,
  });

  const darkSlate = new THREE.MeshStandardMaterial({
    color: 0x2a2926,
    roughness: 0.65,
    metalness: 0.12,
  });

  const foliage = new THREE.MeshStandardMaterial({
    color: 0x526b4b,
    roughness: 0.88,
    metalness: 0.0,
  });

  const trunk = new THREE.MeshStandardMaterial({
    color: 0x625142,
    roughness: 0.92,
    metalness: 0.0,
  });

  return {
    travertine,
    limestone,
    champagneGold,
    bronzeMetal,
    architecturalGlass,
    waterPool,
    warmInteriorGlow,
    darkSlate,
    foliage,
    trunk,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      travertine.dispose();
      limestone.dispose();
      champagneGold.dispose();
      bronzeMetal.dispose();
      architecturalGlass.dispose();
      waterPool.dispose();
      warmInteriorGlow.dispose();
      darkSlate.dispose();
      foliage.dispose();
      trunk.dispose();
    },
  };
}

function addCypressTree(
  group: THREE.Group,
  mats: ArchitecturalMaterials,
  x: number,
  y: number,
  z: number,
  scale = 1
) {
  const tree = new THREE.Group();
  tree.position.set(x, y, z);

  const trunkMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08 * scale, 0.12 * scale, 0.75 * scale, 8),
    mats.trunk
  );
  trunkMesh.position.y = 0.375 * scale;
  trunkMesh.castShadow = true;
  tree.add(trunkMesh);

  const lowerCanopy = new THREE.Mesh(
    new THREE.ConeGeometry(0.42 * scale, 1.45 * scale, 10),
    mats.foliage
  );
  lowerCanopy.position.y = 1.25 * scale;
  lowerCanopy.castShadow = true;
  tree.add(lowerCanopy);

  const upperCanopy = new THREE.Mesh(
    new THREE.ConeGeometry(0.28 * scale, 1.15 * scale, 10),
    mats.foliage
  );
  upperCanopy.position.y = 1.85 * scale;
  upperCanopy.castShadow = true;
  tree.add(upperCanopy);

  group.add(tree);
}

function createWindowBay(
  mats: ArchitecturalMaterials,
  w: number,
  h: number,
  d: number,
  mullions = 3
): THREE.Group {
  const bay = new THREE.Group();

  const interior = new THREE.Mesh(
    new THREE.BoxGeometry(w - 0.12, h - 0.12, d - 0.25),
    mats.warmInteriorGlow
  );
  bay.add(interior);

  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    mats.architecturalGlass
  );
  bay.add(glass);

  // Top & bottom champagne-bronze frames
  const topFrame = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.08, 0.08, d + 0.08),
    mats.bronzeMetal
  );
  topFrame.position.y = h / 2;
  bay.add(topFrame);

  const botFrame = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.08, 0.08, d + 0.08),
    mats.bronzeMetal
  );
  botFrame.position.y = -h / 2;
  bay.add(botFrame);

  for (let i = 0; i <= mullions; i++) {
    const xPos = -w / 2 + (w / mullions) * i;
    const mullion = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, h, d + 0.07),
      i === 0 || i === mullions ? mats.champagneGold : mats.bronzeMetal
    );
    mullion.position.x = xPos;
    bay.add(mullion);
  }

  return bay;
}

export function buildArchitecturalBuilding(
  modelId: ArchitecturalModelId,
  mats: ArchitecturalMaterials
): THREE.Group {
  const root = new THREE.Group();

  // Shared landscaped limestone ground plinth (centered at origin, bottom at y = 0)
  const lawnPlinth = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.24, 13),
    mats.limestone
  );
  lawnPlinth.position.y = 0.12;
  lawnPlinth.receiveShadow = true;
  root.add(lawnPlinth);

  const goldPerimeter = new THREE.Mesh(
    new THREE.BoxGeometry(16.1, 0.06, 13.1),
    mats.champagneGold
  );
  goldPerimeter.position.y = 0.21;
  root.add(goldPerimeter);

  if (modelId === 'villa') {
    // 1. Stone Terrace & Infinity Pool
    const terrace = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.28, 8.6), mats.travertine);
    terrace.position.set(0, 0.38, 0.2);
    terrace.receiveShadow = true;
    root.add(terrace);

    const poolBasin = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.08, 2.8), mats.waterPool);
    poolBasin.position.set(-1.9, 0.54, 2.5);
    root.add(poolBasin);

    // 2. Ground Floor East & West Limestone Wings
    const mainWing = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.5, 4.2), mats.travertine);
    mainWing.position.set(1.6, 1.75, -1.4);
    mainWing.castShadow = true;
    mainWing.receiveShadow = true;
    root.add(mainWing);

    const westPavilion = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.35, 3.8), mats.travertine);
    westPavilion.position.set(-3.9, 1.67, -1.1);
    westPavilion.castShadow = true;
    root.add(westPavilion);

    // 3. Glass Bridge & Panoramic Windows
    const groundGlass = createWindowBay(mats, 5.2, 2.1, 0.25, 4);
    groundGlass.position.set(1.5, 1.65, 0.72);
    root.add(groundGlass);

    const westGlass = createWindowBay(mats, 2.8, 1.9, 0.25, 2);
    westGlass.position.set(-3.9, 1.58, 0.82);
    root.add(westGlass);

    // 4. Cantilevered Upper Villa Suite + Champagne Cornice
    const upperSlab = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.26, 5.2), mats.limestone);
    upperSlab.position.set(1.1, 3.05, -0.9);
    upperSlab.castShadow = true;
    root.add(upperSlab);

    const upperVolume = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.35, 4.1), mats.travertine);
    upperVolume.position.set(1.4, 4.35, -1.3);
    upperVolume.castShadow = true;
    root.add(upperVolume);

    const upperGlass = createWindowBay(mats, 5.1, 1.95, 0.25, 4);
    upperGlass.position.set(1.4, 4.28, 0.76);
    root.add(upperGlass);

    // 5. Glass Balcony Balustrade + Champagne Cap
    const balconyGlass = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.55, 0.08), mats.architecturalGlass);
    balconyGlass.position.set(1.1, 3.45, 1.62);
    root.add(balconyGlass);

    const roofParapet = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.18, 4.6), mats.champagneGold);
    roofParapet.position.set(1.4, 5.62, -1.2);
    roofParapet.castShadow = true;
    root.add(roofParapet);

    // 6. Sculptural Landscape Trees
    addCypressTree(root, mats, -6.4, 0.24, 2.8, 1.25);
    addCypressTree(root, mats, -6.1, 0.24, -3.5, 1.4);
    addCypressTree(root, mats, 6.2, 0.24, 2.5, 1.15);
    addCypressTree(root, mats, 6.4, 0.24, -3.2, 1.35);
  } else if (modelId === 'penthouse') {
    // Luxury Contemporary Residential Tower with Stepped Sky Terraces
    const podium = new THREE.Mesh(new THREE.BoxGeometry(8.8, 1.1, 7.2), mats.travertine);
    podium.position.set(0, 0.78, 0);
    podium.castShadow = true;
    root.add(podium);

    const floors = 5;
    for (let f = 0; f < floors; f++) {
      const shrink = f >= 3 ? 0.82 : 1;
      const w = 6.4 * shrink;
      const d = 5.0 * shrink;
      const yBase = 1.35 + f * 1.15;

      const slab = new THREE.Mesh(new THREE.BoxGeometry(w + 0.7, 0.16, d + 0.7), mats.limestone);
      slab.position.set(0, yBase, 0);
      slab.castShadow = true;
      root.add(slab);

      const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.74, 0.05, d + 0.74), mats.champagneGold);
      goldTrim.position.set(0, yBase + 0.08, 0);
      root.add(goldTrim);

      const core = new THREE.Mesh(new THREE.BoxGeometry(w - 0.5, 0.98, d - 0.5), mats.travertine);
      core.position.set(0, yBase + 0.57, 0);
      core.castShadow = true;
      root.add(core);

      const frontWin = createWindowBay(mats, w - 0.2, 0.92, 0.18, 4);
      frontWin.position.set(0, yBase + 0.57, d / 2 - 0.05);
      root.add(frontWin);

      const rail = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.36, 0.06), mats.architecturalGlass);
      rail.position.set(0, yBase + 0.26, (d + 0.62) / 2);
      root.add(rail);
    }

    // Crown Penthouse Pergola
    const crown = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.2, 4.4), mats.bronzeMetal);
    crown.position.set(0, 7.22, 0);
    root.add(crown);

    addCypressTree(root, mats, -5.8, 0.24, 3.1, 1.2);
    addCypressTree(root, mats, 5.8, 0.24, 3.1, 1.2);
  } else if (modelId === 'commercial') {
    // Flagship Commercial Pavilion with Limestone Colonnade
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.22, 9.2), mats.travertine);
    plaza.position.set(0, 0.35, 0);
    plaza.receiveShadow = true;
    root.add(plaza);

    const towerBody = new THREE.Mesh(new THREE.BoxGeometry(8.4, 4.6, 5.4), mats.travertine);
    towerBody.position.set(0, 2.75, -0.8);
    towerBody.castShadow = true;
    root.add(towerBody);

    const curtainWall = createWindowBay(mats, 7.6, 3.8, 0.25, 6);
    curtainWall.position.set(0, 2.85, 1.92);
    root.add(curtainWall);

    // Colonnade Pillars
    for (let i = -3; i <= 3; i++) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.38, 4.6, 0.38), mats.limestone);
      col.position.set(i * 1.35, 2.75, 2.85);
      col.castShadow = true;
      root.add(col);
    }

    const colonnadeBeam = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.42, 1.4), mats.travertine);
    colonnadeBeam.position.set(0, 5.15, 2.35);
    colonnadeBeam.castShadow = true;
    root.add(colonnadeBeam);

    const cornice = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.12, 6.8), mats.champagneGold);
    cornice.position.set(0, 5.42, 0.1);
    root.add(cornice);

    addCypressTree(root, mats, -6.1, 0.24, 3.2, 1.3);
    addCypressTree(root, mats, 6.1, 0.24, 3.2, 1.3);
  } else {
    // Modern Residence with Slatted Timber Louvers & Reflecting Pool
    const deck = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.26, 8.2), mats.travertine);
    deck.position.set(0, 0.37, 0);
    deck.receiveShadow = true;
    root.add(deck);

    const mirrorPool = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.08, 3.0), mats.waterPool);
    mirrorPool.position.set(-2.3, 0.52, 2.1);
    root.add(mirrorPool);

    const lowerBlock = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.4, 4.4), mats.limestone);
    lowerBlock.position.set(1.1, 1.7, -1.1);
    lowerBlock.castShadow = true;
    root.add(lowerBlock);

    const lowerGlass = createWindowBay(mats, 4.4, 2.0, 0.22, 3);
    lowerGlass.position.set(1.1, 1.6, 1.12);
    root.add(lowerGlass);

    const upperCantilever = new THREE.Mesh(new THREE.BoxGeometry(8.2, 2.2, 4.2), mats.travertine);
    upperCantilever.position.set(0.2, 3.95, -0.8);
    upperCantilever.castShadow = true;
    root.add(upperCantilever);

    const upperGlass = createWindowBay(mats, 5.6, 1.7, 0.22, 4);
    upperGlass.position.set(0.2, 3.9, 1.32);
    root.add(upperGlass);

    // Cedar / Bronze Vertical Architectural Fins
    for (let i = 0; i < 7; i++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.2, 0.32), mats.champagneGold);
      fin.position.set(-3.6 + i * 0.26, 3.95, 1.35);
      root.add(fin);
    }

    addCypressTree(root, mats, -5.7, 0.24, -2.2, 1.35);
    addCypressTree(root, mats, 5.9, 0.24, 2.4, 1.15);
  }

  return root;
}
