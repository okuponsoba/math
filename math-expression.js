/* 安全な中学数学式の厳密計算: BigInt有理数と平方根の線形結合。
   任意コード実行なし。許可記号と計算量を明示的に制限する。 */
(function(){
"use strict";
const gcd=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b]}return a||1n};
const limit=10n**35n;
function rat(n,d=1n){
 if(d===0n)throw Error("zero denominator");
 if(d<0n){n=-n;d=-d}
 const g=gcd(n,d);n/=g;d/=g;
 if(n>limit||n< -limit||d>limit)throw Error("size");
 return {n,d};
}
const plus=(a,b)=>rat(a.n*b.d+b.n*a.d,a.d*b.d);
const times=(a,b)=>rat(a.n*b.n,a.d*b.d);
const inverse=a=>rat(a.d,a.n);
const neg=a=>rat(-a.n,a.d);
const zero=()=>new Map();
function monomial(rad,c){return c.n===0n?zero():new Map([[rad,c]])}
const rational=c=>monomial(1,c);
function add(A,B,subtract=false){
 const z=new Map(A);for(const [r,c] of B){const v=plus(z.get(r)||rat(0n),subtract?neg(c):c);if(v.n)z.set(r,v);else z.delete(r)}
 if(z.size>24)throw Error("terms");return z;
}
function radgcd(a,b){while(b){[a,b]=[b,a%b]}return a}
function mult(A,B){
 let z=zero();for(const [a,c] of A)for(const [b,d] of B){
  // Negative radicand key means one factor π, not a negative square root.
  // Polynomial powers π² or 1/π are outside this middle-school answer subset.
  if(a<0&&b<0)throw Error("pi degree");
  const aa=Math.abs(a),bb=Math.abs(b),g=radgcd(aa,bb),r0=(aa/g)*(bb/g),r=(a<0||b<0)?-r0:r0;
  if(!Number.isSafeInteger(r)||Math.abs(r)>1e9)throw Error("root size");
  z=add(z,monomial(r,times(times(c,d),rat(BigInt(g)))));
 }return z;
}
function div(A,B){
 if(B.size!==1)throw Error("denominator");
 const [[r,c]]=B;if(r<0)throw Error("pi denominator");return mult(A,monomial(r,times(inverse(c),rat(1n,BigInt(r)))));
}
function splitSquare(n){
 if(!Number.isSafeInteger(n)||n<1||n>1000000)throw Error("root size");
 let out=1,inside=1;for(let i=2;i*i<=n;i++){
  let k=0;while(n%i===0){n/=i;k++}out*=i**Math.floor(k/2);if(k%2)inside*=i;
 }return [out,inside*n];
}
function squareRoot(A){
 if(A.size===0)return zero();
 if(A.size!==1||!A.has(1))throw Error("root form");
 const c=A.get(1);if(c.n<0n||c.n>1000000n||c.d>1000000n)throw Error("root bounds");
 const [na,ra]=splitSquare(Number(c.n)),[nb,rb]=splitSquare(Number(c.d));
 return mult(monomial(ra,rat(BigInt(na))),monomial(rb,rat(1n,BigInt(nb*rb))));
}
function normalize(s){
 return String(s??"").replace(/\s*(?:cm|mm|km|m)(?:[²³23])?$/,"").replace(/²/g,"^2").replace(/³/g,"^3").normalize("NFKC")
 .replace(/[−–—]/g,"-").replace(/[×·]/g,"*").replace(/÷/g,"/").replace(/\s+/g,"").replace(/°$/,"");
}
function decimalParts(s){
 if(!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(s))return null;
 const p=s.split(".");return rat(BigInt((p[0]||"0")+(p[1]||"")),10n**BigInt((p[1]||"").length));
}
function parse(s) {
 try{
  const before=String(s??"").normalize("NFKC");
  if((before.match(/\//g)||[]).length>1)return null; // ambiguous slash chains are not entered via the stacked editor
  const text=normalize(s);
  if(!text||text.length>120||!/^[0-9.+\-*/^()√π]+$/.test(text))return null;
  let i=0,depth=0,ops=0;
  const peek=()=>text[i],take=()=>text[i++];
  const step=()=>{if(++ops>100)throw Error("complexity")};
  // Grammar: sums > products > unary signs > square/cube > atom.
  function expression(){
   let a=product();while(peek()==="+"||peek()==="-"){step();const op=take();a=add(a,product(),op==="-")}return a;
  }
  function product(){
   let a=unary();
   while(i<text.length){
    const op=peek();
    if(op==="*"||op==="/"){step();take();const b=unary();a=op==="*"?mult(a,b):div(a,b)}
    else if(op==="√"||op==="π"||op==="("||(/[0-9.]/.test(op||"")&&text[i-1]===")")){step();a=mult(a,unary())}
    else break;
   }return a;
  }
  function unary(){if(peek()==="+"){step();take();return unary()}if(peek()==="-"){step();take();return mult(rational(rat(-1n)),unary())}return power()}
  function power(){
   let a=atom();if(peek()==="^"){step();take();const n=take();if(n!=="2"&&n!=="3")throw Error("power");const b=a;a=mult(a,a);if(n==="3")a=mult(a,b)}return a;
  }
  function atom(){
   step();
   if(peek()==="("){take();if(++depth>12)throw Error("depth");const a=expression();depth--;if(take()!==")")throw Error("close");return a}
   if(peek()==="√"){take();return squareRoot(atom())}
   if(peek()==="π"){take();return monomial(-1,rat(1n))}
   const m=text.slice(i).match(/^(?:\d+(?:\.\d*)?|\.\d+)/);if(!m)throw Error("number");
   i+=m[0].length;const d=decimalParts(m[0]);if(!d)throw Error("decimal");return rational(d);
  }
  const A=expression();if(i!==text.length)return null;
  return A;
 }catch(_){return null}
}
function equivalent(a,b){
 const A=parse(a),B=parse(b);if(!A||!B||A.size!==B.size)return false;
 for(const [r,c] of A){const d=B.get(r);if(!d||c.n!==d.n||c.d!==d.d)return false}return true;
}
globalThis.JuniorMathExpression={parse,equivalent,normalize};
})();
