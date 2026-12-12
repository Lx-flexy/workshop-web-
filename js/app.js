// Navigation and 3D viewer
const G={i:S,p:M,o:O},T={c:"Cover",f:"Flow",i:"1 · Input: Sensors",p:"2 · Process: Microcontrollers",o:"3 · Output Devices",e:"Contact"};
const $=s=>document.querySelector(s);$('#mi').src=MASC[0];document.querySelectorAll('.lg').forEach(i=>i.src=LOGO);document.querySelectorAll('.mc').forEach(i=>i.src=MASC[0]);let cur='c',idx=0,v=50,hi=-1;
$('#nav').innerHTML=Object.keys(T).map(k=>`<button data-k="${k}">${T[k]}</button>`).join('');
['i','p','o'].forEach(k=>$('#f'+k).innerHTML=G[k].map((x,i)=>`<button class="chip" data-k="${k}" data-i="${i}">${im(x.n)}${x.n}</button>`).join(''));
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.k)go(b.dataset.k,+b.dataset.i||0)});
function go(k,i){cur=k;$('#cover').style.display=k=='c'?'block':'none';$('#end').style.display=k=='e'?'block':'none';$('#flow').style.display=k=='f'?'':'none';$('#lab').classList.toggle('on','ipo'.includes(k));scrollTo(0,0);document.body.classList.toggle('oncover',k=='c');
document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.k==k));
if(!'ipo'.includes(k))return;idx=i;$('#list').innerHTML=G[k].map((x,j)=>`<button class="${j==i?'on':''}" data-k="${k}" data-i="${j}">${im(x.n)}${x.n}</button>`).join('');show();}
// ---- 3D ----
const cv=$('#cv'),vw=$('#vw'),R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true}),sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,.1,200);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;sc.add(new THREE.HemisphereLight(0xffffff,0x445066,.7));let dl=new THREE.DirectionalLight(0xffffff,.9);dl.position.set(5,9,6);dl.castShadow=true;dl.shadow.mapSize.set(1024,1024);Object.assign(dl.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:30});dl.shadow.bias=-.0005;sc.add(dl);dl=new THREE.DirectionalLight(0xffffff,.4);dl.position.set(-6,3,-5);sc.add(dl);
const Mt=c=>new THREE.MeshStandardMaterial({color:c,roughness:.45,metalness:.2});
const ldr=new THREE.TextureLoader();
let grp,spin=[],pinM=[],led,lbs=[],zoom=1,dist=10,drag=0,lx=0,ly=0,it;
function build(){if(grp)sc.remove(grp);grp=new THREE.Group();spin=[];pinM=[];lbs.forEach(l=>l.remove());lbs=[];it=G[cur][idx];
const add=(m,x,y,z)=>{m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;grp.add(m);return m};
it.ph=0;const ct=CUT[it.n];
if(ct){it.ph=1;const ar=ct[1],w=ar>=1?6.4:6.4*ar,h=ar>=1?6.4/ar:6.4;it.W=w;it.D=h;
const t=ldr.load((window.OFFLINE_TEX||{})[ct[0]]||ct[0]);t.anisotropy=8;
for(let k=7;k>=1;k--){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,color:0x34207a,alphaTest:.5,side:THREE.DoubleSide}));m.position.z=-k*.025;grp.add(m)}
const fr=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,alphaTest:.5,side:THREE.DoubleSide}));grp.add(fr);
pinM=[];led=null;grp.rotation.set(0,0,0);it.t0=performance.now();sc.add(grp);dist=Math.max(w,h)*1.25+3;zoom=1;rs();return}
const tx=TEX[it.n];
if(tx){const ar=tx[1];it.W=ar>=1?6.4:6.4*ar;it.D=ar>=1?6.4/ar:6.4;it.p=[];it.tex=1;
const t=ldr.load(tx[0]);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;const side=new THREE.MeshStandardMaterial({color:0x1d3a6b,roughness:.6}),top=new THREE.MeshStandardMaterial({map:t,roughness:.55,metalness:.05});
add(new THREE.Mesh(new THREE.BoxGeometry(it.W,.2,it.D),[side,side,top,side,side,side]),0,0,0)}
else{it.tex=0;add(new THREE.Mesh(new THREE.BoxGeometry(it.W,.15,it.D),new THREE.MeshStandardMaterial({color:it.c,roughness:.6,metalness:.05})),0,0,0);
[[-1,-1],[1,-1]].forEach(q=>add(new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,.17,20),Mt(0xdddddd)),q[0]*(it.W/2-.3),.01,q[1]*(it.D/2-.3)));
for(let k=0;k<3;k++)add(new THREE.Mesh(new THREE.BoxGeometry(.28,.07,.14),Mt(0x1a1a1a)),-it.W/2+1.6+k*.45,.11,it.D/2-.85)}
const fl=new THREE.Mesh(new THREE.PlaneGeometry(40,40),new THREE.ShadowMaterial({opacity:.28}));fl.rotation.x=-1.5708;fl.position.y=-.12;fl.receiveShadow=true;grp.add(fl);
it.p.forEach(p=>{const t=p[0];
if(t=='b')add(new THREE.Mesh(new THREE.BoxGeometry(p[3],p[5],p[4]),Mt(p[6])),p[1],.075+p[5]/2,p[2]);
else if(t=='c')add(new THREE.Mesh(new THREE.CylinderGeometry(p[3],p[3],p[4],28),Mt(p[5])),p[1],.075+p[4]/2,p[2]);
else if(t=='s')add(new THREE.Mesh(new THREE.SphereGeometry(p[3],28,14,0,6.283,0,1.5708),Mt(p[4])),p[1],.075,p[2]);
else if(t=='h'){const m=new THREE.Mesh(new THREE.CylinderGeometry(p[4],p[4],p[5],28),Mt(p[6]));m.rotation.z=1.5708;add(m,p[1],p[2],p[3])}
else if(t=='w'){const g=new THREE.Group(),th=p[6]||.15,m=new THREE.Mesh(new THREE.CylinderGeometry(p[4],p[4],th,32),Mt(p[5]));m.rotation.z=1.5708;g.add(m);
g.add(new THREE.Mesh(new THREE.BoxGeometry(th+.04,.14,p[4]*1.7),Mt(0xffffff)));add(g,p[1],p[2],p[3]);spin.push(g)}});
led=add(new THREE.Mesh(new THREE.SphereGeometry(.13,16,12),new THREE.MeshStandardMaterial({color:0x222222,emissive:0x00ff66,emissiveIntensity:0})),-it.W/2+.3,.2,-it.D/2+.3);
const n=it.pn.length,all=n<=6&&Math.min(.5,(it.W-.6)/n)>=.45;it.all=all&&!it.tex;
it.pn.forEach((q,i)=>{let x,z;if(n<=8){const sp=Math.min(.5,(it.W-.6)/n);x=(i-(n-1)/2)*sp;z=it.D/2-.25}
else{const a=Math.ceil(n/2),top=i<a,k=top?i:i-a,m=top?a:n-a,sp=(it.W-1.6)/Math.max(m-1,1);x=-(it.W-1.6)/2+k*sp;z=top?-it.D/2+.25:it.D/2-.25}
const up=n>8?.55:0;if(!it.tex)add(new THREE.Mesh(new THREE.BoxGeometry(.2,.22,.2),Mt(0x0d0d0d)),x,.075+.11+up,z);const pm=add(new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.62,10),new THREE.MeshStandardMaterial({color:0xf2c230,metalness:.95,roughness:.22,emissive:0xff2200,emissiveIntensity:0})),x,.075+.31+up+(it.tex?.1:0),z);pm.visible=!it.tex;
pinM.push(pm);const l=document.createElement('div');l.className='lb';l.textContent=q[0];l.style.display='none';vw.appendChild(l);lbs.push(l)});
grp.rotation.set(.25,-.5,0);sc.add(grp);dist=Math.max(it.W,it.D)*1.15+4;zoom=1;rs();}
function rs(){const w=vw.clientWidth,h=vw.clientHeight;R.setSize(w,h,false);R.setPixelRatio(Math.min(devicePixelRatio,2));cam.aspect=w/h;cam.updateProjectionMatrix()}
new ResizeObserver(rs).observe(vw);
let sx=0,sy=0;cv.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;drag=1;lx=e.clientX;ly=e.clientY;cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointerup',e=>{drag=0;if(Math.hypot(e.clientX-sx,e.clientY-sy)<5&&!$('#vw').classList.contains('fs'))fs(true)});
cv.addEventListener('pointermove',e=>{if(!drag)return;grp.rotation.y+=(e.clientX-lx)*.01;grp.rotation.x=Math.max(-.3,Math.min(1.3,grp.rotation.x+(e.clientY-ly)*.01));lx=e.clientX;ly=e.clientY});
cv.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.4,Math.min(1.6,zoom*(e.deltaY>0?1.08:.93)))},{passive:false});
const vv=new THREE.Vector3();
let pm=false;
function setMode(p){pm=false;$('#ph').style.display=pm?'flex':'none';cv.style.visibility=pm?'hidden':'visible';if(pm){$('#pi').src=IMG[it.n];lbs.forEach(l=>l.style.display='none')}
$('#hint').style.display=pm?'none':'';$('#tg').innerHTML=IMG[it.n]&&0?`<button class="${pm?'':'on'}" data-m="0">3D Model</button><button class="${pm?'on':''}" data-m="1">Real Photo</button>`:'';
document.querySelectorAll('#tg button').forEach(b=>b.onclick=e=>{e.stopPropagation();setMode(b.dataset.m=='1')});read()}
$('#ph').onclick=()=>setMode(false);
function tick(t){requestAnimationFrame(tick);if(!'ipo'.includes(cur)||!grp||pm)return;
if(it.ph){const e=Math.min(1,(performance.now()-it.t0)/650),c1=1.70158,sb=1+(c1+1)*Math.pow(e-1,3)+c1*Math.pow(e-1,2);grp.scale.setScalar(.25+.75*sb);grp.position.z=-5*(1-e);if(!drag){grp.rotation.y*=.88;grp.rotation.x*=.88}else{grp.rotation.y=Math.max(-.5,Math.min(.5,grp.rotation.y));grp.rotation.x=Math.max(-.35,Math.min(.35,grp.rotation.x))}}else if(!drag)grp.rotation.y+=.003;spin.forEach(s=>s.rotation.x+=v/100*.4);
if(it.ph){cam.position.set(0,0,dist*zoom*.8);cam.lookAt(0,0,0)}else{cam.position.set(0,dist*.55*zoom,dist*zoom);cam.lookAt(0,.6,0)}
const on=cur=='i'?v>50:cur=='p'?Math.sin(t*.001*(1+v/8))>0:v>5;if(led){led.material.emissiveIntensity=on?1.5:0;led.material.emissive.set(cur=='i'&&on?0xff2200:0x00ff66)}
R.render(sc,cam);const w=vw.clientWidth,h=vw.clientHeight;
lbs.forEach((l,i)=>{const show=it.all||i==hi;l.style.display=show?'block':'none';if(!show)return;pinM[i].getWorldPosition(vv);vv.y+=.5+(i%2)*.6;vv.project(cam);l.style.left=(vv.x*.5+.5)*w+'px';l.style.top=(-vv.y*.5+.5)*h+'px'})}
requestAnimationFrame(tick);
function mark(){pinM.forEach((p,i)=>{p.material.emissiveIntensity=i==hi?1.2:0;p.scale.set(i==hi?1.8:1,1,i==hi?1.8:1);p.visible=!it.tex||i==hi});document.querySelectorAll('.pin').forEach((b,i)=>b.classList.toggle('on',i==hi))}
function read(){const r=$('#rd');if(!r)return;const _o=cur=='i'?v>50:cur=='p'?v>50:v>5;r.textContent=cur=='i'?`${it.sl}: ${v}% → Output: ${v>50?it.o[1]:it.o[0]}`:cur=='p'?`Load ${v}% → onboard LED blinks faster`:`PWM duty ${v}% → about ${Math.round(it.rpm*v/100)} RPM`;
const pb=$('#pb');if(pb){pb.textContent='● '+r.textContent;pb.style.background=cur=='i'&&_o?'#c0301f':'#10162b'}}
function show(){hi=-1;build();$('#mb').textContent='Used for: '+it.u;const sl=cur=='i'?it.sl:cur=='p'?'Program load':'PWM speed';
$('#side').innerHTML=`<h2>${it.n}</h2><h4>What is it?</h4><p>${it.df}</p><h4>How it works</h4><p>${it.hw}</p><h4>Used for</h4><p>${it.u}</p><h4>Specs</h4><p>${it.sp}</p>
<h4>Pin description </h4>${it.pn.map((q,i)=>`<button class="pin" data-pi="${i}"><b>${q[0]}</b><span>${q[1]}</span></button>`).join('')}
${CUT[it.n]?'':`<div class="sim"><b>Simulate: ${sl}</b><input id="sv" type="range" min="0" max="100" value="${v}"><div id="rd"></div></div>`}`;
if($('#sv'))$('#sv').oninput=e=>{v=+e.target.value;read()};document.querySelectorAll('.pin').forEach(b=>b.onclick=()=>{hi=hi==+b.dataset.pi?-1:+b.dataset.pi;mark()});read();setMode(pm)}
function fs(on){const v=$('#vw');v.classList.toggle('fs',on);document.body.style.overflow=on?'hidden':'';$('#fs').textContent=on?'✕ Exit full screen':'⛶ Full screen';$('#ft').textContent=it?it.n:'';
if(on&&v.requestFullscreen)v.requestFullscreen().catch(()=>{});if(!on&&document.fullscreenElement)document.exitFullscreen();setTimeout(rs,60)}
$('#fs').onclick=()=>fs(!$('#vw').classList.contains('fs'));
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&$('#vw').classList.contains('fs'))fs(false)});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&$('#vw').classList.contains('fs'))fs(false)});
const IC={e:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>'};
function pfi(){const on=!!document.fullscreenElement;$('#pf').innerHTML=on?IC.x:IC.e;$('#pf').title=on?'Exit full screen':'Full screen'}
$('#pf').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(()=>{})};
document.addEventListener('fullscreenchange',pfi);pfi();
document.querySelectorAll('.cst').forEach(st=>st.addEventListener('pointermove',e=>{const r=st.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;st.querySelector('.mw').style.transform=`rotateY(${x*28}deg) rotateX(${-y*16}deg)`}));document.querySelectorAll('.cst').forEach(st=>st.addEventListener('pointerleave',()=>st.querySelector('.mw').style.transform=''));
// ---- page links (#input, #process ...) + browser back button ----
const PAGES={c:'',f:'flow',i:'input',p:'process',o:'output',e:'contact'};
const fromHash=()=>Object.keys(PAGES).find(k=>PAGES[k]===location.hash.slice(1))||'c';
const goBase=go;
go=function(k,i){goBase(k,i);if(fromHash()!==k)history.pushState(null,'',PAGES[k]?'#'+PAGES[k]:location.pathname+location.search)};
addEventListener('popstate',()=>{if($('#vw').classList.contains('fs'))fs(false);goBase(fromHash(),0)});
// ---- left / right arrow keys = previous / next component ----
addEventListener('keydown',e=>{if(!'ipo'.includes(cur)||e.target.tagName==='INPUT'||(e.key!=='ArrowLeft'&&e.key!=='ArrowRight'))return;
e.preventDefault();const n=G[cur].length;go(cur,(idx+(e.key==='ArrowRight'?1:-1)+n)%n);
if($('#vw').classList.contains('fs'))$('#ft').textContent=it.n;});
goBase(fromHash(),0);
