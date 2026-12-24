
const frames={},pending={}
function load(i){
 if(frames[i])return Promise.resolve(frames[i])
 const k=images.indexOf(i)>>1
 if(!pending[k])pending[k]=new Promise((resolve,reject)=>{
 const el=document.createElement('script')
 el.src='assets/'+k+'.js'
 el.onload=()=>{el.remove();resolve()}
 el.onerror=()=>{el.remove();delete pending[k];reject()}
 document.head.append(el)
 })
 return pending[k].then(()=>frames[i])
}
let warm
function preload(i){
 if(navigator.connection?.saveData)return
 load(i).then(src=>{warm=new Image();warm.src=src}).catch(()=>{})
}
async function draw(img,id){
 if(img.dataset.id==id)return
 img.dataset.id=id
 try{
 const url=await load(id),temp=new Image()
 temp.src=url
 if(temp.decode)await temp.decode().catch(()=>{})
 if(img.dataset.id!=id)return
 img.src=url
 if(img.id==='scene'&&!matchMedia('(pointer:coarse)').matches)$('#fog').style.backgroundImage='url('+url+')'
 }catch{
 if(img.dataset.id!=id)return
 delete img.dataset.id
 img.alt='图片加载失败，点击重试'
 img.removeAttribute('src')
 img.onclick=e=>{e.stopPropagation();img.onclick=null;draw(img,id)}
 }
}
const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s),reader=$('article'),dlg=$('dialog'),big=$('#big'),images=[...new Set(pages.map(p=>p[1]))],last=pages.length-1
let pos=0,gi=0,timer
try{pos=Math.min(last,Math.max(0,Number(localStorage.yinian)||0))}catch{}
const icons={'.full':'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15','.toc':'M3 5H4M8 5H21M3 12H4M8 12H21M3 19H4M8 19H21','.gallery':'M3 4H21V20H3ZM3 17L10 10L15 15L18 12L21 15M15 8a1 1 0 1 0 2 0a1 1 0 1 0-2 0','#prev':'M15 5L8 12L15 19','#next':'M9 5L16 12L9 19','#back':'M14 5L7 12L14 19','#hide':'M2 12Q12 -3 22 12Q12 27 2 12ZM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0'}
for(const s in icons)all(s).forEach(b=>b.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24"><path d="'+icons[s]+'"/></svg>'))
function stop(){clearTimeout(timer);timer=null;$('#auto').textContent='自动'}
function play(){stop();if(pos<last){$('#auto').textContent='暂停';timer=setTimeout(()=>{read(pos+1);play()},Math.max(3000,pages[pos][0].length*210))}}
function home(){stop();reader.hidden=true;$('#home').hidden=false;$('#start span').textContent=pos?'继续阅读':'开始阅读'}
function read(n){
 stop();dlg.close();big.hidden=true
 if(n>last)return home()
 pos=Math.max(0,n);try{localStorage.yinian=pos}catch{}
 const [t,i,c]=pages[pos],src=i+'.webp'
 $('#home').hidden=true;reader.hidden=false;reader.classList.remove('clean')
 draw($('#scene'),i)
 $('#words').textContent=t;$('#words').scrollTop=0
 $('#chapter').textContent=chap[c].slice(1).join(' · ')
 $('#count').textContent=(pos+1)+' / '+pages.length
 $('#line').style.width=((pos+1)*100/pages.length)+'%'
 $('#prev').disabled=!pos;$('#next').innerHTML=pos===last?'完结':'<svg viewBox="0 0 24 24"><path d="'+icons['#next']+'"/></svg>'
 for(let j=pos+1;j<=last;j++)if(pages[j][1]!==i){preload(pages[j][1]);break}
}
function show(g){
 stop();$('h2').textContent=g?'画廊':'章节目录'
 const list=$('#items');list.className=g?'grid':'';list.replaceChildren()
 ;(g?images:chap).forEach((a,j)=>{let b=document.createElement('button')
 b.innerHTML=g?'<div class=tile role=img aria-label=插画'+(j+1)+' style="background-position:'+((a-1)%6*20)+'% '+(Math.floor((a-1)/6)*100/22)+'%"></div>':'<span>'+a[1]+'</span>'+a[2]
 b.onclick=()=>g?zoom(j):read(a[0]);list.append(b)})
 dlg.showModal();dlg.scrollTop=0
}
function zoom(j){dlg.close();gi=(j+images.length)%images.length;draw($('#big img'),images[gi]);big.hidden=false}
$('#left').onclick=()=>zoom(gi-1);$('#right').onclick=()=>zoom(gi+1)
$('#jump').onclick=()=>read(pages.findIndex(p=>p[1]===images[gi]))
$('#big .close').onclick=()=>{big.hidden=true;dlg.showModal()}
$('dialog .close').onclick=()=>dlg.close()
dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
all('.toc,#count').forEach(b=>b.onclick=()=>show(false))
all('.gallery').forEach(b=>b.onclick=()=>show(true))
$('#auto').onclick=()=>timer?stop():play()
$('#start').onclick=()=>read(pos);$('#prev').onclick=()=>read(pos-1);$('#next').onclick=()=>read(pos+1)
$('#back').onclick=home;$('#hide').onclick=()=>{stop();reader.classList.add('clean')}
reader.onclick=e=>{if(e.target.closest('button'))return;if(reader.classList.contains('clean'))return reader.classList.remove('clean');read(pos+1)}
document.onkeydown=e=>{if(dlg.open)return
 if(!big.hidden){if(e.key==='Escape')$('#big .close').click();if(e.key.startsWith('Arrow'))zoom(gi+(e.key==='ArrowLeft'?-1:1));return}
 if(reader.hidden)return
 if(e.key==='Escape')home()
 if(['ArrowRight','ArrowLeft',' '].includes(e.key)){e.preventDefault();read(pos+(e.key==='ArrowLeft'?-1:1))}}
$('.full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
if(!document.fullscreenEnabled)$('.full').style.visibility='hidden'
home()

window.addEventListener("load",()=>preload(pages[pos][1]))