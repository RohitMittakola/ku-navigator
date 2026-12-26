// Chair centres in the local frames of makeRoom() and makeHall(). Angle is camera yaw.
// Sit from the aisle so standing up always has an unobstructed return position.
const layouts = new Map();
function seats(room){
 const list=[];
 const seat=(x,z,heading=0,action='sit',floor=0)=>list.push({x,z,heading,action,floor});
 if(['digital','class','library'].includes(room.id)){
   const action=room.id==='digital'?'type':'study';
   for(let j=0;j<3;j++)for(const s of [-1,1])for(let k=-1;k<=1;k++)
      seat(s*2.5+k,-2.25+j*2.16+.732,0,action);
 }else if(room.id==='stacks'){
   for(const z of [3.4,6.15])for(let i=-1;i<=1;i++)seat(6.26+1.11*i,z+.045,Math.PI);
 }else if(room.id==='lab'){
   for(const x of [-3.6,-1.8,0,1.8,3.6])seat(x,-room.d+1.18,0,'type');
   for(const s of [-1,1])for(const z of [-3.2,-1.1,1,3.1])seat(s*(room.w-1.18),z,-s*Math.PI/2,'type');
 }else if(room.id==='informatics'){
   for(const x of [-11.4,-9.7,-8,-6.3,-4.6]){
     seat(x,-7.85,0,'type');seat(x,7.85,Math.PI,'type');
   }
   for(const z of [-6.4,-3.8,-1.2,1.4,4,6.6])seat(-11.3,z,Math.PI/2,'type');
   for(const z of [-6,-3,0])seat(-4.8,z,-Math.PI/2,'type');
   for(let r=0;r<5;r++)for(const s of [-1,1])for(let i=0;i<3;i++){
     seat(8.05+s*(1.18+i*1.02),-3.8+r*1.65);
     if(r<4)seat(8.05+s*(1.15+i*1.05),-3.8+r*2.25,0,'sit',4.2);
   }
   for(const x of [-10.2,-5.9])for(let i=-1;i<=1;i++)for(let r=0;r<4;r++)
     seat(x+i,-3.8+r*2.25+.7,0,'study',4.2);
 }
 return list;
}
const prompts={type:'Use computer',study:'Study at desk',sit:'Take a seat'};
export function availableSeat(room,pos,groundY,others){
 if(!room)return;
 if(!layouts.has(room.id))layouts.set(room.id,seats(room));
 let best,limit=1.78;
 for(const seat of layouts.get(room.id)){
   const distance=Math.hypot(pos.x-seat.x,pos.z-seat.z);
   if(distance>limit||Math.abs(seat.floor-groundY)>.2)continue;
   let occupied=false;
   for(const person of others.values()){
     const p=person.pose;
     if(p?.zone===room.id&&Math.abs((p.floor||0)-seat.floor)<.35&&Math.hypot(p.x-seat.x,p.z-seat.z)<.43){occupied=true;break}
   }
   if(occupied)continue;
   // Reject approaches through walls or through the body of another desk.
   const t=Math.max(0,1-1.26/distance);
   if(!room.collision.clear(pos.x+(seat.x-pos.x)*t,pos.z+(seat.z-pos.z)*t,groundY))continue;
   best=seat;limit=distance;
 }
 return best;
}
export function seatControl(near,sitting){
 const button=document.getElementById('useSeat');
 const label=sitting?'Stand up':near?prompts[near.action]:'';
 if(button.textContent===label)return;
 button.hidden=!label;
 button.textContent=label;
}
