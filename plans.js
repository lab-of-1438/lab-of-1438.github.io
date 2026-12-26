const money=(label,value=0,unit='万円',max=1000000,min=0)=>({label,value,unit,max,min})
const rate=(label,value,min=-10,max=20)=>money(label,value,'%',max,min)
const year=(label,value,max=70)=>money(label,value,'年',max,1)
const month=(label,value=0,max=840,min=0)=>money(label,value,'か月',max,min)
const old=(label,value,min=0,max=100)=>money(label,value,'歳',max,min)
const pick=(label,...options)=>({label,options,value:0})
const need=(ok,msg)=>{if(!ok)throw Error(msg)}
const duration=t=>t===0?'今すぐ':(t>=12?Math.floor(t/12)+'年':'')+(t%12?t%12+'か月':'')
const up=x=>Math.max(0,Math.ceil((x-1e-10)*10000))
const exact=x=>up(x).toLocaleString('ja-JP')+'円'
function minimum(pass){
 if(pass(0))return 0
 let lo=0,hi=1e9
 if(!pass(hi))return null
 for(let t=0;t<70;t++){let m=(lo+hi)/2;if(pass(m))hi=m;else lo=m}
 return hi
}
const end=list=>list.at(-1)
const sources=[
 [['金融庁・複利と運用リスク','https://www.fsa.go.jp/policy/nisa2/invest/']],
 [['住宅金融支援機構・返済額の計算式','https://www.jhf.go.jp/files/a/public/jhf/400363290.pdf#page=13'],['国税庁・令和8年入居の控除要件','https://www.nta.go.jp/publication/pamph/koho/kurashi/html/05_1.htm']],
 [['文科省・令和5年度学習費（訂正版）','https://www.mext.go.jp/content/20260116-mxt_chousa01-000039333_3.pdf'],['文科省・私大納付金（令和7年度）','https://www.mext.go.jp/a_menu/koutou/shinkou/07021403/1412031_00006.htm'],['文科省・国立大学の標準額','https://www.mext.go.jp/content/20250901-mxt_hojinka-000044632_3.pdf#page=21']],
 null,[['日本年金機構・年金見込額の確認','https://www.nenkin.go.jp/denshibenri_kojin/n_net/introduction/estimatedamount.html']]
]
specs[0]=[money('目標金額',1000),money('現在の資産',100),money('毎月の積立',3),money('ボーナス加算／年'),year('積立期間',15),rate('想定年利',3),rate('物価上昇率',2,-5,15),pick('目標の基準','将来の額面','今の購買力'),rate('運用費用／年',0,0,10),rate('売却益への想定税率',0,0,100),month('休止① 開始月（初月＝1）',1,840,1),month('休止① 期間'),month('休止② 開始月（初月＝1）',1,840,1),month('休止② 期間'),pick('休止中のボーナス','停止','継続'),month('月額変更の開始月（0＝なし）'),money('変更後の月額',3),rate('比較する年利',1)]
function savings([goal,cash,pay,bonus,term,apr,infl,real,fee,tax,p1,d1,p2,d2,keep,change,newPay,other]){
 const n=term*12
 for(const [p,d] of [[p1,d1],[p2,d2]])need(!d||p+d-1<=n,'休止期間が積立期間を超えています。')
 need(!d1||!d2||p1+d1<=p2||p2+d2<=p1,'2つの休止期間が重なっています。')
 need(change<=n,'月額変更の開始月を積立期間内にしてください。')
 const inflation=t=>(1+infl/100)**(t/12),target=t=>goal*(real?inflation(t):1)
 function path(base,interest=apr,skip=true,full=false,later=newPay){
  let gross=cash,principal=cash,net=cash,hit=cash>=goal?0:null
  const factor=((1+interest/100)*(1-fee/100))**(1/12),series=[cash],table=[]
  for(let t=1;t<=n;t++){
   const off=skip&&((t>=p1&&t<p1+d1)||(t>=p2&&t<p2+d2))
   const added=(off?0:change&&t>=change?later:base)+(t%6===0&&(!off||keep)?bonus/2:0)
   gross=gross*factor+added;principal+=added
   net=gross-Math.max(0,gross-principal)*tax/100
   if(hit===null&&net+1e-9>=target(t))hit=t
   if(full&&t%12===0){series.push(net);table.push([t/12,principal,net-principal,net/inflation(t),target(t)])}
  }
  return {series,table,principal,gross,net,hit}
 }
 const run=path(pay,apr,true,true),normal=path(pay,apr,false,true),variant=path(pay,other,true,true)
 const wanted=target(n),diff=run.net-wanted
 const later=!!change&&!Array.from({length:change-1},(_,k)=>k+1).some(t=>!(t>=p1&&t<p1+d1||t>=p2&&t<p2+d2))
 const active=later?newPay:pay,stage=later?'変更後の':change?'変更前の':''
 const adjusted=m=>later?path(pay,apr,true,false,m):path(m)
 const required=minimum(m=>adjusted(m).net+1e-9>=wanted)
 const pause=!!(d1||d2)
 const scenarios=[['今回',run],['休止なし',normal],['年利'+other+'%',variant],['年利＋1pt',path(pay,apr+1)],['年利−1pt',path(pay,apr-1)],['積立＋1万円',adjusted(active+1)],['年利0%',path(pay,0)]].map(([label,p])=>[label,p.net,p.net-run.net,p.net-wanted])
 return {scenarios,series:run.series,alt:pause?normal.series:variant.series,legend:'売却後',compare:pause?'休止なし':'年利'+other+'%',axis:'年後',start:0,
 rows:['最終資産（売却後）',yen(run.net),'満期の目標',yen(wanted),'目標との差',yen(diff),'初めての到達',run.hit===null?'期間内未達':duration(run.hit),later?'必要月額（変更後）':change?'必要月額（変更前）':'必要な月額',required===null?'積立できる月なし':exact(required),'元本合計',yen(run.principal),'運用損益（税引後）',yen(run.net-run.principal),'想定税額',yen(run.gross-run.net),'現在の購買力',yen(run.net/inflation(n)),'休止なし',yen(normal.net),'比較年利での残高',yen(variant.net),'年利＋1ポイント',yen(scenarios[3][1]),'年利−1ポイント',yen(scenarios[4][1])],
 shortfall:diff< -1e-8,verdict:diff< -1e-8?'目標まであと'+exact(-diff):diff<1e-8?'目標額に届きます':'目標を'+exact(diff)+'上回ります',
 suggestion:diff< -1e-8?required:null,actionIndex:required===null?(d1?11:13):later?16:2,
 insight:required===null?'積立できる月がありません。休止期間を短くして再計算しましょう。':diff< -1e-8?stage+'月額を'+exact(active)+'から'+exact(required)+'に増やすと届きます（月＋'+exact(required-active)+'）。':active===0?'積立なしでも目標に届く試算です。年利0%の比較も確認しましょう。':'今の計画では、'+stage+'月額を'+exact(required)+'以上に保つと目標に届きます。',
 headers:['年後','元本','税引後損益','実質残高','目標'],data:run.table,
 note:'初月＝1。月初残高に［(1＋年利)×(1−年費用率)］の12乗根を掛け、月末入金。6か月ごとに年加算の半額を追加。休止後は自動再開。積立＋1万円は'+stage+'積立可能月が対象。残高はその時点で全売却した場合の手取り。現在資産は取得元本と仮定。目標が今の購買力なら物価上昇で増額。利回り一定、元本保証なし。',
 check:'正の累積益にだけ想定税率を適用。売却前残高で翌月を計算。必要月額は他条件を固定し、満期目標に届く最小の'+stage+'月額を円単位で切り上げる。到達月は各月の目標と手取りを比較。'}
}
specs[1]=[money('購入価格',4000),money('頭金',500),rate('当初年利',1.5,0),year('返済期間',35,50),pick('返済方法','元利均等','元金均等'),rate('比較用の固定年利',2.5,0),money('購入諸費用（現金）'),money('年収（0＝比率なし）'),money('維持費／月'),month('金利変更月（0＝固定）',0,600),rate('変更後年利',3,0),month('繰上返済月（0＝なし）',0,600),money('繰上額'),pick('繰上返済方式','期間短縮','返済額軽減'),money('控除対象上限（0＝対象外）'),year('控除期間',13,13),money('年間の利用可能税額上限'),month('初年の返済回数',12,12,0),money('住居費の月予算（未定は0）')]
function mortgage([price,down,apr,term,kind,comparison,fees,income,maintenance,reset,newRate,when,amount,reduce,cap,creditYears,taxRoom,dec,budget=0]){
 const n=term*12,loan=price-down
 need(loan>=0,'頭金を購入価格以下にしてください。')
 need(reset<=n&&when<=n,'金利変更・繰上返済の月を返済期間内にしてください。')
 need(Boolean(when)===Boolean(amount),'繰上返済は月と金額の両方を設定してください。')
 need(!cap||term>=10&&taxRoom>0,'控除試算には10年以上の返済期間と年間の利用可能税額上限が必要です。')
 function run(initial,variable,extra,mode=kind){
  let maturity=n,balance=loan,total=0,interest=0,first=0,peak=0,last=0,used=0,finish=0,payment=0,principal=0,m=initial/1200,credit=0,annual=0,annualInt=0,annualExtra=0
  const series=[loan],data=[],credits=[]
  function deduction(t){
   if(!cap||t<dec||(t-dec)%12!==0||(t-dec)/12>=creditYears||!balance)return
   const value=Math.min(taxRoom,Math.floor(Math.min(cap,price,balance)*.7+1e-9)/100)
   credit+=value;credits.push([credits.length+1,balance,value])
  }
  deduction(0)
  for(let t=1;t<=n;t++){
   if(balance>0){
    if(variable&&t===reset)m=newRate/1200
    if(t===1||(variable&&t===reset)||(extra&&reduce&&t===when+1)){
     let remaining=maturity-t+1
     principal=balance/remaining
     payment=m?balance*m/-Math.expm1(-remaining*Math.log1p(m)):principal
    }
    let cost=balance*m,part=Math.min(balance,t===maturity?balance:mode?principal:payment-cost)
    balance-=part
    if(balance<1e-8){part+=balance;balance=0}
    const regular=cost+part
    if(t===1)first=regular
    last=regular;peak=Math.max(peak,regular)
    const early=extra&&t===when?Math.min(balance,amount):0
    balance-=early
    if(early&&!reduce&&balance>0){
     const months=mode?balance/principal:m?-Math.log1p(-balance*m/payment)/Math.log1p(m):balance/payment
     maturity=Math.min(n,t+Math.max(1,Math.ceil(months-1e-8)))
    }
    used+=early;interest+=cost;total+=regular+early;finish=t
    annual+=regular+early;annualInt+=cost;annualExtra+=early
   }
   deduction(t)
   if(t%12===0){series.push(balance);data.push([t/12,annual,annualInt,annualExtra,balance]);annual=annualInt=annualExtra=0}
  }
  return {series,data,first,last,peak,used,total,interest,finish,credit,credits}
 }
 const u=run(apr,true,true),base=run(apr,true,false),v=run(comparison,false,true),other=run(apr,true,true,1-kind)
 const shortened=base.finish-u.finish,peak=u.peak+maintenance,room=budget-peak
 const rows=['初回の通常返済',yen(u.first),'借入額',yen(loan),'購入時の現金',yen(down+fees),'最大月額＋維持費',yen(u.peak+maintenance),'最終の通常返済',yen(u.last),'完済まで',loan?duration(u.finish):'借入なし','利息合計',yen(u.interest),'総返済額',yen(u.total),'購入総額（維持費別）',yen(u.total+down+fees)]
 if(budget)rows.push('住居費の月予算',yen(budget),'月予算との差',yen(room))
 if(income)rows.push('最大月額×12／年収',(u.peak*1200/income).toFixed(1)+'%')
 if(when)rows.push('実際の繰上額',yen(u.used),'利息節約',yen(base.interest-u.interest),'短縮期間',shortened?duration(shortened):'なし')
 rows.push('固定'+comparison+'%の総返済',yen(v.total),'比較固定との差（比較−今回）',yen(v.total-u.total),kind?'元利均等の総返済':'元金均等の総返済',yen(other.total))
 if(cap)rows.push('控除利用の概算',yen(u.credit),'控除後の購入総額',yen(u.total+down+fees-u.credit))
 return {rows,series:u.series,alt:v.series,legend:'残高',compare:'固定'+comparison+'%',start:0,axis:'年後',data:u.data,headers:['年後','返済計','うち利息','繰上分','残高'],credits:u.credits,
 shortfall:!!budget&&room< -1e-8,verdict:!budget?'予算未設定・月最大'+exact(peak):room< -1e-8?'月予算を'+exact(-room)+'超えます':room<1e-8?'月予算と同額です':'月予算内・残り'+exact(room),
 actionIndex:!budget?18:room< -1e-8&&maintenance<budget?0:8,
 insight:!budget?'返済と維持費に月最大'+exact(peak)+'必要です。手取りから生活費と貯蓄を引いた予算を入力しましょう。':room< -1e-8?maintenance>=budget?'維持費だけで月予算以上です。管理費・修繕費を含めて物件を見直しましょう。':'毎月の返済を'+Math.floor((budget-maintenance)*10000).toLocaleString('ja-JP')+'円以内に抑えられるよう、購入価格を下げて試算しましょう。':'月最大'+exact(peak)+'の試算です。固定資産税や修繕費も月割りで維持費に含めて確認しましょう。',
 note:'予算比較は通常返済の最大月額＋維持費。諸費用・繰上返済は別枠。年利÷12、初月＝1。変更月の返済から新金利。5年・125%ルールなし。繰上は通常返済後、残高まで。期間短縮は通常返済額（元金均等は元金分）を維持し、後の金利変更では短縮後の残期間で再計算。比較固定も同じ繰上条件。手数料は諸費用入力分のみ。'+(cap?' 令和8年入居の参考試算。初年返済回数の時点から12か月ごとに年末残高・購入額・入力上限の最小額×0.7%を100円未満切捨て後、利用可能税額で制限。上限・年数は国税庁の該当区分を確認して入力。':' 控除は初期設定で対象外。'),
 check:'指定方式で月次返済表を作り、元本合計・利息・残高を照合。比較固定は変更なし。通常返済と維持費と繰上額は区別。控除は適用可否と算術を別々に確認。'}
}
const schoolRates=[[36.6599,174.1516],[54.245,156.0359],[59.6954,117.9261],[53.58,114.0619,0],[28.2,24.0365,0]]
const schoolNames=['小学校','中学校','高校','大学']
specs[2]=[old('1人目の年齢',4,0,21),money('教育資金の残高',50),money('毎月の積立',3),money('子どもの人数',1,'人',3,1),rate('教育費上昇率／年',0,-5),money('大学の仕送り／人・月'),pick('費用の支払時期','年度末','年度初め'),...Array.from({length:3},(_,i)=>[...(i?[old((i+1)+'人目の年齢',i===1?2:0,0,21)]:[]),...schoolNames.map((s,k)=>pick((i+1)+'人目・'+s,...(k===3?['国立','私立','進学なし','任意額']:['公立','私立','任意額'])))]).flat(),...['小学校／年','中学校／年','高校／年','大学／年','大学入学金'].map((s,i)=>money('任意額・'+s,[35,55,65,120,30][i]))]
function education(x){
 const [first,cash,pay,count,infl,extra,early]=x
 const kids=[first,x[11],x[16]].slice(0,count)
 const years=22-Math.min(...kids),series=[0],alt=[cash],data=[],totals=kids.map(()=>0)
 let cost=0,peak=0,peakAt=0,required=0,gap=0,short=null,immediate=0
 for(let t=0;t<years;t++){
  let parts=kids.map((a,k)=>{
   let y=a+t,stage=y<6||y>=22?-1:y<12?0:y<15?1:y<18?2:3
   if(stage<0)return 0
   const choice=x[7+k*5+stage]
   function price(idx){return schoolRates[idx][choice]??x[21+idx]}
   let value=price(stage)
   if(stage===3&&choice!==2)value+=12*extra+(y===18?price(4):0)
   value*=(1+infl/100)**t;totals[k]+=value;return value
  })
  let bill=parts.reduce((a,b)=>a+b,0)
  if(bill>peak){peak=bill;peakAt=t}
  cost+=bill
  let months=(t+(early?0:1))*12,missing=cost-cash-pay*months
  if(!months)immediate=Math.max(0,cost-cash)
  else required=Math.max(required,(cost-cash-immediate)/months)
  if(missing>1e-8&&short===null)short=t
  gap=Math.max(gap,missing)
  series.push(cost);alt.push(cash+pay*12*(t+1))
  data.push([t+1,...parts,bill,-missing])
 }
 const rows=['残りの教育費',yen(cost),'卒業時の過不足',yen(end(alt)-cost),'支払時の最大不足',yen(gap),'初回不足年度',short===null?'なし':(short+1)+'年度目','ピーク年度',peak?peakAt+1+'年度目':'なし','最大の年額',yen(peak),'今すぐ必要な追加額',yen(immediate),'追加後の必要月額',exact(required)]
 totals.forEach((v,k)=>rows.push(k+1+'人目の合計',yen(v)))
 return {rows,series,alt,legend:'累計費用',compare:'累計準備額',axis:'年後',start:0,data,headers:['年度',...kids.map((_,k)=>k+1+'人目'),'計','支払時残高'],
 shortfall:short!==null,verdict:short===null?'支払時に不足しません':'支払時に最大'+exact(gap)+'不足',
 actionIndex:immediate>0?1:2,suggestion:immediate>0?cash+immediate:required>pay?required:null,
 insight:short===null?(peak?'一番かかるのは'+(peakAt+1)+'年度目の'+yen(peak)+'です。支払時期に合わせて現金を確保しましょう。':'進学先や対象年齢を確認しましょう。'): (short+1)+'年度目に初めて不足します。'+(immediate>0?'今すぐ'+exact(immediate)+'を追加で用意し、':'')+(required>pay?'積立を月'+exact(required)+'に増やしましょう（月＋'+exact(required-pay)+'）。':'今後の積立は月'+exact(required)+'で足ります。'),
 note:'年度初の年齢で小6〜11歳・中12〜14歳・高15〜17歳・大18〜21歳。小中高は令和5年度の学習費総額（学校外活動含む）。大学は国立標準額／私立平均（令和7年度授業料＋施設設備費）と18歳の入学金。仕送りは別加算。任意額は該当段階を選んだ子に共通。各年の費用全体を今年基準で増額。運用なし。グラフは年度末、表の支払時残高は追加補填前。',
 check:'学費は万円で公立小36.6599・中54.245・高59.6954、私立小174.1516・中156.0359・高117.9261、国立大年53.58＋入学28.2、私大年114.0619＋入学24.0365。進学なしの場合は仕送りもなし。年度初払いでは初回の即時不足を補填してから、以降の各支払日で不足しない最小月額を円単位で切上げ。年度末払いは初回まで12回積立。'}
}
specs[4]=[old('現在の年齢',30,18,99),money('運用資産',500),money('毎月の積立',8),rate('退職前年利',3),money('退職後の生活費／月',20),money('その他の手取り／月'),rate('目標取崩率／年',3.5,.1,15),old('退職予定年齢',60,18,100),old('年金開始年齢',65,50,100),money('年金手取り／月'),rate('物価上昇率',2,-5,15),rate('退職後年利',2),old('試算終了年齢',100,19,110),money('退職時の一時支出'),rate('退職時の下落想定',20,0,100)]
function retirement([a,cash,pay,apr,expense,income,withdraw,retire,pensionAge,pension,infl,after,limit,one,loss]){
 need(retire>=a&&retire<limit,'退職予定は現在年齢以上、試算終了年齢より前にしてください。')
 const n=(limit-a)*12,switchAt=(retire-a)*12,receive=(pensionAge-a)*12
 const realFactor=r=>((1+r/100)/(1+infl/100))**(1/12)
 const beforeFactor=realFactor(apr),afterFactor=realFactor(after)
 const goalAt=t=>one+Math.max(0,expense-income-(t>=receive?pension:0))*1200/withdraw
 let saving=cash,hit=null
 for(let t=0;t<=n;t++){
  if(t)saving=saving*beforeFactor+pay
  if(saving+1e-9>=goalAt(t)){hit=t;break}
 }
 function project(shock,monthly=pay){
  let value=cash,atRetire=0,short=null
  const values=[],data=[]
  for(let t=0;t<=n;t++){
   if(t&&t<=switchAt)value=value*beforeFactor+monthly
   if(t>switchAt)value=value*afterFactor+income+(t-1>=receive?pension:0)-expense
   if(t===switchAt){atRetire=value;value=value*(1-shock/100)-one}
   if(t>=switchAt){
    if(value< -1e-8&&short===null)short=t
    if(value<0)value=0
   }
   if(t%12===0){values.push(value);data.push([a+t,value,t>=switchAt&&t>=receive&&t<n?pension:0])}
  }
  return {values,data,atRetire,short}
 }
 const u=project(0),v=project(loss)
 const when=t=>t===null?'期間内なし':age(a+Math.floor(t/12))+(t%12?t%12+'か月':'')
 const required=minimum(m=>project(0,m).short===null)
 const safe=v.short===null?null:minimum(m=>project(loss,m).short===null)
 return {series:u.values,alt:v.values,legend:'通常',compare:'退職時−'+loss+'%',axis:'歳',start:a,
 rows:['退職直前の資産',yen(u.atRetire),'退職時の目標',yen(goalAt(switchAt)),'目標との過不足',yen(u.atRetire-goalAt(switchAt)),'積立継続で目標到達',hit===null?'期間内未達':when(hit),'年金前の不足／月',yen(Math.max(0,expense-income)),'年金後の不足／月',yen(Math.max(0,expense-income-pension)),'初めて資金が不足',when(u.short),'下落時の初回不足',when(v.short),age(limit)+'の残高',yen(end(u.values)),'下落時の最終残高',yen(end(v.values)),'不足を避ける月額',required===null?'積立で解消不可':exact(required)],
 headers:['年齢','通常','下落時','年金／月'],data:u.data.map(([y,b,p],i)=>[y,b,v.values[i],p]),
 shortfall:u.short!==null,verdict:u.short!==null?when(u.short)+'に資金不足':v.short!==null?'通常は足りますが、下落時に不足':age(limit)+'まで両ケースで足ります',
 suggestion:u.short!==null?required:safe,actionIndex:(u.short!==null?required:safe)===null?4:2,
 insight:u.short!==null?required===null?'今からの積立だけでは補えません。月の生活費'+yen(expense)+'と一時支出を見直しましょう。':'通常ケースで'+age(limit)+'まで不足を避けるには月'+exact(required)+'の積立が必要です（月＋'+exact(required-pay)+'）。':v.short!==null?'退職時に'+loss+'%下落すると'+when(v.short)+'に不足します。'+(safe===null?'退職時期や支出を見直しましょう。':'下落に備えるなら積立を月'+exact(safe)+'に増やしましょう。'):'退職時に'+loss+'%下落しても'+age(limit)+'時点で'+yen(end(v.values))+'残る試算です。想定支出を増やして余裕を確認しましょう。',
 note:'すべて現在の購買力で表示。積立・収入・支出は物価連動、年利は名目の手取り利回り。退職直前まで月末積立。退職時に下落を適用後、一時支出。以降は運用後に月末収支を反映。年金は退職と開始年齢の遅い方から。残高は0が下限で、以降の不足分は外部補填と仮定。目標はその年齢の年間不足÷取崩率＋一時支出で、安全性を保証しません。',
 check:'月次倍率＝((1＋名目年利)/(1＋物価上昇率))の12乗根。目標到達は退職せず積立を続ける別ケースで、年金開始時に目標を再計算。初回不足は月末残高が負になる時点。必要月額は通常ケースで不足しない最小額を円単位に切り上げ。年齢別の残高は退職時イベント反映後、年金はその年齢からの月額。'}
}
const engines={0:savings,1:mortgage,2:education,4:retirement}
function extraTables(result,j){
 const table=(title,head,rows)=>'<details><summary>'+title+'</summary><div class="ledger"><table><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((v,i)=>'<td>'+(i?Number(v.toFixed(2)).toLocaleString('ja-JP'):v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></details>'
 return (result.scenarios?table('条件別の比較（万円）',['条件','最終資産','今回との差','目標との差'],result.scenarios):'')+(result.data?table('年ごとの内訳（万円）',result.headers,result.data):'')+(result.credits?.length?table('控除の概算（万円）',['年目','年末残高','控除額'],result.credits):'')+(sources[j]?'<details><summary>参考資料・公的機関</summary>'+sources[j].map(([label,url])=>'<a class="source" href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>').join('')+'</details>':'')
}
function relevant(j,i,x){
 if(j===3&&i===16)return x[5]===0||x[5]===2
 if(j===3&&i===17)return x[4]>0&&(x[5]===0||x[5]===3)
 if(j===3&&i===18)return x[16]===3&&(x[5]===0||x[5]===2)
 if(j===2){
  if(i>=11&&i<16)return x[3]>=2
  if(i>=16&&i<21)return x[3]>=3
  if(i>=21&&i<=25){
   const stage=Math.min(3,i-21)
   return [0,1,2].some(k=>x[3]>k&&x[7+k*5+stage]===(stage===3?3:2))
  }
 }
 if(j===5&&i===8)return x[12]>=1
 if(j===5&&i===13)return x[12]>=2
 if(j===5&&i===14)return x[12]>=3
 if(j===0&&i===16)return x[15]!==0
 if(j===1&&i===10)return x[9]!==0
 if(j===1&&i>=15&&i<=17)return x[14]>0
 return true
}
