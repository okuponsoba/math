/* 数学ホーム・5問ミックス候補。現行問題生成・正答判定・バックアップ形式を利用。 */
(() => {
  'use strict';
  const root = document.querySelector('#mathQuickHub');
  if(!root || typeof units === 'undefined' || typeof state === 'undefined') return;
  const names={daily:'速答5問',weak:'速答の苦手だけ'};
  // 入試の基礎練習。過去問の転載・出題保証ではない。
  const speedSets=[
    ['basic-m1-div','basic-m1-order','basic-m1-value','basic-m1-coeff','basic-m1-eq','basic-m1-ratio','basic-m1-proportion-value','basic-m1-inverse-value','basic-m1-mean','basic-m1-average'],
    ['basic-m2-poly','basic-m2-monomial','basic-m2-slope','basic-m2-intercept','basic-m2-angle','basic-m2-angle-sum','basic-m2-parallel-angles','basic-m2-triangle','basic-m2-isosceles','basic-m2-prob-die','basic-m2-data'],
    ['basic-m3-expand','basic-m3-square','basic-m3-diff-square','basic-m3-factor','basic-m3-factor-diff','basic-m3-root-meaning','basic-m3-root-add','basic-m3-root-simplify','basic-m3-parabola-value','basic-m3-circle-angle','basic-m3-circle-diameter','basic-m3-similar-length']
  ];
  const worksheets=[
    ['basic-m1-eq-brackets','basic-m1-eq-story','basic-m1-sector','basic-m1-prism'],
    ['basic-m2-system-story','basic-m2-line-two-points','basic-m2-line-cross','basic-m2-prob-two'],
    ['basic-m3-factor-trinomial','basic-m3-quad-real','basic-m3-parabola-range','basic-m3-similar-volume']
  ];
  const full = index => units[index].topics.flatMap((topic,topicIndex) => topic.items
    .filter(item=>item.id.startsWith('basic-') && typeof item.makeQuestion==='function')
    .map(item=>({...item,grade:units[index].grade+'・'+topic.title,topic:topic.title,topicIndex,gradeIndex:index})));
  const gradeOf = r => units.findIndex(g=>String(r?.grade||'').startsWith(g.grade));
  const read = () => { try { const raw=JSON.parse(localStorage.getItem(BASIC_HISTORY_KEY)||'[]');return Array.isArray(raw)?raw:null; } catch(_){return null;} };
  const today = d => [d.getFullYear(),d.getMonth(),d.getDate()].join('-');
  const recentGrade = (read()||[]).map(gradeOf).find(i=>i>=0);
  let grade = recentGrade ?? 0;
  let inputMode='choice';
  let unavailableMessage='';
  const pick=(list)=>list[Math.floor(Math.random()*list.length)];
  const choose=(list,n)=>{const a=[...list];const chosen=[];while(a.length&&chosen.length<n){const i=Math.floor(Math.random()*a.length);chosen.push(a.splice(i,1)[0]);}return chosen};
  function weakness(index){
    const candidates=full(index).filter(u=>speedSets[index].includes(u.id)),history=(read()||[]).filter(r=>gradeOf(r)===index);
    return candidates.map(unit=>{
      const rec=history.find(r=>r.unit===unit.title && r.grade===unit.grade && Number.isInteger(r.total)&&r.total>0);
      const misses=rec ? Math.max(0,rec.total-rec.correct) : 0;
      return {unit,misses,rate:rec?.rate??100};
    }).filter(v=>v.misses>0).sort((a,b)=>a.rate-b.rate||b.misses-a.misses);
  }
  function choosePlan(kind,index){
    const pool=full(index).filter(u=>speedSets[index].includes(u.id));
    if(kind==='weak'){
      const weak=weakness(index);
      if(!weak.length) return null;
      // 未習得の単元だけから5問。該当が1～4単元ならその単元内の別問題を反復。
      return Array.from({length:5},(_,i)=>weak[i%Math.min(weak.length,5)].unit);
    }
    // できるだけ5つの大単元をまたぎ、同じ単元の連続を避ける。
    const byTopic=new Map();
    pool.forEach(u=>{if(!byTopic.has(u.topic))byTopic.set(u.topic,[]);byTopic.get(u.topic).push(u);});
    const plan=choose([...byTopic.values()],5).map(pick);
    while(plan.length<5){const rest=pool.filter(u=>!plan.some(x=>x.id===u.id));if(!rest.length)break;plan.push(pick(rest));}return plan;
  }
  function refresh(){
    const records=read();
    const todayKey=today(new Date());
    const todayRows=(records||[]).filter(r=>gradeOf(r)===grade && today(new Date(r.date))===todayKey);
    const total=todayRows.reduce((s,r)=>s+(Number.isInteger(r.total)?r.total:0),0);
    const correct=todayRows.reduce((s,r)=>s+(Number.isInteger(r.correct)?r.correct:0),0);
    const weak=weakness(grade);
    root.querySelectorAll('[data-qgrade]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.qgrade)===grade)));
    root.querySelectorAll('[data-qinput]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.qinput===inputMode)));
    root.querySelector('#qTodayTotal').textContent=records===null?'—':total+'問';
    root.querySelector('#qTodayRate').textContent=records===null||!total?'—':Math.round(correct/total*100)+'%';
    root.querySelector('#qWeakCount').textContent=records===null?'—':weak.length+'単元';
    root.querySelector('#qWeakDetail').textContent=records===null?'記録を読み込めません':weak.length?weak[0].unit.title+' など':'速答対象の苦手なし';
    root.querySelector('#qDailyDetail').textContent='中'+(grade+1)+'の短い定型問題';
    root.querySelector('#qStatus').textContent=unavailableMessage;
    root.querySelector('[data-qaction=angle]').hidden=grade===0;
    root.classList.toggle('q-without-angle',grade===0);
  }
  function start(kind,index=grade, restoredMode=inputMode){
    if(!names[kind]||!units[index])return;
    let plan;
    try{plan=choosePlan(kind,index);}catch(e){unavailableMessage='問題を準備できませんでした。単元を選んで練習してください。';refresh();return;}
    if(!plan?.length){unavailableMessage='速答対象で復習する単元はありません。その他は単元から選べます。';refresh();return;}
    unavailableMessage='';
    grade=index;
    const questions=[],used=new Set();
    for(const unit of plan){
      let q=buildQuestion(unit);
      for(let i=0;i<30&&used.has(q.text);i++)q=buildQuestion(unit);
      used.add(q.text);questions.push(q);
    }
    Object.assign(state,{
      selectedGradeIndex:index,selectedTopicIndex:0,
      selectedUnit:{id:'quick-'+kind, title:names[kind],grade:units[index].grade,quickType:kind,quickGrade:index,quickAnswerMode:restoredMode},
      quickPlan:plan.map(u=>({id:u.id,title:u.title,grade:u.grade,topic:u.topic})),
      questionCount:questions.length,questions,index:0,correct:0,history:[],locked:false,missedCurrent:false,firstWrongChoice:null,quizMode:'practice',answerMode:restoredMode
    });
    resetNumberEntry();
    unitLabel.textContent=units[index].grade+'・'+names[kind];
    quizTitle.textContent=kind==='daily'?names[kind]:names[kind]+' '+questions.length+'問';
    show('quiz');renderQuestion();
  }
  function saveRecords(){
    if(!state.selectedUnit?.quickType || state.history.length!==state.questionCount || state.quickPlan?.length!==state.history.length)return false;
    const old=read();
    if(old===null)return false;
    const groups=new Map();
    state.history.forEach((answer,i)=>{
      const unit=state.quickPlan[i];
      if(!unit)return;
      if(!groups.has(unit.id))groups.set(unit.id,{unit,answers:[]});
      groups.get(unit.id).answers.push(answer);
    });
    const now=Date.now(),occupied=new Set(old.map(r=>r.date));
    let offset=0;
    const entries=[];
    for(const {unit,answers} of groups.values()){
      // 既存バックアップ復元の時刻照合が衝突しないよう、1ms刻みで保存。実際の終了時刻内。
      let date=new Date(now-offset++).toISOString();
      while(occupied.has(date))date=new Date(now-offset++).toISOString();
      occupied.add(date);
      const total=answers.length,correct=answers.filter(a=>a.ok).length;
      entries.push({date,unit:unit.title,grade:unit.grade,mode:'practice',correct,total,rate:Math.round(correct/total*100),answers});
    }
    try{
      localStorage.setItem(BASIC_HISTORY_KEY,JSON.stringify([...entries,...old].slice(0,200)));return true;
    }catch(_){return false;}
  }
  function decorateQuestion(){
    const quick=!!state.selectedUnit?.quickType, label=document.querySelector('#quickQuestionLabel');
    quizView.classList.toggle('quick-run',quick);label.hidden=!quick;
    if(quick){
      const plan=state.quickPlan?.[state.index];
      label.textContent='練習 '+(state.index+1)+' / '+state.questionCount+(plan?'　'+plan.topic+'｜'+plan.title:'');
      roundBadge.textContent=(state.index+1)+' / '+state.questionCount;
      backHomeButton.textContent='← 数学ホームへ';
      const next=state.index===state.questionCount-1?'結果を見る':'次の問題へ';
      if(state.graphAdvanceReady)nextButton.textContent=next;
    }else backHomeButton.textContent='← 単元選択へ戻る';
  }
  function decorateResult(saved){
    const quick=!!state.selectedUnit?.quickType;
    resultView.classList.toggle('quick-result-run',quick);
    const panel=document.querySelector('#quickResultActions');panel.hidden=!quick;
    homeButton.textContent=quick?'数学ホームに戻る':'単元を選び直す';
    if(!quick)return;
    resultMessage.textContent='最初の回答で集計。やり直しは正解数に入りません。';
    document.querySelector('#quickResultHeadline').textContent=state.correct===state.questionCount?'5問すべて正解！':'練習おつかれさま！';
    document.querySelector('#quickResultNote').textContent=saved===false?'記録を保存できませんでした。既存データは変更していません。':state.correct===state.questionCount?'次の5問に進めます。':'速答対象の苦手だけ、別の問題で練習できます。';
    document.querySelector('#quickResultWeak').disabled=weakness(state.selectedGradeIndex).length===0;
  }
  root.addEventListener('click',e=>{
    const btn=e.target.closest('button');if(!btn)return;
    if(btn.dataset.qgrade){grade=Number(btn.dataset.qgrade);unavailableMessage='';refresh();return;}


    if(btn.dataset.qinput){setAnswerMode(btn.dataset.qinput);refresh();return;}
    if(btn.dataset.qaction==='angle'){
      const target=units[grade].topics.findIndex(t=>t.items.some(u=>['basic-m2-parallel-angles','basic-m3-circle-angle'].includes(u.id)));
      if(target>=0){state.selectedGradeIndex=grade;state.selectedTopicIndex=target;setQuestionCount(10);renderSubunitSelect(grade,target);show('topic');}
      return;
    }
    if(btn.dataset.qaction==='worksheet'){openWorksheet();return;}
    if(btn.dataset.qaction==='units'){
      state.selectedGradeIndex=grade;setQuestionCount(10);
      renderUnitSelect(grade);show('unit');return;
    }
    if(btn.dataset.qaction)start(btn.dataset.qaction);
  });
  document.querySelector('#quickResultHome').addEventListener('click',()=>goToEarlierView('home'));
  document.querySelector('#quickResultWeak').addEventListener('click',()=>start('weak',state.selectedGradeIndex,state.selectedUnit?.quickAnswerMode||inputMode));
  // 正解した直後、同じ選択肢を押した1クリックでは進まず、次の別タップなら進む。
  document.querySelector('.question-card').addEventListener('click', e=>{
    if(!state.selectedUnit?.quickType || !state.locked || e.target.closest('button,details,summary,a,input'))return;
    if(state.graphAdvanceReady){nextButton.click();return;}
    if(quizTimer!==null && state.history.length===state.index+1)scheduleQuizAdvance(0);
  });
  const dialog=document.querySelector('#qWorksheet');
  const printable=document.querySelector('#qSheetPrintable');
  function renderWorksheet(){
    const pool=full(grade),chosen=worksheets[grade].map(id=>pool.find(u=>u.id===id)).filter(Boolean);
    const questions=chosen.map(u=>buildQuestion(u));
    const link=document.querySelector('.q-angle-worksheet-link');link.href='angle-worksheet/?grade='+(grade===2?3:2);link.textContent=grade===0?'図形・角度の応用（中2・中3）':'中'+(grade+1)+'の角度応用（A4/iPad書き込み）';
    printable.innerHTML='<article class="q-sheet-page"><h3>中'+(grade+1)+' じっくり演習</h3><p class="q-sheet-name">名前：＿＿＿＿＿＿＿＿　 日付：＿＿／＿＿</p>'+questions.map((q,i)=>'<section class="q-sheet-problem"><b>('+ (i+1) +') '+formatMath(q.text)+'</b><div class="q-blank-space" aria-label="途中式を書く場所"></div><p>答え：＿＿＿＿＿＿＿＿</p></section>').join('')+'</article><article class="q-sheet-page q-sheet-answers"><h3>中'+(grade+1)+' じっくり演習｜解答</h3>'+questions.map((q,i)=>'<section><b>('+ (i+1) +') '+formatMath(q.answerText??q.answer)+'</b><p>'+formatMath(q.hint||'')+'</p></section>').join('')+'</article>';
  }
  function openWorksheet(){renderWorksheet();dialog.showModal();}
  document.querySelector('#qWorksheetClose').addEventListener('click',()=>dialog.close());
  document.querySelector('#qWorksheetRegenerate').addEventListener('click',renderWorksheet);
  document.querySelector('#qWorksheetPrint').addEventListener('click',()=>window.print());
  // 入力UIの別実装から連携するための口。未連携ではchoice固定で使う。
  function setAnswerMode(mode){if(['choice','number'].includes(mode))inputMode=mode;}
  window.MathQuickHub=Object.freeze({refresh,start,saveRecords,decorateQuestion,decorateResult,setAnswerMode});
  document.querySelectorAll('[data-local-home]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();goToEarlierView('home')}));
  gradeBoard.hidden=true;root.hidden=false;
  refresh();
  // Cross-link from geometry worksheet to ordinary written-work mode, local path only.
  if(new URLSearchParams(location.search).get('worksheet')==='math'){
    history.replaceState(history.state,'',location.pathname);
    openWorksheet();
  }
})();
