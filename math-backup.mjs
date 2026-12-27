const idKey="mathAppBackupIdentity";
const keys=["mathAppBasicHistory","mathAppTestScores"], caps=[200,20];
const ALL=[...keys,idKey], TE=new TextEncoder(), TD=new TextDecoder("utf-8",{fatal:true});
const scope="math-profile-v1", iterations=600000, MAX=8*1024*1024;
const canonical=x=>Array.isArray(x)?"["+x.map(canonical).join(",")+"]":x!==null&&typeof x==="object"?"{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+canonical(x[k])).join(",")+"}":JSON.stringify(x);
const parse=s=>JSON.parse(s,(k,v)=>{if(["__proto__","prototype","constructor"].includes(k))throw Error("不正な項目です。");return v});
const shape=(x,k)=>x&&typeof x==="object"&&!Array.isArray(x)&&Object.keys(x).sort().join("|")===k.slice().sort().join("|");
const validId=x=>typeof x==="string"&&/^[0-9a-f]{32}$/.test(x);
const short=(x,max=8192)=>typeof x==="string"&&x.length<=max;
const iso=x=>short(x,40)&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString()===x;
const fail=()=>{throw Error("数学の履歴形式が不正です。変更は行いません。")};
function graphOK(x,d=0){if(d>10)return false;if(x===null||typeof x==="boolean"||short(x)||typeof x==="number"&&Number.isFinite(x))return true;if(Array.isArray(x))return x.length<=250&&x.every(v=>graphOK(v,d+1));return x&&typeof x==="object"&&Object.keys(x).length<=80&&Object.entries(x).every(([k,v])=>short(k,200)&&graphOK(v,d+1))}
function answerOK(a){return shape(a,["text","answer","choice","ok","retried","hint","graph"])&&short(a.text)&&short(a.answer)&&short(a.choice)&&typeof a.ok==="boolean"&&typeof a.retried==="boolean"&&short(a.hint)&&graphOK(a.graph)}
function records(raw,i){
 let a=raw===null?[]:parse(raw);if(!Array.isArray(a)||a.length>caps[i])fail();
 for(const r of a){
  if(!shape(r,i===0?["date","unit","grade","mode","correct","total","rate","answers"]:["date","unit","correct","total","rate"])||!short(r.unit,200)||!r.unit.trim()||!Number.isSafeInteger(r.correct)||!Number.isSafeInteger(r.total)||r.total<1||r.total>1000||r.correct<0||r.correct>r.total||r.rate!==Math.round(100*r.correct/r.total))fail();
  if(i===0){if(!iso(r.date)||!short(r.grade,200)||!r.grade.trim()||!["practice","test"].includes(r.mode)||!Array.isArray(r.answers)||r.answers.length!==r.total||!r.answers.every(answerOK)||r.answers.filter(a=>a.ok).length!==r.correct)fail()}
  else if(!short(r.date,64)||!/^\d{1,2}\/\d{1,2}[,、 ]+\d{1,2}:\d{2}$/.test(r.date))fail();
 }return a
}
export const snapshot=s=>Object.fromEntries(ALL.map(k=>[k,s.getItem(k)]));
function local(raw){const id=raw[idKey];if(id!==null&&!validId(id))throw Error("この端末の識別情報が不正です。");return {id,lists:keys.map((k,i)=>records(raw[k],i))}}
const to64=a=>{let s="";for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s)};
function from64(s,max){if(!short(s,Math.ceil(max/3)*4)||s.length%4||!/^[A-Za-z0-9+/]+={0,2}$/.test(s))throw Error("バックアップ形式が不正です。");const a=Uint8Array.from(atob(s),c=>c.charCodeAt(0));if(a.length>max||to64(a)!==s)throw Error("バックアップ形式が不正です。");return a}
function passwordOK(p){if(typeof p!=="string"||Array.from(p).length<12||Array.from(p).length>256||p.trim()!==p)throw Error("パスワードは12〜256文字、先頭・末尾に空白なしで設定してください。")}
async function derive(p,salt,usage){passwordOK(p);const b=TE.encode(p);try{const k=await crypto.subtle.importKey("raw",b,"PBKDF2",false,["deriveKey"]);return await crypto.subtle.deriveKey({name:"PBKDF2",hash:"SHA-256",salt,iterations},k,{name:"AES-GCM",length:256},false,[usage])}finally{b.fill(0)}}
const aad=e=>TE.encode(JSON.stringify({scope,iterations,salt:e.salt,iv:e.iv}));
function validatePayload(p){if(!shape(p,["scope","id","createdAt","lists"])||p.scope!==scope||!validId(p.id)||!iso(p.createdAt)||!Array.isArray(p.lists)||p.lists.length!==2)throw Error("数学用の対応するバックアップではありません。");p.lists.forEach((a,i)=>records(JSON.stringify(a),i));return p}
export async function encrypt(p,pw){validatePayload(p);const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),e={scope,iterations,salt:to64(salt),iv:to64(iv),ciphertext:""};const b=TE.encode(JSON.stringify(p));if(b.length>MAX)throw Error("履歴が大きすぎます。");try{const k=await derive(pw,salt,"encrypt");e.ciphertext=to64(new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:aad(e)},k,b)));return JSON.stringify(e)}finally{b.fill(0)}}
export async function decrypt(t,pw){if(!short(t,12*1024*1024))throw Error("ファイルが大きすぎます。");let e=parse(t);if(!shape(e,["scope","iterations","salt","iv","ciphertext"])||e.scope!==scope||e.iterations!==iterations)throw Error("数学用バックアップではありません。");const salt=from64(e.salt,16),iv=from64(e.iv,12),c=from64(e.ciphertext,MAX+16);if(salt.length!==16||iv.length!==12||c.length<16)throw Error("バックアップ形式が不正です。");let b;try{const k=await derive(pw,salt,"decrypt");b=new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv,additionalData:aad(e)},k,c))}catch{throw Error("パスワードが違うか、ファイルが壊れています。")}try{return validatePayload(parse(TD.decode(b)))}finally{b.fill(0)}}
function unchanged(s,raw){if(ALL.some(k=>s.getItem(k)!==raw[k]))throw Error("学習記録が変更されました。最初からやり直してください。")}
export async function exportBackup(s,pw,repeat){if(pw!==repeat)throw Error("確認用パスワードが一致しません。");passwordOK(pw);let raw=snapshot(s),l=local(raw);if(!l.lists.some(a=>a.length))throw Error("保存する学習記録がありません。");const id=l.id??Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,"0")).join("");const result=await encrypt({scope,id,createdAt:new Date().toISOString(),lists:l.lists},pw);unchanged(s,raw);if(!l.id)s.setItem(idKey,id);return result}
function mergeBasic(a,b){const get=list=>{const m=new Map();for(const r of list){const f=canonical(r),old=m.get(r.date);if(old&&old.f!==f)throw Error("同時刻の記録が競合しています。");m.set(r.date,{f,r,n:(old?.n??0)+1})}return m};const aa=get(a),bb=get(b);for(const [d,v] of bb){const old=aa.get(d);if(old&&old.f!==v.f)throw Error("同時刻の記録が競合しています。");if(!old||v.n>old.n)aa.set(d,v)}return [...aa.entries()].sort(([a],[b])=>b.localeCompare(a)).flatMap(([,v])=>Array(v.n).fill(v.r))}
function mergeTest(a,b){if(!a.length)return b;if(!b.length||canonical(a)===canonical(b))return a;throw Error("異なるテスト記録は年度・IDを照合できないため安全に統合できません。変更は行いません。")}
export function planRestore(s,p){validatePayload(p);const raw=snapshot(s),l=local(raw);const fresh=!l.id&&!l.lists.some(a=>a.length);
 if(!fresh&&l.id!==p.id)throw Error("この端末の学習者識別情報と一致しません。既存の履歴を保護するため復元できません。");
 const merged=[mergeBasic(l.lists[0],p.lists[0]),mergeTest(l.lists[1],p.lists[1])];if(merged.some((a,i)=>a.length>caps[i]))throw Error("履歴上限を超えるため、古い履歴を消さずに復元できません。");
 const next={};for(let i=0;i<2;i++)if(merged[i].length!==l.lists[i].length)next[keys[i]]=JSON.stringify(merged[i]);if(fresh)next[idKey]=p.id;
 return {raw,next,fresh,createdAt:p.createdAt,current:l.lists.map(a=>a.length),incoming:p.lists.map(a=>a.length),added:merged.map((a,i)=>a.length-l.lists[i].length)}
}
export function commit(s,plan){unchanged(s,plan.raw);const done=[];try{for(const [k,v] of Object.entries(plan.next)){s.setItem(k,v);done.push(k)}}catch{let failed=false;for(const k of done.reverse())try{plan.raw[k]===null?s.removeItem(k):s.setItem(k,plan.raw[k])}catch{failed=true}throw Error(failed?"保存失敗。一部の記録が元に戻せませんでした。バックアップを保管してください。":"保存に失敗しました。変更を取り消しました。")}}
