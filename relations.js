// Signed words use 1,2 for the two formal generators and -1,-2 for inverses.
// All decisions concern the abstract presentation, after a separate truth
// check in the selected group. A resource limit never proves infinitude.
const Relations=(()=>{
  const inverse=w=>w.slice().reverse().map(a=>-a);
  function reduce(w,cyclic=false){
    const out=[];
    for(const a of w)if(out.at(-1)===-a)out.pop();else out.push(a);
    if(cyclic)while(out.length>1&&out[0]===-out.at(-1)){out.shift();out.pop()}
    return out;
  }
  const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
  const digits='⁰¹²³⁴⁵⁶⁷⁸⁹';
  function parse(text,names){
    const s=text.toLowerCase().replace(/\s+/g,'').replace(/−/g,'-')
      .replace(/\^\{(-?\d+)\}/g,'^$1')
      .replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,v=>'^'+[...v].map(c=>c==='⁻'?'-':digits.indexOf(c)).join(''));
    let i=0;
    const fail=()=>{throw Error('Use '+names.join(' and ')+', parentheses, 1 and integer powers such as '+names[0]+'^-1.')};
    if(!s.length||s.length>200)fail();
    function word(){
      let out=[],need=true;
      while(i<s.length&&s[i]!==')'){
        const c=s[i++];
        if(c==='·'||c==='*'){if(need)fail();need=true;continue}
        let part;
        if(c==='('){part=word();if(s[i++]!==')')fail()}
        else if(c==='1'||c==='e')part=[];
        else if(names.includes(c))part=[names.indexOf(c)+1];
        else fail();
        let n=1;
        if(s[i]==='^'||/[0-9]/.test(s[i]||'')){
          if(s[i]==='^')i++;
          const exp=s.slice(i).match(/^-?\d+/);
          if(!exp)fail();
          n=Number(exp[0]);i+=exp[0].length;
        }
        if(Math.abs(n)>96||out.length+Math.abs(n)*part.length>96)throw Error('Use at most 96 letters per side after expanding powers.');
        if(n<0)part=inverse(part);
        for(let j=0;j<Math.abs(n);j++)out.push(...part);
        need=false;
      }
      if(need)fail();
      return out;
    }
    const out=word();if(i!==s.length)fail();return out;
  }
  function format(w,names,id='1'){
    let s='';
    for(let i=0;i<w.length;){
      const a=w[i];let j=i+1;
      while(w[j]===a)j++;
      const k=(j-i)*Math.sign(a);
      s+=names[Math.abs(a)-1]+(k===1?'':[...String(k)].map(c=>c==='-'?'⁻':digits[c]).join(''));
      i=j;
    }
    return s||id;
  }
  function moves(G,gens,w){
    const path=w.map(a=>a>0?gens[a-1]:G.inverse(gens[-a-1]));
    return G.rtl?path.reverse():path;
  }
  const end=(G,gens,w)=>G.product(moves(G,gens,w));
  function check(G,gens,names,text){
    const sides=text.split('=').map(s=>parse(s,names));
    if(sides.length===1)sides.push([]);
    const rows=[];
    for(let i=1;i<sides.length;i++){
      // In a chain ending in the identity display each power as
      // its own equation, just as in the chapter presentations.
      const left=sides[i-1],right=sides.at(-1).length?sides[i]:[];
      const a=end(G,gens,left),b=end(G,gens,right);
      if(a!==b)return {error:{left,right,a,b}};
      rows.push({left,right,rel:reduce([...left,...inverse(right)],true)});
    }
    return {rows};
  }

  // Exact free product normal forms, including simple changes of basis
  // such as replacing f by rf. A power of a single letter restricts only
  // that cyclic factor. Consecutive equal factors can be combined.
  function freeProduct(rels){
    const substitutions=[[[1],[2]],[[1],[-1,2]],[[1],[1,2]],[[1,-2],[2]],[[1,2],[2]]];
    for(const [index,basis] of substitutions.entries()){
      const subst=w=>reduce(w.flatMap(a=>a>0?basis[a-1]:inverse(basis[-a-1])));
      const parts=rels.map(w=>reduce(subst(w),true));
      if(parts.some(w=>w.some(c=>c!==w[0])))continue;
      const orders=[1,2].map(a=>parts.reduce((n,w)=>Math.abs(w[0])===a?gcd(n,w.length):n,0));
      if(orders.includes(1))continue;
      function normal(w){
        const stack=[];
        for(const c of subst(w)){
          const g=Math.abs(c),n=orders[g-1];
          const value=(stack.at(-1)?.g===g?stack.pop().value:0)+Math.sign(c);
          const v=n?(value%n+n)%n:value;
          if(v)stack.push({g,value:v});
        }
        return stack;
      }
      return {size:Infinity,kind:index?'changed':'free',orders,normal,trivial:w=>!normal(w).length,
        reason:index?'After a change of generators the rules only give separate powers. Alternating between the two factors gives infinitely many words with distinct endpoints.':
        'The rules only restrict the generators separately. Alternating between them gives infinitely many distinct elements.'};
    }
  }
  function powerOrder(rels,a){
    return rels.reduce((n,w)=>w.length&&Math.abs(w[0])===a&&w.every(x=>x===w[0])?gcd(n,w.length):n,0);
  }
  function exactModel(rels){
    if(powerOrder(rels,2)!==2)return;
    if(powerOrder(rels,1)===2){
      const coord=w=>w.reduce((x,a)=>x+((x%2===0)===(Math.abs(a)===1)?1:-1),0);
      const d=rels.reduce((n,w)=>gcd(n,Math.abs(coord(w))/2),0);
      return {kind:'mirrors',d,size:d?2*d:Infinity,trivial:w=>d?coord(w)%(2*d)===0:!coord(w),
        reason:d?'Cancel equal neighboring flips. The remaining letters alternate around a cycle of length '+2*d+'.':
          'Both flips undo themselves. No rule closes the alternating path, so the line extends forever.'};
    }
    // A cyclic conjugate b a^(±1) b a^q specifies the action of b.
    for(const w of rels){
      const split=w.flatMap((a,i)=>Math.abs(a)===2?[i]:[]);
      if(split.length!==2)continue;
      const [i,j]=split;
      let p=w.slice(i+1,j).reduce((x,y)=>x+y,0);
      let q=[...w.slice(j+1),...w.slice(0,i)].reduce((x,y)=>x+y,0);
      if(Math.abs(p)!==1)[p,q]=[q,p];
      if(Math.abs(p)!==1)continue;
      const k=-p*q;
      // Every relator has even flip parity (validated in the target).
      function normal(word){
        let x=0,b=0;
        for(const a of word)if(Math.abs(a)===2)b=1-b;else x+=a*(b?k:1);
        return [x,b];
      }
      const d=rels.reduce((n,v)=>gcd(n,normal(v)[0]),Math.abs(k*k-1));
      return {kind:'rotation',k,d,size:d?2*d:Infinity,trivial:v=>{
        const [x,b]=normal(v);
        return !b&&(d?x%d===0:x===0);
      },reason:d?'The flip carries r to its '+(k===-1?'inverse':'power r^'+k)+'. Applying it twice gives r = r^'+(k*k)+'. Together the rules give r order '+d+', with two rows of '+d+' positions.':
        (k===1?'The generators commute. ':'The flip reverses each turn. ')+'No rule bounds the order of r. Every power of r gives a different vertex.'};
    }
  }
  // Integer translations and reflections x -> s*x + t. A nonzero
  // translation in an image is a certificate of infinitude.
  function infiniteImage(rels,removed){
    for(const signs of [[1,1],[-1,1],[1,-1],[-1,-1]]){
      function form(w){
        let sign=1,x=0,y=0;
        for(const c of w){
          const a=signs[Math.abs(c)-1],coeff=sign*(c>0?1:-a);
          if(Math.abs(c)===1)x+=coeff;else y+=coeff;
          sign*=a;
        }
        return [x,y,sign];
      }
      const forms=rels.map(form);
      if(forms.some(v=>v[2]!==1))continue;
      const [x,y]=forms.find(([a,b])=>a||b)||[0,0];
      for(const [a,b] of x||y?[[y,-x]]:[[1,0],[0,1]]){
        if(forms.some(([u,v])=>a*u+b*v))continue;
        if(removed){
          const [u,v,s]=form(removed);
          if(s!==1||a*u+b*v)return true;
        }else if(signs[0]===1&&a||signs[1]===1&&b||signs.every(s=>s<0)&&a!==b)return true;
      }
    }
    return false;
  }

  // Enumerate the regular action (trivial subgroup). New edges create
  // formal words. Only inverse edges and relator loops can force merges.
  // A complete table gives both a closed list of normal forms and an
  // action distinguishing them. Incomplete tables are discarded.
  function enumerate(rels,local=false){
    const parent=[],edges=[],todo=[],dirs=[1,-1,2,-2];
    let budget=130000;
    const add=()=>{const i=edges.length;edges.push({});parent.push(i);return i};
    function root(i){
      while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}
      return i;
    }
    const step=(v,c)=>{const u=edges[root(v)][c];return u===undefined?u:root(u)};
    function join(a,c,b){
      if(c===0)todo.push([a,0,b]);
      else todo.push([a,c,b],[b,-c,a]);
      while(todo.length){
        const [x,l,y]=todo.pop(),u=root(x),v=root(y),t=l===0?u:step(u,l);
        if(t===undefined){edges[u][l]=v;continue}
        if(t===v)continue;
        const keep=Math.min(t,v),drop=Math.max(t,v);
        parent[drop]=keep;
        for(const dir of dirs)if(edges[drop][dir]!==undefined)todo.push([keep,dir,edges[drop][dir]]);
      }
    }
    add();
    if(local){
      // Draw a provisional ball when the full enumeration is inconclusive.
      // Attach the relation loops, identifying only forced coincidences.
      function read(w,extend){
        let a=0;
        for(const c of w){
          if(extend&&step(a,c)===undefined)join(a,c,add());
          a=step(a,c);
          if(a===undefined)break;
        }
        return a;
      }
      const words=[[]];
      for(const w of words)if(w.length<3)for(const c of dirs)if(w.at(-1)!==-c)words.push(w.concat(c));
      for(const w of words)read(w,true);
      for(const w of words)for(const rel of rels){
        if(!rel.length||budget<0)continue;
        budget-=rel.length;
        const v=read(w.concat(rel.slice(0,-1)),true);
        join(v,rel.at(-1),read(w,false));
      }
      return (w,v)=>{
        const a=read(w,false),b=read(v,false);
        return a!==undefined&&a===b;
      };
    }
    while(budget>0&&parent.length<384){
      let changed=false;
      for(let a=0;a<parent.length;a++)if(root(a)===a)for(const w of rels){
        let u=root(a),v=u,i=0,j=w.length-1;
        while(i<=j&&step(u,w[i])!==undefined)u=step(u,w[i++]);
        while(j>=i&&step(v,-w[j])!==undefined)v=step(v,-w[j--]);
        budget-=w.length+1;
        if(i===j){join(u,w[i],v);changed=true}
        // Front and back scans can meet at distinct vertices even
        // when neither scan has followed the entire word by itself.
        else if(i>j&&u!==v){join(u,0,v);changed=true}
      }
      if(changed)continue;
      const ids=parent.filter((v,i)=>v===i);
      let missing;
      for(const a of ids){
        const c=dirs.find(c=>step(a,c)===undefined);
        if(c){missing=[a,c];break}
      }
      if(missing){join(...missing,add());continue}
      const table=ids.map(a=>Object.fromEntries(dirs.map(c=>[c,ids.indexOf(step(a,c))])));
      const act=(a,w)=>w.reduce((v,c)=>table[v][c],a);
      if(!table.every((row,i)=>dirs.every(c=>row[c]>=0&&table[row[c]][-c]===i)&&rels.every(w=>act(i,w)===i)))return;
      return {size:table.length,kind:'table',table,trivial:w=>act(0,w)===0,
        reason:'Every generator and its inverse now has a destination at every vertex. All the relation paths close, leaving '+table.length+' distinct vertices.'};
    }
  }
  // Before a flip has order two, a relation b^-1 a b = a^k can
  // already determine all products. In b^j a^i form, appending b
  // multiplies i by k. Fractions have denominators that are powers
  // of k. With a finite order we remove any factors shared with k.
  function cyclicExtension(rels){
    const mixed=rels.filter(w=>w.some(x=>x!==w[0]));
    if(mixed.length!==1)return;
    const w=mixed[0],i=w.indexOf(-2);
    if(i<0||w.filter(x=>Math.abs(x)===2).length!==2)return;
    const u=w.slice(i).concat(w.slice(0,i));
    if(u[2]!==2||Math.abs(u[1])!==1)return;
    const k=-u[1]*u.slice(3).reduce((s,x)=>s+x,0);
    if(!k)return;
    const q=powerOrder(rels,2),K=BigInt(k);
    let m=powerOrder(rels,1);
    while(m&&gcd(m,k)>1)m/=gcd(m,k);
    let d=BigInt(m);
    if(q){
      const a=K**BigInt(q)-1n;
      const common=(a,b)=>b?common(b,a%b):a;
      d=common(d,a<0n?-a:a);
    }
    const size=q&&d?d*BigInt(q):Infinity;
    const trivial=w=>{
      let i=0n,j=0,b=1n;
      for(const c of w){
        if(c===2){j++;i*=K}
        else if(c===-2){j--;b*=K}
        else i+=BigInt(c)*b;
        if(d){i%=d;b%=d}
      }
      return i===0n&&(q?j%q===0:j===0);
    };
    return {kind:'extension',size:size===Infinity?Infinity:size<=Number.MAX_SAFE_INTEGER?Number(size):size,trivial,
      reason:!q?'The second generator can advance one step along an infinite line. No rule bounds its order.':
        'Conjugating by the second generator multiplies the first exponent by '+k+'. The two generator orders are '+(d||'infinite')+' and '+q+'.'};
  }
  function solve(rels){
    rels=rels.filter(w=>w.length);
    const exact=exactModel(rels)||freeProduct(rels)||cyclicExtension(rels);
    if(exact)return exact;
    if(infiniteImage(rels))return {size:Infinity,kind:'image',reason:'The rules allow a model on the number line with a nonzero translation. Repeating it reaches infinitely many positions.'};
    return enumerate(rels)||{size:null,kind:'unknown',reason:'The search reached its limit. It has proved neither a finite size nor infinitude.'};
  }
  function analyse(rows){
    const rels=rows.map(r=>r.rel),model=solve(rels);
    const status=rels.map((w,i)=>{
      if(!w.length||rels.some((v,j)=>j!==i&&[v,inverse(v)].some(t=>t.length===w.length&&t.some((_,p)=>w.every((c,l)=>c===t[(p+l)%w.length])))))return 'redundant';
      const rest=rels.filter((_,j)=>j!==i);
      if(infiniteImage(rest,w))return 'needed';
      const other=solve(rest);
      if(other.trivial)return other.trivial(w)?'redundant':'needed';
      if(model.size&&model.size!==Infinity&&other.size===Infinity)return 'needed';
      return 'unknown';
    });
    return {model,status};
  }
  const partial=rows=>enumerate(rows.map(r=>r.rel),true);
  return {partial,parse,format,inverse,end,check,moves,analyse,solve,reduce};
})();
if(typeof module!=='undefined')module.exports=Relations;
