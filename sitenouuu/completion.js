
import * as T from '../sitenou/vendor/three.js?v=30a';
import {ease} from '../sitenou/building.js?v=30a';
// All geometry, including the final interior, exists in the same world.
export function completion(scene) {
  const group=new T.Group(); group.name='Full building and interior'; scene.add(group);
  const leafGeo=new T.BufferGeometry();
  const vertices=[],indices=[];
  for(let j=0;j<=8;j++){const phi=Math.PI*j/8;for(let i=0;i<=12;i++){const theta=2*Math.PI*i/12;vertices.push(.20*Math.sin(phi)*Math.cos(theta),.20*Math.cos(phi),.20*Math.sin(phi)*Math.sin(theta));}}
  for(let j=0;j<8;j++)for(let i=0;i<12;i++){const a=j*13+i,b=a+13;indices.push(a,a+1,b,a+1,b+1,b);}
  leafGeo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));leafGeo.setIndex(indices);leafGeo.computeVertexNormals();
  const cube=new T.BoxGeometry(), parts=[], fronts=[], xs=[-7,-2.65,2.65,7], zs=[-4,0,3.85];
  const materials={};
  const colors={concrete:0xc3b8a8, brick:0xa78066, stone:0xd9cdbb, frame:0x403d39, metal:0xaaa9a5, plaster:0xe7e2d6, wood:0x9e7550, oak:0xc0a17e, dark:0x393732, fabric:0xada89a, cushion:0xe6d9c8, wire:0x9e513a, water:0x627d86, tile:0xbeb7ab, light:0xf6d9a2, soil:0x655d50, plant:0x55694a};
  for(const [k,c] of Object.entries(colors)) materials[k]=new T.MeshStandardMaterial({color:c,roughness:k==='metal'?.36:k==='tile'?.42:.78,metalness:k==='metal'?.6:k==='frame'?.25:0,emissive:k==='light'?0xffcc88:0,emissiveIntensity:k==='light'?.45:0});
  materials.glass=new T.MeshStandardMaterial({color:0x98b3b9,transparent:true,opacity:.23,roughness:.17,metalness:.08,depthWrite:false});
  const frontMats=new Map();
  function mat(k,front){if(!front)return materials[k];if(!frontMats.has(k)){const m=materials[k].clone();m.transparent=true;frontMats.set(k,m);}return frontMats.get(k);}
  function box(k,x,y,z,w,h,d,a,b,axis='y',front=false){
    const m=new T.Mesh(cube,mat(k,front));m.castShadow=k!=='glass';m.receiveShadow=true;
    m.position.set(x,y,z);m.scale.set(w,h,d);group.add(m);
    parts.push({m,x,y,z,w,h,d,a,b,axis,front,k}); if(front)fronts.push(m);
    return m;
  }
  function rod(k,x1,y1,z1,x2,y2,z2,r,a,b){
    const start=new T.Vector3(x1,y1,z1),end=new T.Vector3(x2,y2,z2),delta=end.clone().sub(start),length=delta.length();
    const m=new T.Mesh(new T.CylinderGeometry(r,r,length,8),materials[k]);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());m.castShadow=true;group.add(m);
    parts.push({m,a,b,rod:true,start,end});return m;
  }
  // Continue exactly above the existing first slab; three occupied levels total.
  for(let level=1;level<=2;level++){
    const y=3.526+(level-1)*3.38, a=.30+(level-1)*.098;
    xs.forEach((x,i)=>zs.forEach((z,j)=>{
      const s=a+.003*(i+j);
      for(const dx of [-.135,.135])for(const dz of [-.135,.135])box('metal',x+dx,y+1.48,z+dz,.026,3.01,.026,s,s+.024);
      box('concrete',x,y+1.48,z,.39,2.96,.39,s+.015,s+.052);
    }));
    zs.forEach((z,j)=>box('concrete',0,y+2.91,z,14.4,.35,.39,a+.044+j*.004,a+.068+j*.004,'x'));
    xs.forEach((x,i)=>box('concrete',x,y+2.91,-.075,.39,.35,8.23,a+.047+i*.003,a+.072+i*.003,'z'));
    for(let j=0;j<8;j++)box('concrete',0,y+3.23,-4.59375+j*1.3125,16.2,.287,1.3125,a+.07+j*.002,a+.091+j*.001,'x');
    box('concrete',-6.75,y+1.48,-1.3,.22,2.96,5.16,a+.024,a+.062);
    box('concrete',-4.69,y+1.48,-2,.21,2.96,3.8,a+.027,a+.064);
  }
  const bases=[.162,3.526,6.906];
  // Perimeter cladding with real openings, lintels, mullions and recessed glass.
  bases.forEach((y,l)=>{
    const a=.497+l*.012;
    box('stone',0,y+1.47,-5.12,16.15,2.94,.24,a,a+.04,'x');
    for(const x of [-8,8]){
      for(let j=0;j<3;j++){
        const z=-3.46+j*3.46;
        box('stone',x,y+.44,z,.24,.88,3.46,a+.004,a+.035,'z');
        box('stone',x,y+2.73,z,.24,.42,3.46,a+.018,a+.052,'z');
        box('frame',x,y+1.74,z,.14,1.7,2.84,a+.035,a+.06,'z');
        box('glass',x+(x>0?.025:-.025),y+1.74,z,.15,1.56,2.68,a+.043,a+.068,'z');
        box('stone',x,y+1.7,z-1.53,.25,2.1,.36,a+.01,a+.049);
      }
    }
    for(let i=0;i<4;i++){
      const x=-6.075+i*4.05,s=a+i*.004;
      box('stone',x,y+.37,5.12,4.05,.74,.26,s,s+.026,'x',true);
      box('stone',x,y+2.78,5.12,4.05,.36,.26,s+.018,s+.048,'x',true);
      box('stone',x-1.87,y+1.67,5.12,.31,2.0,.28,s+.012,s+.043,'y',true);
      box('frame',x,y+.81,5.14,3.72,.12,.14,s+.034,s+.058,'x',true);
      box('frame',x,y+2.51,5.14,3.72,.12,.14,s+.034,s+.058,'x',true);
      for(const dx of [-1.8,0,1.8])box('frame',x+dx,y+1.65,5.14,.09,1.72,.13,s+.036,s+.061,'y',true);
      box('glass',x,y+1.66,5.14,3.56,1.65,.035,s+.043,s+.07,'x',true);
      box('stone',x,y+.72,5.28,3.82,.08,.39,s+.04,s+.064,'x',true);
    }
  });
  box('stone',0,10.36,-5.12,16.2,.48,.25,.55,.59,'x');
  for(const x of [-8,8])box('stone',x,10.36,0,.25,.48,10.5,.55,.59,'z');
  box('stone',0,10.36,5.12,16.2,.48,.25,.55,.59,'x',true);
  // Drywall systems: tracks, studs, then board skins. Keep other bays visible.
  bases.forEach((y,l)=>{
    const a=.615+l*.014;
    for(const x of [-2.65,2.65]){
      box('metal',x,y+.035,1.94,.12,.07,6.0,a,a+.014,'z');
      box('metal',x,y+2.8,1.94,.12,.065,6.0,a+.004,a+.018,'z');
      for(let j=0;j<11;j++)box('metal',x,y+1.42,-.9+j*.55,.10,2.76,.046,a+.009+j*.0013,a+.028+j*.001,'y');
      for(let j=0;j<5;j++)box('plaster',x+.064,y+1.42,-.41+j*1.16,.025,2.81,1.16,a+.038+j*.004,a+.053+j*.004,'z');
    }
    for(let i=0;i<7;i++)box('metal',.6,y+2.76,-3.6+i*1.12,10.8,.05,.05,.66+l*.01,.689+l*.01,'x');
    // Separate wiring and plumbing traces in the left-hand service bay.
    for(let j=0;j<3;j++){
      const x=-3.2-j*.26;
      rod('wire',x,y+.55,-3.9,x,y+2.6,-3.9,.026,.668+l*.009+j*.003,.698+l*.009+j*.003);
      rod('wire',x,y+2.6,-3.9,x,y+2.6,2.9,.025,.691+l*.009,.719+l*.009);
      rod('water',-6.3+j*.15,y+.2,3.5,-6.3+j*.15,y+2.4,3.5,.045,.68+l*.01,.717+l*.01);
    }
    for(let i=0;i<6;i++)for(let j=0;j<6;j++)box('tile',-1.98+i*.62,y+.021,-3.5+j*.62,.61,.043,.61,.714+(i+j)*.0018+l*.009,.736+(i+j)*.0018+l*.009,'x');
  });
  // The upper-front-right bay is the actual room the camera enters.
  const y=bases[2],a=.75;
  box('plaster',5.3,y+1.43,-.14,5.25,2.86,.12,a,a+.038,'x');
  box('plaster',7.86,y+1.43,2.52,.12,2.86,5.1,a,a+.039,'z');
  box('plaster',2.74,y+1.43,2.5,.09,2.86,5.12,a,a+.04,'z');
  for(let i=0;i<20;i++)box('oak',2.86+i*.25,y+.044,2.5,.244,.055,5.12,a+.008+i*.001,a+.034+i*.001,'z');
  box('plaster',5.3,y+2.83,2.5,5.12,.11,5.15,.775,.81,'z');
  for(let i=0;i<5;i++)box('light',3.25+i*.95,y+2.762,.45,.24,.026,.045,.79+i*.003,.815+i*.003,'x');
  // Recessed slat wall, TV and cabinet.
  for(let i=0;i<24;i++)box('wood',3.02+i*.19,y+1.42,-.055,.123,2.76,.055,.795+i*.001,.825+i*.001,'y');
  box('dark',5.28,y+1.71,.012,2.35,1.27,.075,.825,.846,'x');
  box('frame',5.28,y+1.71,.058,2.25,1.17,.022,.837,.854,'x');
  box('wood',5.28,y+.37,.37,3.0,.55,.63,.824,.852,'x');
  for(const x of [4.28,5.28,6.28])box('oak',x,y+.37,.701,.96,.49,.03,.841,.866,'x');
  // Sofa faces the media wall, with cushions, separate upholstered components.
  box('fabric',5.3,y+.26,3.62,3.44,.39,.99,.839,.866,'x');
  box('fabric',5.3,y+.65,4.02,3.44,.85,.28,.847,.875,'x');
  for(const x of [3.65,6.95])box('fabric',x,y+.57,3.58,.22,.65,1.05,.85,.88,'y');
  for(let i=0;i<3;i++){
    const x=4.22+i*1.08;
    box('cushion',x,y+.49,3.56,1.02,.16,.75,.859+i*.003,.884+i*.003,'x');
    box('cushion',x,y+.81,3.88,1.01,.48,.18,.861+i*.003,.888+i*.003,'y');
  }
  box('fabric',5.28,y+.081,2.18,3.5,.023,2.65,.826,.86,'z');
  box('wood',5.2,y+.47,2.05,1.55,.105,.8,.87,.9,'x');
  for(const dx of [-.62,.62])for(const dz of [-.29,.29])box('dark',5.2+dx,y+.26,2.05+dz,.07,.41,.07,.856,.883);
  box('stone',7.48,y+.23,.67,.48,.38,.48,.867,.895);
  rod('wood',7.48,y+.4,.67,7.48,y+1.24,.67,.045,.88,.91);
  for(let i=0;i<9;i++){
    const angle=i*2.399;
    const m=new T.Mesh(leafGeo,materials.plant);
    m.position.set(7.48+Math.cos(angle)*.24,y+1.07+i*.05,.67+Math.sin(angle)*.24);m.scale.set(.8,1.3,.52);
    group.add(m); parts.push({m,a:.89+i*.002,b:.92+i*.002,leaf:true,scale:m.scale.clone()});
  }
  const lamp=new T.DirectionalLight(0xffd8a4,0);lamp.position.set(5.3,y+2.62,2.1);lamp.target.position.set(5.3,y+.2,1.2);scene.add(lamp,lamp.target);
  function update(t){
    group.visible=t>.30;
    const cut=ease(.585,.665,t);
    const pass=ease(.82,.895,t);
    for(const [k,m] of frontMats){m.opacity=(k==='glass'?.23:1)*(1-.88*cut)*(1-pass);m.depthWrite=cut<.05&&k!=='glass';}
    for(const p of parts){
      const q=ease(p.a,p.b,t);
      p.m.visible=q>.0001&&(!p.front||pass<.999);
      if(!p.m.visible)continue;
      if(p.rod){p.m.scale.set(1,q,1);p.m.position.copy(p.start).lerp(p.end,q*.5);continue;}
      if(p.leaf){p.m.scale.copy(p.scale).multiplyScalar(q);continue;}
      const w=p.w*(p.axis==='x'?q:1),h=p.h*(p.axis==='y'?q:1),d=p.d*(p.axis==='z'?q:1);
      p.m.scale.set(w,h,d);p.m.position.set(p.x+(w-p.w)/2,p.y+(h-p.h)/2,p.z+(d-p.d)/2);
      p.m.castShadow=p.k!=='glass'&&(!p.front||cut<.15);
    }
    lamp.intensity=.85*ease(.78,.93,t);
  }
  update(0);return update;
}
