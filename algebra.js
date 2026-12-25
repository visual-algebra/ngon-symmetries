// Motion IDs are physical. i + n*j means turn i steps, then flip j times.
// mul(a,b) always performs a then b. times(a,b) reads the written product ab.
// With n = 2 these are the four motions of a nonsquare rectangle.
function makeGroup(n,rtl=false) {
  const size = 2*n, rect = n === 2;
  const name = ['','','Rect','Tri','Sq','Pent','Hex','Hept','Oct'][n];
  const shape = ['','','Rectangle','Triangle','Square','Pentagon','Hexagon','Heptagon','Octagon'][n];
  const elements = Array.from({length:size}, (_,i)=>i);
  const mul = (a,b) => (a%n + (a<n ? b%n : n-b%n))%n + ((a<n)!==(b<n) ? n : 0);
  const times = rtl ? (a,b)=>mul(b,a) : mul;
  const inverse = a => a<n ? (n-a)%n : a;
  const product = (path, start=0) => path.reduce(mul, start);
  const order = a => {
    let k = 1;
    for (let x=a; x; x=mul(x,a)) k++;
    return k;
  };
  const rf = [1,n], st = [n,rtl?n+1:size-1];
  // Shortest directed paths from home, also used for arbitrary generating sets.
  function paths(gens) {
    const queue = [0], routes = new Map([[0,[]]]);
    for (const a of queue) for (const g of gens) {
      const b = mul(a,g);
      if (!routes.has(b)) {
        routes.set(b,[...routes.get(a),g]);
        queue.push(b);
      }
    }
    return routes;
  }
  // Keep s = f, t = fr and st = r in both reading conventions.
  const alternating = paths(rtl?st.slice().reverse():st);
  const flipFirst = notation => (notation==='fr')!==rtl;
  function spelling(a,notation) {
    if (rect) return a ? [a] : [];
    if (notation==='st') return alternating.get(a);
    if (a<n) return Array(a).fill(1);
    return flipFirst(notation) ? [n,...Array((size-a)%n).fill(1)] : [...Array(a-n).fill(1),n];
  }
  const power = k => !k ? '' : k===1 ? 'r' : 'r^'+k;
  function word(a,notation='rf') {
    if (rect) return ['e','r','h','v'][a];
    if (!a) return '1';
    if (notation==='st') {
      const letters=alternating.get(a).map(g=>g===n?'s':'t');
      return (rtl?letters.reverse():letters).join('');
    }
    if (a<n) return power(a);
    const rotation=power(flipFirst(notation)?(size-a)%n:a-n);
    return notation==='fr' ? 'f'+rotation : rotation+'f';
  }
  // A subgroup consists of its rotations and, possibly, one translate
  // of those rotations. A single reflection then suffices.
  const subgroups = [];
  function add(gens) {
    const members = [...paths(gens).keys()];
    if (members.length===size) return;
    subgroups.push({id:subgroups.length,gens,members});
  }
  for (let d=1; d<=n; d++) if (n%d===0) {
    const rotations = d===n ? [] : [d];
    if (rotations.length) add(rotations);
    for (let k=0; k<d; k++) add([...rotations,n+k]);
  }
  // Keep the original explorer indices stable and include the two endpoints.
  add([]);
  subgroups.push({id:subgroups.length,gens:rf,members:elements});
  const contains=(H,K)=>K.members.every(a=>H.members.includes(a));
  function generated(gens) {
    const routes=paths(gens);
    const subgroup=subgroups.find(h=>h.members.length===routes.size&&h.members.every(a=>routes.has(a)));
    return {subgroup,routes};
  }
  // An edge joins comparable subgroups only if no subgroup lies between them.
  function covers(){
    const below=(h,k)=>h!==k&&contains(k,h);
    return subgroups.flatMap(h=>subgroups.filter(k=>below(h,k)&&
      !subgroups.some(u=>below(h,u)&&below(u,k))).map(k=>[h,k]));
  }
  function conjugates(set) {
    return elements.map(g=>set.map(x=>times(times(g,x),inverse(g))));
  }
  function families() {
    const key = members => [...members].sort((a,b)=>a-b).join(',');
    const remaining = new Map(subgroups.map(h=>[key(h.members),h]));
    const result = [];
    for (const h of remaining.values()) {
      const family = [];
      for (const conjugate of conjugates(h.members)) {
        const k = key(conjugate);
        if (remaining.has(k)) {
          family.push(remaining.get(k));
          remaining.delete(k);
        }
      }
      result.push(family.sort((a,b)=>a.id-b.id));
    }
    return result.sort(([a],[b])=>a.members.length-b.members.length);
  }
  // "side" is the position of H in the written product.
  // H on the right gives left cosets gH, and H on the left gives Hg.
  function clusters(members,side) {
    const remaining = new Set(elements), blocks = [], index = [];
    for (const x of remaining) {
      const block = members.map(h=>side==='left' ? times(h,x) : times(x,h));
      for (const y of block) {
        index[y] = blocks.length;
        remaining.delete(y);
      }
      blocks.push(block);
    }
    return {blocks,index,order:blocks.flat()};
  }
  return {n,size,rect,rtl,times,name,shape,elements,mul,inverse,product,order,rf,st,paths,word,spelling,subgroups,families,clusters,contains,covers,generated,conjugates};
}
if (typeof module!=='undefined') module.exports = makeGroup;
