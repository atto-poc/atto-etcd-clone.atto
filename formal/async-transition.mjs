import assert from 'node:assert/strict';
function page(groups,floor,cursor,budget,mutation='none'){
  if(cursor<floor&&mutation!=='clamp')return {error:'compacted',cursor,events:[]};
  if(cursor<floor)cursor=floor;
  const out=[];let after=cursor;
  for(let rev=cursor+1;rev<=groups.length;rev++){
    const group=groups[rev-1].map(key=>({rev,key}));
    if(group.length>budget-out.length){
      if(mutation==='split'&&out.length<budget)return {cursor:rev,events:[...out,...group.slice(0,budget-out.length)]};
      if(!out.length)return {error:'oversized-revision',cursor,events:[]};
      break;
    }
    out.push(...group);after=rev;
  }
  return {cursor:after,events:out};
}
function verify(mutation='none'){
  let cases=0,pages=0,compacted=0,oversized=0;
  for(let n=0;n<=4;n++)for(let mask=0;mask<2**n;mask++){
    const groups=Array.from({length:n},(_,i)=>mask&(1<<i)?['a','b']:['a']);
    for(let floor=0;floor<=n;floor++)for(let cursor=0;cursor<=n;cursor++)for(let budget=1;budget<=4;budget++){
      cases++;
      const r=page(groups,floor,cursor,budget,mutation);
      if(cursor<floor){compacted++;if(r.error!=='compacted'||r.cursor!==cursor||r.events.length)return {violation:'silent compaction gap'};continue;}
      if(r.error){oversized++;if(r.error!=='oversized-revision'||r.cursor!==cursor||r.events.length||groups[cursor].length<=budget)return {violation:'invalid oversized response'};continue;}
      const want=groups.slice(cursor,r.cursor).flatMap((g,i)=>g.map(key=>({rev:cursor+i+1,key})));
      if(JSON.stringify(want)!==JSON.stringify(r.events))return {violation:'partial revision or missing event'};
      if(r.events.length>budget||r.cursor<cursor||r.cursor>n)return {violation:'page bounds'};
      if(r.cursor<n&&r.events.length+groups[r.cursor].length<=budget)return {violation:'nonmaximal page'};
      // Resume using maximum group size: must emit the complete suffix.
      let after=r.cursor,all=[...r.events];
      while(after<n){const next=page(groups,floor,after,2,mutation);if(next.error||next.cursor<=after)return {violation:'resume stalled'};after=next.cursor;all.push(...next.events);pages++;}
      const complete=groups.slice(cursor).flatMap((g,i)=>g.map(key=>({rev:cursor+i+1,key})));
      if(JSON.stringify(all)!==JSON.stringify(complete))return {violation:'resume gap or duplicate'};
    }
  }
  return {cases,pages,compacted,oversized};
}
const baseline=verify();
assert.ok(!baseline.violation&&baseline.pages&&baseline.compacted&&baseline.oversized);
const mutants=[verify('split').violation,verify('clamp').violation];
assert.deepEqual(mutants,['partial revision or missing event','silent compaction gap']);
console.log(JSON.stringify({baseline,mutants}));
