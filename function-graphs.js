/* Generated coordinates, never a generic placeholder. All values come from the
   same question text used for grading. Graphs are revealed only after answering. */
function functionGraphData(q,id) {
 const t=q.text, m=(r)=>t.match(r), n=(a)=>a.slice(1).map(Number);
 const line=(a,b=0,label)=>({kind:'line',a,b,label:label||linearLabel(a,b)});
 const curve=(kind,a,label)=>({kind,a,b:0,label:label||(kind==='inverse'?'y = '+a+'/x':'y = '+(a===1?'':a===-1?'−':a)+'x²')});
 const pt=(x,y,label='')=>({x,y,label});
 const p=(x,y)=>'('+x+', '+y+')';
 const out=(curves,points,steps,more={})=>({curves,points,steps,...more});
 const linearLabel=(a,b)=>'y = '+(a===0?'':a===1?'x':a===-1?'−x':a+'x')+(b>0&&a?' + '+b:b<0&&a?' − '+Math.abs(b):a===0?String(b):'');
 let a,b,x,y,z,v,c,match;
 switch(id.replace('basic-','')){
 case 'm1-proportion':
  [x,y]=n(m(/x=(-?\d+)のときy=(-?\d+)/));a=y/x;
  return out([line(a)],[pt(0,0,'O'),pt(x,y,p(x,y))],['比例のグラフは原点を通る直線。','原点から点 '+p(x,y)+' まで、xは '+x+'、yは '+y+' 変化。','比例定数 a = '+y+' ÷ '+x+' = '+a],{triangle:[0,0,x,y]});
 case 'm1-proportion-value':
  x=+m(/x=(-?\d+) のとき/)[1];y=+q.answerText;match=m(/^y=(-?\d*)x/);a=match[1]===''?1:match[1]==='-'?-1:+match[1];
  return out([line(a)],x===0?[pt(0,0,'O (0, 0)')]:[pt(0,0,'O'),pt(x,y,p(x,y))],['原点から傾き '+a+' の直線を描く。','横軸の x = '+x+' から直線に沿う点を探し、縦軸に読み取る。','y = '+a+' × ('+x+') = '+y]);
 case 'm1-inverse':
  [x,y]=n(m(/x=(-?\d+)、y=(-?\d+)/));a=x*y;
  return out([curve('inverse',a)],[pt(x,y,p(x,y)),pt(-x,-y,p(-x,-y))],['反比例では x と y の積が一定。','グラフ上の点 '+p(x,y)+' の座標を使う。','比例定数 a = '+x+' × ('+y+') = '+a]);
 case 'm1-inverse-value':
  [a,x]=n(m(/y=(-?\d+)\/x のとき x=(-?\d+)/));y=a/x;
  return out([curve('inverse',a)],[pt(x,y,p(x,y))],['反比例のグラフは双曲線。x = 0では式が定義されない。','x = '+x+' の位置から曲線に当たる点を探す。','y = '+a+' ÷ '+x+' = '+y]);
 case 'm1-graph':
  if(q.m1GraphSpec){
   const spec=q.m1GraphSpec;x=spec.x;y=spec.y;a=spec.a;
   if(spec.kind==='coordinate')return out([],[pt(x,y,p(x,y))],['座標の順序は (x, y)。','原点から横方向 x = '+x+'、縦方向 y = '+y+' の位置。']);
   if(spec.kind==='line')return out([line(a)],[pt(0,0,'O'),pt(x,y,p(x,y))],['比例の直線は原点を通る。','x = '+x+' を代入すると y = '+a+' × ('+x+') = '+y+'。']);
   if(spec.kind==='inverse')return out([curve('inverse',a)],[pt(x,y,p(x,y)),pt(-x,-y,p(-x,-y))],['積 xy = '+a+' が一定。x = 0 では定義されない。','反比例のグラフは双曲線。']);
   throw Error('Unknown grade1 graph kind');
  }
  if(t.startsWith('y=3x'))return out([line(3)],[pt(0,0,'O (0, 0)'),pt(1,3,'(1, 3)')],['比例 y = ax の直線は必ず原点を通る。','y = 3x なら x = 0 のとき y = 0。']);
  if(t.includes('x座標'))return out([],[pt(2,-3,'(2, −3)')],['原点から右に2、下に3。','座標は (x, y) の順だから (2, −3)。']);
  return out([curve('inverse',6)],[pt(2,3,'(2, 3)'),pt(-2,-3,'(−2, −3)')],['xとyの積は6。x=0では定義されない。','反比例のグラフは2つの枝をもつ双曲線。']);
 case 'm2-slope':
  [x,y]=n(m(/xが(\d+)増えるとyが(-?\d+)変化/));a=y/x;
  return out([line(a,0,'変化量の直線')],[pt(0,0,'基準'),pt(x,y,p(x,y))],['切片は与えられていないので、変化量を原点基準で図示する。','横方向の増加量 = '+x+'、縦方向の増加量 = '+y,'傾き = '+y+' ÷ '+x+' = '+a],{triangle:[0,0,x,y],xLabel:'Δx',yLabel:'Δy'});
 case 'm2-intercept':
  match=m(/^y=(-?\d*)x([+-]\d+)?/);a=match[1]===''?1:match[1]==='-'?-1:+match[1];b=+(match[2]||0);
  if(q.grade2LineAsk==='slope')return out([line(a,b)],[pt(0,b,p(0,b)),pt(1,a+b,p(1,a+b))],['xが1増えるとyは '+a+' 変化する。','xの係数が傾き：'+a+'。'],{triangle:[0,b,1,a+b]});
  return out([line(a,b)],[pt(0,b,p(0,b)),pt(1,a+b,p(1,a+b))],['切片は直線とy軸が交わるところのy座標。','x = 0 を代入すると y = '+b+'。','切片は '+b+'。']);
 case 'm2-line-slope-point':
  [a,x,y]=n(m(/傾き(-?\d+)、点\((-?\d+),(-?\d+)\)/));b=y-a*x;
  return out([line(a,b)],[pt(0,b,p(0,b)),pt(x,y,p(x,y))],['傾きが '+a+' なので、y = '+(a===1?'x':a===-1?'−x':a+'x')+' + b とおく。','点 '+p(x,y)+' を代入：'+y+' = '+a+' × '+x+' + b','b = '+y+' − ('+(a*x)+') = '+b+'。よって '+linearLabel(a,b)],{triangle:[0,b,x,y]});
 case 'm2-line-intercept-point':
  [b,x,y]=n(m(/切片(-?\d+)、点\((-?\d+),(-?\d+)\)/));a=(y-b)/x;
  return out([line(a,b)],[pt(0,b,p(0,b)),pt(x,y,p(x,y))],['切片 '+b+' より点 '+p(0,b)+' を通る。','2点の変化量から a = ('+y+' − ('+b+')) ÷ '+x+' = '+a,'よって '+linearLabel(a,b)],{triangle:[0,b,x,y]});
 case 'm2-line-two-points':
  [x,y,z,v]=n(m(/点\((-?\d+),(-?\d+)\)と点\((-?\d+),(-?\d+)\)/));a=(v-y)/(z-x);b=y-a*x;
  return out([line(a,b)],[pt(x,y,'A '+p(x,y)),pt(z,v,'B '+p(z,v)),pt(0,b,p(0,b))],['AからBへの変化量：x = '+(z-x)+'、y = '+(v-y),'傾き a = '+(v-y)+' ÷ '+(z-x)+' = '+a,'点Aを代入すると b = '+y+' − ('+(a*x)+') = '+b+'。よって '+linearLabel(a,b)],{triangle:[x,y,z,v]});
 case 'm2-line-parallel':
  match=m(/^y=(-?\d*)x([+-]\d+)?に平行で点\((-?\d+),(-?\d+)\)/);a=match[1]===''?1:match[1]==='-'?-1:+match[1];b=+(match[2]||0);x=+match[3];y=+match[4];c=y-a*x;
  return out([line(a,b),line(a,c)],[pt(x,y,p(x,y)),pt(0,c,p(0,c))],['2本の平行な直線は傾きが同じ。a = '+a,'点 '+p(x,y)+' を代入：'+y+' = '+a+' × ('+x+') + b','新しい切片 b = '+c+'。よって '+linearLabel(a,c)]);
 case 'm2-line-cross':
  if(q.grade2LineSpec?.kind==='cross'){
   const S=q.grade2LineSpec;const {a,b,c,d,x,y}=S;
   return out([line(a,b),line(c,d)],[pt(x,y,p(x,y))],['交点で2つのyは等しい。',linearLabel(a,b).slice(4)+' = '+linearLabel(c,d).slice(4),'('+a+'−('+c+'))x = '+d+'−('+b+')','x = '+x+'。']);
  }
  match=m(/^y=(\d*)x\+(\d+)とy=(\d+)/);a=match[1]===''?1:+match[1];b=+match[2];y=+match[3];x=(y-b)/a;
  return out([line(a,b),line(0,y)],[pt(x,y,p(x,y))],['2本のグラフが交わる点ではyの値が等しい。',a+'x + '+b+' = '+y,'x = ('+y+' − '+b+') ÷ '+a+' = '+x]);
 case 'm2-line-use':
  if(q.grade2LineSpec?.kind==='use'){
   const S=q.grade2LineSpec;const {a,b,t,end,y,unit,label}=S;
   return out([line(a,b)],[pt(0,b,p(0,b)),pt(t,y,p(t,y)),pt(end,a*end+b,p(end,a*end+b))],['横軸は経過時間（分）、縦軸は'+label+'。','初めは '+b+unit+'、毎分の変化は '+a+unit+'。',t+'分後は '+b+' + ('+a+') × '+t+' = '+y+unit+'。','この問題で関係が成り立つ範囲は0〜'+end+'分。'],{positive:true,xLabel:'時間（分）',yLabel:label,domain:[0,end],triangle:[0,b,t,y]});
  }
  [b,a,x]=n(m(/最初(\d+)L、毎分(\d+)Lずつ水を入れる。(\d+)分後/));y=a*x+b;
  return out([line(a,b)],[pt(0,b,p(0,b)),pt(x,y,p(x,y))],['横軸は経過時間（分）、縦軸は水量（L）。','最初の水量 '+b+'L、1分につき '+a+'L 増える。',''+x+'分後は '+b+' + '+a+' × '+x+' = '+y+' L'],{positive:true,xLabel:'時間（分）',yLabel:'水量（L）',triangle:[0,b,x,y]});
 case 'm3-parabola-a':
  [x,y]=n(m(/x=(\d+)のときy=(-?\d+)/));a=y/(x*x);
  return out([curve('parabola',a)],[pt(x,y,p(x,y)),pt(-x,y,p(-x,y)),pt(0,0,'O')],['y = ax² のグラフは原点を頂点とする放物線。','点 '+p(x,y)+' を代入すると '+y+' = a × '+x+'²。','a = '+y+' ÷ '+(x*x)+' = '+a]);
 case 'm3-parabola-value':
  match=m(/y=(-?\d*)x²でx=(-?\d+)/);a=match[1]===''?1:match[1]==='-'?-1:+match[1];x=+match[2];y=a*x*x;
  return out([curve('parabola',a)],[pt(x,y,p(x,y)),pt(-x,y,p(-x,y))],[x===0?'x = 0 のとき y = 0 なので原点を通る。':'x = '+x+' と x = '+(-x)+' に対応するyの値は等しい。','x = '+x+' から曲線上の点まで読み取る。','y = '+a+' × ('+x+')² = '+y]);
 case 'm3-parabola-rate':
  match=m(/y=(-?\d*)x²でxが(-?\d+)から(-?\d+)/);a=match[1]===''?1:match[1]==='-'?-1:+match[1];x=+match[2];z=+match[3];y=a*x*x;v=a*z*z;
  return out([curve('parabola',a),line((v-y)/(z-x),y-(v-y)/(z-x)*x,'2点を結ぶ直線')],[pt(x,y,'A '+p(x,y)),pt(z,v,'B '+p(z,v))],['放物線上の2点A、Bを結ぶ。','xの増加量 = '+(z-x)+'、yの増加量 = '+(v-y),'変化の割合 = '+(v-y)+' ÷ '+(z-x)+' = '+((v-y)/(z-x))],{triangle:[x,y,z,v]});
 case 'm3-parabola-range': {
  // Exact rational source metadata from question generation; keep old question compatibility.
  const spec=q.rangeSpec||(()=>{const [an,r]=n(m(/y=(\d+)x²で -(\d+)≦x/));return {an,ad:1,l:-r,r,yL:an*r*r,yR:an*r*r,lo:0,hi:an*r*r,hasZero:true,ask:'max'}})();
  const {an,ad,l,r,yL,yR,lo,hi,hasZero,ask}=spec;
  a=an/ad;
  const gcd=(u,v)=>v?gcd(v,u%v):Math.abs(u), fmt=v=>{const d=gcd(v,ad);return ad/d===1?String(v/d):v/d+'/'+ad/d};
  const cLabel='y = '+(an===ad?'':an===-ad?'−':fmt(an)+'')+'x²';
  // an/ad may need independent reduction (fmt receives the numerator).
  const points=[pt(l,yL/ad,'A ('+l+', '+fmt(yL)+')'),pt(r,yR/ad,'B ('+r+', '+fmt(yR)+')')];
  if(hasZero&&l!==0&&r!==0)points.push(pt(0,0,'O (0, 0)'));
  const steps=['指定されたxの範囲は '+l+' ≦ x ≦ '+r+'。青い部分だけを考える。',
    '両端を代入：x = '+l+' のとき y = '+fmt(yL)+'、x = '+r+' のとき y = '+fmt(yR)+'。',
    'a '+(an>0?'> 0 なので上に開く。':'< 0 なので下に開く。')+(hasZero?'この区間には原点も含まれるので y = 0 を比較する。':'この区間には原点が含まれないので、両端のyを比較する。'),
    '最小値 '+fmt(lo)+'、最大値 '+fmt(hi)+'。よって変域は '+fmt(lo)+' ≦ y ≦ '+fmt(hi)+'。'];
  return out([curve('parabola',a,cLabel)],points,steps,{range:[l,r],yRange:[lo/ad,hi/ad],rangeAnswer:ask,rangeLabels:[fmt(lo),fmt(hi)]});
 }
 case 'm3-parabola-use':
  match=m(/y=(\d*)x²で表されるとき、(\d+)秒後/);a=match[1]===''?1:+match[1];x=+match[2];y=a*x*x;
  return out([curve('parabola',a)],[pt(x,y,p(x,y)),pt(0,0,'O')],['横軸は時間（秒）、縦軸は落下距離（m）。','時間xが2倍になると落下距離は4倍。',''+x+'秒後は '+a+' × '+x+'² = '+y+' m'],{positive:true,xLabel:'時間（秒）',yLabel:'距離（m）'});
 case 'm3-parabola-shape':
  a=t.includes('2x²')?2:t.includes('-3x²')?-3:1;
  return out([curve('parabola',a,t.includes('y=ax²')?'例：y = x²':undefined)],[pt(0,0,'O'),pt(-1,a,p(-1,a)),pt(1,a,p(1,a))],['放物線は原点を頂点とし、y軸について対称。',t.includes('軸は')?'対称の軸はy軸。':a>0?'a > 0 のとき上に開く。':'a < 0 のとき下に開く。']);
 default:return null;
 }
}
function functionGraphHTML(g) {
 if(!g)return '';
 const esc=s=>String(s).replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v]));
 const W=360,H=310,L=43,R=24,T=25,B=34,w=W-L-R,h=H-T-B;
 let xf;
 xf=Math.max(3,...g.points.map(p=>Math.abs(p.x)));
 let yf=Math.max(3,...g.points.map(p=>Math.abs(p.y)));
 const nice=v=>{let p=10**Math.floor(Math.log10(v));return [1,2,5,10].map(n=>n*p).find(n=>n>=v)||10*p};
 const xstep=nice(xf/4), ystep=nice(yf/4);
 const xmax=Math.ceil((xf*1.20+.3)/xstep)*xstep, xmin=g.positive?0:-xmax;
 const ymax=Math.ceil((yf*1.24+.3)/ystep)*ystep, ymin=g.positive?0:-ymax;
 const X=x=>L+(x-xmin)/(xmax-xmin)*w,Y=y=>T+(ymax-y)/(ymax-ymin)*h;
 const fmt=v=>String(Math.round(v*100)/100), cl=['#1764ab','#bd3d35','#247a52'];
 const val=(f,x)=>f.kind==='line'?f.a*x+f.b:f.kind==='parabola'?f.a*x*x:f.a/x;
 const line=(x1,y1,x2,y2,attrs)=>'<line x1="'+fmt(X(x1))+'" y1="'+fmt(Y(y1))+'" x2="'+fmt(X(x2))+'" y2="'+fmt(Y(y2))+'" '+attrs+'/>';
 let grid='', labels='', paths='', guides='', pts='', tri='', range='';
 for(let x=Math.ceil(xmin/xstep)*xstep;x<=xmax+1e-8;x+=xstep){grid+=line(x,ymin,x,ymax,'stroke="#e4ebf1"');if(x!==0) labels+='<text x="'+fmt(X(x))+'" y="'+fmt(Y(0)+17)+'" text-anchor="middle">'+fmt(x)+'</text>';}
 for(let y=Math.ceil(ymin/ystep)*ystep;y<=ymax+1e-8;y+=ystep){grid+=line(xmin,y,xmax,y,'stroke="#e4ebf1"');if(y!==0)labels+='<text x="'+fmt(X(0)-6)+'" y="'+fmt(Y(y)+4)+'" text-anchor="end">'+fmt(y)+'</text>';}
 if(g.range){range='<rect x="'+fmt(X(g.range[0]))+'" y="'+T+'" width="'+fmt(X(g.range[1])-X(g.range[0]))+'" height="'+h+'" fill="#dcecf9" opacity=".72"/>'+line(g.range[0],ymin,g.range[0],ymax,'stroke="#72a8cf" stroke-width="1.5" stroke-dasharray="4 3"')+line(g.range[1],ymin,g.range[1],ymax,'stroke="#72a8cf" stroke-width="1.5" stroke-dasharray="4 3"');}
 for(let i=0;i<g.curves.length;i++){const f=g.curves[i];let d='',active=false,prevX=null;const x0=Array.isArray(g.domain)&&f.kind==='line'?Math.max(xmin,g.domain[0]):xmin,x1=Array.isArray(g.domain)&&f.kind==='line'?Math.min(xmax,g.domain[1]):xmax;for(let j=0;j<=420;j++){const x=x0+(x1-x0)*j/420,y=val(f,x);const good=Number.isFinite(y)&&y<=ymax&&y>=ymin; if(!good){active=false;prevX=null;continue;}if(f.kind==='inverse'&&prevX!==null&&prevX*x<=0)active=false;d+=(active?' L':' M')+fmt(X(x))+' '+fmt(Y(y));active=true;prevX=x;}
 if(g.range&&f.kind==='parabola'){
   paths+='<path d="'+d+'" fill="none" stroke="#a3aeb8" stroke-width="1.7" stroke-dasharray="4 4"/>';
   let selectedPath='';for(let j=0;j<=180;j++){const x=g.range[0]+(g.range[1]-g.range[0])*j/180,y=val(f,x);selectedPath+=(j===0?'M':' L')+fmt(X(x))+' '+fmt(Y(y));}
   paths+='<path d="'+selectedPath+'" fill="none" stroke="'+cl[i]+'" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>';
 }else paths+='<path d="'+d+'" fill="none" stroke="'+cl[i]+'" stroke-width="'+(i===0?2.8:2.4)+'" '+(i===1?'stroke-dasharray="7 4"':'')+' stroke-linecap="round" stroke-linejoin="round"/>';}
 if(g.triangle){const [x0,y0,x1,y1]=g.triangle;tri='<path d="M'+fmt(X(x0))+' '+fmt(Y(y0))+' L'+fmt(X(x1))+' '+fmt(Y(y0))+' L'+fmt(X(x1))+' '+fmt(Y(y1))+'" fill="none" stroke="#b65d13" stroke-width="2.3" stroke-dasharray="5 3"/>';if(x0!==x1)tri+='<text x="'+fmt((X(x0)+X(x1))/2)+'" y="'+fmt(Y(y0)-7)+'" fill="#9a470d" font-size="12" paint-order="stroke" stroke="white" stroke-width="3" text-anchor="middle">Δx='+fmt(x1-x0)+'</text>';if(y0!==y1)tri+='<text x="'+fmt(X(x1)+(x1>0?-5:6))+'" y="'+fmt((Y(y0)+Y(y1))/2-5)+'" text-anchor="'+(x1>0?'end':'start')+'" fill="#9a470d" font-size="12" paint-order="stroke" stroke="white" stroke-width="3">Δy='+fmt(y1-y0)+'</text>';}
 const seen=new Set();for(const p of g.points){const key=p.x+','+p.y;if(seen.has(key))continue;seen.add(key);if(p.x&&p.y){guides+=line(p.x,0,p.x,p.y,'stroke="#74889b" stroke-dasharray="3 4"')+line(0,p.y,p.x,p.y,'stroke="#74889b" stroke-dasharray="3 4"');}
 const px=X(p.x),py=Y(p.y),anchor=p.x>0?'end':'start',lx=px+(p.x>0?-7:7),ly=py<T+22?py+17:py-9;
 pts+='<circle cx="'+fmt(px)+'" cy="'+fmt(py)+'" r="4" fill="#173d6a" stroke="white" stroke-width="1.4"/><text x="'+fmt(lx)+'" y="'+fmt(ly)+'" text-anchor="'+anchor+'" fill="#153963" font-weight="700" paint-order="stroke" stroke="white" stroke-width="3">'+esc(p.label)+'</text>';}
 const svg='<svg class="function-graph-svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc('座標グラフ '+g.curves.map(f=>f.label).join('、')+' '+g.points.map(p=>p.label).join('、'))+'" xmlns="http://www.w3.org/2000/svg"><rect width="'+W+'" height="'+H+'" fill="white"/>'+range+'<g font-size="11" fill="#536578">'+grid+'</g><g>'+line(xmin,0,xmax,0,'stroke="#304b66" stroke-width="1.5"')+line(0,ymin,0,ymax,'stroke="#304b66" stroke-width="1.5"')+'</g><g font-size="11" fill="#43566b">'+labels+'<text x="'+fmt(X(0)-7)+'" y="'+fmt(Y(0)+16)+'" text-anchor="end">0</text><text x="'+(W-9)+'" y="'+fmt(Y(0)-7)+'" text-anchor="end">'+esc(g.xLabel||'x')+'</text><text x="'+fmt(X(0)+8)+'" y="16">'+esc(g.yLabel||'y')+'</text></g>'+guides+paths+tri+pts+'</svg>';
 return '<section class="function-graph-card"><h4>グラフで考えよう</h4><div class="function-legend">'+g.curves.map((f,i)=>'<span style="--graph-color:'+cl[i]+'">'+esc(f.label)+'</span>').join('')+'</div>'+svg+'<small>'+((xstep!==ystep)?'横軸 1目盛り = '+xstep+'、縦軸 1目盛り = '+ystep+'。':'横軸・縦軸ともに1目盛り = '+xstep+'。')+'</small><ol class="function-steps">'+g.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol></section>';
}
