import assert from 'node:assert/strict';
const initial={groups:[],floor:0,cursor:0,applied:[],pending:[],failed:false};
const key=s=>JSON.stringify(s);
function explore(mut='none'){
  const q=[initial],seen=new Set([key(initial)]);let edges=0,loss=0,compacted=0,replays=0;
  for(let i=0;i<q.length;i++){
    const s=q[i];
    if(s.applied.some((x,j)=>x!==j+1))return {violation:'gap or duplicate applied revision'};
    if(s.cursor>s.applied.length)return {violation:'cursor advanced without application'};
    if(s.failed)compacted++;
    const add=(kind,f)=>{const n=structuredClone(s);f(n);edges++;if(kind==='loss')loss++;if(kind==='replay')replays++;const k=key(n);if(!seen.has(k)){seen.add(k);q.push(n);}};
    if(s.groups.length<4)for(const size of [1,2])add('append',n=>n.groups.push(size));
    for(let f=s.floor+1;f<=s.groups.length;f++)add('compact',n=>{n.floor=f;});
    if(s.failed)continue;
    if(!s.pending.length){
      if(s.cursor<s.floor){add('compaction',n=>{if(mut==='skip-compacted')n.cursor=n.floor;else n.failed=true;});}
      else if(s.cursor<s.groups.length)add('page',n=>{let budget=2;for(let r=s.cursor+1;r<=s.groups.length;r++){const size=s.groups[r-1];if(size>budget)break;n.pending.push(r);budget-=size;}});
    }else{
      add('loss',n=>{n.pending=[];});
      add('apply',n=>{for(const r of n.pending){if(mut==='duplicate'||r>n.applied.length)n.applied.push(r);}if(mut==='advance-before-apply')n.applied=s.applied;});
      if(s.pending.at(-1)<=s.applied.length||mut==='advance-before-apply')add('receipt',n=>{n.cursor=n.pending.at(-1);n.pending=[];});
      if(s.pending[0]<=s.applied.length)add('replay',n=>{n.pending=[];});
    }
  }
  return {states:q.length,edges,loss,compacted,replays};
}
const baseline=explore();assert.ok(!baseline.violation&&baseline.loss&&baseline.compacted&&baseline.replays);
const mutants=['skip-compacted','duplicate','advance-before-apply'].map(m=>explore(m).violation);
assert.deepEqual(mutants,['cursor advanced without application','gap or duplicate applied revision','cursor advanced without application']);
console.log(JSON.stringify({baseline,mutants}));
