// Seat map model for the Cairo International Stadium concept bowl.
// Everything here is procedural and deterministic (fixed seed) so the same
// seat is taken on every reload.

export const BOWL = {
  A0: 91, B0: 55,
  aisle: 1.35,
  lower: { rows: 37, depth: .80, rise: .40, y0: 1.55, pitch: .524 },
  upper: { rows: 24, depth: .80, rise: .40, y0: 17.15, pitch: .532 },
  upperA: 122, upperB: 85,
  outerA: 153, outerB: 130,
};
export const TRACK = { straight:84.39, radius:36.50, lanes:8, laneWidth:1.22 };

/* Demo price bands, independent of the stadium's actual event prices. */
export const CATS = {
  vip:    { name:'المقصورة', price:900, tint:0x8d3030 },
  first:  { name:'الأولى شمال / أولى يمين', price:350, tint:0x2f4d7d },
  second: { name:'الثانية / الثانية موحدة', price:200, tint:0x8a6a1f },
  third:  { name:'الثالثة شمال / الثالثة يمين', price:120, tint:0x2e6b40 },
};

/* Fixed overview: premium below, second opposite, labelled left/right
   as seen on the reference. The main vs. front premium follows the schematic. */
const SIDE = [[15,40,'first'],[40,61,'third'],[61,90,'third'],
  [90,119,'third'],[119,142,'third'],[142,164,'second'],[164,180,'second']];
export function bowlUnit(t) {
  const soften = n => Math.sign(n) * Math.pow(Math.abs(n), .78);
  return [soften(Math.cos(t)), soften(Math.sin(t))];
}
export function sections(tier) {
  const upper = tier === 'upper';
  const sector = (block,cat,stand,a,b) => ({block,cat,stand,t0:Math.PI/2+a*Math.PI/180,t1:Math.PI/2+b*Math.PI/180});
  return [
    sector('01','vip',upper ? 'المقصورة الرئيسية' : 'المقصورة الأمامية',-15,15),
    ...['L','R'].flatMap((side,i) => SIDE.map(([from,to,cat],j) => {
      const [a,b] = i ? [-to,-from] : [from,to];
      const name = cat === 'first' ? (i ? 'أولى يمين' : 'الأولى شمال') :
        cat === 'third' ? (i ? 'الثالثة يمين' : 'الثالثة شمال') :
        (upper ? 'الثانية موحدة' : 'الثانية');
      return sector(`${side}${String(j + 1).padStart(2,'0')}`,cat,name,a,b);
    })),
  ];
}

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildSeats() {
  const rnd = mulberry32(20261212), seats = [], blocksInfo = [];
  const tiers = [
    { id:'lower', ...BOWL.lower, a0:BOWL.A0, b0:BOWL.B0 },
    { id:'upper', ...BOWL.upper, a0:BOWL.upperA, b0:BOWL.upperB },
  ];
  for (const tier of tiers) for (const seg of sections(tier.id)) {
    const list = [];
    const c = CATS[seg.cat];
    const stand = seg.stand;
    const fill = .15 + rnd() * .22;
    for (let r = 0; r < tier.rows; r++) {
      const a = tier.a0 + r * tier.depth + .40, b = tier.b0 + r * tier.depth + .40;
      const ts = [], ds = [];
      let length = 0, px, pz;
      for(let k=0;k<=160;k++){
        const t=seg.t0+(seg.t1-seg.t0)*k/160, [u,v]=bowlUnit(t);
        const x=a*u,z=b*v;
        if(k) length+=Math.hypot(x-px,z-pz);
        ts.push(t); ds.push(length); px=x; pz=z;
      }
      const usable=length-BOWL.aisle, n=Math.floor(usable/tier.pitch);
      let cluster = 0, k=1;
      for (let j=0;j<n;j++) {
        const dist=BOWL.aisle/2+(j+.5)*usable/n;
        while(k<ds.length-1&&ds[k]<dist) k++;
        const t=ts[k-1]+(ts[k]-ts[k-1])*(dist-ds[k-1])/(ds[k]-ds[k-1]);
        const [u,v] = bowlUnit(t);
        const x = a * u, z = b * v, y = tier.y0 + r * tier.rise;
        if (!cluster && rnd() < fill / 2.3) cluster = 1 + Math.floor(rnd() * 4);
        const taken = cluster > 0;
        if (taken) cluster--;
        const s = { i:seats.length, tier:tier.id, block:seg.block, cat:seg.cat, stand,
          row:r+1, num:j+1, x,y,z, rotY:Math.atan2(-x,-z), taken, price:c.price,
          label:`${stand} · ${seg.block} · صف ${r+1} · مقعد ${j+1}` };
        seats.push(s); list.push(s);
      }
    }
    blocksInfo.push({ key:`${tier.id}-${seg.block}`, tier:tier.id, block:seg.block,
      label:`${stand} · ${seg.block}`, seats:list });
  }
  return { seats, blocksInfo };
}
