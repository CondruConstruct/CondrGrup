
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
    for(const x of (l===2?[-6.8]:[-2.65,2.65])){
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
    if(l!==2)for(let i=0;i<6;i++)for(let j=0;j<6;j++)box('tile',-1.98+i*.62,y+.021,-3.5+j*.62,.61,.043,.61,.714+(i+j)*.0018+l*.009,.736+(i+j)*.0018+l*.009,'x');
  });

  // Full top-floor office: approximately 120 m² of open working area,
  // a central circulation axis, meeting room and reception/lounge.
  const y=bases[2],a=.743;
  function fixed(k,x,yy,z,w,h,d,s=.80,e=.86,axis='y'){return box(k,x,y+yy,z,w,h,d,s,e,axis);}
  // Continuous oak flooring and a bright acoustic ceiling, no residential partitions.
  for(let i=0;i<51;i++)fixed('oak',-7.75+i*.307,.038,0,.30,.045,10.05,a+i*.0006,a+.024+i*.0006,'z');
  fixed('plaster',0,2.88,0,15.72,.10,10.05,.763,.808,'x');
  fixed('plaster',0,1.45,-4.96,15.7,2.9,.08,.748,.791,'x');
  fixed('plaster',7.86,1.45,0,.09,2.9,9.9,.75,.789,'z');
  // Suspended ceiling bands, black acoustic baffles, and integrated linear LEDs.
  for(let i=0;i<16;i++)fixed('wood',-7.4+i*.95,2.79,-3.0,.10,.12,2.8,.795+i*.0008,.826+i*.0008,'z');
  for(const z of [-3.5,-.8,2.6])for(const x of [-3.8,1.2,5.9]){
    fixed('frame',x,2.78,z,3.3,.065,.105,.802,.835,'x');
    fixed('light',x,2.742,z,3.12,.018,.065,.824,.855,'x');
  }
  // Open-plan desks: 12 stations in three shared islands with generous aisles.
  function desk(x,z,i){
    const s=.817+i*.002;
    fixed('oak',x,.75,z,2.8,.065,1.45,s,s+.023,'x');
    for(const dx of [-1.28,1.28])for(const dz of [-.60,.60])
      fixed('frame',x+dx,.37,z+dz,.055,.73,.055,s-.007,s+.014);
    fixed('fabric',x,.93,z,2.64,.29,.055,s+.016,s+.043,'x');
    for(const dx of [-.69,.69])for(const sign of [-1,1]){
      const xx=x+dx,zz=z+sign*.39,cz=z+sign*1.18;
      fixed('frame',xx,.98,zz,.056,.32,.055,s+.025,s+.051);
      fixed('dark',xx,1.14,zz,.59,.35,.047,s+.034,s+.060,'x');
      fixed('metal',xx,1.14,zz+sign*.025,.54,.30,.008,s+.039,s+.064,'x');
      fixed('dark',xx,.795,z+sign*.60,.36,.018,.15,s+.042,s+.064,'x');
      fixed('plaster',xx+.30,.797,z+sign*.55,.07,.022,.11,s+.043,s+.065);
      // Ergonomic chair: seat, back, arms, pedestal and five-spoke base.
      fixed('fabric',xx,.47,cz,.51,.12,.49,s+.031,s+.06,'x');
      fixed('frame',xx,.77,cz+sign*.22,.49,.53,.078,s+.038,s+.067);
      fixed('fabric',xx,.79,cz+sign*.172,.44,.45,.045,s+.043,s+.070);
      fixed('metal',xx,.25,cz,.065,.40,.065,s+.03,s+.057);
      for(const side of [-1,1]){
        fixed('frame',xx+side*.255,.65,cz,.05,.26,.055,s+.04,s+.068);
        fixed('frame',xx+side*.255,.78,cz,.065,.045,.29,s+.045,s+.07,'z');
      }
      for(let j=0;j<5;j++){const angle=j*Math.PI*2/5,ex=xx+.31*Math.cos(angle),ez=cz+.31*Math.sin(angle);
        rod('frame',xx,y+.08,cz,ex,y+.08,ez,.022,s+.035,s+.062);
        fixed('dark',ex,.044,ez,.075,.075,.065,s+.047,s+.073);
      }
    }
  }
  desk(4.70,-1.85,0);desk(.45,-1.85,1);desk(-3.75,-1.85,2);
  // Separate glass meeting zone on the far left, with open circulation at its entrance.
  fixed('frame',-4.95,1.36,1.0,.07,2.72,3.0,.79,.827,'z');
  fixed('glass',-4.93,1.36,1.0,.025,2.62,2.92,.815,.849,'z');
  for(const z of [-.47,1,2.47])fixed('frame',-4.95,1.36,z,.065,2.72,.055,.803,.839);
  fixed('oak',-6.53,.76,2.55,2.15,.075,1.22,.833,.865,'x');
  for(const x of [-7.3,-5.76])fixed('dark',x,.37,2.55,.12,.73,.70,.82,.855);
  for(const z of [1.57,3.53])for(const x of [-7.02,-6.02]){
    fixed('fabric',x,.48,z,.49,.12,.49,.85,.887,'x');
    fixed('frame',x,.78,z+(z>2.55?.21:-.21),.49,.48,.065,.855,.89);
    fixed('metal',x,.25,z,.065,.42,.065,.84,.88);
  }
  // Warm reception/lounge area beside the panoramic windows.
  fixed('fabric',-.1,.27,3.82,2.8,.40,.83,.845,.878,'x');
  fixed('fabric',-.1,.67,4.13,2.8,.83,.24,.854,.887,'x');
  for(const x of [-1.40,1.20])fixed('fabric',x,.57,3.82,.19,.65,.9,.86,.893);
  for(let i=0;i<3;i++)fixed('cushion',-1.01+i*.90,.51,3.76,.85,.13,.68,.865+i*.003,.896+i*.003,'x');
  fixed('fabric',-.1,.07,2.9,3.5,.026,2.30,.831,.86,'x');
  fixed('stone',-.1,.44,2.64,1.35,.085,.72,.873,.906,'x');
  for(const x of [-.58,.38])fixed('dark',x,.23,2.64,.10,.42,.51,.86,.897);
  // A long storage / coffee wall in the distance, with a marble worktop and wood slats.
  for(let i=0;i<12;i++)fixed('wood',-5.9+i*.48,1.44,-4.84,.16,2.78,.065,.783+i*.002,.825+i*.002);
  fixed('wood',-.25,.48,-4.52,4.6,.92,.67,.824,.86,'x');
  fixed('stone',-.25,.965,-4.52,4.65,.06,.74,.84,.872,'x');
  for(let i=0;i<7;i++)fixed('oak',-2.24+i*.65,.50,-4.17,.62,.84,.026,.84+i*.002,.874+i*.002);
  fixed('dark',1.20,1.15,-4.51,.40,.32,.36,.87,.90);
  // Real geometry plants, planters and foliage add life without textures or images.
  for(const [n,px,pz] of [[0,7.15,3.70],[1,-3.18,4.25],[2,7.20,-4.04],[3,-4.05,-4.02]]){
    fixed('stone',px,.29,pz,.48,.49,.48,.85+n*.003,.891+n*.003);
    fixed('soil',px,.54,pz,.43,.035,.43,.865,.897);
    rod('wood',px,y+.52,pz,px,y+1.65,pz,.035,.874,.914);
    for(let i=0;i<14;i++){
      const angle=i*2.399, m=new T.Mesh(leafGeo,materials.plant);
      m.position.set(px+Math.cos(angle)*(.19+.02*(i%4)),y+1.18+i*.045,pz+Math.sin(angle)*(.19+.02*(i%4)));
      m.scale.set(.9,1.4,.68);m.rotation.y=angle;group.add(m);
      parts.push({m,a:.88+i*.002,b:.925+i*.002,leaf:true,scale:m.scale.clone()});
    }
  }
  const lamp=new T.DirectionalLight(0xffe5c4,0);lamp.position.set(3.5,y+2.65,4.4);lamp.target.position.set(0,y+.2,-1.2);scene.add(lamp,lamp.target);
  function update(t){
    group.visible=t>.30;
    const cut=ease(.585,.665,t);
    const pass=ease(.83,.945,t);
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
    lamp.intensity=1.15*ease(.78,.93,t);
  }
  update(0);return update;
}
