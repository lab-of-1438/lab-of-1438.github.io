function openBox(title,mode){
 modal.className=mode
 $('#detailtitle').textContent=title
 area.replaceChildren()
 $('#back').textContent=mode==='list'?'街のメニューに戻る':'試算一覧へ'
 $('#back').onclick=()=>mode==='list'?modal.close():showDetail()
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 $('#close').focus({preventScroll:true})
}
function chart({series:s,alt:t,legend,compare,start,axis}){
 const lo=Math.min(0,...s,...t),hi=Math.max(0,...s,...t)||(lo<0?0:1),y=v=>112-95*(v-lo)/(hi-lo),x=i=>6+284*i/Math.max(1,s.length-1)
 const mid=Math.floor((s.length-1)/2)
 const middle=s.length>=7?'<text text-anchor="middle" x="'+x(mid)+'" y="129">'+(start+mid)+axis+'</text>':''
 const line=(list,style)=>'<polyline fill="none" '+style+' points="'+list.map((v,i)=>x(i)+','+y(v)).join(' ')+'"/>'
 return '<div class="key">━ '+legend+'　<span>┄ '+compare+'</span>（万円）</div><svg viewBox="0 0 300 132" role="img" aria-label="'+legend+'と'+compare+'の推移"><path d="M6 '+y(0)+'H290" stroke="#adbac3"/><text x="5" y="11">'+yen(hi).slice(0,-2)+'</text>'+line(s,'stroke="#18726d" stroke-width="3"')+line(t,'stroke="#b45646" stroke-width="2" stroke-dasharray="5 5"')+(s.length===1?'<text x="5" y="129">'+(start===0?'現在':start+axis)+'</text>':'<text x="5" y="129">'+(start===0?'現在':start+axis)+'</text>'+middle+'<text text-anchor="end" x="294" y="129">'+(start+s.length-1)+axis+'</text>')+'</svg><details><summary>推移を表で見る</summary><table><tr><th>時点</th><th>'+legend+'</th><th>'+compare+'</th></tr>'+s.map((v,i)=>'<tr><td>'+(start+i===0?'現在':(start+i)+axis)+'</td><td>'+yen(v)+'</td><td>'+yen(t[i])+'</td></tr>').join('')+'</table></details>'
}
function copyBox(target,content){
 target.innerHTML=(target.dataset.title?'<small>収入や資産などが含まれます。貼り付け先の共有範囲に注意し、不要な情報は削除してください。</small>':'')+'<textarea aria-label="コピーする文章" rows="7"></textarea><button class="action">全文をコピー</button><small role="status"></small>'
 const field=target.querySelector('textarea');field.value=content;field.readOnly=!target.dataset.title
 target.querySelector('button').onclick=async()=>{
 let msg=target.querySelector('small')
 try{await navigator.clipboard.writeText(content);msg.textContent='コピーしました'}catch{field.focus();field.select();msg.textContent='選択した文章を手動でコピーしてください。'}
 }
 target.scrollIntoView({block:'nearest'})
}
const terms='<details><summary>利用規約</summary><small>本サイトは家計を考えるための情報提供を目的としています。試算・アドバイスは入力と仮定に基づく目安です。受給資格、融資の可否、運用成果や将来の金額を保証しません。個別の金融・投資・税務アドバイスには該当しません。申請や契約の前に、関係機関や専門家に最新の条件をご確認ください。迷惑送信や運営を妨げる行為はお控えください。</small></details><details><summary>プライバシーポリシー</summary><small>試算の回答と結果はこのページのメモリだけで処理し、サイト側で保存・送信しません。再読み込みでリセットされます。AI相談文は自動送信されません。コピー後は端末や貼り付け先の設定に従います。サイトの配信・認証に伴うアクセス記録は配信事業者の取り扱いに従います。<br>お問い合わせはメールアプリで送信した場合に、送信元アドレス、件名、本文などが運営者に届きます。返信と不具合調査のため必要な期間のみ管理し、不要になった情報は削除します。法令に基づく場合等を除き、本人の同意なく第三者に提供しません。照会や削除のご相談もお問い合わせからご連絡ください。<br>制定・更新 2026年12月21日</small></details><details><summary>フォント・ライセンス</summary><small>LINE Seed JP、Mochiy Pop One、Monomaniac One、Plaster ／ SIL Open Font License 1.1</small><a class="source" href="licenses.txt" target="_blank" rel="noopener noreferrer">著作権表示と使用許諾全文</a></details>'
let lastMail=-Infinity
function validateMail(message,trap,elapsed){
 if(trap||elapsed<10000)return '連続操作を防いでいます。10秒ほどお待ちください。'
 if(!message.trim())return 'お問い合わせ内容を入力してください。'
 if(message.length>1500||(message.match(/https?:\/\//gi)||[]).length>3)return '本文は1,500文字以内、URLは3件以内にしてください。'
 return ''
}
$('#contactLink').onclick=contact
const recipient='Shitan.Satan.Pitan@gmail.com'
function mailLink(topic,body){
 return 'mailto:'+recipient+'?subject='+encodeURIComponent('【くらしのアトリエ】'+topic)+'&body='+encodeURIComponent(body.replace(/\r?\n/g,'\r\n'))
}
function contact(){
 openBox('お問い合わせ','contact')
 area.innerHTML=terms+'<small>送信元と内容は返信・調査に利用します。メールアプリで内容を確認してから送信してください。試算の入力内容は自動で添付されません。</small><form autocomplete="off"><input type="text" id="weburl" hidden tabindex="-1" autocomplete="off"><label>ご用件<select><option>試算について</option><option>不具合の報告</option><option>お仕事のご相談</option><option>その他</option></select></label><label>お問い合わせ内容<textarea required maxlength="1500" rows="6" placeholder="口座番号や家計の詳細は記入しないでください"></textarea></label><button class="action">メールアプリを開く</button></form><small>宛先　<a id="address" href="mailto:'+recipient+'">'+recipient+'</a><br>開かない場合は、下のボタンで文章をコピーし、上記の宛先へお送りください。</small><button id="manual">コピー用の文章を表示</button><div id="draft"></div>'
 const form=area.querySelector('form'),topic=form.querySelector('select'),body=form.querySelector('textarea')
 form.oninput=()=>{body.setCustomValidity('');$('#draft').replaceChildren()}
 function valid(){
 body.setCustomValidity(validateMail(body.value,$('#weburl').value,Date.now()-lastMail))
 return form.reportValidity()
 }
 form.onsubmit=e=>{
  e.preventDefault()
  if(valid()){lastMail=Date.now();location.href=mailLink(topic.value,body.value.trim())}
 }
 $('#manual').onclick=()=>{if(valid())copyBox($('#draft'),'【'+topic.value+'】\n'+body.value.trim())}
}
names.push('賃貸と購入の比較')
const memory=specs.map(group=>group.map(f=>f.options?Number(f.value)||0:+f.value))
const origins=specs.map(g=>g.map(()=>'初期値'))
const detailed=[],progressAt=[],finished=[]
const questions=[
 ['いくら貯めたいですか？','今、いくら貯まっていますか？','毎月いくら積み立てられそうですか？',null,'何年後に目標を達成したいですか？'],
 ['購入したい家はいくらですか？','頭金はいくら出せそうですか？','予定している金利は年何％ですか？','何年で返したいですか？'],
 ['お子さんは今、何歳ですか？','教育費としていくら準備できていますか？','教育費を毎月いくら積み立てますか？','お子さんは何人ですか？'],
 ['お住まいはどちらですか？','出産する方の月収はいくらですか？','配偶者の月収はいくらですか？','出産予定は何年何月ですか？','産後休業の後、何か月育休を取りますか？','出産する方の保険はどれですか？'],
 ['今、何歳ですか？','今、運用している資産はいくらですか？','毎月いくら積み立てられますか？',null,'退職後の生活費は月いくらですか？',null,null,'何歳で退職したいですか？'],
 ['今、何歳ですか？','現在の資産はいくらですか？','世帯全体の年間手取りはいくらですか？','住居費・教育費を除く年間生活費はいくらですか？','何歳で退職したいですか？'],
 ['共益費を含む月々の家賃はいくらですか？','比較したい家の購入価格はいくらですか？','頭金はいくら用意できますか？','借りるとしたら金利は年何％ですか？','何年くらい住む予定ですか？']
]
questions[1][18]='毎月、住まいにいくらまで使えますか？'
questions[3][16]='出産手当金の支給開始前に、健康保険に12か月以上続けて加入していますか？'
questions[3][17]='配偶者も出産直後に14日以上、育休を取りますか？'
questions[3][10]='現在の預貯金はいくらですか？'
questions[3][9]='毎月の生活費はいくらですか？'
questions[3][8]='出産費用は全部でいくらかかりそうですか？'
questions[5][6]='住居費は毎月いくらですか？'
questions[5][7]='住居費はあと何年続きますか？'
questions[5][12]='お子さんは何人ですか？'
questions[5][8]='1人目のお子さんは今、何歳ですか？'
questions[5][13]='2人目のお子さんは今、何歳ですか？'
questions[5][14]='3人目のお子さんは今、何歳ですか？'
const hints={'3:10':'休業中の不足判定に使う手元資金です。目安値のまま判定しないよう、必ず入力してください。','3:9':'住居費も含めた世帯全体の月額です。','3:8':'出産育児一時金50万円を引く前の総額です。分からない場合は目安値で試算できます。','5:12':'いない場合は0。教育費は人数分を計上します（4人目以降は詳細でも未反映）。','5:6':'家賃・住宅ローン返済など。完済済み・住居費なしは0。','5:7':'住居費が0の場合は0で構いません。','1:18':'返済と維持費を合わせた月の上限です。0なら判定を保留します。維持費は詳細で入力できます。','3:16':'加入12か月未満は加入中の平均標準報酬月額と保険者の平均の低い方で計算します。','3:17':'原則、出生直後の8週間に配偶者の対象育休が通算14日以上必要です。ひとり親など例外を確認済みの場合は要件不要を選んでください。','3:18':'加入する健康保険組合に確認してください。未確認時の32万円は協会けんぽの額を仮置きします。','1:2':'かんたんでは全期間固定・元利均等です。','6:3':'固定金利・元利均等で比較します。','3:1':'税引前、賞与を除く毎月の給与。休業前の平均を入れてください。','3:2':'配偶者がいない場合は0。税引前・賞与別で、手取りは8割と仮定します。','3:4':'産後56日間は含めません。給付は原則1歳の誕生日の前々日までです。','3:5':'勤務先の健康保険は本人加入の場合。加入が不明なときは結果を確認する前に前提をチェックしてください。','3:7':'市区町村独自の給付は自動反映されません。確認できた総額だけ入力してください。','1:14':'適用要件を満たす場合のみ。0なら控除を計算しません。','2:0':'学年の初めの年齢で試算します。詳細で3人まで設定できます。','5:2':'他の試算で入力した額面の年収とは別です。税金や社会保険料を引いた世帯の合計です。','0:10':'例：2年目の初めからなら13を入力。期間が0なら休止しません。'}
const fieldText=(f,v)=>f.options?f.options[v]:v+f.unit
const fieldOrder=(j,full=detailed[j])=>[...quick[j],...(full?specs[j].map((_,i)=>i).filter(i=>!quick[j].includes(i)):[])].filter(i=>relevant(j,i,memory[j]))
const fmtDate=d=>d.replace('-','年').replace('-','月')+'日'
const foot=()=>'<small>シミュレーションです。目安値は入力例です。記載のない税・費用は未反映。回答はブラウザ内だけで計算し、再読み込みで消えます。<br>最終更新日 '+fmtDate(rules.updated)+'<br>制度確認日 '+fmtDate(rules.checked)+'（出産・育休 '+fmtDate(rules.birthChecked)+'）'+(nowDate>=rules.review?'　更新確認時期を過ぎています。最新の制度を確認してください。':'')+'</small>'+terms
function record(j,i,val,origin){
 memory[j][i]=val;origins[j][i]=origin
 for(const [key,num] of shared(j+':'+i,val)){
  const [dest,k]=key.split(':').map(Number),f=specs[dest][k]
  if(num<f.min||num>f.max||['回答済み','提案額'].includes(origins[dest][k]))continue
  memory[dest][k]=num;origins[dest][k]=names[j]+'から引継ぎ'+(origin==='目安値'?'（目安）':'')
 }
}
function showDetail(j){
 if(j===undefined){
  openBox('シミュレーターを選ぶ','list')
  names.forEach((name,i)=>{const row=document.createElement('button');row.append($('#grid').children[i===6?1:i].querySelector('img').cloneNode(),name);row.onclick=()=>showDetail(i);area.append(row)})
  area.insertAdjacentHTML('beforeend','<button id="listContact">お問い合わせ</button>'+terms)
  $('#listContact').onclick=contact
  return
 }
 if(finished[j])return resultScreen(j)
 ask(j,progressAt[j]??fieldOrder(j)[0])
}
function start(j){
 openBox(names[j],'calc')
 area.innerHTML='<div class="modes" role="group" aria-label="入力モード"><button>かんたん</button><button>詳細</button></div><div id="step"></div>'
 area.querySelectorAll('.modes button').forEach((b,k)=>{
  b.setAttribute('aria-pressed',String(k===Number(!!detailed[j])))
  b.onclick=()=>{detailed[j]=!!k;finished[j]=false;ask(j,k?fieldOrder(j).find(i=>!quick[j].includes(i)):fieldOrder(j)[0])}
 })
}
function ask(j,index,editing=false){
 const ids=fieldOrder(j),i=ids.includes(index)?index:ids[0],pos=ids.indexOf(i),f=specs[j][i],current=memory[j][i],example=f.options?+f.value||0:+f.value
 progressAt[j]=i;start(j)
 const areaStep=$('#step'),last=pos===ids.length-1
 const question=questions[j][i]||(f.label.includes('本人の額面年収')?'賞与を除くご本人の年収はいくらですか？':f.options?f.label+'はどれですか？':f.label+'を教えてください。')
 const desc=hints[j+':'+i]||(f.label.includes('本人の額面年収')?'税引前。0なら収入に対する比率は表示しません。':f.options?'当てはまるものを選んでください。':f.unit==='万円'?'1万円は「1」、5千円は「0.5」と入力します。':'数値で入力してください。')
 const input=f.options?'<select id="answer">'+f.options.map((o,k)=>'<option value="'+k+'" '+(k===current?'selected':'')+'>'+o+'</option>').join('')+'</select>':'<span><input id="answer" type="number" inputmode="'+(f.min<0?'text':'decimal')+'" min="'+f.min+'" max="'+f.max+'" step="'+(['歳','年','か月','人'].includes(f.unit)?1:'any')+'" required value="'+current+'">'+f.unit+'</span>'
 areaStep.innerHTML='<div class="progress">No.'+(pos+1)+' / '+ids.length+'　'+(editing?'回答を修正':detailed[j]?'詳細':'かんたん')+'</div><progress max="'+ids.length+'" value="'+(pos+1)+'"></progress><form id="question" autocomplete="off" novalidate><label for="answer"><strong>'+question+'</strong>'+input+'</label><small>'+desc+'<br>'+origins[j][i]+' ・ '+f.label+'</small><div id="error" role="alert"></div><button class="action">'+(editing==='recalc'?'再計算する':editing?'回答を更新':last?'結果を見る':'次へ')+'</button><button type="button" id="unsure">わからない（'+(j===1&&i===18?'予算未定':fieldText(f,example))+'で試算）</button></form><div class="actions"><button id="prev">戻る</button><button id="review">回答一覧・修正</button></div>'+(j===1?'<button id="rent">賃貸と購入を比べる</button>':'')
 const field=$('#answer')
 if(!f.options)field.onfocus=()=>field.select()
 function save(unknown){
  if(!unknown&&!field.checkValidity()){$('#error').textContent=f.min+'〜'+f.max+f.unit+'の範囲で'+(field.step==='1'?'整数を':'数値を')+'入力してください。';return false}
  const val=unknown?example:Number(field.value)
  record(j,i,val,unknown?'目安値':val===current&&origins[j][i]!=='初期値'?origins[j][i]:'回答済み')
  return true
 }
 area.querySelectorAll('.modes button').forEach((b,k)=>{
  b.onclick=()=>{
   if(!!k===!!detailed[j])return
   if((field.value===''||Number(field.value)!==current)&&!save(false))return
   detailed[j]=!!k;finished[j]=false
   ask(j,i,fieldOrder(j).includes(i)?editing:false)
  }
 })
 function advance(skip){
  if(!save(skip))return
  if(editing==='recalc')return resultScreen(j)
  if(editing)return review(j)
  const order=fieldOrder(j),next=order[order.indexOf(i)+1]
  if(next===undefined)return resultScreen(j)
  ask(j,next)
 }
 $('#question').onsubmit=e=>{e.preventDefault();advance(false)}
 $('#unsure').onclick=()=>advance(true)
 $('#prev').onclick=()=>editing==='recalc'?resultScreen(j):editing?review(j):pos?ask(j,ids[pos-1]):showDetail()
 $('#review').onclick=()=>{if(save(false))review(j)}
 if(j===1)$('#rent').onclick=()=>{if(save(false))showDetail(6)}
}
function review(j,problem=''){
 start(j)
 const s=$('#step')
 s.innerHTML='<h4>回答と試算の前提</h4><div role="alert">'+problem+'</div><small>各行から1つずつ修正できます。初期値と目安値も計算に使います。詳細の条件を変えると、かんたんにも反映されます。</small><button class="action">結果を見る</button>'
 s.querySelector('button').onclick=()=>resultScreen(j)
 for(const i of fieldOrder(j,true)){
  const f=specs[j][i],b=document.createElement('button')
  b.className='answerRow'
  b.innerHTML='<span>'+f.label+'<small>'+origins[j][i]+'</small></span><strong>'+fieldText(f,memory[j][i])+'</strong>'
  b.onclick=()=>{if(!quick[j].includes(i))detailed[j]=true;ask(j,i,true)}
  s.append(b)
 }
 s.insertAdjacentHTML('beforeend','<button class="action" id="done">結果を見る</button><button id="again">質問に戻る</button><button id="reset">この試算を初期値に戻す</button>')
 $('#done').onclick=()=>resultScreen(j)
 $('#again').onclick=()=>ask(j,progressAt[j])
 $('#reset').onclick=()=>{
  memory[j]=specs[j].map(f=>f.options?+f.value||0:+f.value);origins[j].fill('初期値');finished[j]=false;detailed[j]=false;ask(j,quick[j][0])
 }
}

const noteArticles=[
 [['savings_a','積立が目標に届かないとき、まず見直す3つの数字','nce094d149ae0'],['savings_b','積立が順調な人が次に決めておきたい『使う順番』','nfde8d215099a'],['savings_c','積立額がしんどいと感じたら。続く金額への下げ方','n3a01e405c4a0']],
 [['housing_a','住宅ローンの返済負担率が高めだった人へ。借りる前に見る数字','nec04eeade615'],['housing_c','変動金利が上がったら返済額はどうなる？5年ルールと125％ルール','n9099abb6cfd9']],
 [['education_a','教育費のピークまであと数年。不足分をどう埋めるか','ndf21dec363ad'],['education_b','子どもが小さいうちに決める教育費の貯め方。児童手当をどう使うか','n775f9d9f9b81'],['education_c','私立に進んだ場合の教育費。授業料以外にかかるお金','n35616a965a30']],
 [['childbirth_a','育休中にお金が足りなくなる前に。給付金の入金時期と家計の谷','n02eab683b078'],['childbirth_b','出産でもらえるお金、申請漏れしやすいもの一覧','n4df1f2cb85f0'],['childbirth_c','育休明け、時短勤務と扶養の壁。手取りはどう変わる？','nd2d1376a3893']],
 [['fire_a','FIREの目標年齢に届かないとき、動かせる4つの数字','n3d8650a3d558'],['fire_b','FIRE達成が見えてきた人が確認したい、退職後のお金の落とし穴','n36f6c0227221'],['fire_c','資産を取り崩す順番で資産の持ちが変わる。現金・課税口座・NISAの使い方','ne3e26a43405f']],
 [['lifeplan_a','家計の谷はどこに来る？住宅・教育・老後が重なる時期の乗り切り方','n7ba005ea4771'],['lifeplan_b','お金の見通しが立ったあとにやること。家族と確認する3つ','n784f079da224']],
 [['housing_b','賃貸と購入、シミュレーションで差が小さいときの決め方','n01a4fb73ea6d'],['housing_a','住宅ローンの返済負担率が高めだった人へ。借りる前に見る数字','nec04eeade615'],['housing_c','変動金利が上がったら返済額はどうなる？5年ルールと125％ルール','n9099abb6cfd9']]
]
const notePick=(j,result)=>{const bad=result.shortfall===true;const map={0:bad?0:1,1:bad?0:1,2:bad?0:1,3:bad?0:1,4:bad?0:1,5:bad?0:1,6:0};const i=map[j]??0;return [noteArticles[j][i],...noteArticles[j].filter((_,k)=>k!==i)]}
const noteSection=(j,result)=>'<section class="noteRec"><h4>この結果の人におすすめの記事🕊️</h4>'+notePick(j,result).map(([slug,title,id],k)=>'<a class="noteCard'+(k?' sub':'')+'" href="https://note.com/lab_of_1438/n/'+id+'" target="_blank" rel="noopener noreferrer"><img src="note-thumbs/'+slug+'_thumb.png" alt="" loading="lazy"><span>'+title+'</span></a>').join('')+'</section>'

function resultScreen(j){
 let result
 try{result=calculate(j,memory[j])}catch(e){finished[j]=false;return review(j,e.message)}
 finished[j]=true
 start(j)
 const {rows,note}=result,lines=rows.flatMap((v,i)=>i%2?[]:[v+'　'+rows[i+1]])
 const conditions=fieldOrder(j,true).map(i=>specs[j][i].label+'　'+fieldText(specs[j][i],memory[j][i])+'（'+origins[j][i]+'）')
 $('#step').innerHTML='<div class="actions"><button id="review">回答一覧・修正</button><button id="repeat">最初の質問へ</button></div><section id="report"></section>'+foot()
 $('#review').onclick=()=>review(j)
 $('#repeat').onclick=()=>{finished[j]=false;ask(j,quick[j][0])}
 const report=$('#report')
 const target=result.actionIndex,field=specs[j][target]
 const estimate=quick[j].some(i=>relevant(j,i,memory[j])&&/初期値|目安/.test(origins[j][i]))
 const conclusion='<div class="total" aria-live="polite">'+(estimate?'目安値を含む試算':'今回の試算')+'<strong>'+result.verdict+'</strong></div>'
 const advice='<small class="insight"><strong>あなたへのアドバイス</strong><br>'+result.insight+'</small>'
 const suggested=result.suggestion==null?null:up(result.suggestion)/10000
 const canTry=Number.isFinite(suggested)&&suggested>=field.min&&suggested<=field.max&&suggested!==memory[j][target]
 const trial=canTry?'<button id="trial">'+field.label+'を'+exact(suggested)+'で試す</button>':''
 const action=trial+'<button id="adjust">'+field.label+'を見直す</button>'
 const breakdown='<dl>'+lines.map((v,i)=>'<dt>'+rows[i*2]+'</dt><dd>'+rows[i*2+1]+'</dd>').join('')+'</dl>'
 const ledger=result.monthly?'<details><summary>月別の収支・残高を見る（万円）</summary><div class="ledger"><table><thead><tr><th>年月</th><th>給付入金</th><th>配偶者手取り</th><th>生活費</th><th>出産負担</th><th>月間収支</th><th>月末残高</th></tr></thead><tbody>'+result.monthly.map(row=>'<tr>'+row.map((v,i)=>'<td>'+(i?Number(v.toFixed(2)).toLocaleString('ja-JP'):v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></details>':''
 report.innerHTML=conclusion+advice+action+(result.notice?'<small><strong>ご注意</strong><br>'+result.notice+'</small>':'')+ledger+breakdown+chart(result)+extraTables(result,j)+noteSection(j,result)+'<small>'+note+'</small><div class="promptActions"><button class="action" id="make" aria-label="AI相談用プロンプトを作成" aria-pressed="false">AI相談用<span>改善策を聞く</span></button><button class="action" id="verify" aria-label="AI検証用プロンプトを作成" aria-pressed="false">AI検証用<span>計算を確かめる</span></button></div><div id="draft"></div>'
 if(canTry)$('#trial').onclick=()=>{
  const previous=memory[j][target],original=origins[j][target]
  memory[j][target]=suggested;origins[j][target]='提案額'
  resultScreen(j)
  const undo=document.createElement('button')
  undo.textContent='変更前の'+exact(previous)+'に戻す'
  undo.onclick=()=>{memory[j][target]=previous;origins[j][target]=original;resultScreen(j)}
  $('#adjust').before(undo)
 }
 $('#adjust').onclick=()=>{
  if(!quick[j].includes(target))detailed[j]=true
  ask(j,target,'recalc')
 }
 for(const button of report.querySelectorAll('.promptActions button'))button.onclick=()=>{
  const verify=button.id==='verify'
  for(const choice of report.querySelectorAll('.promptActions button'))choice.setAttribute('aria-pressed',String(choice===button))
  $('#draft').dataset.title=verify?'AI検証用プロンプト':'AI相談用プロンプト'
  copyBox($('#draft'),makePrompt(j,verify,conditions,lines,result)+'\n制度確認日 '+(j===3?rules.birthChecked:rules.checked)+'。シミュレーションです。')
 }
 if(result.entries){
  const schedule='<small>出産月がグラフの1か月目です。病院への直接支払は窓口負担に反映。復職後の入金は休業中の残高に含めません。</small><table><tbody>'+result.entries.map(([date,name,v])=>'<tr><td>'+date+'</td><td>'+name+'</td><td>'+v.toLocaleString('ja-JP')+'円</td></tr>').join('')+'</tbody></table><small>'+result.timing+'</small><h4>お住まいの地域の助成</h4><small>'+result.detail+'</small>'
  report.querySelector('.key').insertAdjacentHTML('beforebegin','<details><summary>入金・病院精算の目安</summary>'+schedule+'</details><h4>月末残高と月間収支</h4>')
 }
 report.insertAdjacentHTML('beforeend','<details><summary>入力値と標準前提を確認</summary><small>'+conditions.join('<br>')+'</small></details><button id="edit">回答を修正</button>'+(j===1?'<button id="compareHome">賃貸と購入を比較する</button>':''))
 if(j===1)$('#compareHome').onclick=()=>showDetail(6)
 $('#edit').onclick=()=>review(j)
}
