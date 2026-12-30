(()=>{'use strict';let app,grade=2;const inked=new Set();let unloadGuard=false;const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const btn=(id,txt,cls='')=>'<button id="'+id+'" class="'+cls+'" type="button">'+txt+'</button>';function by(id){return document.getElementById(id)}function bind(id,f){if(by(id))by(id).onclick=f}
function hasWork(){return inked.size>0||Array.from(app.querySelectorAll('.ws-num')).some(input=>input.value.length>0)}
function warnUnload(e){e.preventDefault();e.returnValue='';}
function syncGuard(){const dirty=hasWork();if(dirty===unloadGuard)return;unloadGuard=dirty;if(dirty)window.addEventListener('beforeunload',warnUnload);else window.removeEventListener('beforeunload',warnUnload)}
function allowReplace(){return !hasWork()||window.confirm('書き込みと入力した答えが消えます。別の問題に切り替えますか？')}
function changeGrade(next){if(next===grade)return;if(!allowReplace())return;grade=next;renderWorksheet()}
function regenerate(){if(allowReplace())renderWorksheet()}
function renderWorksheet(){
 inked.clear();
const questions=[];const types=grade===3?['boss','cyclic','boss','cyclic']:['fold','exterior','fold','interior'];for(const t of types){let q;for(let i=0;i<40;i++){q=MathAngleGeometry.make(t);if(!questions.some(old=>old.type===t&&old.answer===q.answer))break}questions.push(q)}
 app.innerHTML='<section class="ws-screen"><div class="titlebar"><strong>角度の応用演習・iPad書き込み</strong>'+''+'</div><div class="ws-grades" role="group" aria-label="学年"><button id="grade2" type="button" aria-pressed="'+(grade===2)+'">中2</button><button id="grade3" type="button" aria-pressed="'+(grade===3)+'">中3</button></div><p class="muted">補助線を使う問題は別コース。図の上に書き込めます。印刷すると問題と解答が別ページになります。</p><div class="actions">'+btn('print','A4印刷・PDF保存','primary')+btn('regen','別の問題を作る')+'</div></section><section class="ws-problems"><h1>中'+grade+'　角度の応用演習</h1><div class="ws-fields">氏名：________________　日付：____________</div><div class="ws-grid">'+questions.map((q,i)=>'<article class="ws-item"><h2>('+(i+1)+') '+esc(q.title)+'</h2><p>'+esc(q.q)+'</p><div class="drawbox">'+q.svg(false)+'<canvas class="ink" data-index="'+i+'" aria-label="補助線を書き込む"></canvas></div><div class="ws-answer">x＝ <input inputmode="numeric" maxlength="3" aria-label="('+(i+1)+')の答え" placeholder="?" class="ws-num"><span class="ws-printblank">__________</span> °</div><div class="ws-screen"><button class="wipe" data-index="'+i+'">書き込みを消す</button></div></article>').join('')+'</div></section><div class="ws-screen worksheet-answer-toggle">'+btn('showKey','解答・解説を確認する','primary')+'</div><section class="ws-key is-hidden"><h1>中'+grade+'　角度の応用演習｜解答・解説</h1>'+questions.map((q,i)=>'<article class="ws-keyitem"><h2>('+(i+1)+')　'+q.answer+'°</h2><p>'+esc(q.explain)+'</p>'+q.svg(true)+'</article>').join('')+'</section>';
 bind('grade2',()=>changeGrade(2));bind('grade3',()=>changeGrade(3));bind('print',()=>window.print());bind('regen',regenerate);bind('showKey',()=>{let key=app.querySelector('.ws-key');let hidden=key.classList.toggle('is-hidden');by('showKey').textContent=hidden?'解答・解説を確認する':'解答・解説を閉じる';});
 app.querySelectorAll('canvas.ink').forEach(c=>{
 const ctx=c.getContext('2d');let down=false,last=null;
 c.width=640;c.height=420;ctx.strokeStyle='#7954cc';ctx.lineWidth=3;ctx.lineJoin='round';ctx.lineCap='round';
 const po=e=>{let b=c.getBoundingClientRect();return [(e.clientX-b.left)*c.width/b.width,(e.clientY-b.top)*c.height/b.height]};
 c.addEventListener('pointerdown',e=>{e.preventDefault();down=true;last=po(e);c.setPointerCapture(e.pointerId)});
 c.addEventListener('pointermove',e=>{if(!down)return;const p=po(e);if(p[0]===last[0]&&p[1]===last[1])return;ctx.beginPath();ctx.moveTo(...last);ctx.lineTo(...p);ctx.stroke();last=p;inked.add(c.dataset.index);syncGuard()});
 for(const name of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(name,()=>{down=false;last=null});
 app.querySelector('.wipe[data-index="'+c.dataset.index+'"]').onclick=()=>{ctx.clearRect(0,0,c.width,c.height);inked.delete(c.dataset.index);syncGuard()};
 });
 app.querySelectorAll('.ws-num').forEach(input=>input.addEventListener('input',syncGuard));syncGuard();
}
document.addEventListener('DOMContentLoaded',()=>{app=by('app');grade=new URLSearchParams(location.search).get('grade')==='3'?3:2;renderWorksheet()});})();