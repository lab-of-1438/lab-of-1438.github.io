const yen=x=>Number(x.toFixed(2)).toLocaleString('ja-JP')+'万円'
const age=x=>x+'歳'
const specs=[
[],[],[],
[],
[],
['現在の年齢:30:歳:89:18','現在の資産:500','世帯手取り／年:600','生活費／年（住居・教育別）:300','退職年齢:65:歳:90:18','退職後の手取り／年:210','住居費／月:10','住居費の残り:35:年:80','1人目の現在年齢:4:歳:22','教育費／年（6〜21歳）:60','今年の出産費・休業減収:0','運用年利:2:%:20:-10','子どもの人数:1:人:3:0','2人目の現在年齢:2:歳:22','3人目の現在年齢:0:歳:22']
].map(row=>row.map(s=>{let [label,value,unit='万円',max=1000000,min=0]=s.split(':');return {label,value,unit,max:+max,min:+min,options:value.includes(',')?value.split(','):null}}))
function simulate(j,x){
 let [a,b,c,d,e,f,g,h,i,k,l,r,count=1,second=2,third=0]=x
 const childAges=[i,second,third].slice(0,Math.min(3,Math.max(0,count)))
 let series=[],alt=[],rows=[],note='',legend='',compare='',axis='年後'
 if(j!==5)return engines[j](x)
 {
 if(e<a)throw Error('退職年齢は現在の年齢以上にしてください。')
 let sum=b,base=b,low=b,negative,education=0,housing=0
 series=[b];alt=[b]
 for(let t=0;t<90-a;t++){let ed=childAges.filter(age=>t+age>=6&&t+age<22).length*k,home=t<h?g*12:0,flow=(a+t<e?c:f)-d-ed-home-(t?0:l)
 sum+=Math.max(0,sum)*r/100+flow;base+=flow;series.push(sum);alt.push(base);low=Math.min(low,sum);education+=ed;housing+=home;if(sum<0&&negative==null)negative=t+a+1}
 rows=['90歳の資産',yen(sum),'退職時の資産',yen(series[e-a]),'最低残高',yen(low),'最初の赤字残高',negative?age(negative):'なし','住居費合計',yen(housing),'教育費合計',yen(education),'運用なしの90歳',yen(base)]
 legend='資産';compare='運用なし';axis='歳';note='年初のプラス残高のみ運用し年末に収支を反映。退職年齢から収入を切替。教育費は6〜21歳の子ども1人あたり年額で、人数分を計上（4人目以降は未反映）。教育費なしは0円。物価・給与一定、赤字の利息なし。'
 }
 return {series,alt,rows,note,legend,compare,axis,start:j===5?a:0}
}
