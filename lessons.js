// Finite searches are over the actual moves, independent of the printed words.
const Lessons=(()=>{
  const minimalCache=new Map();
  function minimal(G,H=G.subgroups.at(-1)){
    const key=G.n+'/'+H.id;
    if(minimalCache.has(key))return minimalCache.get(key);
    const choices=H.members.filter(Boolean).sort((a,b)=>a-b);
    const sets=[];
    // A redundant generator stays redundant in any extension. Also, no
    // minimal generating set has a prefix which already generates H.
    function visit(prefix,start,closure){
      if(closure.size===H.members.length){sets.push(prefix);return}
      for(let i=start;i<choices.length;i++){
        if(closure.has(choices[i]))continue;
        const next=[...prefix,choices[i]],more=G.paths(next);
        if(prefix.some(a=>G.paths(next.filter(b=>a!==b)).size===more.size))continue;
        visit(next,i+1,more);
      }
    }
    visit([],0,G.paths([]));
    sets.sort((a,b)=>a.length-b.length);
    minimalCache.set(key,sets);
    return sets;
  }
  function assessment(G,H,gens){
    const reached=G.paths(gens);
    const extra=[...reached.keys()].filter(a=>!H.members.includes(a));
    const removable=gens.filter(a=>G.paths(gens.filter(b=>b!==a)).size===reached.size);
    return {extra,removable,count:reached.size-extra.length,exact:!extra.length&&reached.size===H.members.length};
  }
  function gcd(a,b){return b?gcd(b,a%b):Math.abs(a)}
  // rf = fr^k and f² = 1 imply r = r^(k²). Conversely the action
  // i -> k*i on Z/d (or Z when d=0) realizes every normal form.
  function rotationModel(m,k){
    const d=gcd(m,k*k-1);
    const mod=i=>d?((i%d)+d)%d:i;
    function move([i,j],letter){
      if(letter==='f')return [i,1-j];
      return [mod(i+(j?k:1)*(letter==='R'?-1:1)),j];
    }
    return {d,move,mod};
  }
  // The two involutions act by alternating edges on the integer line.
  // Equating alternating words of length m identifies vertices 2m apart.
  function mirrorModel(m){
    const mod=i=>m?((i%(2*m))+2*m)%(2*m):i;
    return {d:m,mod,move:(i,letter)=>mod(i+((i%2===0)===(letter==='s')?1:-1))};
  }
  function quotient(G,cluster){
    const {index,blocks}=cluster;
    const rows=blocks.map(A=>blocks.map(B=>{
      const c=index[G.times(A[0],B[0])];
      return A.every(a=>B.every(b=>index[G.times(a,b)]===c))?c:null;
    }));
    return rows.some(row=>row.includes(null))?null:rows;
  }
  return {minimal,assessment,rotationModel,mirrorModel,quotient};
})();
if(typeof module!=='undefined')module.exports=Lessons;

// Progress belongs to this browser and shape. Still work in private windows
// and file viewers where Web Storage may be disabled.
const Notebook=(()=>{
  const memory=new Map();
  function read(id){
    if(memory.has(id))return memory.get(id);
    try{
      const data=JSON.parse(localStorage.getItem('va.ngon.'+id));
      if(Array.isArray(data))return data.filter(s=>typeof s==='string');
    }catch{}
    return [];
  }
  function write(id,items){
    memory.set(id,items);
    try{localStorage.setItem('va.ngon.'+id,JSON.stringify(items));return true}
    catch{return false}
  }
  return {read,write};
})();
