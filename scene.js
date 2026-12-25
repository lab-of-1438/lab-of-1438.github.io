
const $=s=>document.querySelector(s),letters=[];
for(const n of [...$('#story h1').childNodes])if(n.nodeType===3)n.replaceWith(...[...n.textContent].map(c=>{let el=document.createElement('i');el.textContent=c;letters.push(el);return el}))
const names=['貯蓄・積立','住宅ローン','教育費','出産・育休','FIRE','統合版'],en=['SAVE','HOME','STUDY','BABY','FIRE','LIFE'],tips=['目標まで毎月いくら積み立てる？','月々の返済額はいくら？','進学までにいくら用意する？','育休中の収入はどう変わる？','いつから資産で暮らせる？','家計の未来をまとめて見渡そう。'];
const places=[[18,36],[51,28],[82,39],[37,50],[76,60],[44,71]];
['03_01.png','04_06.png','05_01.png','06_01.png','07_01.png','08_02.png'].forEach((src,j)=>{const b=document.createElement('button'),[x,y]=places[j];b.style.cssText='left:'+(x-15)+'%;top:'+(y-9)+'%;--delay:-'+(j*1.3)+'s';b.innerHTML='<strong>'+en[j]+'</strong><span>'+(j===4?'早期リタイア':names[j])+'</span><img alt="" src="'+src+'">';b.onclick=()=>showDetail(j);$('#grid').append(b)})
const modal=$('#detail'),area=$('#items');
$('#close').onclick=()=>modal.close();$('#more').onclick=()=>showDetail();
modal.onclick=e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)modal.close()};
for(let j=0;j<395;j++){let a=document.createElement('i');a.className=j%29?'':'flare';a.style.cssText='left:'+((j*31.47)%100)+'%;top:'+((j*j*3.07+11)%100)+'%;width:'+(j%29?.26+j%4*.15:2+j%3)+'cqw;opacity:'+(j%29?.65:.95);$('#sky').append(a)}

$('h2').innerHTML=[...$('h2').textContent].map(c=>'<i>'+c+'</i>').join('')
const clip=x=>Math.max(0,Math.min(1,x)),slow=matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease=(v,a,b)=>{let q=clip((v-a)/(b-a));return q*q*(3-2*q)};
const art=['#457b76','#ba864a','#b96973','#587590','#8c718d','#448278','#bd7656','#536e91'];
$('#brand h1').innerHTML=[...$('#brand h1').textContent].map((c,i)=>'<i style="--ink:'+art[i]+';--wait:'+i*.054+'s;--y:'+Math.sin(i*2)*.05+'em;--a:'+Math.sin(i*4)*5+'deg">'+c+'</i>').join('');
const move=(sel,value)=>$(sel).style.transform=slow?'none':value;
let frame=0,openAt=null;
function draw(){
cancelAnimationFrame(frame);
const p=clip(scrollY/Math.max(1,document.documentElement.scrollHeight-document.documentElement.clientHeight));
const intro=ease(p,.01,.19), fade=ease(p,.115,.19),lift=ease(p,.535,.69),sky=ease(p,.61,.68);
$('#desk').style.opacity=1-fade;$('#desk').hidden=p>=.19;
move('#bookscene','translateY('+intro*(innerWidth/innerHeight>.8?57:16)+'%) scale('+(1+intro*2.15)+')');
move('#panorama','scale('+(1+intro*1.48)+') translateY('+intro*9+'%)');
move('#lawn','scale('+(1+intro*.9)+')');
move('.tools','scale('+(1+intro*.7)+')');
$('#hint').hidden=p>.08;$('#hint').style.opacity=1-ease(p,.003,.08);
$('#street').hidden=p>.69||p<.105;$('#street').style.opacity=1-sky;
const travel=.5*ease(p,.205,.356)+.5*ease(p,.365,.535);
if(p>=.105&&p<=.69){
 const width=$('#route').offsetWidth,windowW=innerWidth;
 const start=Math.max(.147,windowW/(2*width)),end=Math.min(.846,1-windowW/(2*width));
 const dx=windowW/2-width*(start+(end-start)*travel);
 $('#route').style.transform='translate3d('+dx+'px,'+(lift*88)+'%,0)';
 move('#scrollsky','translate('+(-travel*22)+'%,'+lift*45+'%)');
 move('#fly','translate('+(-travel*67)+'%,'+(14-travel*11-lift*350)+'%) rotate('+(-12+travel*20)+'deg)');
 $('#fly').style.opacity=1-lift;
 move('#veil','translateY('+(-lift*214)+'%)');
 const times=[[.15,.195,.245,.30],[.285,.335,.395,.444],[.433,.487,.547,.586]];
 for(let [j,e] of [...$('#copy').children].entries()){
 let [a,b,c,d]=times[j],q=ease(p,a,b),r=ease(p,c,d);
 e.style.opacity=q-r;e.style.transform='translateY('+((1-q-r)*24)+'%)'}
}
$('header b').style.opacity=ease(p,.1,.18);const t0=clip((p-.66)/.34);
let t=t0,u=ease(t,.13,.53);
if(t>=.56){
 openAt??=performance.now();const q=clip((performance.now()-openAt)/1050);
 t=Math.max(t,slow?1:.56+.44*(1-(1-q)**2));
 if(q<1&&!slow)frame=requestAnimationFrame(draw)
}else openAt=null;
const v=ease(t,.46,.69);
$('#town').classList.toggle('visible',p>.56&&p<.91);$('#town').style.opacity=1-ease(t,.58,.7);$('#town').style.visibility=p<.58?'hidden':'visible';
const progress=slow?0:u;
$('#island').style.transform='translateY('+(-.08*progress*innerHeight)+'px) scale('+(1+progress*2.6)+')';
const opening=clip((t-.22)*16);
$('.open').style.opacity=opening;$('.closed').style.opacity=1-opening;
$('.balloon').style.transform='translate('+(-115*progress)+'%,'+(-280*progress)+'%)';
$('.near').style.transform='translateX('+68*progress+'%)';$('.low').style.transform='translateX('+(-75*progress)+'%)';
$('.far').style.transform='translateY('+(-60*progress)+'%)';$('.mid').style.transform='translateY('+(-75*progress)+'%)';
$('#story').style.opacity=sky*(1-ease(t,.13,.36));
if(!slow)letters.forEach((e,i)=>e.style.transform='translateY('+(.105*Math.sin(i*.84-t*21))+'em)');
let l=$('#lens');l.classList.toggle('active',v>.1);l.style.visibility=v?'visible':'hidden';l.style.clipPath=slow?'none':'circle('+v*95+'svh at 50% 51%)';l.style.opacity=slow?v:1;
$('#more').hidden=t<.7;$('#more').style.display=t<.7?'none':'flex';$('#sky').style.transform='translateY('+(slow?0:20*(1-t))+'%)';
$('header').classList.toggle('dark',v>.53);
for(let [i,e] of [...$('h2').children].entries()){let q=clip((t-.61-i*.009)*10);e.style.opacity=q;if(!slow)e.style.transform='translateY('+((1-q)*1.6)+'em) scale('+(q+.32*Math.sin(q*Math.PI))+')'}
for(let [i,b] of [...$('#grid').children].entries()){let q=clip((t-.64-i*.026)/.192),r=1-q; b.style.opacity=clip(q*1.9);b.disabled=q<.1;if(!slow)b.style.transform='translate('+((50-places[i][0])*r*3.333)+'%,'+((84-places[i][1])*r*r*5.55-42*Math.sin(q*Math.PI))+'%) rotate('+(r*(i%2?32:-38))+'deg) scale('+(1-.77*r+.3*Math.sin(q*Math.PI))+')'}
$('#skip').textContent=p>.85?'表紙へ ↑':'Menu ↓'
}
$('#skip').onclick=()=>window.scrollTo({top:scrollY>(document.documentElement.scrollHeight-document.documentElement.clientHeight)*.85?0:document.body.scrollHeight,behavior:slow?'instant':'smooth'});
$('#hint').onclick=()=>scrollTo({top:(document.documentElement.scrollHeight-document.documentElement.clientHeight)*.205,behavior:slow?'instant':'smooth'});addEventListener('scroll',draw,{passive:true});addEventListener('resize',draw);draw()
