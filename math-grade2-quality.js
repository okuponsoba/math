/* 中2 基礎の精度改善。既存小単元ID・履歴型は維持。独自問題生成。 */
(function(root){
'use strict';
const rad=Math.PI/180,P=(x,y)=>({x,y}),polar=(c,r,a)=>P(c.x+r*Math.cos(a*rad),c.y+r*Math.sin(a*rad));
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
function frac(n,d){if(!Number.isSafeInteger(n)||!Number.isSafeInteger(d)||d===0)throw Error('fraction');let g=gcd(n,d)||1;n/=g;d/=g;if(d<0){n=-n;d=-d}return d===1?String(n):n+'/'+d;}
const rnd=(r,a,b)=>Math.floor(r()*(b-a+1))+a,pick=(r,a)=>a[rnd(r,0,a.length-1)],nz=(r,a=-5,b=5)=>pick(r,Array.from({length:b-a+1},(_,i)=>a+i).filter(x=>x!==0));
function shuffle(r,x){let a=[...x];for(let j=a.length-1;j>0;j--){let i=rnd(r,0,j);[a[i],a[j]]=[a[j],a[i]]}return a}
const term=(a,p='x')=>a===0?'0':a===1?p:a===-1?'-'+p:a+p,lin=(a,b)=>'y='+(a===0?String(b):term(a)+(b>0?'+'+b:b<0?String(b):'')),yoff=b=>'y'+(b>0?'-'+b:b<0?'+'+Math.abs(b):'');
function choice(r,text,answer,wrong,hint,ex={}){answer=String(answer);let a=[answer];for(let v of wrong.map(String))if(a.length<4&&!a.includes(v))a.push(v);if(a.length!==4)throw Error('choices '+text+':'+a);return {text,answerText:answer,choices:shuffle(r,a),hint,textChoices:true,compact:true,...ex}}
const numeric=(r,t,a,w,h,ex={})=>choice(r,t,a,[...w,a+1,a-1,a+2,a-2,-a,a*2,a+3].filter(Number.isFinite),h,ex);
const bounded=(r,t,a,w,h,min,max,ex={})=>choice(r,t,a,[...w,a+5,a-5,a+10,a-10,a+1,a-1,min,max].filter(x=>Number.isInteger(x)&&x>=min&&x<=max),h,ex);
function probability(r,t,n,d,w,h,audit){if(!(Number.isInteger(n)&&Number.isInteger(d)&&n>=0&&n<=d&&d>0))throw Error('prob');const pairs=[...w,[d-n,d],[n+1,d],[n-1,d],[n+2,d],[n-2,d],[n,d+1],[n,d+2],[0,1],[1,1],[1,2],[1,3],[2,3]].filter(([a,b])=>Number.isInteger(a)&&Number.isInteger(b)&&b>0&&a>=0&&a<=b);return choice(r,t,frac(n,d),pairs.map(([a,b])=>frac(a,b)),h,{audit:{...audit,n,d}})}
function polynomial(r,t,a,w,h,p,audit){return choice(r,t,term(a,p),[...w,a+1,a-1,a+2,a-2].map(v=>term(v,p)),h,{audit})}
function linear(r,t,a,b,w,h,audit){return choice(r,t,lin(a,b),[...w,[a,b+1],[a,b-1],[a>0?a+1:a-1,b],[a>0?a+2:a-2,b]].filter(([u])=>u!==0).map(([u,v])=>lin(u,v)),h,{audit})}
const med=x=>x.length%2?x[(x.length-1)/2]:(x[x.length/2-1]+x[x.length/2])/2;
const quartiles=x=>[med(x.slice(0,Math.floor(x.length/2))),med(x),med(x.slice(Math.ceil(x.length/2)))];
const F=x=>Number(x.toFixed(4)),INK='#29475a',TEAL='#087f80',ORANGE='#d45e21';
const line=(a,b,c=INK,w=2)=>'<line x1="'+F(a.x)+'" y1="'+F(a.y)+'" x2="'+F(b.x)+'" y2="'+F(b.y)+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>';
const label=(p,t,c=INK)=>'<text x="'+F(p.x)+'" y="'+F(p.y)+'" text-anchor="middle" fill="'+c+'">'+t+'</text>';
function arc(o,a,b,t,c=TEAL,r=18,lr=32){let s=polar(o,r,a),e=polar(o,r,b),p=polar(o,lr,(a+b)/2);return '<path d="M '+F(s.x)+' '+F(s.y)+' A '+r+' '+r+' 0 '+(Math.abs(b-a)>180?1:0)+' '+(b>a?1:0)+' '+F(e.x)+' '+F(e.y)+'" fill="none" stroke="'+c+'" stroke-width="2"/>'+label(P(p.x,p.y+4),t,c)}
function minor(o,p,q){let a=Math.atan2(p.y-o.y,p.x-o.x)/rad,b=Math.atan2(q.y-o.y,q.x-o.x)/rad;return [a,a+((b-a+540)%360)-180]}
const esc=s=>String(s).replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v]));
const wrap=(body,title,h=176)=>'<svg class="diagram grade2-diagram" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 '+h+'" role="img" aria-label="'+esc(title)+'" style="width:100%;max-width:320px;display:block;margin:auto;font:700 12px system-ui,sans-serif"><title>'+esc(title)+'</title>'+body+'</svg>';
function angle(r){
 let a=rnd(r,6,15)*5,adj=pick(r,[false,true]),o=P(160,88),A=polar(o,122,0),B=polar(o,122,180),C=polar(o,78,a),D=polar(o,78,a+180),b=adj?a:180,e=adj?180:180+a,ans=adj?180-a:a;
 let text=adj?'交わる2直線で、'+a+'°の角と隣り合う角xは何度？':'対頂角の一方が'+a+'°。もう一方の角xは何度？';
 let g=wrap(line(A,B)+line(C,D)+arc(o,0,a,a+'°',TEAL,21,37)+arc(o,b,e,'x',ORANGE,21,42),text);
 return bounded(r,text,ans,[adj?a:180-a,90-a,a*2],adj?'一直線の角の和は180°。180°−'+a+'°＝'+ans+'°。':'対頂角は等しい。x＝'+a+'°。',1,179,{geometryPrompt:'図の角xは何度？',geometrySvg:g,audit:{kind:'angle',angles:[[A,o,C,a],[polar(o,60,b),o,polar(o,60,e),ans]]}});
}
function polygon(r){
 let mode=pick(r,['sum','interior','exterior']),n=mode==='sum'?rnd(r,3,12):pick(r,[3,4,5,6,8,9,10,12]),o=P(160,88),ps=Array.from({length:n},(_,i)=>polar(o,61,360*i/n)),v=ps[0],prev=ps[n-1],next=ps[1],ext=360/n,int=180-ext,sum=180*(n-2);
 let body='<polygon points="'+ps.map(p=>F(p.x)+','+F(p.y)).join(' ')+'" fill="#eef7f5" stroke="'+INK+'" stroke-width="2" stroke-linejoin="round"/>',t,a,h,w,angles=[];
 if(mode==='sum'){t=n+'角形の内角の和は何度？';a=sum;w=[n*180,(n-1)*180,n*90];h='180°×('+n+'−2)＝'+a+'°。'}
 else if(mode==='interior'){a=int;t='正'+n+'角形の1つの内角xは何度？';let [b,e]=minor(v,prev,next);body+=arc(v,b,e,'x',ORANGE,17,29);angles=[[prev,v,next,a]];w=[ext,sum,180/n];h='外角は360°÷'+n+'＝'+ext+'°。内角は180°−'+ext+'°＝'+a+'°。'}
 else{a=ext;t='正'+n+'角形の1つの外角xは何度？';let E=P(v.x+(v.x-prev.x)*.65,v.y+(v.y-prev.y)*.65);let [b,e]=minor(v,next,E);body+=line(v,E,INK,1.7)+arc(v,b,e,'x',ORANGE,17,31);angles=[[next,v,E,a]];w=[int,180/n,360-ext];h='外角の和は360°。360°÷'+n+'＝'+a+'°。'}
 return bounded(r,t,a,w,h,1,mode==='sum'?2160:359,{geometryPrompt:t,geometrySvg:wrap(body,t),audit:{kind:'polygon',mode,n,points:ps,angles}});
}
function box(r){
 let vals=[rnd(r,1,3)*2];for(let i=0;i<4;i++)vals.push(vals.at(-1)+rnd(r,1,3)*2);
 const [lo,q1,m,q3,hi]=vals,L=hi+2,X=v=>27+v/L*265;
 let g=line(P(X(0),99),P(X(L),99));
 for(let v=0;v<=L;v+=2)g+=line(P(X(v),95),P(X(v),104),INK,1)+label(P(X(v),120),v);
 g+=line(P(X(lo),51),P(X(q1),51),TEAL)+line(P(X(q3),51),P(X(hi),51),TEAL);
 for(let v of [lo,hi])g+=line(P(X(v),42),P(X(v),60),TEAL);
 g+='<rect x="'+F(X(q1))+'" y="34" width="'+F(X(q3)-X(q1))+'" height="34" fill="#e0f2ed" stroke="'+TEAL+'" stroke-width="2"/>'+line(P(X(m),34),P(X(m),68),TEAL);
 let mode=pick(r,['Q1','Q2','Q3','IQR','range']),[a,t,h]={Q1:[q1,'第1四分位数','箱の左端'],Q2:[m,'中央値','箱の中の線'],Q3:[q3,'第3四分位数','箱の右端'],IQR:[q3-q1,'四分位範囲','箱の右端−左端：'+q3+'−'+q1],range:[hi-lo,'範囲','右ひげ先−左ひげ先：'+hi+'−'+lo]}[mode];
 return bounded(r,'箱ひげ図：最小値'+lo+'、第1四分位数'+q1+'、中央値'+m+'、第3四分位数'+q3+'、最大値'+hi+'。'+t+'は？',a,[...vals,hi-lo,q3-q1],h+'＝'+a+'。',0,L,{geometryPrompt:'箱ひげ図から'+t+'を求めなさい。',geometrySvg:wrap(g,'最小値'+lo+'、第1四分位数'+q1+'、中央値'+m+'、第3四分位数'+q3+'、最大値'+hi+'。'+t+'は？',133),audit:{kind:'box',vals,mode}});
}
function make(id,r=Math.random){
 id=id.replace(/^basic-/,'');let a,b,c,d,x,y,z,t,s,n,den,mode,ans,q1,q2,q3,list;
 switch(id){
 case 'm2-poly':a=nz(r,-9,9);b=nz(r,-9,9);return polynomial(r,term(a)+(b>0?'+'+term(b):term(b))+'を簡単にすると？',a+b,[a-b,a*b,-a-b,a,b],'同類項の係数を足す。'+a+'+('+b+')＝'+(a+b)+'。','x',{kind:'poly',a,b});
 case 'm2-monomial':a=nz(r,-6,6);b=nz(r,-6,6);mode=pick(r,['mul','div']);if(mode==='mul')return polynomial(r,'('+term(a)+')×('+term(b)+')を簡単にすると？',a*b,[a+b,a-b,-a*b,a,b],'係数をかけ、x×x＝x²。','x²',{kind:'monomial',mode,a,b});return choice(r,'('+term(a*b,'x²')+')÷('+term(b)+')を簡単にすると？（x≠0）',term(a),[term(a,'x²'),term(a*b),term(-a),term(a+1)],'係数を割り、x²÷x＝x（x≠0）。',{audit:{kind:'monomial',mode,a,b}});
 case 'm2-rearrange':a=pick(r,[-5,-4,-3,-2,2,3,4,5]);b=nz(r,-8,8);return choice(r,lin(a,b)+' を x について解くと？','x=('+yoff(b)+')/'+a,['x=('+yoff(-b)+')/'+a,'x='+a+'('+yoff(b)+')','x='+yoff(b)],'両辺から'+b+'を引き、'+a+'で割る。',{audit:{kind:'rearrange',a,b}});
 case 'm2-system':x=rnd(r,-6,8);y=rnd(r,-6,8);mode=pick(r,['x','y']);ans=mode==='x'?x:y;return numeric(r,'x+y='+String(x+y)+'、x-y='+String(x-y)+' の解の'+mode+'は？',ans,[mode==='x'?y:x,x+y,x-y,2*ans],mode==='x'?'2式を足すと2x。':'1つ目から2つ目を引くと2y。',{audit:{kind:'system',x,y,mode}});
 case 'm2-substitution':a=rnd(r,2,4);x=rnd(r,1,6);b=rnd(r,-2,4);y=a*x+b;return numeric(r,lin(a,b)+'、x+y='+String(x+y)+' の解のxは？',x,[y,x+y,x+1],'最初の式を次の式に代入する。',{audit:{kind:'substitution',a,b,x,y}});
 case 'm2-system-story':a=pick(r,[50,100,150]);b=a+pick(r,[50,100]);x=rnd(r,2,8);y=rnd(r,2,8);return bounded(r,a+'円の品と'+b+'円の品を計'+(x+y)+'個、'+(a*x+b*y)+'円で購入。'+a+'円の品は何個？',x,[y,x+y,x-1,x+1],'個数と代金の式を立て、連立方程式で求める。',0,x+y,{audit:{kind:'system-story',a,b,x,y}});
 case 'm2-slope':a=nz(r);x=rnd(r,2,8);return numeric(r,'xが'+x+'増えるとyが'+a*x+'変化した。変化の割合は？',a,[a*x,-a,Math.abs(a*x)],'yの増加量÷xの増加量。'+(a*x)+'÷'+x+'＝'+a+'。',{audit:{kind:'slope',a,dx:x,dy:a*x}});
 case 'm2-intercept':a=nz(r);b=rnd(r,-8,8);mode=pick(r,['intercept','slope']);return numeric(r,lin(a,b)+' の'+(mode==='slope'?'傾き':'切片')+'は？',mode==='slope'?a:b,[mode==='slope'?b:a,-(mode==='slope'?a:b),a+b],mode==='slope'?'xの係数が傾き。'+a+'。':'x=0のときのy。'+b+'。',{grade2LineAsk:mode,audit:{kind:'line-read',a,b,mode}});
 case 'm2-line-slope-point':a=nz(r,-4,4);x=rnd(r,1,6);b=rnd(r,-6,6);y=a*x+b;return linear(r,'傾き'+a+'、点('+x+','+y+')を通る直線は？',a,b,[[a,y],[a,b+x],[a>0?a+1:a-1,b]],'y=ax+bに傾きと点を代入して切片を求める。',{kind:'line',points:[[x,y]],a,b});
 case 'm2-line-intercept-point':a=nz(r,-4,4);x=rnd(r,1,6);b=rnd(r,-6,6);y=a*x+b;return linear(r,'切片'+b+'、点('+x+','+y+')を通る直線は？',a,b,[[y,b],[a>0?a+1:a-1,b],[-a,b]],'2点の座標から傾きを求める。('+y+'−('+b+'))÷'+x+'＝'+a+'。',{kind:'line',points:[[0,b],[x,y]],a,b});
 case 'm2-line-two-points':a=nz(r,-4,4);x=rnd(r,-4,2);z=x+rnd(r,2,5);b=rnd(r,-6,6);y=a*x+b;c=a*z+b;return linear(r,'点('+x+','+y+')と点('+z+','+c+')を通る直線は？',a,b,[[a,b+1],[a>0?a+1:a-1,b],[-a,b]],'傾き＝('+c+'−('+y+'))÷('+z+'−('+x+'))＝'+a+'。点を代入して切片を求める。',{kind:'line',points:[[x,y],[z,c]],a,b});
 case 'm2-line-parallel':a=nz(r,-4,4);b=rnd(r,-5,5);c=b+pick(r,[-1,1])*rnd(r,1,4);x=rnd(r,-4,5);y=a*x+c;return linear(r,lin(a,b)+'に平行で点('+x+','+y+')を通る直線は？',a,c,[[a,b],[-a,c],[a,c+1]],'平行な直線は傾きが等しい。点を代入し切片を求める。',{kind:'line-parallel',points:[[x,y]],a,b:c,original:b});
 case 'm2-line-cross':a=nz(r,-4,4);c=pick(r,[-4,-3,-2,-1,1,2,3,4].filter(v=>v!==a));x=rnd(r,-4,5);y=rnd(r,-8,8);b=y-a*x;d=y-c*x;return numeric(r,lin(a,b)+'と'+lin(c,d)+'の交点のx座標は？',x,[y,-x,b-d],'2つのyが等しいから、'+term(a-c)+'＝'+(d-b)+'。x＝'+x+'。',{grade2LineSpec:{kind:'cross',a,b,c,d,x,y},audit:{kind:'cross',a,b,c,d,x,y}});
 case 'm2-line-use':{
  mode=pick(r,['fill','drain','walk']);let end=rnd(r,4,8);t=rnd(r,1,end-1);let unit,label,q;
  if(mode==='fill'){a=rnd(r,2,6);b=rnd(r,1,10);unit='L';label='水量（L）';q='十分な容量の容器に初め'+b+'Lの水があり、毎分'+a+'Lずつ入れる。'}
  else if(mode==='drain'){a=-rnd(r,2,5);b=-a*end+rnd(r,1,8);unit='L';label='水量（L）';q='初め'+b+'Lの水があり、毎分'+(-a)+'Lずつ抜く。'}
  else{a=pick(r,[20,30,40,50]);b=pick(r,[0,10,20,30]);unit='m';label='出発点からの道のり（m）';q='最初に出発点から'+b+'m離れており、遠ざかる向きに毎分'+a+'mずつ進む。'}
  y=a*t+b;return bounded(r,q+'この変化が'+end+'分間続く。'+t+'分後は何'+unit+'？',y,[b+a*(t-1),b+a*(t+1),Math.abs(a*t),b+Math.abs(a)*t,b+a],'初めの量＋毎分の変化×時間：'+b+'+('+a+')×'+t+'＝'+y+unit+'。関係が成り立つのは0〜'+end+'分。',0,b+Math.abs(a)*end+100,{grade2LineSpec:{kind:'use',mode,a,b,t,end,y,unit,label},audit:{kind:'use',mode,a,b,t,end,y}});
 }
 case 'm2-angle':return angle(r);
 case 'm2-angle-sum':return polygon(r);
 case 'm2-prob-die':{
  mode=pick(r,['>=','<=','=','multiple','even','odd']);n=rnd(r,1,6);
  const tests={'>=':v=>v>=n,'<=':v=>v<=n,'=':v=>v===n,multiple:v=>v%n===0,even:v=>v%2===0,odd:v=>v%2===1};let k=[1,2,3,4,5,6].filter(tests[mode]).length;
  const desc={'>=':n+'以上の目','<=':n+'以下の目','=':n+'の目',multiple:n+'の倍数の目',even:'偶数の目',odd:'奇数の目'}[mode];
  return probability(r,'1〜6の各目が同様に確からしいさいころを1個振る。'+desc+'が出る確率は？',k,6,[[6-k,6],[k+1,6],[k,12]],'当てはまる目は'+k+'個、全6通り。',{kind:'die',mode,threshold:n});
 }
 case 'm2-prob-bag':a=rnd(r,1,6);b=rnd(r,1,7);mode=pick(r,['red','white']);n=mode==='red'?a:b;den=a+b;return probability(r,'赤玉'+a+'個、白玉'+b+'個の袋をよく混ぜて1個取る。'+(mode==='red'?'赤':'白')+'玉が出る確率は？',n,den,[[den-n,den],[n,den+1],[n,den-1]],'目的の玉'+n+'個÷全体'+den+'個。',{kind:'bag',a,b,mode});
 case 'm2-prob-two':{
  mode=pick(r,['sum','sum-gte','equal','even','both-gte']);n=mode==='both-gte'?rnd(r,2,5):rnd(r,2,12);let k=0;
  for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)if(mode==='sum'?a+b===n:mode==='sum-gte'?a+b>=n:mode==='equal'?a===b:mode==='even'?(a+b)%2===0:a>=n&&b>=n)k++;
  const desc=mode==='sum'?'目の和が'+n+'になる':mode==='sum-gte'?'目の和が'+n+'以上になる':mode==='equal'?'同じ目が出る':mode==='even'?'目の和が偶数になる':'両方の目が'+n+'以上になる';
  return probability(r,'異なる2個の公平なさいころを同時に振る。'+desc+'確率は？',k,36,[[k,12],[36-k,36],[k+1,36]],'区別して全36通り。当てはまる組は'+k+'通り。',{kind:'two-dice',mode,threshold:n});
 }
 case 'm2-prob-complement':den=pick(r,[5,8,10,12,20]);n=rnd(r,1,den-1);return probability(r,'ある事象が起こる確率は'+frac(n,den)+'。起こらない確率は？',den-n,den,[[n,den],[den+1-n,den],[den-1-n,den]],'1−起こる確率＝'+frac(den-n,den)+'。',{kind:'complement',input:n,total:den});
 case 'm2-prob-coin':{
  t=rnd(r,2,4);mode=pick(r,['exact','all','only-first','at-least-one']);n=rnd(r,0,t);let k=0;
  for(let v=0;v<(1<<t);v++){let heads=v.toString(2).split('1').length-1;if(mode==='exact'?heads===n:mode==='all'?heads===t:mode==='only-first'?v===1:heads>=1)k++}
  const desc=mode==='exact'?'ちょうど'+n+'回表が出る':mode==='all'?'すべて表が出る':mode==='only-first'?'最初の1回だけ表が出る':'少なくとも1回表が出る';
  return probability(r,'表・裏が同様に確からしい硬貨を'+t+'回投げる。'+desc+'確率は？',k,2**t,[[k,t],[k,2**(t+1)],[2**t-k,2**t]],'全'+(2**t)+'通りのうち'+k+'通り。',{kind:'coin',t,mode,nHeads:n});
 }
 case 'm2-quartile':n=rnd(r,6,9);list=[rnd(r,1,8)];for(let i=1;i<n;i++)list.push(list.at(-1)+rnd(r,0,4));[q1,q2,q3]=quartiles(list);mode=pick(r,['Q1','Q3','IQR']);ans=mode==='Q1'?q1:mode==='Q3'?q3:q3-q1;return choice(r,'小さい順に '+list.join('、')+'。'+(mode==='Q1'?'第1四分位数':mode==='Q3'?'第3四分位数':'四分位範囲')+'は？',ans,[q1,q2,q3,q3-q1,q3-q2,q2-q1,ans+.5,ans-.5,ans+1,ans+2].filter(v=>v>=0),'下半分の中央値は'+q1+'、上半分の中央値は'+q3+'。'+(mode==='IQR'?'差は':'求める値は')+ans+'。',{audit:{kind:'quartile',list,mode}});
 case 'm2-box':return box(r);
 case 'm2-data':a=rnd(r,-10,5);b=a+rnd(r,5,20);mode=pick(r,['given','list']);list=shuffle(r,[a,b,a+rnd(r,1,b-a-1),a+rnd(r,1,b-a-1)]);return bounded(r,(mode==='given'?'最小値'+a+'、最大値'+b:'データ '+list.join('、'))+'。範囲は？',b-a,[a+b,Math.abs(a),Math.abs(b),b-a+1,b-a-1],'最大値−最小値＝'+b+'−('+a+')＝'+(b-a)+'。',0,40,{audit:{kind:'range',a,b,list,mode}});
 default:throw Error('unknown grade2 unit '+id);
 }
}
const IDS=['m2-poly','m2-monomial','m2-rearrange','m2-system','m2-substitution','m2-system-story','m2-slope','m2-intercept','m2-line-slope-point','m2-line-intercept-point','m2-line-two-points','m2-line-parallel','m2-line-cross','m2-line-use','m2-angle','m2-angle-sum','m2-prob-die','m2-prob-bag','m2-prob-two','m2-prob-complement','m2-prob-coin','m2-quartile','m2-box','m2-data'];
function enhanceCurriculum(groups){const group=groups.find(g=>g.grade==='中学2年');if(!group)return;for(const item of group.items){let id=item.id.replace(/^basic-/,'');if(IDS.includes(id)){item.makeQuestion=()=>make(id);if(id==='m2-box')item.description='図を見て四分位数を読む';if(id==='m2-angle-sum')item.description='多角形の内角・外角を図で練習';if(id==='m2-angle')item.description='対頂角・隣り合う角を図で練習';}}}
root.MathGrade2Quality=Object.freeze({make,IDS,enhanceCurriculum,quartiles});
})(typeof window!=='undefined'?window:globalThis);
