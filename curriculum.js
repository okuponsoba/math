/* 基礎一問一答：文科省平成29年告示 中学校数学 第2章第3節に対応。
   既存の7ドリルを保持し、単元内に分類。新規問題はパラメータで生成。 */
function buildCurriculum(original){
 const ri=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
 const pick=a=>a[ri(0,a.length-1)];
 const nums=(a,b)=>{let n=ri(a,b);return n||1};
 const f=(m,b)=> m===0?String(b):(m===1?'x':m===-1?'-x':m+'x')+(b>0?'+'+b:b<0?''+b:'');
 const s=n=>n<0?'('+n+')':String(n);
 const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
 const frac=(a,b)=>{let d=gcd(a,b);a/=d;b/=d;if(b<0){a=-a;b=-b}return b===1?String(a):a+'/'+b};
 const texts=(q,a,d,h)=>{const c=[...new Set([String(a),...d.map(String)])]; for(const x of ['どれでもない','判断できない','解なし'])if(c.length<4&&!c.includes(x))c.push(x); return {text:q,answerText:String(a),choices:c.slice(0,4).sort(()=>Math.random()-.5),hint:h,textChoices:true,compact:true}};
 const numeric=(q,a,h,misconceptions=[])=>{
   const b=Number(a), valid=x=>Number.isFinite(x)&&x!==b;
   const fallback=[-b,b*2,b/2,b+1,b-1,b+2,b-2].filter(valid);
   const d=[...new Set([...misconceptions.filter(valid),...fallback])].slice(0,3);
   return texts(q,b,d,h);
 };
 const circleNumber=(q,a,h,wrong,limit=180)=> {
   const candidates=[...wrong,180-a,90-a,2*a,90,a-10,a+10,a-5,a+5,45,60,120]
     .filter(x=>Number.isInteger(x)&&x>0&&x<limit&&x!==a);
   return texts(q,a,[...new Set(candidates)].slice(0,3),h);
 };
 const parabolaCoefficient=a=>a===1?'':a===-1?'-':String(a);
 const formula=(q,a,d,h)=>texts(q,a,d,h);
 const term=(id,title,gen)=>({id:'basic-'+id,title,description:'基礎一問一答・練習／テスト',makeQuestion:gen});
 // 二次関数の変域：端点だけでなく頂点の位置・開く向きも判断させる。
 const rangeTypes=['cross-left','cross-right','positive','negative','from-zero','to-zero','symmetric'];
 const rangeQuestion=(options={})=>{
   const family=options.family||pick(rangeTypes),ask=options.ask||pick(['range','range','max','min']);
   let l,r,b=ri(1,6),larger=ri(b+1,12);
   switch(family){
     case 'cross-left': l=-larger;r=b;break;
     case 'cross-right':l=-b;r=larger;break;
     case 'positive':l=ri(1,8);r=l+ri(1,Math.min(7,12-l));break;
     case 'negative':r=-ri(1,8);l=r-ri(1,Math.min(7,12+r));break;
     case 'from-zero':l=0;r=ri(2,12);break;
     case 'to-zero':l=-ri(2,12);r=0;break;
     case 'symmetric':l=-ri(2,10);r=-l;break;
     default:throw Error('Unknown range family');
   }
   const sign=options.sign||pick([-1,1]),kind=options.coefficient||pick(['integer','integer','fraction']);
   const coeff=kind==='fraction'?pick([[1,2],[1,3],[1,4],[2,3],[3,2],[3,4],[2,5]]):[ri(1,5),1];
   const an=sign*coeff[0],ad=coeff[1],aText=frac(an,ad),value=x=>an*x*x;
   const yL=value(l),yR=value(r),hasZero=l<=0&&r>=0,vals=[yL,yR,...(hasZero?[0]:[])];
   const lo=Math.min(...vals),hi=Math.max(...vals),Y=v=>frac(v,ad);
   const interval=(a,b)=>a===b?null:Y(Math.min(a,b))+'≦y≦'+Y(Math.max(a,b));
   const aExpr=aText==='1'?'':aText==='-1'?'-':aText;
   const question='y='+aExpr+'x²で '+l+'≦x≦'+r+' のとき、'+(ask==='range'?'yの変域は？':ask==='max'?'yの最大値は？':'yの最小値は？');
   const hint='両端のyを計算。'+(hasZero?'区間に0が含まれるので、x=0のy=0も比較する。':'区間に0が含まれないので、両端だけを比較する。');
   let answer,wrong=[];
   if(ask==='range'){
     answer=interval(lo,hi);
     wrong=[interval(yL,yR),interval(0,yL),interval(0,yR),interval(-hi,-lo),interval(an*l,an*r),interval(lo-ad,hi),interval(lo,hi+ad),interval(lo+ad,hi+ad)];
   }else{
     const v=ask==='max'?hi:lo;
     answer=Y(v);
     wrong=[yL,yR,0,-v,ask==='max'?lo:hi,an*l,an*r,v+ad,v-ad,v+2*ad].map(Y);
   }
   const distractors=[...new Set(wrong.filter(v=>v!==null&&v!==answer))].slice(0,3);
   if(distractors.length!==3)throw Error('Range distractors');
   return {...texts(question,answer,distractors,hint),rangeSpec:{family,ask,an,ad,l,r,lo,hi,yL,yR,hasZero}};
 };
 const category=(title,...items)=>({title,items});
 const old=(g,id)=>original[g].items.find(e=>e.id===id);
 const qlist=(arr)=>()=>pick(arr).reduce((_,x)=>_,null);
 const facts=(arr)=>()=>{const [q,a,d,h]=pick(arr);return texts(q,a,d,h)};
 const makeGroup=(g,topics)=>({grade:'中学'+g+'年',topics,items:topics.flatMap(t=>t.items)});
 return [
 makeGroup(1,[
 category('正負の数',old(0,'sign-reflex'),old(0,'signed'),old(0,'power'),old(0,'mixed'),
 term('m1-div','正負の数の割り算',()=>{let b=nums(-9,9),q=nums(-8,8);return numeric(String(b*q)+'÷'+s(b)+' は？',q,'同符号なら正、異符号なら負。')}),
 term('m1-order','数の大小・絶対値',()=>{const k=ri(1,30),kind=ri(1,3);if(kind===1){let a=ri(-30,30);return numeric(a+'の絶対値は？',Math.abs(a),'絶対値は0からの距離。',[a,-Math.abs(a),Math.abs(a)+1])}let a=ri(-30,30),b=ri(-30,30);while(a===b)b=ri(-30,30);const bigger=kind===2,v=bigger?Math.max(a,b):Math.min(a,b),other=v===a?b:a;return numeric(a+'と'+b+'で'+(bigger?'大きい':'小さい')+'数は？',v,'数直線では右ほど大きく、左ほど小さい。',[other,-v,0,v+1,v-1])}),
 term('m1-prime','素数・素因数分解',()=>{const primes=[2,3,5,7,11,13],p=pick(primes.slice(0,5)),q=pick(primes.slice(0,5)),e=ri(1,2),n=p**e*q,v=Math.min(p,q);return formula(n+'の素因数のうち最も小さい素数は？',v,primes.filter(k=>k!==v).sort(()=>Math.random()-.5).slice(0,3),'整数を素数の積に分解し、最小の素因数を選ぶ。')})),
 category('文字と式',old(0,'algebra-expression'),
 term('m1-value','代入・式の値',()=>{let a=ri(2,6),b=ri(-6,6),x=ri(-5,5);return numeric('x='+x+'のとき、'+f(a,b)+'の値は？',a*x+b,'xに数を代入します。')}),
 term('m1-coeff','文字式の表し方',()=>{let a=ri(2,9),b=ri(2,9),n=a*b,v=n+'x';return formula(a+'×x×'+b+'を文字式に直すと？',v,[...new Set([a+b+'x',n+'x²',n+'+x',(n+1)+'x'])].filter(x=>x!==v).slice(0,3),'数の積 '+a+'×'+b+'＝'+n+' を係数として先に書き、文字xを続ける。')})),
 category('一次方程式',
 term('m1-eq','基本の方程式',()=>{let a=ri(2,8),x=ri(-6,9),b=ri(-8,8);return numeric(f(a,b)+'='+String(a*x+b)+' を解くと x=？',x,'移項して係数で割ります。')}),
 term('m1-eq-brackets','かっこのある方程式',()=>{let a=ri(2,5),b=ri(1,7),x=ri(1,8);return numeric(a+'(x+'+b+')='+a*(x+b)+' を解くと x=？',x,'両辺を'+a+'で割ってから解きます。')}),
 term('m1-ratio','比例式',()=>{const a=ri(2,6),b=ri(2,6),k=ri(2,6);return numeric(a+':'+b+'='+a*k+':x のとき x=？',b*k,'同じ数をかける。')}),
 term('m1-eq-story','文章題の式・個数と金額',()=>{const a=ri(2,10),p=pick([60,80,100,120,150]);return numeric('1個'+p+'円の品物を買い、'+a*p+'円払った。何個？',a,'代金÷単価です。')})),
 category('比例・反比例',
 term('m1-proportion','比例の式・比例定数',()=>{const a=nums(-5,5),x=ri(2,8);return numeric('yはxに比例し、x='+x+'のときy='+a*x+'。比例定数は？',a,'y÷xで求めます。')}),
 term('m1-proportion-value','比例の値・座標',()=>{const a=nums(-5,5),x=ri(-6,8);return numeric('y='+f(a,0)+'で x='+x+' のとき y=？',a*x,'xを代入する。')}),
 term('m1-inverse','反比例の式・比例定数',()=>{const x=ri(2,9),y=nums(-8,9);return numeric('yはxに反比例し、x='+x+'、y='+y+'。比例定数は？',x*y,'x×yで求めます。')}),
 term('m1-inverse-value','反比例の値',()=>{const x=ri(2,9),y=nums(-6,9);return numeric('y='+String(x*y)+'/x のとき x='+x+' に対する y は？',y,'比例定数をxで割る。')}),
 term('m1-graph','座標・グラフの特徴',()=>{const kind=ri(1,3);if(kind===1){let x=nums(-6,6),y=nums(-6,6);while(Math.abs(x)===Math.abs(y))y=nums(-6,6);const point=(a,b)=>'('+a+','+b+')';return {...texts('x座標が'+x+'、y座標が'+y+'の点は？',point(x,y),[point(y,x),point(-x,y),point(x,-y)],'座標は (x, y) の順。'),m1GraphSpec:{kind:'coordinate',x,y}}}if(kind===2){const a=nums(-5,5),x=nums(-5,5),y=a*x,point=(a,b)=>'('+a+','+b+')';return {...texts('y='+f(a,0)+'のグラフ上にある点は？',point(x,y),[point(x,y+1),point(x,y-1),point(x,-y)],'点のx座標を式へ代入し、y座標と一致するか確認する。'),m1GraphSpec:{kind:'line',a,x,y}}}const x=ri(2,5),y=nums(-5,5),a=x*y;return {...texts('y='+a+'/xのグラフの形は？','双曲線',['原点を通る直線','放物線','横軸と重なる直線'],'xとyの積が一定の反比例のグラフ。'),m1GraphSpec:{kind:'inverse',a,x,y}}})),
 category('平面図形',
 term('m1-angles','おうぎ形と中心角の割合',()=>{const a=pick([20,24,30,36,40,45,60,72,80,90,100,120,135,144,150,180,210,240,270,300]);const ans=frac(a,360);return formula('中心角'+a+'°のおうぎ形の面積は、円全体の何倍？',ans,[...new Set([frac(360-a,360),frac(a,720),frac(a,180),frac(a+10,360),frac(a-10,360)])].filter(x=>x!==ans).slice(0,3),'面積の割合＝中心角÷360°。')}),
 term('m1-arc','弧の長さ',()=>{const r=ri(2,10),k=pick([30,45,60,90,120,180,270]);const pi=(n,d)=>{const t=frac(n,d);return (t==='1'?'':t)+'πcm'};const n=2*r*k,d=360,ans=pi(n,d);return formula('半径'+r+'cm、中心角'+k+'°のおうぎ形の弧の長さは？',ans,[...new Set([pi(2*n,d),pi(n,2*d),pi(n+d,d),pi(n+2*d,d)])].filter(x=>x!==ans).slice(0,3),'円周2πrに中心角/360°をかける。2×'+r+'×'+k+'/360＝'+frac(n,d)+'。')}),
 term('m1-sector','おうぎ形の面積',()=>{const r=pick([2,3,4,5,6,8]),k=pick([30,45,60,90,120,180,270]);const pi=(n,d)=>{const t=frac(n,d);return (t==='1'?'':t)+'πcm²'};const n=r*r*k,d=360,ans=pi(n,d);return formula('半径'+r+'cm、中心角'+k+'°のおうぎ形の面積Sは？',ans,[...new Set([pi(2*n,d),pi(n,2*d),pi(n+d,d),pi(n+2*d,d)])].filter(x=>x!==ans).slice(0,3),'円の面積πr²に中心角/360°をかける。'+r+'²×'+k+'/360＝'+frac(n,d)+'。')}),
 term('m1-construction','作図の考え方',facts([['線分ABの両端から等距離の点の集合は？','垂直二等分線',['角の二等分線','ABそのもの','ABに平行な1本の直線'],'両端からの距離が等しい点は垂直二等分線上。'],['角の2辺から等距離の角の内部の点の集合は？','角の二等分線',['垂直二等分線','円周','対角線'],'角を2等分する。'],['円の接線は接点を通る半径とどんな関係？','垂直',['平行','同じ直線','必ず45°'],'接点で直角に交わる。'],['直線ℓ上の点Pを通り、ℓと直角に交わる直線は？','垂線',['平行線','半直線ℓ','接線'],'垂直に交わる直線を垂線という。'],['線分ABの垂直二等分線とABの交点は？','ABの中点',['点A','点B','ABの外側'],'垂直に交わり、ABを二等分する。'],['点Oから一定距離rにある平面上の点を集めると？','円周',['円の内部全体','直線','半直線'],'円周上の点は中心から半径rだけ離れる。'],['90°の角の二等分線で分けた1つの角の大きさは？','45°',['30°','60°','90°'],'90÷2＝45。'],['コンパスで点A・Bを中心に同じ半径の弧を描き、その2交点を結ぶと？','ABの垂直二等分線',['ABに平行な直線','ABそのもの','ABの延長'],'2交点はAとBからの距離が等しい。']])),
 term('m1-transform','図形の移動',()=>{const kind=ri(1,3);if(kind===1)return facts([['形を変えず一定の方向に同じ距離だけ動かす移動は？','平行移動',['回転移動','対称移動','拡大'],'すべての点を同じ向きに同じ距離だけ移す。'],['ある点を中心に一定角だけ回す移動は？','回転移動',['平行移動','対称移動','縮小'],'回転の中心は動かない。'],['ある直線を折り目に折り返す移動は？','対称移動',['平行移動','回転移動','拡大'],'折り目を軸として移す。'],['回転移動で図形の辺の長さはどうなる？','変わらない',['半分になる','2倍になる','必ず0になる'],'図形の形や大きさは保たれる。'],['対称移動で、対応する2点を結んだ線分と対称の軸は？','垂直に交わる',['必ず平行','交わらない','必ず45°で交わる'],'対称の軸はその線分の垂直二等分線。'],['平行移動で図形の角の大きさは？','変わらない',['2倍になる','半分になる','必ず90°になる'],'形と大きさは保たれる。']])();const x=nums(-8,8),y=nums(-8,8),d=ri(1,6);if(kind===2)return numeric('点('+x+','+y+')を右に'+d+'だけ平行移動した点のx座標は？',x+d,'x座標に'+d+'を足す。',[x-d,y+d,x]);return numeric('点('+x+','+y+')をx軸について対称移動した点のy座標は？',-y,'x軸に対称ならx座標はそのまま、y座標の符号を反対にする。',[y,-x,x])})),
 category('空間図形',
 term('m1-position','直線・平面の位置関係',facts([['空間で交わらず平行でもない2直線の関係は？','ねじれの位置',['垂直','同一線上','対称'],'同一平面上にない。'],['円柱の2つの底面を含む平面の位置関係は？','平行',['垂直','ねじれの位置','同一平面'],'上下の底面は平行な平面。'],['円柱の底面の形は？','円',['三角形','おうぎ形','長方形'],'円柱の底面は円。'],['同じ平面上にあり、交わらない異なる2直線の関係は？','平行',['ねじれの位置','垂直','一致'],'同一平面上で交わらない異なる2直線は平行。'],['異なる2平面が交わるとき、交わりは何になる？','直線',['点だけ','円','球'],'2平面の共通部分は直線。'],['直方体の床の面とそれに接する側面の関係は？','垂直',['平行','ねじれの位置','同一平面'],'直方体の隣り合う面は垂直。'],['平面に垂直な直線と、その交点を通る平面内の直線の関係は？','垂直',['平行','ねじれの位置','一致'],'平面に垂直な直線は交点を通る平面内のどの直線にも垂直。'],['円柱で底面と平行な面で切った切り口の形は？','円',['楕円','三角形','長方形'],'底面と平行に切ると底面と同じ形。']])),
 term('m1-prism','柱体・錐体の体積',()=>{const S=ri(2,9)*3,h=ri(2,8),cone=pick([false,true]);return numeric('底面積'+S+'cm²、高さ'+h+'cmの'+(cone?'角錐':'角柱')+'の体積Vは何cm³？',S*h/(cone?3:1),cone?'底面積×高さ÷3。':'底面積×高さ。')}),
 term('m1-cone','円錐の側面積',()=>{const r=ri(2,6),l=r+ri(2,5),a=r*l;return formula('底面半径'+r+'cm、母線'+l+'cmの円錐の側面積は？',a+'πcm²',[2*a+'πcm²',r*r+'πcm²',(a+r*r)+'πcm²'],'π×半径×母線。')}),
 term('m1-sphere','球の体積・表面積',()=>{const r=ri(1,9),volume=pick([true,false]),n=volume?4*r*r*r:4*r*r,d=volume?3:1,u='πcm'+(volume?'³':'²'),fmt=(x,y)=>{let t=frac(x,y);return (t==='1'?'':t)+u},ans=fmt(n,d);return formula('半径'+r+'cmの球の'+(volume?'体積V':'表面積S')+'は？',ans,[...new Set([fmt(2*n,d),fmt(n,2*d),fmt(n+d,d),fmt(n+2*d,d)])].filter(x=>x!==ans).slice(0,3),volume?'4πr³/3。': '4πr²。')})),
 category('データの活用',
 term('m1-average','中央値',()=>{const len=pick([4,5,6,7]),sn=Array.from({length:len},()=>ri(1,25)).sort((a,b)=>a-b),v=len%2?sn[Math.floor(len/2)]:(sn[len/2-1]+sn[len/2])/2;const data=sn.slice().sort(()=>Math.random()-.5);return numeric('データ '+data.join('、')+' の中央値は？',v,'小さい順に並べると '+sn.join('、')+'。'+(len%2?'中央の値をとる。':'中央の2値の平均をとる。'),[sn[Math.floor(len/2)],sn[Math.floor((len-1)/2)],data[Math.floor(len/2)],(sn[0]+sn[len-1])/2])}),
 term('m1-mean','平均値・最頻値',()=>{let a=ri(2,15),d=ri(1,4);return pick([numeric('データ '+[a-d,a,a+d,a+2*d].join('、')+' の平均値は？',a+d/2,'合計÷個数。'),numeric('データ '+[a-d,a,a,a+d,a+2*d].join('、')+' の最頻値は？',a,'最も多く現れる値。')])}),
 term('m1-frequency','度数・相対度数',()=>{const total=pick([10,20,25,50]),n=ri(1,total-1),v=frac(n,total),d=[n-1,n+1,total-n,n-2,n+2,0,total].filter(x=>x>=0&&x<=total&&x!==n).map(x=>frac(x,total));return formula('全体'+total+'人、ある階級の度数'+n+'人。相対度数は？',v,[...new Set(d)].slice(0,3),'度数÷全体の度数。'+n+'÷'+total+'＝'+v+'。')}),
 term('m1-hist','ヒストグラム・階級・多数回の試行',()=>{const kind=ri(1,4);if(kind===1)return facts([['ヒストグラムの縦軸が表すのは？','度数',['階級値','平均値','中央値'],'度数を縦軸にとるヒストグラム。'],['多数の試行で得た相対度数が近づく値は？','確率',['中央値','範囲','最頻値'],'多数回の相対度数によって起こる確率を考える。']])();const a=ri(0,16)*5,w=pick([5,10,20]),b=a+w;if(kind===2)return numeric(a+'以上'+b+'未満の階級の階級値は？',(a+b)/2,'階級の下端と上端を足して2で割る。',[a,b,w]);if(kind===3)return numeric(a+'以上'+b+'未満の階級の幅は？',w,'上端−下端。',[a,b,(a+b)/2]);const total=pick([20,40,50,100]),n=ri(1,total-1);return formula('試行'+total+'回のうち成功'+n+'回。成功した相対度数は？',frac(n,total),[...new Set([n-1,n+1,total-n,n-2,n+2,0,total].filter(x=>x>=0&&x<=total&&x!==n).map(x=>frac(x,total)))].slice(0,3),'成功した回数÷試行回数。')}))
 ]),
 makeGroup(2,[
 category('式の計算',
 term('m2-poly','単項式・多項式の計算',()=>{let a=ri(2,9),b=ri(2,9);return formula(a+'x+'+b+'xを簡単にすると？',a+b+'x',[a*b+'x',a+b+'x²',a+'x'],'同類項の係数を足す。')}),
 term('m2-monomial','単項式の乗除',()=>{let a=ri(2,7),b=ri(2,7);return formula(a+'x×'+b+'xを簡単にすると？',a*b+'x²',[a+b+'x²',a*b+'x',a+b+'x'],'係数と文字をそれぞれかける。')}),
 term('m2-rearrange','等式の変形',()=>{let a=ri(2,9),b=ri(1,8);return formula('y='+f(a,b)+' を x について解くと？','x=(y-'+b+')/'+a,['x=(y+'+b+')/'+a,'x='+a+'(y-'+b+')','x=y-'+b+''],'移項して係数で割る。')})),
 category('連立方程式',old(1,'linear-system-align'),
 term('m2-system','連立方程式の解',()=>{let x=ri(-6,8),y=ri(-6,8);return numeric('x+y='+String(x+y)+'、x-y='+String(x-y)+' の解のxは？',x,'2式を足すと2xになります。')}),
 term('m2-substitution','代入法',()=>{let x=ri(1,6),b=ri(1,4),y=2*x+b;return numeric('y=2x+'+b+'、x+y='+String(x+y)+' の解のxは？',x,'最初の式を次の式に代入する。')}),
 term('m2-system-story','文章題・代金と個数',()=>{let x=ri(1,8),y=ri(1,8);return numeric('100円の品と200円の品を計'+(x+y)+'個、'+(100*x+200*y)+'円で購入。100円の品は何個？',x,'個数と代金を式にする。')})),
 category('一次関数',
 term('m2-slope','変化の割合・傾き',()=>{let a=nums(-5,5),x=ri(2,8);return numeric('xが'+x+'増えるとyが'+a*x+'変化した。変化の割合は？',a,'yの増加量÷xの増加量。',[a*x,x/a,-a])}),
 term('m2-intercept','傾き・切片の読み取り',()=>{let a=nums(-5,5),b=ri(-8,8);return numeric('y='+f(a,b)+' の切片は？',b,'x=0のときのy。')}),
 term('m2-line-slope-point','直線の式① 傾きと1点',()=>{let a=nums(-4,4),x=ri(1,6),b=ri(-6,6);return formula('傾き'+a+'、点('+x+','+(a*x+b)+')を通る直線は？','y='+f(a,b),['y='+f(a,b+1),'y='+f(a+1,b),'y='+f(a,b-1)],'y=ax+bへ代入する。')}),
 term('m2-line-intercept-point','直線の式② 切片と1点',()=>{let a=nums(-4,4),x=ri(1,6),b=ri(-6,6);return formula('切片'+b+'、点('+x+','+(a*x+b)+')を通る直線は？','y='+f(a,b),['y='+f(a,b+1),'y='+f(a+1,b),'y='+f(a,b-1)],'y=ax+bへ代入する。')}),
 term('m2-line-two-points','直線の式③ 2点',()=>{let a=nums(-4,4),x=ri(-4,2),z=x+ri(2,5),b=ri(-6,6);return formula('点('+x+','+(a*x+b)+')と点('+z+','+(a*z+b)+')を通る直線は？','y='+f(a,b),['y='+f(a,b+1),'y='+f(a+1,b),'y='+f(a,b-1)],'傾きを求め、切片を求める。')}),
 term('m2-line-parallel','直線の式④ 平行な直線と1点',()=>{let a=nums(-4,4),b=ri(-5,5),c=b+ri(1,4),x=ri(-4,5);return formula('y='+f(a,b)+'に平行で点('+x+','+(a*x+c)+')を通る直線は？','y='+f(a,c),['y='+f(a,b),'y='+f(a+1,c),'y='+f(a,c+1)],'平行な直線は傾きが等しい。')}),
 term('m2-line-cross','直線の交点',()=>{let a=ri(1,5),b=ri(1,5),x=ri(1,6),y=a*x+b;return numeric('y='+f(a,b)+'とy='+y+'の交点のx座標は？',x,'2つのyを等しいと置く。')}),
 term('m2-line-use','水量・道のり・変化のグラフ',()=>{let a=ri(2,12),b=ri(1,20),t=ri(1,8);return numeric('最初'+b+'L、毎分'+a+'Lずつ水を入れる。'+t+'分後の水量は何L？',a*t+b,'初めの量＋毎分の増加量×時間。')})),
 category('平行と合同',
 term('m2-angle','対頂角・同位角・錯角',()=>{let a=ri(25,80);return numeric('対頂角の一方が'+a+'°。もう一方は何度？',a,'対頂角は等しい。')}),
 term('m2-angle-sum','内角・外角',()=>{let n=ri(3,12);return numeric(n+'角形の内角の和は何度？',(n-2)*180,'180°×(n-2)。',[n*180,(n-1)*180,n*90])}),
 term('m2-parallel-angles','平行線と同位角・錯角',()=>{let a=ri(25,80);return numeric('平行な2直線に1本の直線が交わる。ある角が'+a+'°。その錯角は何度？',a,'平行線の錯角は等しい。')}),
 term('m2-triangle','三角形の内角・外角',()=>{let a=ri(25,75),b=ri(25,75);return numeric('三角形の2角が'+a+'°、'+b+'°。残りの角は何度？',180-a-b,'内角の和は180°。',[a+b,90-a,180-a,180-b])}),
 term('m2-congruence','合同条件',facts([['3組の対応する辺がそれぞれ等しい三角形は？','合同',['相似だが合同とは限らない','直角三角形','二等辺三角形'],'合同条件の1つ。'],['2組の辺とその間の角がそれぞれ等しい三角形は？','合同',['正三角形','直角三角形','合同とは限らない'],'2辺とその間の角。'],['1辺とその両端の角がそれぞれ等しい三角形は？','合同',['相似とは限らない','必ず正三角形','合同とは限らない'],'1辺とその両端の角。']]))),
 category('三角形と四角形',
 term('m2-isosceles','二等辺三角形',()=>{let a=pick([30,40,50,60,70,80,100]);return numeric('二等辺三角形の頂角が'+a+'°。底角は何度？',(180-a)/2,'底角は等しい。',[180-a,a/2,a,90-a])}),
 term('m2-quadrilateral','平行四辺形の性質',facts([['平行四辺形の2本の対角線は？','互いに中点で交わる',['常に垂直','常に長さが等しい','平行'],'対角線の性質。'],['平行四辺形の向かい合う辺は？','長さがそれぞれ等しい',['必ず垂直','長さが必ず異なる','交わる'],'対辺の性質。'],['平行四辺形の向かい合う角は？','等しい',['必ず90°','必ず45°','和が必ず90°'],'対角の性質。']])),
 term('m2-special-shapes','長方形・ひし形・正方形',facts([['ひし形の対角線は？','垂直に交わる',['必ず平行','必ず片方が他方の2倍','交点がない'],'対角線は垂直。'],['長方形の対角線の長さは？','等しい',['必ず2倍','必ず異なる','比較できない'],'対角線の長さが等しい。'],['4辺が等しく4角が直角の四角形は？','正方形',['台形','長方形だが正方形でない','平行四辺形だが長方形でない'],'正方形。']]))),
 category('確率',
 term('m2-prob-die','さいころの確率',()=>{let a=ri(1,6);return formula('さいころ1個を振り、'+a+'以上が出る確率は？',frac(7-a,6),[frac(7-a,12),frac(a-1,6),frac(8-a,6)],'目的の目の数÷6。')}),
 term('m2-prob-bag','玉を取り出す確率',()=>{let r=ri(1,6),w=ri(1,7);return formula('赤玉'+r+'個、白玉'+w+'個から1個取る。赤玉の確率は？',frac(r,r+w),[frac(r,r+w+1),frac(r,r+w+2),frac(r,r+w+3)],'赤玉の数÷すべての玉の数。')}),
 term('m2-prob-two','2個のさいころ・樹形図',()=>{let n=ri(2,12),cnt=6-Math.abs(n-7);return formula('2個のさいころの目の和が'+n+'になる確率は？',frac(cnt,36),[frac(cnt+1,36),frac(cnt,18),frac(cnt+2,36)],'36通りのうち当てはまる組を数える。')}),
 term('m2-prob-complement','余事象の確率',()=>{let a=ri(1,9);return formula('ある事象が起こる確率は'+frac(a,10)+'。起こらない確率は？',frac(10-a,10),[frac(a,10),frac(11-a,10),frac(9-a,10)],'1−起こる確率。')}),
 term('m2-prob-coin','硬貨・場合の数',()=>{const k=ri(2,4);return formula('硬貨を'+k+'回投げ、すべて表が出る確率は？',frac(1,2**k),[frac(1,k),frac(1,2**(k+1)),frac(1,2**(k-1))],'表・裏は各1/2、かけ合わせる。')})),
 category('データの比較',
 term('m2-quartile','四分位数・四分位範囲',()=>{let s=ri(1,8),d=ri(1,5);return numeric('小さい順に '+[s,s+d,s+2*d,s+3*d,s+4*d,s+5*d,s+6*d].join('、')+'。第3四分位数は？',s+5*d,'中央値を除いて上半分の中央値。')}),
 term('m2-box','箱ひげ図の読み取り',()=>{let a=ri(1,12),b=a+ri(3,12);return numeric('第1四分位数が'+a+'、第3四分位数が'+b+'。四分位範囲は？',b-a,'Q3-Q1。')}),
 term('m2-data','データの範囲',()=>{let a=ri(-10,5),b=a+ri(5,20);return numeric('最小値'+a+'、最大値'+b+'。範囲は？',b-a,'最大値−最小値。',[a+b,-(b-a),b])}))
 ]),
 makeGroup(3,[
 category('多項式',
 term('m3-expand','展開の基本',()=>{let a=ri(1,8),b=ri(1,8);return formula('(x+'+a+')(x+'+b+')の展開は？','x²+'+(a+b)+'x+'+a*b,['x²+'+a*b+'x+'+(a+b),'x²+'+a*b,'x²+'+(a+b)+'x','x²+'+(a+b+1)+'x+'+a*b],'4つの積を求め、同類項をまとめる。xの係数は'+(a+b)+'、定数項は'+a*b+'。')}),
 term('m3-square','乗法公式・平方',()=>{let a=ri(2,9);return formula('(x+'+a+')²の展開は？','x²+'+2*a+'x+'+a*a,['x²+'+a*a,'x²+'+a+'x+'+a*a,'x²-'+2*a+'x+'+a*a],'(a+b)²=a²+2ab+b²。')}),
 term('m3-diff-square','和と差の積',()=>{let a=ri(2,9);return formula('(x+'+a+')(x-'+a+')の展開は？','x²-'+a*a,['x²+'+a*a,'x²-'+a,'x²-'+2*a+'x+'+a*a],'(a+b)(a-b)=a²-b²。')}),
 term('m3-factor','因数分解・共通因数',()=>{let a=ri(2,9),b=ri(2,9);return formula(a+'x²+'+a*b+'xを共通因数でくくると？',a+'x(x+'+b+')',[a+'(x+'+b+')',a+'x(x-'+b+')','x(x+'+a*b+')'],'共通因数を外に出す。')}),
 term('m3-factor-trinomial','因数分解・積と和',()=>{let a=ri(1,8),b=ri(a+1,10);return formula('x²+'+(a+b)+'x+'+a*b+'の因数分解は？','(x+'+a+')(x+'+b+')',['(x-'+a+')(x-'+b+')','(x+'+a+')(x-'+b+')','(x+'+(a+1)+')(x+'+b+')'],'和が'+(a+b)+'、積が'+a*b+'となる2数。')}),
 term('m3-factor-diff','因数分解・平方の差',()=>{let a=ri(2,10);return formula('x²-'+a*a+'の因数分解は？','(x+'+a+')(x-'+a+')',['(x+'+a+')²','(x-'+a+')²','(x+'+a*a+')(x-'+a*a+')'],'a²-b²=(a+b)(a-b)。')})),
 category('平方根',old(2,'radical'),
 term('m3-root-meaning','平方根の意味',()=>{let a=ri(2,14);return numeric('√'+a*a+' の値は？',a,'正の平方根。')}),
 term('m3-root-simplify','根号を簡単にする',()=>{let a=ri(2,7),b=pick([2,3,5,7]);return formula('√'+a*a*b+' を簡単にすると？',a+'√'+b,[a*a+'√'+b,a+'√'+(b+1),(a+1)+'√'+b],'平方数を根号の外へ。')}),
 term('m3-root-add','根号の加減',()=>{let a=ri(2,8),b=ri(2,8),r=pick([2,3,5,7]);return formula(a+'√'+r+'+'+b+'√'+r+' は？',a+b+'√'+r,[a*b+'√'+r,(a+b)+'√'+(2*r),(a+b+1)+'√'+r,(a+b-1)+'√'+r],'同じ根号の係数を足す。')}),
 term('m3-root-rational','分母の有理化',()=>{let a=pick([2,3,5,7]);return formula('1/√'+a+'を有理化すると？','√'+a+'/'+a,['1/'+a,'√'+a,'1/'+(a*a)],'分母・分子に√'+a+'をかける。')})),
 category('二次方程式',
 term('m3-quad-basic','平方根を利用する解き方',()=>{let a=ri(2,10);return formula('x²='+a*a+'の解は？','x=±'+a,['x='+a,'x=-'+a,'x=±'+a*a],'正負2つの解。')}),
 term('m3-quad-factor','因数分解を利用する解き方',()=>{let a=ri(1,7),b=ri(a+1,9);return formula('(x-'+a+')(x-'+b+')=0 の解は？','x='+a+','+b,['x=-'+a+',-'+b,'x='+a+',-'+b,'x='+b],'積が0ならどちらかが0。')}),
 term('m3-quad-formula','解の公式',()=>{let a=ri(1,4),r=ri(1,6),t=ri(r+1,8),b=-a*(r+t),c=a*r*t;return formula(parabolaCoefficient(a)+'x²'+b+'x+'+c+'=0 の解は？','x='+r+','+t,['x=-'+r+',-'+t,'x='+r+',-'+t,'x='+t],'解の公式 x=(-b±√(b²-4ac))/(2a)。')}),
 term('m3-quad-complete','平方完成',()=>{let a=ri(2,8),b=ri(1,8);return formula('x²+'+2*a+'x+'+(a*a+b)+'を平方完成すると？','(x+'+a+')²+'+b,['(x-'+a+')²+'+b,'(x+'+a+')²+'+(b+1),'(x+'+2*a+')²+'+b],'xの係数の半分を2乗して調整する。')}),
 term('m3-quad-double','重解',()=>{let a=ri(1,8);return numeric('(x-'+a+')²=0 の解は x=？',a,'2乗して0になる数は0。')}),
 term('m3-quad-real','二次方程式の利用',()=>{let a=ri(2,12);return numeric('正方形の面積が'+a*a+'cm²。1辺は何cm？',a,'正の解を選ぶ。')})),
 category('関数 y=ax²',
 term('m3-parabola-a','比例定数aを求める',()=>{let a=nums(-4,4),x=ri(2,5);return numeric('y=ax²でx='+x+'のときy='+a*x*x+'。aは？',a,'a=y÷x²。')}),
 term('m3-parabola-value','座標・yの値',()=>{let a=nums(-4,4),x=ri(-5,5);return numeric('y='+parabolaCoefficient(a)+'x²でx='+x+'のときy=？',a*x*x,'xを2乗してaをかける。')}),
 term('m3-parabola-rate','変化の割合',()=>{let a=nums(-3,3),x=ri(-4,2),b=x+ri(2,5);return numeric('y='+parabolaCoefficient(a)+'x²でxが'+x+'から'+b+'まで変化。変化の割合は？',a*(x+b),'yの増加量÷xの増加量。')}),
 term('m3-parabola-range','変域とグラフ',rangeQuestion),
 term('m3-parabola-use','関数 y=ax²の利用',()=>{let a=ri(1,4),t=ri(2,7);return numeric('時間x秒に対する落下距離y mがy='+parabolaCoefficient(a)+'x²で表されるとき、'+t+'秒後の距離は何m？',a*t*t,'xに時間を代入する。')}),
 term('m3-parabola-shape','グラフの特徴',facts([['y=2x²の放物線はどちらに開く？','上',['下','左','右'],'a>0なら上。'],['y=-3x²の放物線はどちらに開く？','下',['上','左','右'],'a<0なら下。'],['y=ax²（a≠0）のグラフの対称の軸は？','y軸',['x軸','y=x','軸なし'],'原点を頂点とするy軸対称。']]))),
 category('相似な図形',
 term('m3-similarity','相似条件',facts([['2組の対応する角がそれぞれ等しい2つの三角形は？','相似',['必ず合同','必ず正三角形','相似とは限らない'],'2組の角が等しい。'],['3組の対応する辺の比がすべて等しい2つの三角形は？','相似',['必ず合同','必ず直角','相似とは限らない'],'3組の辺の比が等しい。'],['2組の対応する辺の比とその間の角がそれぞれ等しい2つの三角形は？','相似',['必ず合同','必ず二等辺','相似とは限らない'],'2辺の比とその間の角。']])),
 term('m3-similar-length','相似比・辺の長さ',()=>{let a=ri(2,7),b=ri(2,7);return numeric('相似な2つの図形の相似比は、小：大＝1:'+a+'。小さい図形の辺が'+b+'cmなら大きい図形の対応する辺は何cm？',a*b,'相似比をかける。')}),
 term('m3-similar-area','相似比・面積比',()=>{let a=ri(2,9);return formula('相似な2つの平面図形の相似比が1:'+a+'のとき、面積比は？','1:'+a*a,['1:'+a,'1:'+a*a*a,a+':1'],'面積比は相似比の2乗。')}),
 term('m3-similar-volume','相似比・体積比',()=>{let a=ri(2,6);return formula('相似な2つの立体の相似比が1:'+a+'のとき、体積比は？','1:'+a*a*a,['1:'+a,'1:'+a*a,a+':1'],'体積比は相似比の3乗。')}),
 term('m3-midpoint','中点連結定理',()=>{let x=ri(2,12)*2;return numeric('三角形の2辺の中点を結ぶ線分。残りの辺が'+x+'cmなら中点間は何cm？',x/2,'平行で長さは2分の1。')})),
 category('円の性質',
 term('m3-circle-angle','円周角と中心角',()=>{
   const kind=ri(1,4);
   if(kind===1){let a=pick([30,40,50,60,70,80,100,110,120,130,140,150,160]);return circleNumber('同じ弧に対する中心角が'+a+'°。円周角は何度？',a/2,'同じ弧の円周角は中心角の半分。',[a,2*a,180-a/2,180-a]);}
   if(kind===2){let a=ri(17,85);return circleNumber('同じ弧に対する円周角が'+a+'°。中心角は何度？',2*a,'中心角は円周角の2倍。',[a,180-a,180-2*a,90],360);}
   if(kind===3){let a=ri(20,85);return circleNumber('円周上の点CとDが弦ABの同じ側にある。∠ACB='+a+'°のとき、∠ADBは何度？',a,'同じ弧に対する円周角は等しい。',[a/2,2*a,180-a,90-a]);}
   let a=ri(20,85);return circleNumber('円周上にA、B、C、Dがこの順にある。∠ABC='+a+'°。向かい合う∠ADCは何度？',180-a,'円に内接する四角形の対角の和は180°。',[a,2*a,90-a,180+a]);
 }),
 term('m3-circle-diameter','直径に対する円周角',()=>{
   if(ri(1,4)===1)return circleNumber('ABが円の直径、CはA・B以外の円周上の点。∠ACBは何度？',90,'直径に対する円周角は90°。',[45,180,60]);
   const a=ri(23,68);
   return circleNumber('ABが円の直径、CはA・B以外の円周上の点。∠BAC='+a+'°のとき、∠ABCは何度？',90-a,'∠ACB=90°。三角形の内角の和から、90°−'+a+'°。',[a,180-a,180-2*a,90+a]);
 })),
 category('三平方の定理',
 term('m3-pyth-hyp','斜辺を求める',()=>{let k=ri(1,7);let [a,b,c]=pick([[3,4,5],[5,12,13],[8,15,17]]);return numeric('直角三角形で直角をはさむ2辺が'+a*k+'cm、'+b*k+'cm。斜辺は何cm？',c*k,'斜辺の2乗＝'+(a*k)**2+'＋'+(b*k)**2+'＝'+(c*k)**2+'。正の平方根は'+c*k+'。',[(a+b)*k,(b-a)*k,(a*a+b*b)*k*k])}),
 term('m3-pyth-leg','直角をはさむ辺を求める',()=>{let k=ri(1,7);let [a,b,c]=pick([[3,4,5],[5,12,13],[8,15,17]]);return numeric('直角三角形の斜辺が'+c*k+'cm、他の1辺が'+a*k+'cm。残る1辺は何cm？',b*k,'残る辺の2乗＝'+(c*k)**2+'−'+(a*k)**2+'＝'+(b*k)**2+'。正の平方根は'+b*k+'。',[(c-a)*k,(c+a)*k,(c*c-a*a)*k*k])}),
 term('m3-pyth-diagonal','長方形の対角線・距離',()=>{let k=ri(1,8);return numeric('たて'+3*k+'cm、横'+4*k+'cmの長方形。対角線は何cm？',5*k,'対角線が直角三角形の斜辺。')})),
 category('標本調査',
 term('m3-sample','全数調査と標本調査',facts([['学校の全生徒を対象に調査する。この調査は？','全数調査',['標本調査','相似調査','度数調査'],'すべてを調べる。'],['大量の製品から一部を選んで不良品率を推定する調査は？','標本調査',['全数調査','相似調査','度数調査'],'一部から全体を推定する。'],['偏りの少ない標本を得る方法は？','無作為抽出',['見やすいものだけ選ぶ','友人だけ選ぶ','大きい物だけ選ぶ'],'無作為に選ぶ。']])),
 term('m3-sample-estimate','標本から全体を推定',()=>{let n=pick([10,20,25,50]),k=ri(2,9),a=ri(1,n-1);return numeric('母集団'+n*k+'個から'+n+'個を無作為抽出。該当品'+a+'個。母集団の該当品は約何個？',a*k,'標本の割合×母集団の数。')}))
 ])
 ];
}
if(typeof module!=='undefined') module.exports={buildCurriculum};
