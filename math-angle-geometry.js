(function(g){
'use strict';
const NS='http://www.w3.org/2000/svg',deg=Math.PI/180,P=(x,y)=>({x,y}),add=(p,q)=>P(p.x+q.x,p.y+q.y),sub=(p,q)=>P(p.x-q.x,p.y-q.y),polar=(c,r,ang)=>P(c.x+r*Math.cos(ang*deg),c.y+r*Math.sin(ang*deg));
const qInt=(rng,a,b)=>a+Math.floor(rng()*(b-a+1)),pick=(rng,arr)=>arr[qInt(rng,0,arr.length-1)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n=x=>Number(x.toFixed(3)),coord=p=>n(p.x)+','+n(p.y),angle=(a,v,b)=>{let u=sub(a,v),w=sub(b,v);return Math.acos(Math.max(-1,Math.min(1,(u.x*w.x+u.y*w.y)/(Math.hypot(u.x,u.y)*Math.hypot(w.x,w.y)))))/deg;};
const BLUE='#087f80',ORANGE='#dc641e',INK='#29475a',GRAY='#9aadb4',PURPLE='#7d5bbb';
const line=(a,b,opt={})=>'<line x1="'+n(a.x)+'" y1="'+n(a.y)+'" x2="'+n(b.x)+'" y2="'+n(b.y)+'" stroke="'+(opt.c||INK)+'" stroke-width="'+(opt.w||2)+'" '+(opt.d?'stroke-dasharray="6 4"':'')+' stroke-linecap="round"/>';
const path=(d,c=INK,w=2,fill='none',dash='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="'+fill+'" '+(dash?'stroke-dasharray="'+dash+'"':'')+' stroke-linecap="round" stroke-linejoin="round"/>';
const circle=(p,r,c=INK,w=2)=>'<circle cx="'+n(p.x)+'" cy="'+n(p.y)+'" r="'+r+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>';
const label=(p,t,c=INK)=>'<text x="'+n(p.x)+'" y="'+n(p.y)+'" text-anchor="middle" style="fill:'+c+'">'+esc(t)+'</text>';
const point=(p,t,off=P(0,-9))=>'<circle cx="'+n(p.x)+'" cy="'+n(p.y)+'" r="2.2" fill="'+INK+'"/>'+label(add(p,off),t);
function arc(a,v,b,txt,c=BLUE,r=20,labelR=35){let t=Math.atan2(a.y-v.y,a.x-v.x)/deg,u=Math.atan2(b.y-v.y,b.x-v.x)/deg;let d=((u-t+540)%360)-180;let s=polar(v,r,t),e=polar(v,r,t+d),lp=polar(v,labelR,t+d/2);return path('M '+coord(s)+' A '+r+' '+r+' 0 0 '+(d>=0?1:0)+' '+coord(e),c,2)+label(P(lp.x,lp.y+4),txt,c)}
const markRight=(a,v,b,c=BLUE,r=11)=>{let u=polar(v,r,Math.atan2(a.y-v.y,a.x-v.x)/deg),w=polar(v,r,Math.atan2(b.y-v.y,b.x-v.x)/deg),k=add(u,sub(w,v));return path('M '+coord(u)+' L '+coord(k)+' L '+coord(w),c,2)};
const parallelMark=(x,y)=>path('M '+(x-5)+','+(y-4)+' L '+(x+2)+','+y+' L '+(x-5)+','+(y+4),GRAY,1.7);
const fit=(ps,w=290,h=140)=>{let xx=ps.map(p=>p.x),yy=ps.map(p=>p.y),loX=Math.min(...xx),hiX=Math.max(...xx),loY=Math.min(...yy),hiY=Math.max(...yy),s=Math.min(w/(hiX-loX||1),h/(hiY-loY||1));return ps.map(p=>P(160+(p.x-(loX+hiX)/2)*s,104+(p.y-(loY+hiY)/2)*s));};
const triangle=(a,b,c)=>line(a,b)+line(b,c)+line(c,a);
const names={parallel:'平行線と錯角',corresponding:'平行線と同位角',exterior:'三角形の外角',interior:'三角形の内角',iso:'二等辺三角形',fold:'折れ線と補助線',circle:'円周角と中心角',inverse:'中心角と円周角',samearc:'同じ弧の円周角',diameter:'直径と三角形',right:'直径に対する円周角',cyclic:'内接四角形',boss:'円周角＋二等辺三角形'};
const make=(type,rng=Math.random)=>{let given,answer,q,hint,explain,svg,m={};
 if(type==='parallel'||type==='corresponding'){
  let a=qInt(rng,8,14)*5;let dy=98,dx=dy/Math.tan(a*deg),A=P(160+dx/2,52),B=P(160-dx/2,150),L=P(18,52),R=P(302,150);
  const corr=type==='corresponding',D=add(B,P(-dx*.27,dy*.27)),T=corr?P(18,150):R,U=corr?D:A;answer=a;given=a;q='ℓ ∥ m のとき、∠x の大きさを求めなさい。';hint=corr?'平行な2直線に交わる同じ位置の角を見よう。':'斜めの直線を挟んで、平行線の内側にある2つの角を見つけよう。';explain=(corr?'同位角':'錯角')+'は等しいので、x＝'+a+'°。';
  svg=show=>line(L,P(302,52))+line(P(18,150),R)+line(add(A,P(dx*.21,-dy*.21)),D)+parallelMark(32,52)+parallelMark(32,150)+label(P(305,44),'ℓ')+label(P(305,142),'m')+arc(L,A,B,a+'°',BLUE,20,34)+arc(T,B,U,'x',ORANGE,20,38)+(show?line(A,B,{c:PURPLE,w:3})+arc(L,A,B,'',PURPLE,26,31)+arc(T,B,U,'',PURPLE,26,31):'');m={angles:[[L,A,B,a],[T,B,U,answer]]};
 }else if(type==='exterior'||type==='interior'){
  let a=qInt(rng,7,11)*5,b=qInt(rng,8,13)*5,c=180-a-b;let A=P(0,0),B=P(100,0);let x=100*Math.tan(b*deg)/(Math.tan(a*deg)+Math.tan(b*deg)),C=P(x,-x*Math.tan(a*deg));[A,B,C]=fit([A,B,C],204,120);let E=P(B.x+44,B.y);const inner=type==='interior';answer=inner?c:a+c;q=inner?'三角形の内角 ∠x を求めなさい。':'三角形の外角 ∠x を求めなさい。';hint=inner?'三角形の内角の和は180°。':'外角は、となり合っていない2つの内角の和と等しい。';explain=inner?'180°−'+a+'°−'+b+'°＝'+answer+'°。':a+'°＋'+c+'°＝'+answer+'°。';svg=show=>triangle(A,B,C)+(inner?'':line(B,E))+point(A,'A',P(-5,15))+point(B,'B',P(0,15))+point(C,'C',P(0,-7))+arc(B,A,C,a+'°',BLUE,17,31)+(inner?arc(A,C,B,'x',ORANGE,20,37)+arc(A,B,C,b+'°',BLUE,19,34):arc(A,C,B,c+'°',BLUE,20,37)+arc(C,B,E,'x',ORANGE,20,34))+(show?line(A,C,{c:PURPLE,w:3})+line(B,C,{c:PURPLE,w:3}):'');m={angles:inner?[[B,A,C,a],[A,B,C,b],[A,C,B,answer]]:[[B,A,C,a],[A,C,B,c],[C,B,E,answer]]};
 }else if(type==='iso'){
  let a=qInt(rng,18,55)*2;let A=P(0,0),B=P(100,0),C=P(50,-50/Math.tan(a*deg/2));[A,B,C]=fit([A,B,C],200,122);answer=(180-a)/2;q='CA＝CB の二等辺三角形。∠x は何度？';hint='同じ長さの辺の向かい側にある角は等しい。';explain='(180°−'+a+'°)÷2＝'+answer+'°。';const tick=(a,b)=>{let M=P((a.x+b.x)/2,(a.y+b.y)/2),t=Math.atan2(b.y-a.y,b.x-a.x)/deg;return line(polar(M,6,t+90),polar(M,6,t-90),{c:BLUE,w:2})};svg=show=>triangle(A,B,C)+tick(A,C)+tick(B,C)+point(A,'A',P(-7,13))+point(B,'B',P(7,13))+point(C,'C',P(0,-8))+arc(A,C,B,a+'°',BLUE,20,36)+arc(A,B,C,'x',ORANGE,19,34)+(show?arc(B,A,C,'x',PURPLE,21,37):'');m={angles:[[A,C,B,a],[A,B,C,answer]],equal:[[A,C,B,C]]};
 }else if(type==='fold'){
  let a=qInt(rng,8,13)*5,b=qInt(rng,8,13)*5,V=P(246,104),A=P(246-55/Math.tan(a*deg),49),B=P(246-55/Math.tan(b*deg),159),R1=P(302,49),R2=P(302,159);answer=a+b;q='ℓ ∥ m の折れ線。∠x の大きさを求めなさい。';hint='折れ曲がった点を通る、ℓ と平行な線を1本引いてみよう。';explain='折れ曲がった点に平行線を引くと、錯角から '+a+'°＋'+b+'°＝'+answer+'°。';svg=show=>line(P(18,49),R1)+line(P(18,159),R2)+line(A,V)+line(V,B)+parallelMark(32,49)+parallelMark(32,159)+label(P(306,41),'ℓ')+label(P(306,152),'m')+arc(R1,A,V,a+'°',BLUE,19,34)+arc(R2,B,V,b+'°',BLUE,19,35)+arc(A,V,B,'x',ORANGE,23,40)+(show?line(P(65,V.y),V,{c:PURPLE,w:2,d:true})+parallelMark(90,V.y):'');m={angles:[[R1,A,V,a],[R2,B,V,b],[A,V,B,answer]]};
 }else if(type==='circle'||type==='inverse'||type==='boss'){
  let a=qInt(rng,8,42)*4,center=P(160,106),A=polar(center,78,90-a/2),B=polar(center,78,90+a/2),C=polar(center,78,-90);const isBoss=type==='boss',inv=type==='inverse';
  answer=isBoss?(180-a)/2:inv?a:a/2;q=isBoss?'円周角から、△AOB の ∠x を求めなさい。':inv?'円周角から、中心角 ∠x を求めなさい。':'中心角から、円周角 ∠x を求めなさい。';hint=isBoss?'はじめに弧ABの中心角。次に OA＝OB の三角形を考えよう。':'同じ弧ABに対する中心角と円周角を見つけよう。';explain=isBoss?'中心角は '+(a/2)+'°×2＝'+a+'°。半径 OA＝OB なので、(180°−'+a+'°)÷2＝'+answer+'°。':inv?(a/2)+'°×2＝'+answer+'°。':a+'°÷2＝'+answer+'°。';
  svg=show=>circle(center,78)+line(A,C)+line(B,C)+line(A,center)+line(B,center)+ (isBoss?line(A,B):'')+point(A,'A',P(10,13))+point(B,'B',P(-10,13))+point(C,'C',P(0,-8))+point(center,'O',P(0,-8))+(isBoss?arc(A,C,B,(a/2)+'°',BLUE,20,36)+arc(center,A,B,'x',ORANGE,15,30):(inv?arc(A,center,B,'x',ORANGE,18,34)+arc(A,C,B,(a/2)+'°',BLUE,20,37):arc(A,center,B,a+'°',BLUE,18,34)+arc(A,C,B,'x',ORANGE,20,37)))+(show?path('M '+coord(A)+' A 78 78 0 0 1 '+coord(B),PURPLE,5)+line(A,center,{c:PURPLE,w:3})+line(B,center,{c:PURPLE,w:3}):'');
  m={angles:isBoss?[[A,C,B,a/2],[center,A,B,answer],[A,center,B,a]]:inv?[[A,C,B,a/2],[A,center,B,answer]]:[[A,center,B,a],[A,C,B,answer]],circle:[center,A,B,C],equal:[[A,center,B,center]]};
 }else if(type==='samearc'){
  const a=qInt(rng,12,40)*4,center=P(160,106),A=polar(center,78,90-a/2),B=polar(center,78,90+a/2),C=polar(center,78,-135),D=polar(center,78,-45);
  answer=a/2;q='C、D は弦ABの同じ側にある。∠x を求めなさい。';hint='同じ弧ABを見込む円周角は等しい。';explain='∠ACB＝∠ADB＝'+answer+'°。';
  svg=show=>circle(center,78)+line(A,B)+line(A,C)+line(B,C)+line(A,D)+line(B,D)+point(A,'A',P(9,14))+point(B,'B',P(-9,14))+point(C,'C',P(-10,-9))+point(D,'D',P(10,-9))+arc(A,C,B,answer+'°',BLUE,16,30)+arc(A,D,B,'x',ORANGE,16,30)+(show?path('M '+coord(A)+' A 78 78 0 0 1 '+coord(B),PURPLE,4):'');
  m={angles:[[A,C,B,answer],[A,D,B,answer]],circle:[center,A,B,C,D]};
 }else if(type==='diameter'||type==='right'){
  let a=qInt(rng,11,34)*2,center=P(160,110),A=polar(center,82,180),B=polar(center,82,0),C=polar(center,82,-2*a);const right=type==='right';answer=right?90:90-a;q='AB は円の直径。∠x の大きさを求めなさい。';hint=right?'直径ABを見込む円周角は直角。':'ABを見込む円周角は直角。三角形の内角の和を使おう。';explain=right?'直径に対する円周角は90°。':'∠ACB＝90°、x＝90°−'+a+'°＝'+answer+'°。';svg=show=>circle(center,82)+triangle(A,B,C)+point(A,'A',P(-11,13))+point(B,'B',P(12,13))+point(C,'C',P(0,-9))+point(center,'O',P(0,14))+(right?arc(A,C,B,'x',ORANGE,18,35):arc(B,A,C,a+'°',BLUE,18,34)+arc(A,B,C,'x',ORANGE,18,35))+(show?markRight(A,C,B,PURPLE):'');m={angles:right?[[A,C,B,90]]:[[B,A,C,a],[A,C,B,90],[A,B,C,answer]],circle:[center,A,B,C],diameter:[A,B,center]};
 }else if(type==='cyclic'){
  let b=qInt(rng,8,14)*-5,d=qInt(rng,22,30)*5,center=P(160,106),A=polar(center,81,-145),B=polar(center,81,b),C=polar(center,81,38),D=polar(center,81,d);let a=(d-b)/2;
  // Keep integer expected answers by using even arc span.
  if(!Number.isInteger(a)){d+=5;D=polar(center,81,d);a=(d-b)/2;}answer=180-a;q='円周上の4点 A・B・C・D。向かい合う ∠x は？';hint='円に内接する四角形の向かい合う角の和は180°。';explain='180°−'+a+'°＝'+answer+'°。';svg=show=>circle(center,81)+line(A,B)+line(B,C)+line(C,D)+line(D,A)+point(A,'A',P(-13,-8))+point(B,'B',P(12,-7))+point(C,'C',P(13,11))+point(D,'D',P(-10,12))+arc(B,A,D,a+'°',BLUE,18,33)+arc(B,C,D,'x',ORANGE,20,35)+(show?arc(B,A,D,'',PURPLE,24,38)+arc(B,C,D,'',PURPLE,27,42):'');m={angles:[[B,A,D,a],[B,C,D,answer]],circle:[center,A,B,C,D]};
 }else throw Error('unknown type');
 return{type,title:names[type],answer,q,hint,explain,m,svg:(show=false)=>'<svg class="diagram" viewBox="0 0 320 210" role="img" aria-label="'+esc(q)+'"><title>'+esc(q)+'</title>'+svg(show)+'</svg>'};
};

const BASIC_TYPES=['parallel','corresponding','exterior','interior','iso','circle','inverse','samearc','diameter','right','cyclic'];
function historyText(q){
 const vals=q.m.angles.map(a=>a[3]);const t=q.type;
 if(t==='parallel'||t==='corresponding')return '平行な2直線ℓ,mに1本の直線が交わる。'+(t==='parallel'?'錯角':'同位角')+'の一方が'+vals[0]+'°。もう一方の角xは何度？';
 if(t==='exterior')return '三角形のある外角について、隣り合わない2つの内角は'+vals[0]+'°、'+vals[1]+'°。外角xは何度？';
 if(t==='interior')return '三角形の2つの内角は'+vals[0]+'°、'+vals[1]+'°。残りの内角xは何度？';
 if(t==='iso')return '二等辺三角形の頂角は'+vals[0]+'°。底角xは何度？';
 if(t==='circle')return '同じ弧ABに対する中心角は'+vals[0]+'°。円周角xは何度？';
 if(t==='inverse')return '同じ弧ABに対する円周角は'+vals[0]+'°。中心角xは何度？';
 if(t==='samearc')return '円周上のCとDが弦ABの同じ側にある。∠ACB＝'+vals[0]+'°。∠ADBは何度？';
 if(t==='right')return 'ABは円の直径。CはA、B以外の円周上の点。∠ACBは何度？';
 if(t==='diameter')return 'ABは円の直径。Cは円周上の点。∠BAC＝'+vals[0]+'°のとき、∠ABCは何度？';
 if(t==='cyclic')return '円に内接する四角形で、1つの内角は'+vals[0]+'°。向かい合う内角xは何度？';
 if(t==='fold')return '平行な2直線ℓ,mの間に折れ線があり、2つの与角は'+vals[0]+'°、'+vals[1]+'°。折れ点の内側の角xは何度？';
 return q.q;
}
function getChoices(answer,rng=Math.random){
 const result=[answer];
 const candidates=[180-answer,90-answer,answer*2,answer/2,answer+5,answer-5,answer+10,answer-10,90,180];
 for(let i=candidates.length-1;i>0;i--){let j=qInt(rng,0,i);[candidates[i],candidates[j]]=[candidates[j],candidates[i]]}
 for(const v of candidates){if(Number.isInteger(v)&&v>0&&v<180&&!result.includes(v))result.push(v);if(result.length===4)break}
 for(let i=5;result.length<4;i+=5)if(!result.includes(i))result.push(i);
 for(let i=result.length-1;i>0;i--){let j=qInt(rng,0,i);[result[i],result[j]]=[result[j],result[i]]}
 return result.map(String);
}
function question(type,rng=Math.random){
 const q=make(type,rng),text=historyText(q);
 const svg=q.svg(false).replace(/aria-label="[^"]*"/,'aria-label="'+esc(text)+'"');
 return {text,geometryPrompt:q.q,geometrySvg:svg,geometryType:type,answerText:String(q.answer),choices:getChoices(q.answer,rng),hint:q.hint+' '+q.explain,compact:true,textChoices:true};
}
function enhanceCurriculum(groups){
 const map={
 'basic-m2-parallel-angles':['parallel','corresponding'],
 'basic-m2-triangle':['interior','exterior'],
 'basic-m2-isosceles':['iso'],
 'basic-m3-circle-angle':['circle','inverse','samearc','cyclic'],
 'basic-m3-circle-diameter':['diameter','right']
 };
 for(const group of groups){for(const topic of group.topics){for(const item of topic.items){
   const types=map[item.id];if(!types)continue;
   // Preserve existing IDs and prior history. Alternate the question type through ordinary random generation.
   item.makeQuestion=()=>question(pick(Math.random,types));
   item.description='図を見て'+item.title+'を練習';
 }}}
 // 新しい基本の出題型を既存分野に追加。補助線を含むため速答ミックスには加えない。
 const additions=[
  {index:1,find:'basic-m2-parallel-angles',id:'basic-m2-fold-angle',title:'折れ線と補助線',description:'平行線を補って折れ点の角を求める',type:'fold'},
  {index:2,find:'basic-m3-circle-angle',id:'basic-m3-circle-cyclic',title:'円に内接する四角形',description:'向かい合う角を図から求める',type:'cyclic'}
 ];
 for(const info of additions){const group=groups[info.index],topic=group?.topics.find(t=>t.items.some(u=>u.id===info.find));if(!topic||group.items.some(u=>u.id===info.id))continue;
  const item={id:info.id,title:info.title,description:info.description,makeQuestion:()=>question(info.type)};
  topic.items.push(item);if(!group.items.includes(item))group.items.push(item);
 }
}
g.MathAngleGeometry=Object.freeze({make,question,getChoices,enhanceCurriculum,BASIC_TYPES,angle});
})(typeof window!=='undefined'?window:globalThis);
