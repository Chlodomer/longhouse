import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import data from './info.json';
const [scenes,records]=data,$=id=>document.getElementById(id),stage=$('stage'),canvas=document.querySelector('canvas'),svg=document.querySelector('svg'),v=(...a)=>new T.Vector3(...a)
const people={REC:'Werner Haarnagel',PRJ:'Project assumption',SC:'Jan Schuster',ZIM:'W. Haio Zimmermann',LT:'Lund & Thomsen',NL:'J. N. Nielsen',B10:'A. S. Beck et al.',B17:'A. S. Beck et al.',KA:'Jochen Komber',KB:'Jochen Komber',NAS:'Ulf Näsman',BAU:'Bau after Hvass',SCa:'Jan Schuster',SCc:'Jan Schuster'}
const notes={
'Ground':'The base is a display platform. Its outline and thickness do not reproduce the ancient mound.',
'Hearth':'Haarnagel’s excavation, mapped by Schuster and photographed in Zimmermann, places the hearth here. The clay lip and fuel are illustrative.',
'Perimeter':'The low line follows the wall remains in Schuster’s plan after Haarnagel. Its height is symbolic.',
'Post footprints':'Positions approximate the major marks in the excavation drawing. Their outlines do not determine the height or shape of the posts.',
'Wall bases':'Low traces indicate the recorded divisions of the house. Their vertical extent is illustrative.',
'Possible privy and planks':'Schuster labels a possible privy beside the end rooms. The original timbers are represented schematically.',
'Living':'Schuster interprets the end with the hearth as living space. The colour marks its function.',
'Passage':'Schuster identifies a cross passage joining the two side entrances. Keep the slight offsets in view.',
'End rooms':'Schuster distinguishes two small rooms on either side of the end exit. Their precise use is uncertain.',
'Cattle byre':'Zimmermann identifies the stalls and central walkway in the excavation photograph. Schuster maps the same area.',
'Channels':'Zimmermann’s figure 3 shows paired drainage channels in the byre. The boards illustrate their position, not measured depth.',
'Stalls':'Schuster maps surviving stall divisions. Zimmermann’s photograph supports their placement. The woven walls rise to an assumed 1.1 m.',
'Partitions':'Schuster supplies the plan. The height and weaving are choices for this model.',
'Oak posts':'Schuster reports split oak at the site. This project raises approximate support positions to meet the selected roof. See [01] PDF 16–18.',
'Principal frame':'Crossbeams and lengthwise beams join likely post pairs. Their dimensions and assembly are project choices informed by Schuster, [01] PDF 49.',
'Doorways':'The openings follow the plan. Sizes use site parallels from Schuster, [01] PDF 44. House 12 has no surviving thresholds.',
'Wall':'The model uses woven rods and an earth finish. Schuster gives site comparisons for stakes and openings [01] PDF 36 and 44. The 2.05 m wall height is assumed.',
LT:'Jørgen Lund and Viggo Thomsen reconstructed Tofting with a supported ridge and open gable triangles. Their reed covering was inferred. The pitch and span here are project choices.',
NL:'J. N. Nielsen’s Lejre example, reproduced by Schuster, has outer supports and opposing rafters meeting without a ridge beam. The extra supports are hypothetical here.',
BAU:'Flemming Bau’s earlier drawing after Hvass uses later farmhouses as analogies. The highlighted upper members illustrate this approach, reproduced by Näsman.',
NAS:'Bau’s revised drawings after Hedeager reflect Näsman’s doubts about projecting later braces back into the Iron Age. This shows a simplified bay comparison.',
KA:'Komber favours horizontal ties to the outer walls to reduce tension at the connections. This is a Norwegian structural comparison.',
KB:'Komber’s alternative B triangulates the central space with diagonal braces. He prefers alternative A.',
SCa:'Schuster explores closed roof ends with the same ground plan. The number denotes the position of the support in figure 43.',
SCc:'Schuster leaves an opening below the ridge. Compare the closed version with the same support number.',
B10:'Anna Severine Beck and colleagues studied House 10 at Lejre. Two gable openings and a straw ridge allowed smoke to escape. This is an experimental analogy.',
B17:'Beck and colleagues studied Lejre House 17 with closed ends, a turf ridge cap and a woven ridge vent. The experiment recorded light through the vent and smoke escaping through the thatch.'}
const roles={REC:'Excavation record',PRJ:'Inferred form or finish',SC:'Plan interpretation',ZIM:'Excavation reading',LT:'Tofting reconstruction',NL:'Lejre framing study',KA:'Side tie hypothesis',KB:'Diagonal brace hypothesis',B10:'Lejre experiment 10',B17:'Lejre experiment 17',NAS:'Revised frame study',BAU:'Earlier frame study',SCa:'Closed end hypothesis',SCc:'Vented end hypothesis'}
function explain(g){return g.k.startsWith('Loft')?'Beck and colleagues compare loft positions in figure 16. The '+g.k.slice(5)+' m level is a project test height. The low and high pairings are illustrative.':g.k.includes('screen')?'Beck and colleagues describe a '+(g.code=='B10'?'low woven screen in House 10.':'taller open screen in House 17.')+' Only its height is adapted here.':notes[g.k]||notes[g.k.split(' •')[0]]||notes[g.code]}
function title(k){return k.replace('Wall • near','Near wall').replace('Wall • far','Far wall').replace('Wall • ends','End walls').replace('Principal frame','Main beams').replace('Possible privy and planks','Privy site & planks').replace('comparison','bracing').replace('LT • ridge supports','Ridge supports').replace('NL • outer supports','Outer supports').replace('Living','Living area').replace('Channels','Drainage channels').replace('Thatch ','Thatched roof · ')}
const world=new T.Scene(),groups=new Map(),ray=new T.Raycaster(),ortho=new T.OrthographicCamera(-20,20,15,-15,.01,300),inside=new T.PerspectiveCamera(68,1,.035,150)
let renderer,cam=ortho,controls,scene=1,selected='',solo=false,amount=0,colours=false,hidden=new Set(),view='Oblique',active=[],visible=[],pins=[],span=36
function mode(g){return g.k.startsWith('Thatch')?2:/Rafters|ridge supports|outer supports|Principal frame|comparison/.test(g.k)?1:0}
function shift(k){
 if(k.startsWith('Thatch'))return [0,12,0]
 if(k.startsWith('Rafters'))return [0,6,0]
 if(k.includes('ridge supports'))return [0,4,0]
 if(/comparison|outer supports|Principal/.test(k))return [0,2.7,0]
 if(k.includes('Wall •'))return k.endsWith('ends')?[0,1.8,0]:[0,.4,k.endsWith('near')?4.6:-4.6]
 if(k=='Oak posts')return [0,1,0]
 if(k.includes('Loft'))return [0,4,0]
 if(/Partitions|Stalls|screen|Doorways/.test(k))return [0,.7,0]
 return k=='Ground'?[0,-1,0]:[0,0,0]
}
async function init(){
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 world.add(new T.HemisphereLight(0xfffaf1,0xe5e1da,1.69))
 const sun=new T.DirectionalLight(0xfff3dd,2.03);sun.position.set(-10,30,16);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-22,right:22,top:23,bottom:-23,near:.1,far:80});sun.shadow.normalBias=.018;sun.shadow.bias=-.00013;world.add(sun)
 const bin=Uint8Array.from(atob($('data').textContent),c=>c.charCodeAt(0)),bytes=await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();let off=0
 for(const [k,code,ref,status,hex,ids,n,pal,name] of records){
 if(!groups.has(k))groups.set(k,{k,code,ref,status,hex,ids,meshes:[],delta:v(...shift(k))})
 const g=groups.get(k),geo=new T.BufferGeometry(),pos=new Float32Array(n*9),col=new Float32Array(n*9),dv=new DataView(bytes,off)
 for(let j=0;j<n*9;j++)pos[j]=dv.getInt16(j*2,true)/1000
 for(let j=0;j<n;j++){let p=pal[dv.getUint8(n*18+j)];for(let l=0;l<9;l++)col[j*9+l]=p[l%3]}
 off+=n*19;geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('color',new T.BufferAttribute(col,3));geo.computeVertexNormals();geo.computeBoundingBox()
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1}));m.userData.g=g;m.name=name;m.castShadow=m.receiveShadow=true;world.add(m);g.meshes.push(m)
 }
 for(let g of groups.values()){
 let big=g.meshes.reduce((a,b)=>a.geometry.attributes.position.count>b.geometry.attributes.position.count?a:b),a=big.geometry.attributes.position,mid=big.geometry.boundingBox.getCenter(v()),best=Infinity
 mid.y=big.geometry.boundingBox.max.y*.84;
 if(g.k.startsWith('Thatch'))mid.set(5,4,2)
 if(g.k.startsWith('Rafters'))mid.set(-7,2.1,3.75)
 if(g.k=='Doorways')mid.set(4.8,.55,3.8)
 if(g.k=='Wall • near')mid.set(-7,1.1,3.6)
 if(g.k=='Wall • far')mid.set(8,1.6,-3.6)
 if(g.k=='Wall • ends')mid.set(-14.9,1,1)
 if(g.k=='Stalls')mid.set(-9,1,-1.9)
 if(g.k=='Oak posts')mid.set(8,2,2)
 if(g.k=='Principal frame')mid.set(4,3,2)
 let t=v()
 for(let i=0;i<a.count;i+=3){t.fromBufferAttribute(a,i);let d=t.distanceToSquared(mid);if(d<best){best=d;g.pin=t.clone()}}
 }
 setup();$('status').remove()
}
function camera(name){
 view=name;cam=name=='Inside'?inside:ortho;controls?.dispose();controls=new OrbitControls(cam,canvas);controls.maxPolarAngle=Math.PI*.501;controls.minZoom=.3;controls.maxZoom=10;cam.zoom=1
 if(cam==inside){cam.position.set(-11,1.59,0);controls.target.set(-10.9,1.59,0);controls.enablePan=true;controls.zoomSpeed=.5;controls.maxDistance=12;controls.minDistance=.04}
 else{
 let d={Oblique:[-19,25,43],Side:[0,0,50],End:[-50,0,0],Plan:[0,50,.001]}[name]
 cam.position.set(...d);controls.target.set(0,0,0)
 }
 controls.update();controls.addEventListener('change',draw)
 $('hint').textContent=name==='Inside'?'Drag to look around · Select a component for its source':'Drag to orbit · Scroll to zoom · Select a component for its source';for(let el of $('views').children)el.classList.toggle('on',el.textContent==name)
 fit()
}
function fit(){
 const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false)
 inside.aspect=w/h;inside.updateProjectionMatrix()
 if(cam===ortho){
 let box=new T.Box3()
 for(let g of visible)for(let m of g.meshes)box.union(m.geometry.boundingBox.clone().translate(m.position))
 if(box.isEmpty())box.setFromCenterAndSize(v(),v(25,5,8))
 let center=box.getCenter(v()),dir=cam.position.clone().sub(controls.target).normalize()
 cam.position.copy(center).addScaledVector(dir,56);controls.target.copy(center);cam.lookAt(center);cam.updateMatrixWorld()
 let ext=box.clone().applyMatrix4(cam.matrixWorldInverse).getSize(v())
 span=Math.max(4,ext.x*1.09,ext.y*w/h*(amount>.1?1.56:1.37))
 ortho.left=-span/2;ortho.right=span/2;ortho.top=span*h/w/2;ortho.bottom=-ortho.top;ortho.updateProjectionMatrix()
 }
 draw()
}
function draw(){
 if(!controls)return
 renderer.render(world,cam)
 let w=stage.clientWidth,h=stage.clientHeight,sm=w<600,tw=sm?130:163
 let taken=[],html='',lines=''
 for(let g of pins){
  let p=g.pin.clone().add(g.meshes[0].position).project(cam),x=(p.x+1)*w/2,y=(1-p.y)*h/2
  if(Math.abs(p.z)>1||x<0||x>w||y<0||y>h)continue
  let hot=g.k==selected,th=hot?(sm?75:71):(sm?44:49),best=1e6,bx,by
  let top=mode(g)>0||/far|Stalls/.test(g.k)
  let slots=Math.max(1,Math.floor((w-8)/(tw+10)))
  for(let j=0;j<slots;j++)for(let above of [true,false]){
   let a=(j+.5)*w/slots-tw/2,b=above?60:h-th-32
   if(taken.some(([u,t,l])=>a<u+tw+6&&a+tw+6>u&&b<t+l+6&&b+th+6>t))continue
   let score=Math.abs(x-a-tw/2)+Math.abs(y-b-th/2)*.18+(above==top?0:sm?70:230)
   if(score<best){best=score;bx=a;by=b}
  }
  if(bx==null)continue
  taken.push([bx,by,th])
  lines+='<path stroke="'+g.hex+'" fill="none" stroke-width="1.4" d="M'+x+' '+y+' L'+(bx+tw/2)+' '+(by+th/2)+'"/><circle cx="'+x+'" cy="'+y+'" r="4.3" stroke="white" stroke-width="1.5" fill="'+g.hex+'"/>'
  html+='<button class="tag '+(hot?'active':'')+'" data-k="'+g.k+'" style="--c:'+g.hex+';left:'+bx+'px;top:'+by+'px"><strong>'+title(g.k)+'</strong><span>'+people[g.code]+'</span>'+(hot?'<span>'+roles[g.code]+' · '+g.code+'</span>':'')+'</button>'
 }
 $('pins').innerHTML=html;svg.innerHTML=lines
}
let depth=2,side=false
function loadScene(i){
 scene=i;active=[...groups.values()].filter(g=>g.ids.includes(i));hidden.clear();solo=false;side=false
 depth=Math.max(...active.map(mode))
 selected=(active.find(g=>/^Thatch/.test(g.k))||active.find(g=>/comparison|screen|Rafters/.test(g.k))||active.find(g=>g.k=='Hearth')||active[0]).k
 $('scene').value=i
 $('desc').textContent=['House 12 with the roof and near wall removed.','A Tofting-inspired roof on the excavated House 12 plan.','Interior posts with the perimeter walls intact.','Recorded positions with symbolic heights.','Schuster’s floor zones and Zimmermann’s byre.','Short uprights carry the ridge beam.','Outer supports and paired rafters without a ridge beam.','Closed roof ends on the Nielsen frame.','Earlier framing drawn by Flemming Bau.','Revised framing discussed by Näsman.','Komber’s horizontal side ties.','Komber’s diagonal braces across the central span.','Lejre House 10 with two gable openings.','Lejre House 17 with a woven ridge vent.','Low loft and shorter woven screen.','High loft with the screen rising to the deck.'][i]||'Schuster’s end supports, shown with the roof covering removed.'
 update()
}
function choose(k){selected=k;hidden.delete(k);let g=groups.get(k);depth=Math.max(depth,mode(g));if(k=='Wall • near')side=false;update(solo)}
function update(reframe=true){
 let sel=groups.get(selected)
 visible=active.filter(g=> !hidden.has(g.k)&&(!solo||g===sel)&&mode(g)<=depth&&!(side&&g.k=='Wall • near'))
 if(!visible.includes(sel)&&visible.length){sel=visible.find(g=>mode(g)==depth)||visible[0];selected=sel.k}
 for(let g of groups.values())for(let m of g.meshes){
  m.visible=visible.includes(g);if(!m.visible)continue
  m.position.copy(g.delta).multiplyScalar(amount)
  let mat=m.material;if(mat.vertexColors===colours){mat.vertexColors=!colours;mat.needsUpdate=true}
  mat.color.set(colours?g.hex:0xffffff);mat.emissive.set(g===sel?g.hex:0);mat.emissiveIntensity=colours?.14:.037
 }
 let candidates=visible.filter(g=>cam==inside?/Oak posts|Stalls|Channels|Principal/.test(g.k):amount>.1||solo||depth===0||depth===1&&!/^Thatch/.test(g.k)||/Wall • ends|Doorways/.test(g.k)||g.k=='Wall • near'&&view!='Plan'||side&&/Stalls|Hearth/.test(g.k))
 pins=$('labels').checked?[...new Set([...(visible.includes(sel)?[sel]:[]),...candidates.filter(g=>/Wall • near|Hearth|Stalls|Principal frame|Oak posts|Rafters/.test(g.k)),...candidates])].slice(0,stage.clientWidth<600?2:amount>.1?7:cam==inside?3:depth===2?3:5):[]
 $('part').innerHTML=active.map(g=>'<option value="'+g.k+'">'+title(g.k)+'</option>').join('');$('part').value=selected
 $('info').style.borderColor=sel.hex
 $('info').innerHTML='<b>'+people[sel.code]+'</b><p>'+explain(sel)+'</p><small>'+sel.code+' · '+sel.status+'<br>'+sel.ref+'</small>'
 $('layer').innerHTML=active.map(g=>'<div><input type=checkbox aria-label="Show '+title(g.k)+'" data-k="'+g.k+'" '+(visible.includes(g)?'checked':'')+'><i style="background:'+g.hex+'"></i><button data-k="'+g.k+'">'+title(g.k)+'</button></div>').join('')
 $('solo').textContent=solo?'Return to house':'Isolate component'
 if(!visible.length){$('info').innerHTML='All layers hidden. Select a component or reset the view.'}
 $('side').textContent=side?'Restore wall':'Open wall';$('side').disabled=!active.some(g=>g.k=='Wall • near')
 for(let [k,on] of Object.entries({natural:!colours,scholar:colours,side,explode:amount>0,solo}))$(k).classList.toggle('on',on)
 $('explode').textContent=amount?'Reassemble':'Explode'
 for(let [i,e] of [...$('modes').children].entries())e.classList.toggle('on',depth==2-i)
 if(!controls)return; if(reframe){cam.zoom=1;fit()}else draw()
}
function spread(n){amount=n;$('amount').value=Math.round(n*100);solo=false;if(cam==inside&&n)camera('Oblique');update()}
function setup(){
 const btn=(parent,label,fn)=>{let el=document.createElement('button');el.textContent=label;el.onclick=fn;$(parent).append(el)}
 for(let s of ['Oblique','Side','End','Plan','Inside'])btn('views',s,()=>{if(s=='Inside'){if(active.some(g=>g.k=='Oak posts'))selected='Oak posts';amount=0;$('amount').value=0;solo=false}camera(s);update()})
 for(let [i,s] of ['Roof on','Frame','Roof off'].entries())btn('modes',s,()=>{
 let d=2-i;if(Math.max(...active.map(mode))<d)loadScene(scene===6?7:scene===14?12:scene===15?13:1)
 depth=d;solo=false;hidden.clear();if(d===2)side=false;selected=(active.find(g=>mode(g)==d&&/Thatch|Rafters|Hearth/.test(g.k))||active[0]).k;update()})
 $('scene').innerHTML=scenes.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('')
 $('scene').onchange=e=>loadScene(+e.target.value)
 $('side').onclick=()=>{side=!side;solo=false;update()}
 $('labels').onchange=()=>update(false)
 $('scholar').onclick=()=>{colours=true;update(false)}
 $('natural').onclick=()=>{colours=false;update(false)}
 $('part').onchange=e=>choose(e.target.value)
 $('solo').onclick=()=>{solo=!solo;hidden.delete(selected);if(cam==inside)camera('Oblique');update()}
 $('amount').oninput=e=>spread(e.target.value/100)
 $('explode').onclick=()=>spread(amount?0:1)
 $('reset').onclick=()=>{colours=false;$('labels').checked=true;amount=0;$('amount').value=0;loadScene(1);camera('Oblique');update()}
 $('pins').onclick=e=>{let k=e.target.closest('button')?.dataset.k;if(k)choose(k)}
 $('layer').onclick=e=>{let k=e.target.dataset.k;if(!k)return;solo=false;if(e.target.tagName=='BUTTON'||e.target.checked)choose(k);else{hidden.add(k);update()}}
 let down;canvas.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY])
 canvas.addEventListener('click',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>4)return
 let r=canvas.getBoundingClientRect();ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},cam)
 let hit=ray.intersectObjects(visible.flatMap(g=>g.meshes),false)[0];if(hit){let g=hit.object.userData.g;g.pin=hit.point.clone().sub(hit.object.position);choose(g.k)}})
 window.onresize=()=>{fit();update(false)}
 loadScene(1);camera('Oblique')
}
init().catch(e=>{$('status').textContent='Unable to start 3D. Open in a recent browser with WebGL enabled. '+e.message;console.error(e)})
