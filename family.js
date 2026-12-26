const ym=(d)=>d.toISOString().slice(0,7)
const calendar=(s,offset=0,day=15)=>new Date(Date.UTC(+s.slice(0,4),+s.slice(5,7)-1+offset,day))
const currentMonth=ym(new Date(Date.now()+9*3600000))
const months=Array.from({length:61},(_,i)=>ym(calendar(currentMonth,i)))
const nowDate=new Date(Date.now()+9*3600000).toISOString().slice(0,10)
const due=pick('出産予定月',...months)
due.value=4
specs[3]=[pick('お住まい','地域未指定',...rules.regions.map(a=>a[0])),money('本人の額面月収（賞与別）',30),money('配偶者の額面月収（賞与別）',30),due,month('産後休業後の育休期間',10,24),pick('本人の加入状況','勤務先の健康保険と雇用保険','国保・扶養など両方対象外','勤務先の健康保険のみ','雇用保険のみ'),pick('児童手当の区分','第1・2子','第3子以降'),money('市区町村の独自給付（任意）'),money('出産費用の総額',55),money('世帯の生活費／月',30),money('現在の預貯金',100),pick('出産する施設','産科医療補償制度の対象','対象外'),pick('育休延長の要件','延長なし','1歳半まで確認済み','2歳まで確認済み'),money('最長12か月の平均標準報酬（0＝推定）',0,'万円',139),money('都道府県の別の現金給付（任意）'),pick('妊婦支援給付の扱い','別枠で表示','受給済み・対象外')]
specs[3].push(pick('健康保険の加入期間','12か月以上','12か月未満・協会けんぽ','未確認','12か月未満・健保組合'),pick('配偶者の育休','対象外・未定','14日以上取得','配偶者要件不要に該当'),money('健保組合の平均標準報酬月額',32,'万円',139,1))
specs[3][16].value=2
sources[3]=rules.links
sources[5]=[sources[0][0],sources[4][0],sources[2][0]]
function leaveBand(month){
 return rules.leave.find(p=>month>=p.from&&month<=p.until)
}
function postAmount(daily,days,qualifies){
 const p=rules.postBirth
 return qualifies&&days>=p.minDays?Math.floor(daily*Math.min(days,p.days)*p.rate+1e-7):0
}
function benefits([region,wage,partner,monthId,length,profile,third,local,delivery,expenses,deposit,facility,extend,standard,regional,received,coverage=2,qualify=0,union=32]){
 const dueMonth=months[monthId],dob=calendar(dueMonth),r=rules.maternity
 const insured=profile===0||profile===2,employed=profile===0||profile===3
 const salary=Math.round(wage*10000),rank=standard?standard*10000:salary?r.bands.filter(v=>v[0]<=salary).at(-1)[1]:0
 const assessed=coverage===1?Math.min(rank,rules.shortInsurance.cap):coverage===3?Math.min(rank,union*10000):rank
 const dailyPay=insured?Math.round(Math.round(assessed/300)*10*r.ratio):0
 const maternity=dailyPay*(r.before+r.after)
 const grant=facility?rules.birth.other:rules.birth.normal,child=third?rules.child.third:rules.child.young
 const start=new Date(+dob+(r.after+1)*86400000)
 const stop=calendar(dueMonth,12+6*extend,14)
 const period=t=>new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+t,start.getUTCDate()))
 const returnDate=period(length),limit=Math.min(+stop,+returnDate)
 const eligible=employed&&salary>0&&length>0
 const cutoff=eligible&&+returnDate>limit
 const policyNote=cutoff?'育休'+length+'か月のうち、育休給付は'+new Date(limit-86400000).toISOString().slice(0,10)+'まで。以降も復職前月までの生活費を計上しています。':''
 const schedule=[],add=(date,name,amount)=>{if(amount)schedule.push([date,name,amount])}
 const cash=Array(64).fill(0),idx=d=>(d.getUTCFullYear()-dob.getUTCFullYear())*12+d.getUTCMonth()-dob.getUTCMonth()
 function credit(t,label,n){if(n){cash[t]+=n;add(ym(calendar(dueMonth,t)),label,n)}}
 add(dueMonth,'出産育児一時金（病院へ）',Math.min(grant,delivery*10000))
 credit(3,'一時金の差額（要請求）',Math.max(0,grant-delivery*10000))
 credit(3,'出産手当金',maternity)
 let supplement=0,leave=0,days=0,batch=0,projected=false
 if(employed&&salary)for(let t=0;+period(t)<limit;t++){
  const from=ym(period(t)),last=+period(t+1)>=limit
  const policy=leaveBand(from)
  if(!policy)projected=true
  const band=policy||end(rules.leave)
  const daily=Math.floor(Math.min(band.max,Math.max(band.min,salary))/30)
  const span=last?Math.round((limit-period(t))/86400000):30
  const first=Math.min(span,Math.max(0,rules.pay.days-days))
  const amount=Math.floor(daily*(first*rules.pay.first+(span-first)*rules.pay.other)+1e-7)
  if(t===0&&from>=rules.postBirth.from){
   supplement=postAmount(daily,span,qualify)
   credit(idx(new Date(Math.min(+period(Math.min(2,length)),limit)))+1,'出生後休業支援給付金',supplement)
  }
  days+=span;batch+=amount;leave+=amount
  if(t%2||last){credit(idx(new Date(Math.min(+period(t+1),limit)))+1,'育児休業給付金',batch);batch=0}
 }
 let tokyo=0
 const awayMonths=idx(returnDate)
 for(let t=1;t<=Math.max(12,awayMonths);t++){
  const m=ym(calendar(dueMonth,t))
  credit(t+(Number(m.slice(5))%2?1:2),'児童手当',child)
  if(t<=12&&region&&rules.regions[region-1][0]==='東京都'&&m>=rules.tokyo.from&&m<=rules.tokyo.until)tokyo+=rules.tokyo.perMonth
 }
 const entries=[]
 for(const [date,name,value] of schedule.sort((a,b)=>a[0].localeCompare(b[0]))){
  let same=entries.find(row=>row[0]===date&&row[1]===name)
  if(same)same[2]+=value;else entries.push([date,name,value])
 }
 const support=received?0:rules.pregnancy.first+rules.pregnancy.second
 const total=(grant+maternity+leave+supplement+child*12)/10000
 const rows=['5制度の合計（病院分含む）',yen(total),'出産手当金',yen(maternity/10000),'出産育児一時金',yen(grant/10000),'育児休業給付金',yen(leave/10000),'出生後休業支援給付金',yen(supplement/10000),'児童手当（12か月分）',yen(child*12/10000),'出産時の窓口負担',yen(Math.max(0,delivery-grant/10000)),'別枠・妊婦支援給付',yen(support/10000),'別枠・地域の入力額',yen(local+regional)]
 if(tokyo)rows.push('別枠・018（確認年度内）',yen(tokyo/10000))
 rows.push('別枠を含む合計',yen(total+local+regional+(tokyo+support)/10000))
 // 給付の打切りは入金の計算にのみ使用。生活費は入力期間に従う。
 const away=idx(returnDate),monthly=[],series=[deposit],alt=[0]
 let net=deposit,low=net,trough=0,firstShort=null
 const windowCost=Math.max(0,delivery-grant/10000)
 for(let t=-1;t<away;t++){
  const date=ym(calendar(dueMonth,t)),benefit=cash[t]/10000,other=partner*.8
  const cost=t===0?windowCost:0
  const flow=benefit+other-expenses-cost
  const settled=net-cost
  net+=flow
  if(Math.min(settled,net)<low){low=Math.min(settled,net);trough=t}
  if(low< -1e-8&&firstShort===null)firstShort=t
  series.push(net);alt.push(flow)
  monthly.push([date,benefit,other,expenses,cost,flow,net])
 }
 rows.push('休業中の最低残高（概算）',yen(low),'最低残高の月',ym(calendar(dueMonth,trough)),'最初の不足月',firstShort===null?'なし':ym(calendar(dueMonth,firstShort)),'復職予定日',returnDate.toISOString().slice(0,10),'給付の最終対象日',eligible?new Date(limit-86400000).toISOString().slice(0,10):'対象なし','出産手当金の算定月額',insured?yen(assessed/10000):'対象外','出産手当金の日額',dailyPay.toLocaleString('ja-JP')+'円')
 const notice=[policyNote,eligible&&!qualify?'出生後休業支援給付金は未計上です。配偶者の取得状況・例外要件を確認してください。':'',insured&&coverage===2?'加入期間が未確認のため12か月以上と仮定。加入先に算定額をご確認ください。':''].filter(Boolean).join(' ')
 const place=region?rules.regions[region-1]:['全国','地域未指定','地域未指定',113647]
 const detail=place[0]+'の妊婦健診公費負担は平均'+place[3].toLocaleString('ja-JP')+'円。現金給付に含みません。'+(region?(place[1]==='ー'?'医療費助成は交付金方式。':'こども医療費の都道府県補助の対象上限は通院'+place[1]+'、入院'+place[2]+'（年齢の例外・所得制限等は原典参照）。'):'')+'2025年4月時点の参考値。市区町村独自制度・その他の地域給付は自動反映せず、入力額だけを別枠に加算。'+(tokyo?'018は出生翌月から2027年3月までの対象月のみ試算。':place[0]==='東京都'?'018は確認年度外のため未反映。':'')
 const note=notice+' 加入の前提は「'+specs[3][5].options[profile]+'」。予定月15日に単胎出産、無給で全休、申請期限・加入要件を満たす仮定。出産手当金は産前42日＋産後56日、標準報酬は指定額または一定月収から推定。加入12か月未満は加入中の平均と、協会けんぽなら32万円、健康保険組合なら組合の平均額の低い方。育休は産後57日目開始、原則1歳の誕生日の前々日まで。延長要件は要確認。出生後休業支援給付は産後休業直後から本人が対象育休を14日以上取得し配偶者要件を満たす場合、本人分のみ最大28日×賃金日額×13%。ひとり親、配偶者が無業者・自営業・フリーランスの場合、DVによる別居等では配偶者の取得が不要なことがあります。要件・必要書類はハローワークへ。配偶者の休業による減収・給付は別途確認。児童手当の合計表示は翌月から12か月分で、月別収支には復職前月までの入金を反映します（3歳未満のため月額は期間中一定）。妊婦支援は認定・届出後の各5万円で受給済みなら除外。最低残高は産前休業が始まる出産前月から復職前月まで（出産前月も本人収入ゼロ）（復職月の日割りなし）本人収入ゼロ、配偶者手取りを額面の80%と仮置きし、妊婦支援・地域給付を除く出産精算直後と各月末で判定。賃金の限度額は支給単位期間の開始月で選択。'+(projected?'2027年8月以後の賃金限度は直近値で仮置き。':'')+'将来月も確認済み制度を据え置いた試算で、改正後の金額は未確定。'
 const timing='出産一時金は直接支払を想定。差額・手当金は産後一括申請で出産3か月後と仮定（協会けんぽの手当金は支払可能なら受付から10営業日以内）。育休給付は原則2か月ずつ申請し対象期間終了の翌月と仮定（決定後約1週間）。児童手当は偶数月に前月分まで。実際の振込月は申請・審査で変わります。出生後休業支援給付は初回の育休給付と同月と仮定。妊婦支援・地域給付は入金時期未確定。'
 return {series,alt,axis:'か月目',start:0,legend:'月末残高',compare:'月間収支',monthly,rows,entries,detail,timing,note,
 shortfall:firstShort!==null,verdict:firstShort===null?'休業中の資金は足ります':'休業中に最大'+exact(-low)+'不足',
 actionIndex:firstShort===null?9:10,notice,suggestion:firstShort===null?null:deposit-low,
 insight:firstShort===null?'最も少ない'+ym(calendar(dueMonth,trough))+'の残高は'+yen(Math.max(0,low))+'です。給付が遅れた場合に備え、生活費1か月分（'+yen(expenses)+'）と比べましょう。':ym(calendar(dueMonth,firstShort))+'から不足します。出産前の預貯金をあと'+exact(-low)+'増やし、合計'+exact(deposit-low)+'を確保しましょう。',
 check:'手当日額は標準報酬月額÷30を10円単位で四捨五入後、2/3を円に四捨五入。支援給付は要件該当時に日額×最大28日×13%。育休日額は月収（2026年8月〜2027年7月は96,090〜496,200円、月47万円なら上限未満）÷30の整数部分、180日まで67%、以後50%。原則30日、最終期間は実日数。児童手当は月'+child+'円。グラフは出産前月から開始。'+timing}
}
specs[6]=[money('家賃・共益費／月',12),money('購入価格',4000),money('頭金',500),rate('住宅ローン年利',1.5,0),year('住む年数',35,80),year('ローン返済期間',35,50),money('固定資産税など／年',12),money('管理・修繕費／月',2),rate('売却価格の年変化',-1,-30),rate('売却諸費用率',4,0,100),rate('購入諸費用率',6,0,100),rate('家賃の年変化',0),money('賃貸の初期費用',36),money('2年ごとの更新費',12),money('購入側の保険料／年',2)]
function housing([rent,price,down,apr,stay,term,tax,maintenance,growth,saleFee,entryFee,increase,initial,renew,insurance]){
 need(price>=down,'頭金は購入価格以下にしてください。')
 const loan=price-down,m=apr/1200,n=term*12,payment=m?loan*m/-Math.expm1(-n*Math.log1p(m)):loan/n
 let balance=loan,buy=down+price*entryFee/100,lease=initial,equity=-loan+price*(1-saleFee/100),first=0,reverse=0,sale=0
 const series=[lease],alt=[buy-equity],data=[]
 for(let y=1;y<=stay;y++){
  lease+=12*rent*(1+increase/100)**(y-1)+(y>1&&y%2?renew:0)
  buy+=tax+12*maintenance+insurance
  if(y<=term)for(let k=1;k<=12;k++){balance=balance*(1+m)-payment;buy+=payment}
  if(y>=term)balance=0
  sale=price*(1+growth/100)**y
  equity=sale*(1-saleFee/100)-balance
  const cost=buy-equity
  if(!first&&cost<lease-1e-8)first=y
  if(first&&!reverse&&cost>lease+1e-8)reverse=y
  series.push(lease);alt.push(cost);data.push([y,lease,cost,balance,equity])
 }
 if(!first&&stay<80){
  let debt=balance,paid=buy,rented=lease
  for(let y=stay+1;y<=80;y++){
   rented+=12*rent*(1+increase/100)**(y-1)+(y%2?renew:0)
   paid+=tax+12*maintenance+insurance
   if(y<=term)for(let k=0;k<12;k++){debt=debt*(1+m)-payment;paid+=payment}
   if(y>=term)debt=0
   if(paid+debt-price*(1+growth/100)**y*(1-saleFee/100)<rented-1e-8){first=y;break}
  }
 }
 const reversal=reverse?first+'年目に購入が有利になり、'+reverse+'年目に再び賃貸が有利になります。':first&&first<=stay?'居住期間内は購入優位になった後の再逆転はありません。':'居住期間内に購入が有利になる年はありません。'
 const delta=lease-end(alt),win=Math.abs(delta)<1e-8?'同額':(delta>0?'購入':'賃貸')+'が'+yen(Math.abs(delta))+'有利'
 return {series,alt,data,headers:['年後','賃貸','購入純額','残債','売却手取'],legend:'賃貸',compare:'購入・売却後',axis:'年後',start:0,
 rows:[stay+'年間の比較',win,'賃貸の総支出',yen(lease),'購入の総支出',yen(buy),'売却想定額',yen(sale),'売却費用',yen(sale*saleFee/100),'売却時の残債',yen(balance),'売却後の手取り',yen(equity),'購入の実質負担',yen(end(alt)),'最終資産差（購入−賃貸）',yen(delta),'初めて購入が有利',first?first+'年目'+(first>stay?'（退去予定後）':''):'80年以内なし','再び賃貸が有利',reverse?reverse+'年目':'居住期間内なし','毎月の返済',yen(payment)],
 shortfall:false,verdict:stay+'年住むなら'+win,actionIndex:equity<0?2:saleFee>=100?9:8,
 notice:[reverse?reversal:'',Math.abs(growth)>=5?'売却価格の年変化が大きく、長期では結果が大幅に振れます。':''].filter(Boolean).join(' '),
 insight:equity<0?'売却時に残債を返すには別途'+exact(-equity)+'必要です。頭金と手元資金を確認しましょう。':saleFee>=100?'売却費用率が100%です。実際の費用率に変更して比べましょう。':'売却想定は'+yen(sale)+'。'+(sale-delta/(1-saleFee/100)>0?'売値が約'+yen(sale-delta/(1-saleFee/100))+'で双方の負担が同じになります。':'売値が0円でも購入負担は賃貸以下です。')+'近隣の売却相場と比べましょう。',
 note:'住む期間を比較期間とし、同額の初期資産・収入から差額を無利息で保有。購入は頭金・諸費用・元利均等固定返済・固定資産税・管理修繕・保険を合計し、売却手取りを引く。賃貸は初期費用・家賃・更新費。損益分岐点は最長80年まで毎年末に売却する仮定で最初の逆転を表示。'+reversal+'収益・税控除・譲渡税・引越費用は未反映。金利、税額、費用率、値動きは編集可能な仮定。',
 check:'純負担＝購入総支出−（価格×(1＋年変化率)^年数×(1−売却費用率)−残債）。最終資産差＝賃貸総支出−購入純負担。更新費は3・5年目等の初め。'}
}
sources[6]=[sources[1][0]]
specs[2].push(money('本人の額面年収（賞与別・任意）'))
specs[1][7].label='本人の額面年収（賞与別・任意）'
specs[1][7].value=specs[2][26].value=360
const quick=[[0,1,2,4],[0,1,2,3,7,18],[0,1,2,26],[0,1,2,3,4,5,10,9,8,16,17,18],[0,1,2,4,7],[0,1,2,3,6,7,12,8,13,14,4],[0,1,2,3,4]]
const connections=[['1:0','6:1'],['1:1','6:2'],['1:2','6:3'],['1:3','6:5'],['1:7','2:26','3:1'],['0:1','5:1'],['0:2','4:2'],['4:0','5:0'],['4:7','5:4'],['2:0','5:8'],['0:6','4:10']]
function shared(key,value){
 const targets=connections.find(row=>row.includes(key))||[]
 return targets.filter(t=>t!==key).map(t=>[t,Number((value*(key==='3:1'?12:1)/(t==='3:1'?12:1)).toFixed(6))])
}
function calculate(j,x){
 if(j===6)return housing(x)
 if(j===3)return benefits(x)
 const z=simulate(j,x)
 if(j===2&&x[26]){
  const ratio=100*Math.max(...z.data.map(row=>row.at(-2)))/x[26]
  z.rows.push('最大年額／本人年収',ratio.toFixed(1)+'%')
  z.note+=' 年収は現在の本人額面で固定し負担率にのみ使用。'
 }
 if(j===5){
  const low=Math.min(...z.series),at=x[0]+z.series.indexOf(low),first=z.series.findIndex(v=>v< -1e-8)
  z.shortfall=first>=0
  z.verdict=first<0?'90歳まで資金は足ります':'最大'+exact(-low)+'不足します'
  z.actionIndex=3
  const cut=first<0?0:minimum(m=>Math.min(...simulate(5,x.map((v,i)=>i===3?v-m*12:v)).series)>=-1e-8)
  if(first>=0&&cut!==null&&up(cut)*12<=x[3]*10000)z.suggestion=Math.round(x[3]*10000-up(cut)*12)/10000
  z.insight=first<0?'最低残高は'+age(at)+'の'+yen(low)+'です。生活費を月1万円増やした場合も確認しましょう。':age(x[0]+first)+'で初めて赤字です。'+(z.suggestion!=null?'今から毎月の生活費を'+exact(cut)+'減らすと、90歳まで赤字を避けられます。':'生活費の削減だけでは足りません。住居費や退職後の収入を見直しましょう。')
 }
 return z
}
engines[3]=benefits;engines[6]=housing
