// Demo only: a small part of the Robaws post catalogue (real post numbers, names and units; no
// prices). The real backend reads posts from Robaws and never keeps a copy.

export type CataloguePost = { name: string; unit: string }

const posts: Record<string, CataloguePost> = {
  '7000.0005.0007': { name: 'WERKVOORBEREIDING', unit: 'post' },
  '7000.0005.0008': { name: 'VOORBEREIDING / INMETEN INCL. KILOMETERS + REISUREN', unit: 'post' },
  '7000.0005.0015': { name: 'AAN- EN AFVOER', unit: 'post' },
  '7000.0005.0027': { name: 'DAKRANDBEVEILIGING', unit: 'm¹' },
  '7000.0005.0040': { name: 'VERTICAAL TRANSPORT', unit: 'st' },
  '7000.0020.0015': { name: 'ONDERGROND SCHOONVEGEN RENOVATIE', unit: 'm²' },
  '7000.0025.0075': { name: 'SLOPEN RANDAFWERKING (DAKTRIM)', unit: 'm¹' },
  '7000.0025.0080': { name: 'SLOPEN PLAKPLATEN', unit: 'stuks' },
  '7000.0028.0120': { name: 'VERHOGEN BESTAANDE DAKRAND 50 MM', unit: 'm¹' },
  '7000.0030.0010': { name: 'PE FOLIE 0.2 MM.', unit: 'm²' },
  '7000.0045.0210': { name: 'XPS DIK 20 MM ( AL ).', unit: 'm²' },
  '7000.0055.0075': { name: 'WERKPARKERS ISOLATIE HOUT/STAAL', unit: 'm²' },
  '7000.0070.0900': { name: 'LASSEN', unit: 'm²' },
  '7000.0071.0110': { name: 'TOPLAAG FPO < 100 M2', unit: 'm²' },
  '7000.0071.0115': { name: 'TOPLAAG FPO > 100 M2', unit: 'm²' },
  '7000.0071.0120': { name: 'TOPLAAG FPO > 500 M2', unit: 'm²' },
  '7000.0086.0025': { name: 'FPO UITLOOP 60 x 80 mm LICHTGRIJS', unit: 'st' },
  '7000.0086.0095': { name: 'DOORVOER DERDEN (FPO)', unit: 'st' },
  '7000.0087.0025': { name: 'RANDSTROOK FPO 40 CM ONTWIKKELD', unit: 'm¹' },
  '7000.0087.0040': { name: 'RANDSTROOK FPO 55 CM ONTWIKKELD', unit: 'm¹' },
  '7000.0087.0125': { name: 'RANDSTROOK FPO 40 CM ONTWIKKELD ANTRACIET', unit: 'm¹' },
  '7000.0087.0140': { name: 'RANDSTROOK FPO 55 CM ONTWIKKELD ANTRACIET', unit: 'm¹' },
  '7000.0089.0010': { name: 'RANDSTROOK AANSLUITING BITUMENDAK', unit: 'm¹' },
  '7000.0095.0100': { name: 'LICHTKOEPEL OPSTAND PVC 16/20 AFM 100 X 100 CM', unit: 'st' },
  '7000.0095.0200': { name: 'OPSTAND 16/20 LICHTKOEPEL AFM 120 X 120 CM', unit: 'st' },
  '7000.0096.0100': { name: 'LICHTKOEPEL DUBBELWANDIG AFM 100 X 100 CM', unit: 'st' },
  '7000.0096.0110': { name: 'LICHTKOEPEL DUBBELWANDIG AFM 120 X 120 CM', unit: 'st' },
  '7000.0100.0210': { name: 'TRIM 60 X 45 MM BRUTE', unit: 'm¹' },
  '7000.0110.0110': { name: 'DW ALU ONTLUCHTING Ø 50/60 MM.', unit: 'st' },
  '7000.0110.0120': { name: 'DW ALU ONTLUCHTING Ø 70/80 MM.', unit: 'st' },
  '7000.0110.0130': { name: 'DW ALU ONTLUCHTING Ø 90/100 MM.', unit: 'st' },
  '7000.0110.0140': { name: 'DW ALU ONTLUCHTING Ø 110/125 MM.', unit: 'st' },
  '7000.0110.0150': { name: 'DW ALU ONTLUCHTING Ø 150/160 MM.', unit: 'st' },
}

/** PIR thicknesses in the catalogue (mm) and their post numbers; 140 and 160 are two layers. */
const pirPosts: Record<number, string> = {
  30: '7000.0045.0215', 40: '7000.0045.0220', 50: '7000.0045.0225', 60: '7000.0045.0230',
  70: '7000.0045.0235', 80: '7000.0045.0240', 90: '7000.0045.0245', 100: '7000.0045.0250',
  110: '7000.0045.0255', 120: '7000.0045.0260', 140: '7000.0045.0237', 142: '7000.0045.0270',
  160: '7000.0045.0242',
}

export const pirThicknesses = Object.keys(pirPosts).map(Number).sort((a, b) => a - b)

function pirName(mm: number) {
  if (mm === 140) return 'PIR DIK 2 x 70 MM ( AL ).'
  if (mm === 160) return 'PIR DIK 2 x 80 MM ( AL ).'
  return `PIR DIK ${mm} MM ( AL ).`
}

for (const mm of pirThicknesses) posts[pirPosts[mm]] = { name: pirName(mm), unit: 'm²' }
// EPS from 20 to 200 mm in steps of 10: 7000.0045.0305 to 7000.0045.0395.
for (let mm = 20; mm <= 200; mm += 10) {
  posts[`7000.0045.0${305 + (mm - 20) / 2}`] = { name: `EPS TYPE 100 DIK ${mm} MM.`, unit: 'm²' }
}

export function cataloguePost(postNumber: string): CataloguePost | undefined {
  return posts[postNumber]
}

/** The insulation post for a thickness: PIR when it exists, else XPS (20 mm) or EPS. */
export function insulationPost(mm: number): { postNumber: string; material: string } | null {
  if (pirPosts[mm]) return { postNumber: pirPosts[mm], material: 'PIR' }
  if (mm === 20) return { postNumber: '7000.0045.0210', material: 'XPS' }
  if (mm > 20 && mm <= 200 && mm % 10 === 0) {
    return { postNumber: `7000.0045.0${305 + (mm - 20) / 2}`, material: 'EPS' }
  }
  return null
}

const chapters: Record<string, string> = {
  '0005': 'General', '0020': 'Preparation', '0025': 'Demolition and removal',
  '0028': 'Roof deck and edges', '0030': 'Vapour control layer', '0045': 'Insulation',
  '0055': 'Insulation', '0070': 'Roof covering', '0071': 'Roof covering',
  '0086': 'Details, edge strips and connections', '0087': 'Details, edge strips and connections',
  '0089': 'Details, edge strips and connections', '0095': 'Skylights', '0096': 'Skylights',
  '0100': 'Roof trims', '0110': 'Ventilation',
}

export function chapterOf(postNumber: string) {
  return chapters[postNumber.slice(5, 9)] ?? 'Other'
}
