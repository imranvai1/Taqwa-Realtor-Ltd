export type ClassicalPatternId =
  | 'classical-arch-crown'
  | 'classical-corner-scroll'
  | 'classical-diamond-medallion'
  | 'classical-concentric-crest'
  | 'classical-ribbon-divider'
  | 'classical-filigree-lattice'
  | 'classical-pillar-brackets'
  | 'classical-imperial-border';

export type BotanicalPatternId =
  | 'botanical-vine-corner'
  | 'botanical-olive-spray'
  | 'botanical-circular-wreath'
  | 'botanical-petal-garland'
  | 'botanical-stem-flourish'
  | 'botanical-leaf-divider'
  | 'botanical-bloom-frame'
  | 'botanical-iris-crest'
  | 'botanical-floral-bouquet'
  | 'botanical-lotus-wing';

export type CornerReferencePatternId =
  | 'ref-stepped-lotus'
  | 'ref-calligraphic-wing'
  | 'ref-vine-spirals'
  | 'ref-minimal-lotus-scroll'
  | 'ref-blossom-flame'
  | 'ref-pearl-spiral'
  | 'ref-lotus-bud-spray'
  | 'ref-rosette-vine';

export type OrnamentPatternId =
  | ClassicalPatternId
  | BotanicalPatternId
  | CornerReferencePatternId;
export type OrnamentTone = 'black' | 'gold';

export interface StrokeSpec {
  d: string;
  dashLen: number;
  width?: number;
  color?: 'champagne' | 'antique' | 'metallic';
  delayMs?: number;
}

export interface FillSpec {
  d: string;
  color?: 'champagne' | 'antique' | 'metallic';
  opacity?: number;
  delayMs?: number;
}

export interface OrnamentPatternDef {
  id: OrnamentPatternId;
  viewBox: string;
  strokes: StrokeSpec[];
  fills?: FillSpec[];
}

export const GOLD_COLORS = {
  champagne: '#D6B56D',
  antique: '#B89552',
  metallic: '#E6CF9B',
} as const;

export const BLACK_COLORS = {
  champagne: '#1C1C1C',
  antique: '#111111',
  metallic: '#3F3C37',
} as const;

export function getOrnamentPalette(tone: OrnamentTone) {
  return tone === 'gold' ? GOLD_COLORS : BLACK_COLORS;
}

// 18 intricate botanical & classical scrollwork patterns featuring lotus crests,
// acanthus leaves, floral blossoms, C-scrolls, and beaded pearl trails.
export const ORNAMENT_PATTERNS: Record<OrnamentPatternId, OrnamentPatternDef> = {
  // 1. Classical Arch Crown (Symmetrical floral acanthus crest with curling plumes)
  'classical-arch-crown': {
    id: 'classical-arch-crown',
    viewBox: '0 0 280 84',
    strokes: [
      { d: 'M140 52 C118 52, 102 36, 82 36 C64 36, 54 52, 34 50 C18 48, 12 34, 22 26 C30 20, 38 28, 32 34', dashLen: 210, width: 1.5, color: 'champagne', delayMs: 0 },
      { d: 'M140 52 C162 52, 178 36, 198 36 C216 36, 226 52, 246 50 C262 48, 268 34, 258 26 C250 20, 242 28, 248 34', dashLen: 210, width: 1.5, color: 'champagne', delayMs: 0 },
      { d: 'M132 58 C114 66, 94 64, 78 52 C66 44, 52 50, 44 60', dashLen: 140, width: 1.15, color: 'metallic', delayMs: 65 },
      { d: 'M148 58 C166 66, 186 64, 202 52 C214 44, 228 50, 236 60', dashLen: 140, width: 1.15, color: 'metallic', delayMs: 65 },
    ],
    fills: [
      // Central Lotus Crown Petals
      { d: 'M140 12 C146 26, 148 38, 140 50 C132 38, 134 26, 140 12 Z', color: 'antique', opacity: 0.92, delayMs: 70 },
      { d: 'M137 46 C125 34, 118 24, 122 18 C129 22, 136 33, 137 46 Z', color: 'champagne', opacity: 0.88, delayMs: 100 },
      { d: 'M143 46 C155 34, 162 24, 158 18 C151 22, 144 33, 143 46 Z', color: 'champagne', opacity: 0.88, delayMs: 100 },
      // Flanking sweeping acanthus plumes
      { d: 'M122 44 C105 34, 94 24, 96 18 C105 22, 117 34, 122 44 Z', color: 'metallic', opacity: 0.85, delayMs: 130 },
      { d: 'M158 44 C175 34, 186 24, 184 18 C175 22, 163 34, 158 44 Z', color: 'metallic', opacity: 0.85, delayMs: 130 },
      // Outer scrolled leaf tips & pearl beads
      { d: 'M80 36 C72 26, 60 22, 54 27 C62 31, 70 36, 80 36 Z', color: 'champagne', opacity: 0.88, delayMs: 155 },
      { d: 'M200 36 C208 26, 220 22, 226 27 C218 31, 210 36, 200 36 Z', color: 'champagne', opacity: 0.88, delayMs: 155 },
      { d: 'M140 57 A3.2 3.2 0 1 1 139.9 57 Z', color: 'antique', opacity: 0.95, delayMs: 170 },
      { d: 'M106 60 A2.2 2.2 0 1 1 105.9 60 Z', color: 'champagne', opacity: 0.85, delayMs: 185 },
      { d: 'M174 60 A2.2 2.2 0 1 1 173.9 60 Z', color: 'champagne', opacity: 0.85, delayMs: 185 },
    ],
  },

  // 2. Classical Corner Scroll (Rich calligraphic C-scroll with acanthus leaves & blossom)
  'classical-corner-scroll': {
    id: 'classical-corner-scroll',
    viewBox: '0 0 120 120',
    strokes: [
      { d: 'M10 10 C10 42, 16 74, 12 104', dashLen: 110, width: 1.4, color: 'antique', delayMs: 0 },
      { d: 'M10 10 C42 10, 74 16, 104 12', dashLen: 110, width: 1.4, color: 'antique', delayMs: 0 },
      { d: 'M12 12 C28 24, 42 42, 34 56 C28 65, 18 60, 22 50 C25 43, 34 44, 34 50', dashLen: 145, width: 1.35, color: 'champagne', delayMs: 55 },
      { d: 'M12 12 C24 28, 42 42, 56 34 C65 28, 60 18, 50 22 C43 25, 44 34, 50 34', dashLen: 145, width: 1.35, color: 'champagne', delayMs: 55 },
    ],
    fills: [
      // Corner Leaf Plumes
      { d: 'M14 28 C26 24, 34 16, 30 10 C22 14, 16 20, 14 28 Z', color: 'antique', opacity: 0.9, delayMs: 100 },
      { d: 'M28 14 C24 26, 16 34, 10 30 C14 22, 20 16, 28 14 Z', color: 'antique', opacity: 0.9, delayMs: 100 },
      { d: 'M16 56 C26 48, 36 52, 30 64 C23 70, 15 64, 16 56 Z', color: 'champagne', opacity: 0.85, delayMs: 140 },
      { d: 'M56 16 C48 26, 52 36, 64 30 C70 23, 64 15, 56 16 Z', color: 'champagne', opacity: 0.85, delayMs: 140 },
      // Pearl dots
      { d: 'M46 46 A2.8 2.8 0 1 1 45.9 46 Z', color: 'metallic', opacity: 0.9, delayMs: 170 },
      { d: 'M78 15 A2 2 0 1 1 77.9 15 Z', color: 'champagne', opacity: 0.8, delayMs: 190 },
      { d: 'M15 78 A2 2 0 1 1 14.9 78 Z', color: 'champagne', opacity: 0.8, delayMs: 190 },
    ],
  },

  // 3. Classical Diamond Medallion (Layered floral star rosette)
  'classical-diamond-medallion': {
    id: 'classical-diamond-medallion',
    viewBox: '0 0 140 140',
    strokes: [
      { d: 'M70 16 L124 70 L70 124 L16 70 Z', dashLen: 320, width: 1.25, color: 'champagne', delayMs: 0 },
      { d: 'M70 28 C84 44, 96 56, 112 70 C96 84, 84 96, 70 112 C56 96, 44 84, 28 70 C44 56, 56 44, 70 28 Z', dashLen: 320, width: 1.2, color: 'antique', delayMs: 60 },
      { d: 'M70 40 A30 30 0 1 1 69.9 40 Z', dashLen: 195, width: 1, color: 'metallic', delayMs: 100 },
    ],
    fills: [
      { d: 'M70 48 C75 56, 75 64, 70 68 C65 64, 65 56, 70 48 Z', color: 'antique', opacity: 0.9, delayMs: 130 },
      { d: 'M70 92 C75 84, 75 76, 70 72 C65 76, 65 84, 70 92 Z', color: 'antique', opacity: 0.9, delayMs: 130 },
      { d: 'M48 70 C56 65, 64 65, 68 70 C64 75, 56 75, 48 70 Z', color: 'champagne', opacity: 0.9, delayMs: 145 },
      { d: 'M92 70 C84 65, 76 65, 72 70 C76 75, 84 75, 92 70 Z', color: 'champagne', opacity: 0.9, delayMs: 145 },
      { d: 'M70 66 A4 4 0 1 1 69.9 66 Z', color: 'metallic', opacity: 0.95, delayMs: 170 },
    ],
  },

  // 4. Classical Concentric Crest
  'classical-concentric-crest': {
    id: 'classical-concentric-crest',
    viewBox: '0 0 140 140',
    strokes: [
      { d: 'M70 14 A56 56 0 1 1 69.9 14 Z', dashLen: 360, width: 1.35, color: 'champagne', delayMs: 0 },
      { d: 'M70 24 A46 46 0 1 1 69.9 24 Z', dashLen: 295, width: 0.95, color: 'metallic', delayMs: 60 },
      { d: 'M36 70 C48 48, 92 48, 104 70 C92 92, 48 92, 36 70 Z', dashLen: 195, width: 1.25, color: 'antique', delayMs: 100 },
    ],
    fills: [
      { d: 'M70 30 C75 40, 75 50, 70 56 C65 50, 65 40, 70 30 Z', color: 'antique', opacity: 0.88, delayMs: 140 },
      { d: 'M70 110 C75 100, 75 90, 70 84 C65 90, 65 100, 70 110 Z', color: 'antique', opacity: 0.88, delayMs: 140 },
      { d: 'M70 64 L76 70 L70 76 L64 70 Z', color: 'champagne', opacity: 0.92, delayMs: 165 },
    ],
  },

  // 5. Classical Ribbon Divider (Sweeping horizontal scrollwork divider with pearl beads)
  'classical-ribbon-divider': {
    id: 'classical-ribbon-divider',
    viewBox: '0 0 420 56',
    strokes: [
      { d: 'M198 28 C172 12, 146 12, 124 28 C104 42, 74 36, 46 28 L12 28', dashLen: 230, width: 1.4, color: 'champagne', delayMs: 0 },
      { d: 'M222 28 C248 12, 274 12, 296 28 C316 42, 346 36, 374 28 L408 28', dashLen: 230, width: 1.4, color: 'champagne', delayMs: 0 },
      { d: 'M186 34 C168 44, 148 42, 134 32', dashLen: 80, width: 1.05, color: 'metallic', delayMs: 70 },
      { d: 'M234 34 C252 44, 272 42, 286 32', dashLen: 80, width: 1.05, color: 'metallic', delayMs: 70 },
    ],
    fills: [
      { d: 'M210 10 C216 20, 216 32, 210 44 C204 32, 204 20, 210 10 Z', color: 'antique', opacity: 0.92, delayMs: 80 },
      { d: 'M194 26 C182 18, 172 16, 168 22 C176 26, 186 29, 194 26 Z', color: 'champagne', opacity: 0.88, delayMs: 120 },
      { d: 'M226 26 C238 18, 248 16, 252 22 C244 26, 234 29, 226 26 Z', color: 'champagne', opacity: 0.88, delayMs: 120 },
      { d: 'M84 23 A2.4 2.4 0 1 1 83.9 23 Z', color: 'antique', opacity: 0.85, delayMs: 155 },
      { d: 'M336 23 A2.4 2.4 0 1 1 335.9 23 Z', color: 'antique', opacity: 0.85, delayMs: 155 },
      { d: 'M12 25 L18 28 L12 31 L6 28 Z', color: 'champagne', opacity: 0.9, delayMs: 170 },
      { d: 'M408 25 L414 28 L408 31 L402 28 Z', color: 'champagne', opacity: 0.9, delayMs: 170 },
    ],
  },

  // 6. Classical Filigree Lattice
  'classical-filigree-lattice': {
    id: 'classical-filigree-lattice',
    viewBox: '0 0 240 68',
    strokes: [
      { d: 'M120 14 C100 14, 92 34, 70 34 C50 34, 40 16, 22 24 C12 28, 16 44, 28 38', dashLen: 185, width: 1.35, color: 'champagne', delayMs: 0 },
      { d: 'M120 14 C140 14, 148 34, 170 34 C190 34, 200 16, 218 24 C228 28, 224 44, 212 38', dashLen: 185, width: 1.35, color: 'champagne', delayMs: 0 },
      { d: 'M120 56 C100 56, 92 38, 70 38 C52 38, 42 54, 24 48', dashLen: 155, width: 1.1, color: 'antique', delayMs: 70 },
      { d: 'M120 56 C140 56, 148 38, 170 38 C188 38, 198 54, 216 48', dashLen: 155, width: 1.1, color: 'antique', delayMs: 70 },
    ],
    fills: [
      { d: 'M120 20 L127 34 L120 48 L113 34 Z', color: 'antique', opacity: 0.9, delayMs: 120 },
      { d: 'M88 28 A2.5 2.5 0 1 1 87.9 28 Z', color: 'champagne', opacity: 0.85, delayMs: 150 },
      { d: 'M152 28 A2.5 2.5 0 1 1 151.9 28 Z', color: 'champagne', opacity: 0.85, delayMs: 150 },
    ],
  },

  // 7. Classical Pillar Brackets (Tall vertical scrolled brackets with floral finial)
  'classical-pillar-brackets': {
    id: 'classical-pillar-brackets',
    viewBox: '0 0 88 180',
    strokes: [
      { d: 'M18 14 L18 166', dashLen: 160, width: 1.3, color: 'champagne', delayMs: 0 },
      { d: 'M26 26 L26 154', dashLen: 140, width: 0.95, color: 'metallic', delayMs: 45 },
      { d: 'M18 14 C34 14, 44 26, 38 38 C34 45, 24 41, 26 33', dashLen: 85, width: 1.35, color: 'antique', delayMs: 75 },
      { d: 'M18 166 C34 166, 44 154, 38 142 C34 135, 24 139, 26 147', dashLen: 85, width: 1.35, color: 'antique', delayMs: 75 },
    ],
    fills: [
      { d: 'M22 90 C32 82, 42 82, 50 90 C42 98, 32 98, 22 90 Z', color: 'antique', opacity: 0.9, delayMs: 120 },
      { d: 'M28 58 C38 52, 46 56, 42 64 C36 68, 28 64, 28 58 Z', color: 'champagne', opacity: 0.85, delayMs: 145 },
      { d: 'M28 122 C38 128, 46 124, 42 116 C36 112, 28 116, 28 122 Z', color: 'champagne', opacity: 0.85, delayMs: 145 },
    ],
  },

  // 8. Classical Imperial Border (Refined symmetrical palace crest divider)
  'classical-imperial-border': {
    id: 'classical-imperial-border',
    viewBox: '0 0 320 68',
    strokes: [
      { d: 'M148 26 C126 38, 102 16, 80 28 C60 39, 36 34, 16 18 C10 13, 14 32, 28 30', dashLen: 205, width: 1.4, color: 'champagne', delayMs: 0 },
      { d: 'M172 26 C194 38, 218 16, 240 28 C260 39, 284 34, 304 18 C310 13, 306 32, 292 30', dashLen: 205, width: 1.4, color: 'champagne', delayMs: 0 },
      { d: 'M160 34 C138 48, 114 50, 92 42', dashLen: 95, width: 1.1, color: 'metallic', delayMs: 85 },
      { d: 'M160 34 C182 48, 206 50, 228 42', dashLen: 95, width: 1.1, color: 'metallic', delayMs: 85 },
    ],
    fills: [
      { d: 'M160 10 L169 22 L160 34 L151 22 Z', color: 'antique', opacity: 0.92, delayMs: 90 },
      { d: 'M136 24 C126 16, 114 14, 112 20 C120 24, 128 28, 136 24 Z', color: 'champagne', opacity: 0.85, delayMs: 130 },
      { d: 'M184 24 C194 16, 206 14, 208 20 C200 24, 192 28, 184 24 Z', color: 'champagne', opacity: 0.85, delayMs: 130 },
      { d: 'M160 40 A2.5 2.5 0 1 1 159.9 40 Z', color: 'metallic', opacity: 0.95, delayMs: 160 },
    ],
  },

  // 9. Botanical Vine Corner (Lush sweeping floral vine, blossoms & pearl trail like reference sheet)
  'botanical-vine-corner': {
    id: 'botanical-vine-corner',
    viewBox: '0 0 130 130',
    strokes: [
      { d: 'M12 12 C16 48, 32 76, 18 116', dashLen: 135, width: 1.45, color: 'antique', delayMs: 0 },
      { d: 'M12 12 C48 16, 76 32, 116 18', dashLen: 135, width: 1.45, color: 'antique', delayMs: 0 },
      { d: 'M20 20 C42 36, 52 54, 42 66 C34 75, 22 68, 28 56', dashLen: 110, width: 1.2, color: 'champagne', delayMs: 65 },
      { d: 'M20 20 C36 42, 54 52, 66 42 C75 34, 68 22, 56 28', dashLen: 110, width: 1.2, color: 'champagne', delayMs: 65 },
    ],
    fills: [
      // Corner blossom petals
      { d: 'M20 12 C28 12, 32 20, 22 24 C14 26, 14 14, 20 12 Z', color: 'antique', opacity: 0.92, delayMs: 85 },
      { d: 'M12 20 C12 28, 20 32, 24 22 C26 14, 14 14, 12 20 Z', color: 'antique', opacity: 0.92, delayMs: 85 },
      // Leaf plumes along vine
      { d: 'M18 44 C32 36, 44 38, 38 50 C32 58, 20 54, 18 44 Z', color: 'champagne', opacity: 0.88, delayMs: 120 },
      { d: 'M44 18 C36 32, 38 44, 50 38 C58 32, 54 20, 44 18 Z', color: 'champagne', opacity: 0.88, delayMs: 120 },
      { d: 'M22 80 C36 72, 46 78, 38 90 C31 98, 22 90, 22 80 Z', color: 'metallic', opacity: 0.86, delayMs: 155 },
      { d: 'M80 22 C72 36, 78 46, 90 38 C98 31, 90 22, 80 22 Z', color: 'metallic', opacity: 0.86, delayMs: 155 },
      // Pearl dots trail
      { d: 'M24 102 A2.3 2.3 0 1 1 23.9 102 Z', color: 'champagne', opacity: 0.85, delayMs: 185 },
      { d: 'M102 24 A2.3 2.3 0 1 1 101.9 24 Z', color: 'champagne', opacity: 0.85, delayMs: 185 },
    ],
  },

  // 10. Botanical Olive Spray (Symmetric floral wing divider)
  'botanical-olive-spray': {
    id: 'botanical-olive-spray',
    viewBox: '0 0 280 76',
    strokes: [
      { d: 'M140 38 C110 38, 76 24, 24 38 C16 40, 10 34, 18 28', dashLen: 155, width: 1.4, color: 'antique', delayMs: 0 },
      { d: 'M140 38 C170 38, 204 24, 256 38 C264 40, 270 34, 262 28', dashLen: 155, width: 1.4, color: 'antique', delayMs: 0 },
    ],
    fills: [
      { d: 'M140 16 C147 26, 147 36, 140 46 C133 36, 133 26, 140 16 Z', color: 'antique', opacity: 0.92, delayMs: 80 },
      { d: 'M116 34 C106 18, 90 16, 86 28 C84 35, 102 40, 116 34 Z', color: 'champagne', opacity: 0.9, delayMs: 110 },
      { d: 'M164 34 C174 18, 190 16, 194 28 C196 35, 178 40, 164 34 Z', color: 'champagne', opacity: 0.9, delayMs: 110 },
      { d: 'M78 32 C68 48, 52 52, 48 40 C46 31, 64 26, 78 32 Z', color: 'metallic', opacity: 0.86, delayMs: 145 },
      { d: 'M202 32 C212 48, 228 52, 232 40 C234 31, 216 26, 202 32 Z', color: 'metallic', opacity: 0.86, delayMs: 145 },
      { d: 'M130 50 A2.2 2.2 0 1 1 129.9 50 Z', color: 'champagne', opacity: 0.85, delayMs: 175 },
      { d: 'M150 50 A2.2 2.2 0 1 1 149.9 50 Z', color: 'champagne', opacity: 0.85, delayMs: 175 },
    ],
  },

  // 11. Botanical Circular Wreath (Lush Floral Wreath with tiny blossoms & pearl crescent!)
  'botanical-circular-wreath': {
    id: 'botanical-circular-wreath',
    viewBox: '0 0 156 156',
    strokes: [
      { d: 'M78 138 C38 132, 18 98, 22 60 C26 30, 50 16, 74 14', dashLen: 215, width: 1.4, color: 'antique', delayMs: 0 },
      { d: 'M78 138 C118 132, 138 98, 134 60 C130 30, 106 16, 82 14', dashLen: 215, width: 1.4, color: 'antique', delayMs: 0 },
      { d: 'M78 24 A54 54 0 1 1 77.9 24 Z', dashLen: 345, width: 0.85, color: 'metallic', delayMs: 70 },
    ],
    fills: [
      // Lush alternating leaves around circumference
      { d: 'M24 80 C10 72, 10 56, 22 54 C30 52, 34 68, 24 80 Z', color: 'champagne', opacity: 0.9, delayMs: 95 },
      { d: 'M132 80 C146 72, 146 56, 134 54 C126 52, 122 68, 132 80 Z', color: 'champagne', opacity: 0.9, delayMs: 95 },
      { d: 'M38 42 C26 30, 32 18, 44 22 C52 25, 50 38, 38 42 Z', color: 'antique', opacity: 0.88, delayMs: 125 },
      { d: 'M118 42 C130 30, 124 18, 112 22 C104 25, 106 38, 118 42 Z', color: 'antique', opacity: 0.88, delayMs: 125 },
      { d: 'M40 118 C28 118, 24 104, 36 100 C46 97, 50 110, 40 118 Z', color: 'metallic', opacity: 0.86, delayMs: 155 },
      { d: 'M116 118 C128 118, 132 104, 120 100 C110 97, 106 110, 116 118 Z', color: 'metallic', opacity: 0.86, delayMs: 155 },
      // Bottom rosette flower petals
      { d: 'M78 128 C84 134, 84 144, 78 148 C72 144, 72 134, 78 128 Z', color: 'antique', opacity: 0.95, delayMs: 175 },
      { d: 'M68 136 C72 130, 84 130, 88 136 C84 142, 72 142, 68 136 Z', color: 'champagne', opacity: 0.9, delayMs: 175 },
      // Pearl dot accents
      { d: 'M78 14 A2.6 2.6 0 1 1 77.9 14 Z', color: 'metallic', opacity: 0.9, delayMs: 195 },
      { d: 'M56 18 A2 2 0 1 1 55.9 18 Z', color: 'champagne', opacity: 0.85, delayMs: 195 },
      { d: 'M100 18 A2 2 0 1 1 99.9 18 Z', color: 'champagne', opacity: 0.85, delayMs: 195 },
    ],
  },

  // 12. Botanical Petal Garland
  'botanical-petal-garland': {
    id: 'botanical-petal-garland',
    viewBox: '0 0 260 64',
    strokes: [
      { d: 'M118 32 C96 18, 70 22, 46 34 C30 42, 16 34, 14 22', dashLen: 145, width: 1.35, color: 'champagne', delayMs: 0 },
      { d: 'M142 32 C164 18, 190 22, 214 34 C230 42, 244 34, 246 22', dashLen: 145, width: 1.35, color: 'champagne', delayMs: 0 },
    ],
    fills: [
      { d: 'M130 14 C138 22, 138 36, 130 48 C122 36, 122 22, 130 14 Z', color: 'antique', opacity: 0.92, delayMs: 80 },
      { d: 'M116 30 C124 22, 136 22, 144 30 C136 38, 124 38, 116 30 Z', color: 'champagne', opacity: 0.88, delayMs: 110 },
      { d: 'M72 26 C64 12, 48 12, 46 24 C54 30, 66 30, 72 26 Z', color: 'metallic', opacity: 0.86, delayMs: 145 },
      { d: 'M188 26 C196 12, 212 12, 214 24 C206 30, 194 30, 188 26 Z', color: 'metallic', opacity: 0.86, delayMs: 145 },
    ],
  },

  // 13. Botanical Stem Flourish (Asymmetrical floral branch with open blossom & leaf cluster)
  'botanical-stem-flourish': {
    id: 'botanical-stem-flourish',
    viewBox: '0 0 130 130',
    strokes: [
      { d: 'M16 112 C32 80, 58 56, 108 22', dashLen: 145, width: 1.45, color: 'antique', delayMs: 0 },
      { d: 'M32 94 C18 86, 14 70, 26 64 C35 60, 42 70, 34 76', dashLen: 85, width: 1.15, color: 'champagne', delayMs: 65 },
    ],
    fills: [
      { d: 'M46 76 C36 56, 46 40, 60 48 C68 54, 58 72, 46 76 Z', color: 'champagne', opacity: 0.9, delayMs: 90 },
      { d: 'M64 56 C82 62, 94 50, 84 38 C74 30, 62 42, 64 56 Z', color: 'antique', opacity: 0.88, delayMs: 120 },
      { d: 'M86 38 C82 22, 96 12, 106 20 C112 26, 98 38, 86 38 Z', color: 'metallic', opacity: 0.88, delayMs: 150 },
      { d: 'M108 22 A3 3 0 1 1 107.9 22 Z', color: 'antique', opacity: 0.95, delayMs: 175 },
      { d: 'M68 78 A2.2 2.2 0 1 1 67.9 78 Z', color: 'champagne', opacity: 0.85, delayMs: 190 },
    ],
  },

  // 14. Botanical Leaf Divider (Ornate Floral Lotus Divider inspired directly by middle row of reference sheet)
  'botanical-leaf-divider': {
    id: 'botanical-leaf-divider',
    viewBox: '0 0 420 64',
    strokes: [
      { d: 'M16 32 L152 32 C166 32, 178 18, 194 32', dashLen: 205, width: 1.35, color: 'champagne', delayMs: 0 },
      { d: 'M404 32 L268 32 C254 32, 242 18, 226 32', dashLen: 205, width: 1.35, color: 'champagne', delayMs: 0 },
      { d: 'M168 38 C144 50, 120 48, 102 36', dashLen: 95, width: 1.1, color: 'metallic', delayMs: 75 },
      { d: 'M252 38 C276 50, 300 48, 318 36', dashLen: 95, width: 1.1, color: 'metallic', delayMs: 75 },
    ],
    fills: [
      // Central Lotus Flower
      { d: 'M210 10 C217 20, 217 34, 210 48 C203 34, 203 20, 210 10 Z', color: 'antique', opacity: 0.94, delayMs: 85 },
      { d: 'M206 42 C194 30, 190 18, 196 14 C202 18, 207 30, 206 42 Z', color: 'champagne', opacity: 0.88, delayMs: 110 },
      { d: 'M214 42 C226 30, 230 18, 224 14 C218 18, 213 30, 214 42 Z', color: 'champagne', opacity: 0.88, delayMs: 110 },
      // Leaf Wings
      { d: 'M140 30 C128 18, 114 16, 108 24 C118 28, 128 32, 140 30 Z', color: 'champagne', opacity: 0.86, delayMs: 140 },
      { d: 'M280 30 C292 18, 306 16, 312 24 C302 28, 292 32, 280 30 Z', color: 'champagne', opacity: 0.86, delayMs: 140 },
      // End Pearls
      { d: 'M72 32 A2.4 2.4 0 1 1 71.9 32 Z', color: 'antique', opacity: 0.85, delayMs: 170 },
      { d: 'M348 32 A2.4 2.4 0 1 1 347.9 32 Z', color: 'antique', opacity: 0.85, delayMs: 170 },
    ],
  },

  // 15. Botanical Bloom Frame
  'botanical-bloom-frame': {
    id: 'botanical-bloom-frame',
    viewBox: '0 0 136 136',
    strokes: [
      { d: 'M30 30 C46 34, 56 46, 62 62', dashLen: 60, width: 1.05, color: 'metallic', delayMs: 65 },
      { d: 'M106 30 C90 34, 80 46, 74 62', dashLen: 60, width: 1.05, color: 'metallic', delayMs: 65 },
      { d: 'M30 106 C46 102, 56 90, 62 74', dashLen: 60, width: 1.05, color: 'metallic', delayMs: 65 },
      { d: 'M106 106 C90 102, 80 90, 74 74', dashLen: 60, width: 1.05, color: 'metallic', delayMs: 65 },
    ],
    fills: [
      { d: 'M68 14 C80 28, 80 48, 68 62 C56 48, 56 28, 68 14 Z', color: 'champagne', opacity: 0.9, delayMs: 80 },
      { d: 'M68 122 C80 108, 80 88, 68 74 C56 88, 56 108, 68 122 Z', color: 'champagne', opacity: 0.9, delayMs: 80 },
      { d: 'M14 68 C28 56, 48 56, 62 68 C48 80, 28 80, 14 68 Z', color: 'antique', opacity: 0.9, delayMs: 110 },
      { d: 'M122 68 C108 56, 88 56, 74 68 C88 80, 108 80, 122 68 Z', color: 'antique', opacity: 0.9, delayMs: 110 },
      { d: 'M68 62 A6 6 0 1 1 67.9 62 Z', color: 'metallic', opacity: 0.95, delayMs: 150 },
    ],
  },

  // 16. Botanical Iris Crest (Central floral crown & sweeping ornate tendrils)
  'botanical-iris-crest': {
    id: 'botanical-iris-crest',
    viewBox: '0 0 260 84',
    strokes: [
      { d: 'M120 56 C96 38, 66 36, 40 52 C26 60, 16 48, 24 38', dashLen: 145, width: 1.35, color: 'champagne', delayMs: 0 },
      { d: 'M140 56 C164 38, 194 36, 220 52 C234 60, 244 48, 236 38', dashLen: 145, width: 1.35, color: 'champagne', delayMs: 0 },
    ],
    fills: [
      { d: 'M130 12 C140 26, 140 46, 130 62 C120 46, 120 26, 130 12 Z', color: 'antique', opacity: 0.94, delayMs: 75 },
      { d: 'M116 40 C98 22, 78 24, 74 38 C72 47, 98 48, 116 40 Z', color: 'champagne', opacity: 0.9, delayMs: 110 },
      { d: 'M144 40 C162 22, 182 24, 186 38 C188 47, 162 48, 144 40 Z', color: 'champagne', opacity: 0.9, delayMs: 110 },
      { d: 'M64 44 A2.6 2.6 0 1 1 63.9 44 Z', color: 'metallic', opacity: 0.9, delayMs: 155 },
      { d: 'M196 44 A2.6 2.6 0 1 1 195.9 44 Z', color: 'metallic', opacity: 0.9, delayMs: 155 },
    ],
  },

  // 17. Botanical Floral Bouquet (Rich cascading corner bouquet with 4-petal flower, curls & pearl dots)
  'botanical-floral-bouquet': {
    id: 'botanical-floral-bouquet',
    viewBox: '0 0 150 150',
    strokes: [
      { d: 'M14 14 C18 58, 36 92, 16 134', dashLen: 150, width: 1.5, color: 'antique', delayMs: 0 },
      { d: 'M14 14 C58 18, 92 36, 134 16', dashLen: 150, width: 1.5, color: 'antique', delayMs: 0 },
      { d: 'M24 24 C48 44, 54 68, 42 84 C32 94, 20 84, 28 72', dashLen: 120, width: 1.25, color: 'champagne', delayMs: 65 },
      { d: 'M24 24 C44 48, 68 54, 84 42 C94 32, 84 20, 72 28', dashLen: 120, width: 1.25, color: 'champagne', delayMs: 65 },
    ],
    fills: [
      // 4-Petal Corner Flower
      { d: 'M32 22 C40 12, 48 20, 38 30 Z', color: 'antique', opacity: 0.94, delayMs: 90 },
      { d: 'M22 32 C12 40, 20 48, 30 38 Z', color: 'antique', opacity: 0.94, delayMs: 90 },
      { d: 'M34 34 C46 34, 48 46, 36 46 C28 46, 28 36, 34 34 Z', color: 'champagne', opacity: 0.9, delayMs: 110 },
      { d: 'M18 18 C24 10, 32 14, 26 24 Z', color: 'metallic', opacity: 0.92, delayMs: 110 },
      // Cascading leaves
      { d: 'M20 62 C36 52, 48 56, 40 70 C33 80, 20 74, 20 62 Z', color: 'champagne', opacity: 0.88, delayMs: 135 },
      { d: 'M62 20 C52 36, 56 48, 70 40 C80 33, 74 20, 62 20 Z', color: 'champagne', opacity: 0.88, delayMs: 135 },
      { d: 'M24 100 C38 92, 46 98, 38 110 C32 118, 22 110, 24 100 Z', color: 'metallic', opacity: 0.86, delayMs: 165 },
      { d: 'M100 24 C92 38, 98 46, 110 38 C118 32, 110 22, 100 24 Z', color: 'metallic', opacity: 0.86, delayMs: 165 },
      // Beaded pearl trail
      { d: 'M22 122 A2.5 2.5 0 1 1 21.9 122 Z', color: 'champagne', opacity: 0.88, delayMs: 190 },
      { d: 'M122 22 A2.5 2.5 0 1 1 121.9 22 Z', color: 'champagne', opacity: 0.88, delayMs: 190 },
      { d: 'M30 30 A3 3 0 1 1 29.9 30 Z', color: 'metallic', opacity: 0.98, delayMs: 145 },
    ],
  },

  // 18. Botanical Lotus Wing (Full-width ornamental header crest)
  'botanical-lotus-wing': {
    id: 'botanical-lotus-wing',
    viewBox: '0 0 340 76',
    strokes: [
      { d: 'M158 50 C130 50, 108 30, 82 34 C58 38, 42 54, 20 46 C10 42, 14 26, 26 28', dashLen: 185, width: 1.4, color: 'champagne', delayMs: 0 },
      { d: 'M182 50 C210 50, 232 30, 258 34 C282 38, 298 54, 320 46 C330 42, 326 26, 314 28', dashLen: 185, width: 1.4, color: 'champagne', delayMs: 0 },
    ],
    fills: [
      { d: 'M170 10 C178 24, 178 40, 170 54 C162 40, 162 24, 170 10 Z', color: 'antique', opacity: 0.94, delayMs: 75 },
      { d: 'M156 44 C140 30, 134 18, 140 14 C148 18, 155 32, 156 44 Z', color: 'champagne', opacity: 0.9, delayMs: 105 },
      { d: 'M184 44 C200 30, 206 18, 200 14 C192 18, 185 32, 184 44 Z', color: 'champagne', opacity: 0.9, delayMs: 105 },
      { d: 'M132 42 C112 28, 98 22, 96 28 C106 34, 120 40, 132 42 Z', color: 'metallic', opacity: 0.86, delayMs: 140 },
      { d: 'M208 42 C228 28, 242 22, 244 28 C234 34, 220 40, 208 42 Z', color: 'metallic', opacity: 0.86, delayMs: 140 },
      { d: 'M72 44 A2.6 2.6 0 1 1 71.9 44 Z', color: 'champagne', opacity: 0.9, delayMs: 170 },
      { d: 'M268 44 A2.6 2.6 0 1 1 267.9 44 Z', color: 'champagne', opacity: 0.9, delayMs: 170 },
    ],
  },

  // === USER REFERENCE SHEET CORNER DESIGNS (normalized Top-Left 0,0 origin for crisp 4-corner mirroring) ===

  // R1. Stepped Geometric L-Frame with Twin Spirals & Trefoil Lotus Crown (image_3cfce585 Top-Left)
  'ref-stepped-lotus': {
    id: 'ref-stepped-lotus',
    viewBox: '0 0 120 120',
    strokes: [
      { d: 'M6 108 L6 10 L108 6', dashLen: 210, width: 1.5, color: 'antique', delayMs: 0 },
      { d: 'M14 84 L14 34 L34 34 L34 14 L84 14', dashLen: 185, width: 1.4, color: 'champagne', delayMs: 35 },
      { d: 'M14 54 C26 54, 34 62, 30 72 C26 80, 18 76, 20 68 C22 63, 27 64, 26 69', dashLen: 95, width: 1.35, color: 'antique', delayMs: 65 },
      { d: 'M54 14 C54 26, 62 34, 72 30 C80 26, 76 18, 68 20 C63 22, 64 27, 69 26', dashLen: 95, width: 1.35, color: 'antique', delayMs: 65 },
    ],
    fills: [
      { d: 'M6 6 L108 6 L94 11 L11 11 L11 94 L6 108 Z', color: 'antique', opacity: 0.92, delayMs: 40 },
      // Central 3-leaf trefoil lotus crest pointing diagonally inward
      { d: 'M36 36 C44 42, 54 46, 58 58 C46 54, 42 44, 36 36 Z', color: 'champagne', opacity: 0.94, delayMs: 95 },
      { d: 'M36 36 C45 33, 55 34, 60 40 C51 42, 43 40, 36 36 Z', color: 'antique', opacity: 0.9, delayMs: 115 },
      { d: 'M36 36 C33 45, 34 55, 40 60 C42 51, 40 43, 36 36 Z', color: 'antique', opacity: 0.9, delayMs: 115 },
    ],
  },

  // R2. Calligraphic Swooping Wing Corner with Double Flame Tails & 3-Leaf Inner Crown (image_3cfce585 Top-Right)
  'ref-calligraphic-wing': {
    id: 'ref-calligraphic-wing',
    viewBox: '0 0 120 120',
    strokes: [
      { d: 'M8 10 C38 8, 66 14, 96 10 C106 8, 112 16, 102 22', dashLen: 130, width: 1.4, color: 'antique', delayMs: 0 },
      { d: 'M10 8 C8 38, 14 66, 10 96 C8 106, 16 112, 22 102', dashLen: 130, width: 1.4, color: 'antique', delayMs: 0 },
      { d: 'M18 18 C36 22, 46 32, 30 48', dashLen: 60, width: 1.15, color: 'champagne', delayMs: 55 },
    ],
    fills: [
      // Bold sculpted bracket silhouette
      { d: 'M8 8 C34 8, 64 10, 88 18 C72 22, 48 16, 26 26 C16 48, 22 72, 18 88 C10 64, 8 34, 8 8 Z', color: 'antique', opacity: 0.92, delayMs: 50 },
      // Graceful curling tapered tips
      { d: 'M76 16 C92 14, 102 22, 112 12 C104 26, 90 26, 74 22 Z', color: 'champagne', opacity: 0.9, delayMs: 90 },
      { d: 'M16 76 C14 92, 22 102, 12 112 C26 104, 26 90, 22 74 Z', color: 'champagne', opacity: 0.9, delayMs: 90 },
      // 3-petal inner botanical crest
      { d: 'M24 24 C36 28, 46 36, 52 52 C36 46, 28 36, 24 24 Z', color: 'champagne', opacity: 0.94, delayMs: 115 },
      { d: 'M24 24 C34 22, 44 24, 48 32 C38 33, 30 30, 24 24 Z', color: 'metallic', opacity: 0.9, delayMs: 130 },
      { d: 'M24 24 C22 34, 24 44, 32 48 C33 38, 30 30, 24 24 Z', color: 'metallic', opacity: 0.9, delayMs: 130 },
    ],
  },

  // R3. Lush Vine Spirals Corner with Paired Leaves & Corner Flower Crown (image_3cfce585 Bottom-Left)
  'ref-vine-spirals': {
    id: 'ref-vine-spirals',
    viewBox: '0 0 130 130',
    strokes: [
      { d: 'M24 24 C36 48, 56 62, 54 88 C52 106, 32 112, 22 100 C14 90, 22 76, 34 80 C42 82, 42 92, 34 94', dashLen: 180, width: 1.5, color: 'antique', delayMs: 0 },
      { d: 'M24 24 C48 36, 62 56, 88 54 C106 52, 112 32, 100 22 C90 14, 76 22, 80 34 C82 42, 92 42, 94 34', dashLen: 180, width: 1.5, color: 'antique', delayMs: 0 },
      { d: 'M32 32 C46 38, 52 52, 42 62 C36 68, 26 62, 30 54', dashLen: 75, width: 1.15, color: 'champagne', delayMs: 70 },
    ],
    fills: [
      // Trefoil corner flower blossom
      { d: 'M12 12 C22 14, 32 22, 36 36 C22 32, 14 22, 12 12 Z', color: 'antique', opacity: 0.94, delayMs: 65 },
      { d: 'M16 12 C28 10, 38 14, 42 22 C31 24, 22 20, 16 12 Z', color: 'champagne', opacity: 0.9, delayMs: 90 },
      { d: 'M12 16 C10 28, 14 38, 22 42 C24 31, 20 22, 12 16 Z', color: 'champagne', opacity: 0.9, delayMs: 90 },
      // Paired leaves along scrolling arms
      { d: 'M46 66 C58 58, 66 64, 62 74 C54 78, 46 72, 46 66 Z', color: 'champagne', opacity: 0.88, delayMs: 120 },
      { d: 'M66 46 C58 58, 64 66, 74 62 C78 54, 72 46, 66 46 Z', color: 'champagne', opacity: 0.88, delayMs: 120 },
      { d: 'M14 54 C20 38, 24 28, 16 18 C10 28, 10 42, 14 54 Z', color: 'metallic', opacity: 0.85, delayMs: 145 },
      { d: 'M54 14 C38 20, 28 24, 18 16 C28 10, 42 10, 54 14 Z', color: 'metallic', opacity: 0.85, delayMs: 145 },
    ],
  },

  // R4. Minimalist Negative-Space Lotus & Curled Tendril Scroll (image_3cfce585 Bottom-Right)
  'ref-minimal-lotus-scroll': {
    id: 'ref-minimal-lotus-scroll',
    viewBox: '0 0 120 120',
    strokes: [
      { d: 'M26 42 C32 42, 36 48, 30 54 C22 60, 16 74, 26 92 C32 102, 24 110, 18 114', dashLen: 115, width: 1.35, color: 'antique', delayMs: 20 },
      { d: 'M42 26 C42 32, 48 36, 54 30 C60 22, 74 16, 92 26 C102 32, 110 24, 114 18', dashLen: 115, width: 1.35, color: 'antique', delayMs: 20 },
    ],
    fills: [
      // Minimal 3-petal lotus flower in corner
      { d: 'M14 14 C24 18, 34 26, 40 40 C26 34, 18 24, 14 14 Z', color: 'antique', opacity: 0.94, delayMs: 65 },
      { d: 'M16 12 C28 12, 38 16, 42 24 C30 24, 22 20, 16 12 Z', color: 'champagne', opacity: 0.9, delayMs: 95 },
      { d: 'M12 16 C12 28, 16 38, 24 42 C24 30, 20 22, 12 16 Z', color: 'champagne', opacity: 0.9, delayMs: 95 },
      // Scrolled pearl drops at tendril starts
      { d: 'M28 45 A4 4 0 1 1 27.9 45 Z', color: 'champagne', opacity: 0.92, delayMs: 130 },
      { d: 'M45 28 A4 4 0 1 1 44.9 28 Z', color: 'champagne', opacity: 0.92, delayMs: 130 },
    ],
  },

  // R5. Lush 4-Petal Open Blossom & Gothic Acanthus Flame Corner (image_7691dcb6)
  'ref-blossom-flame': {
    id: 'ref-blossom-flame',
    viewBox: '0 0 140 140',
    strokes: [
      { d: 'M10 10 C42 8, 86 12, 126 18 C104 24, 80 20, 62 28', dashLen: 185, width: 1.45, color: 'antique', delayMs: 0 },
      { d: 'M10 10 C8 42, 12 86, 18 126 C24 104, 20 80, 28 62', dashLen: 185, width: 1.45, color: 'antique', delayMs: 0 },
      // Inner C-scroll tendrils
      { d: 'M48 64 C56 72, 66 72, 70 64 C72 56, 62 54, 60 60', dashLen: 80, width: 1.25, color: 'champagne', delayMs: 65 },
      { d: 'M64 48 C72 56, 72 66, 64 70 C56 72, 54 62, 60 60', dashLen: 80, width: 1.25, color: 'champagne', delayMs: 65 },
      { d: 'M24 88 C36 86, 44 96, 38 106 C32 112, 24 104, 28 98', dashLen: 75, width: 1.25, color: 'champagne', delayMs: 95 },
      { d: 'M88 24 C86 36, 96 44, 106 38 C112 32, 104 24, 98 28', dashLen: 75, width: 1.25, color: 'champagne', delayMs: 95 },
    ],
    fills: [
      // Prominent 4-petal open blossom nested near the corner
      { d: 'M40 40 C36 26, 44 16, 52 24 C54 32, 48 38, 40 40 Z', color: 'champagne', opacity: 0.92, delayMs: 80 },
      { d: 'M40 40 C54 36, 64 44, 56 52 C48 54, 42 48, 40 40 Z', color: 'champagne', opacity: 0.92, delayMs: 80 },
      { d: 'M40 40 C44 54, 36 64, 28 56 C26 48, 32 42, 40 40 Z', color: 'antique', opacity: 0.9, delayMs: 95 },
      { d: 'M40 40 C26 44, 16 36, 24 28 C32 26, 38 32, 40 40 Z', color: 'antique', opacity: 0.9, delayMs: 95 },
      { d: 'M40 35 A5 5 0 1 1 39.9 35 Z', color: 'metallic', opacity: 0.96, delayMs: 115 },
      // Sweeping acanthus flame tips along outer borders
      { d: 'M62 12 C84 8, 108 10, 130 16 C112 20, 88 18, 66 20 Z', color: 'antique', opacity: 0.92, delayMs: 120 },
      { d: 'M12 62 C8 84, 10 108, 16 130 C20 112, 18 88, 20 66 Z', color: 'antique', opacity: 0.92, delayMs: 120 },
      { d: 'M86 18 C102 22, 114 28, 124 36 C108 32, 94 28, 82 24 Z', color: 'metallic', opacity: 0.84, delayMs: 150 },
      { d: 'M18 86 C22 102, 28 114, 36 124 C32 108, 28 94, 24 82 Z', color: 'metallic', opacity: 0.84, delayMs: 150 },
    ],
  },

  // R6. Triple-Spiral Scrollwork with Graduated Pearl Dot Trails & Twin Lotus Leaves (image_e59b599a)
  'ref-pearl-spiral': {
    id: 'ref-pearl-spiral',
    viewBox: '0 0 130 130',
    strokes: [
      { d: 'M18 18 C32 42, 46 58, 36 78 C28 92, 14 86, 16 70 C18 58, 30 56, 32 66', dashLen: 145, width: 1.6, color: 'antique', delayMs: 0 },
      { d: 'M18 18 C42 32, 58 46, 78 36 C92 28, 86 14, 70 16 C58 18, 56 30, 66 32', dashLen: 145, width: 1.6, color: 'antique', delayMs: 0 },
      { d: 'M40 40 C58 58, 72 68, 64 92 C58 106, 40 102, 44 86', dashLen: 110, width: 1.35, color: 'champagne', delayMs: 55 },
      { d: 'M40 40 C58 58, 68 72, 92 64 C106 58, 102 40, 86 44', dashLen: 110, width: 1.35, color: 'champagne', delayMs: 55 },
    ],
    fills: [
      // Lotus leaf duo tucked at axis junction
      { d: 'M34 20 C42 12, 52 16, 46 28 C40 30, 34 26, 34 20 Z', color: 'champagne', opacity: 0.92, delayMs: 75 },
      { d: 'M20 34 C12 42, 16 52, 28 46 C30 40, 26 34, 20 34 Z', color: 'champagne', opacity: 0.92, delayMs: 75 },
      // Graduated Pearl Dot Trails inside the scroll spirals
      { d: 'M25 68 A3.8 3.8 0 1 1 24.9 68 Z', color: 'antique', opacity: 0.94, delayMs: 110 },
      { d: 'M22 78 A2.8 2.8 0 1 1 21.9 78 Z', color: 'champagne', opacity: 0.9, delayMs: 125 },
      { d: 'M30 85 A2.1 2.1 0 1 1 29.9 85 Z', color: 'metallic', opacity: 0.88, delayMs: 140 },
      { d: 'M68 25 A3.8 3.8 0 1 1 67.9 25 Z', color: 'antique', opacity: 0.94, delayMs: 110 },
      { d: 'M78 22 A2.8 2.8 0 1 1 77.9 22 Z', color: 'champagne', opacity: 0.9, delayMs: 125 },
      { d: 'M85 30 A2.1 2.1 0 1 1 84.9 30 Z', color: 'metallic', opacity: 0.88, delayMs: 140 },
      { d: 'M53 84 A3.2 3.2 0 1 1 52.9 84 Z', color: 'antique', opacity: 0.9, delayMs: 155 },
      { d: 'M84 53 A3.2 3.2 0 1 1 83.9 53 Z', color: 'antique', opacity: 0.9, delayMs: 155 },
    ],
  },

  // R7. Art-Nouveau Striated Lotus-Bud Radiating Spray & Looped Tendrils (image_8322d9f4)
  'ref-lotus-bud-spray': {
    id: 'ref-lotus-bud-spray',
    viewBox: '0 0 140 140',
    strokes: [
      // Three graceful arching flower stems originating from corner base
      { d: 'M14 14 C14 52, 22 92, 16 124', dashLen: 130, width: 1.45, color: 'antique', delayMs: 0 },
      { d: 'M14 14 C52 14, 92 22, 124 16', dashLen: 130, width: 1.45, color: 'antique', delayMs: 0 },
      { d: 'M16 16 C38 36, 56 54, 72 68', dashLen: 95, width: 1.3, color: 'champagne', delayMs: 40 },
      // Interlaced Art-Nouveau loops
      { d: 'M24 44 C54 44, 76 62, 62 78 C50 90, 36 74, 48 62', dashLen: 135, width: 1.25, color: 'champagne', delayMs: 75 },
      { d: 'M44 24 C44 54, 62 76, 78 62 C90 50, 74 36, 62 48', dashLen: 135, width: 1.25, color: 'champagne', delayMs: 75 },
    ],
    fills: [
      // Scalloped fluted corner fan curls
      { d: 'M10 10 C22 10, 32 16, 34 26 C24 22, 18 16, 10 10 Z', color: 'antique', opacity: 0.94, delayMs: 55 },
      { d: 'M10 10 C10 22, 16 32, 26 34 C22 24, 16 18, 10 10 Z', color: 'antique', opacity: 0.94, delayMs: 55 },
      // 3 Striated Lotus Buds at tips
      { d: 'M72 68 C82 64, 90 72, 86 84 C74 88, 68 78, 72 68 Z', color: 'champagne', opacity: 0.94, delayMs: 110 },
      { d: 'M20 96 C26 98, 28 110, 20 116 C14 110, 14 100, 20 96 Z', color: 'antique', opacity: 0.92, delayMs: 135 },
      { d: 'M96 20 C98 26, 110 28, 116 20 C110 14, 100 14, 96 20 Z', color: 'antique', opacity: 0.92, delayMs: 135 },
    ],
  },

  // R8. Flowing Spiral Vine with Lancet Leaves, Dotted Arc & Cascading Rosettes (image_62a1de49 attached twice)
  'ref-rosette-vine': {
    id: 'ref-rosette-vine',
    viewBox: '0 0 140 140',
    strokes: [
      // Nautilus spiral anchored softly inside the corner flowing out to paired floral vines
      { d: 'M24 24 C44 20, 56 36, 48 52 C40 66, 22 60, 26 44 C28 36, 38 36, 38 44', dashLen: 145, width: 1.5, color: 'antique', delayMs: 0 },
      { d: 'M24 24 C66 24, 100 38, 118 76', dashLen: 130, width: 1.45, color: 'champagne', delayMs: 35 },
      { d: 'M24 24 C24 66, 38 100, 76 118', dashLen: 130, width: 1.45, color: 'champagne', delayMs: 35 },
    ],
    fills: [
      // Sweeping Lancet Leaf Cluster along upper arch
      { d: 'M62 24 C74 12, 88 14, 94 22 C82 26, 70 26, 62 24 Z', color: 'antique', opacity: 0.92, delayMs: 75 },
      { d: 'M24 62 C12 74, 14 88, 22 94 C26 82, 26 70, 24 62 Z', color: 'antique', opacity: 0.92, delayMs: 75 },
      { d: 'M54 32 C62 38, 70 38, 72 30 C64 28, 58 28, 54 32 Z', color: 'champagne', opacity: 0.88, delayMs: 95 },
      { d: 'M32 54 C38 62, 38 70, 30 72 C28 64, 28 58, 32 54 Z', color: 'champagne', opacity: 0.88, delayMs: 95 },
      // Dotted pearl trail
      { d: 'M78 36 A2.4 2.4 0 1 1 77.9 36 Z', color: 'metallic', opacity: 0.9, delayMs: 120 },
      { d: 'M86 42 A2.1 2.1 0 1 1 85.9 42 Z', color: 'champagne', opacity: 0.88, delayMs: 130 },
      { d: 'M36 78 A2.4 2.4 0 1 1 35.9 78 Z', color: 'metallic', opacity: 0.9, delayMs: 120 },
      { d: 'M42 86 A2.1 2.1 0 1 1 41.9 86 Z', color: 'champagne', opacity: 0.88, delayMs: 130 },
      // Daisy Rosette Blossom cluster at wing tips (multi-petal stylized rings)
      { d: 'M106 42 A6.5 6.5 0 1 1 105.9 42 Z', color: 'champagne', opacity: 0.92, delayMs: 145 },
      { d: 'M106 45 A2.5 2.5 0 1 1 105.9 45 Z', color: 'antique', opacity: 0.96, delayMs: 160 },
      { d: 'M118 62 A5.5 5.5 0 1 1 117.9 62 Z', color: 'champagne', opacity: 0.9, delayMs: 160 },
      { d: 'M42 106 A6.5 6.5 0 1 1 41.9 106 Z', color: 'champagne', opacity: 0.92, delayMs: 145 },
      { d: 'M42 109 A2.5 2.5 0 1 1 41.9 109 Z', color: 'antique', opacity: 0.96, delayMs: 160 },
      { d: 'M62 118 A5.5 5.5 0 1 1 61.9 118 Z', color: 'champagne', opacity: 0.9, delayMs: 160 },
    ],
  },
};
