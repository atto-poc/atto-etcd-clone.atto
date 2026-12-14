// Host-only deterministic reference, not native Atto or network qualification.
function verify(){
 const assert=(v,m)=>{if(!v)throw Error(m)};
 class Store{
  constructor(){this.rev=0;this.floor=0;this.clock=0;this.kv=new Map();this.leases=new Map();this.events=[]}
  grant(id,deadline){if(!Number.isSafeInteger(id)||id<=0||!Number.isSafeInteger(deadline)||deadline<=this.clock||this.leases.has(id)||this.leases.size>=4)return false;this.leases.set(id,deadline);return true}
  cas(key,expected,value,lease=0){if(!["a","b"].includes(key)||!Number.isSafeInteger(expected)||expected<0||!Number.isSafeInteger(value)||this.rev>=32||this.events.length>=16||(lease!==0&&(!this.leases.has(lease)||this.leases.get(lease)<=this.clock)))return false;
   if((this.kv.get(key)?.rev||0)!==expected)return false;
   const e={rev:++this.rev,key,value,lease};this.kv.set(key,e);this.events.push(e);return true}
  expire(now){if(!Number.isSafeInteger(now)||now<this.clock)return false;
   const expired=[...this.leases].filter(([,d])=>d<=now).map(([id])=>id);
   const keys=[...this.kv].filter(([,v])=>expired.includes(v.lease)).map(([k])=>k).sort();
   if(keys.length&&(this.rev>=32||this.events.length+keys.length>16))return false;
   this.clock=now;
   if(keys.length){const rev=++this.rev;for(const key of keys){this.kv.delete(key);this.events.push({rev,key,deleted:true})}}
   for(const id of expired)this.leases.delete(id);return true}
  compact(rev){if(!Number.isSafeInteger(rev)||rev<this.floor||rev>this.rev)return false;this.floor=rev;this.events=this.events.filter(e=>e.rev>rev);return true}
  watch(after){if(!Number.isSafeInteger(after)||after<0||after>this.rev)return {error:"invalid"};if(after<this.floor)return {error:"compacted"};return {events:this.events.filter(e=>e.rev>after).map(e=>({...e})),revision:this.rev}}
  snapshot(){return JSON.stringify([this.rev,this.floor,this.clock,[...this.kv],[...this.leases],this.events])}
 }
 let cases=0;
 for(let deadline=1;deadline<=4;deadline++)for(let time=0;time<=5;time++)for(let reverse=0;reverse<=1;reverse++){
  const s=new Store();assert(s.grant(1,deadline),"grant");
  for(const k of reverse?["b","a"]:["a","b"])assert(s.cas(k,0,7,1),"initial CAS");
  const before=s.snapshot();assert(!s.cas("a",0,9)&&s.snapshot()===before,"failed CAS atomic");
  assert(s.expire(time),"expiry");const expired=time>=deadline;
  assert(s.kv.size===(expired?0:2)&&s.rev===(expired?3:2),"lease atomic revision");
  const w=s.watch(2);assert(w.events.length===(expired?2:0),"watch");
  if(expired)assert(w.events.every(e=>e.rev===3&&e.deleted)&&w.events.map(e=>e.key).join("")==="ab","stable expiry order");
  assert(s.compact(2)&&s.watch(1).error==="compacted"&&s.watch(2).events.length===w.events.length,"compaction");
  const snap=s.snapshot();assert(!s.expire(time-1)&&s.snapshot()===snap,"clock regression atomic");cases++;
 }
 const s=new Store();for(let i=0;i<16;i++)assert(s.cas("a",i,i),"capacity fill");const before=s.snapshot();assert(!s.cas("a",16,99)&&s.snapshot()===before,"bounded retention");assert(s.compact(16)&&s.cas("a",16,99),"compaction resumes writes");
 return {cases,capacity:16,scope:"serialized host MVCC"};
}
console.log(JSON.stringify(verify()));
