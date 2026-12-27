import {exportBackup,decrypt,planRestore,commit} from "./math-backup.mjs";
const $=id=>document.getElementById(id),pw=$("mbpw"),rep=$("mbrepeat"),rpw=$("mbrpw"),file=$("mbfile"),panel=$("mathBackupPanel"),box=$("mbpreviewbox"),agree=$("mbconsent"),restore=$("mbrestore");
let busy=false,plan=null;
const controls=[pw,rep,rpw,file,$("mbexport"),$("mbpreview"),agree,$("mbcancel")];
function update(){for(const x of controls)x.disabled=busy;restore.disabled=busy||!plan||!agree.checked}
function status(x){$("mbstatus").textContent=x}
function reset(){plan=null;agree.checked=false;box.hidden=true;$("mbsummary").textContent="";update()}
function clear(){pw.value=rep.value=rpw.value="";file.value="";reset()}
async function work(f){if(busy)return;busy=true;update();try{await f()}catch(e){status(e.message||"処理に失敗しました。")}finally{busy=false;update()}}
$("mbexport").onclick=()=>work(async()=>{reset();let p=pw.value,r=rep.value;pw.value=rep.value=rpw.value="";status("暗号化中…");const output=await exportBackup(localStorage,p,r);let a=document.createElement("a");a.href=URL.createObjectURL(new Blob([output],{type:"application/json"}));a.download="math-backup-"+new Date().toISOString().replace(/[:.]/g,"-")+".mathbk";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1500);status("ダウンロード先を確認し、ファイルとパスワードを安全に保管してください。")});
$("mbpreview").onclick=()=>work(async()=>{reset();const f=file.files?.[0],p=rpw.value;pw.value=rep.value=rpw.value="";if(!f||f.size>12*1024*1024)throw Error("12MB以下のファイルを選択してください。");status("確認中…");const data=await decrypt(await f.text(),p);if(!panel.open)return;plan=planRestore(localStorage,data);const row=(i,l)=>l+"：現在 "+plan.current[i]+"件 ／ 保存 "+plan.incoming[i]+"件 ／ 追加 "+plan.added[i]+"件";$("mbsummary").textContent=[plan.fresh?"新端末：識別番号と履歴を引き継ぎます。":"同じバックアップ識別番号を確認しました。","保存日時："+new Date(plan.createdAt).toLocaleString("ja-JP"),row(0,"基礎練習"),row(1,"テスト記録")].join("\n");box.hidden=false;status("内容を確認してください。まだ復元していません。")});
agree.onchange=update;restore.onclick=()=>work(async()=>{if(!plan||!agree.checked)throw Error("内容を確認してください。");const p=plan;reset();commit(localStorage,p);clear();status("復元しました。追加："+p.added.reduce((a,b)=>a+b,0)+"件")});
$("mbcancel").onclick=()=>{clear();status("取り消しました。記録は変更していません。")};file.onchange=rpw.onchange=reset;panel.ontoggle=()=>{if(!panel.open)clear()};window.addEventListener("pagehide",clear);window.addEventListener("storage",()=>{if(plan){reset();status("履歴が変わりました。もう一度確認してください。")}});update()
