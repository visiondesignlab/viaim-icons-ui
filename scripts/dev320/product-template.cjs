// Static views for the Capture V6 simulation. Text and data come from the
// three native captures. The gallery's SVG set supplies the UI symbols.
const fs=require('node:fs'),path=require('node:path')
const css=fs.readFileSync(path.join(__dirname,'product-template.css'),'utf8')
const symbols=new Map()
function icon(id) {
  if(!symbols.has(id)){
    const file=folder=>path.resolve(__dirname,'../../svg',folder,id+'.svg')
    const svg=fs.readFileSync(fs.existsSync(file('common'))?file('common'):file('business-line'),'utf8')
    symbols.set(id,svg.replaceAll('#343731','currentColor').replaceAll('stroke-width="2"','stroke-width="1.85"'))
  }
  return symbols.get(id)
}

module.exports=function template(page,locale,v) {
  const {width:w,height:h}=v.screen
  const mac=v.id==='macbook',pad=v.deviceId==='ipad-air-13',big=mac||pad
  const side=big&&w>h,short=h<500,narrow=w<500,compact=narrow&&h<700
  const fold=v.layoutId==='duo-inner-landscape',portrait=pad&&!side
  const mode=page.split('.')[1]
  const L=(zh,en,ja)=>({en,ja,'zh-Hans':zh})[locale]
  const title=L('亚太半导体供应链研究会','APAC Semiconductor Supply Chain Review','アジア半導体サプライチェーン検討会')
  const group=L('亚太科技研究组','APAC Tech Research','アジア・テクノロジー調査部')
  const name=L(['林睿','吴诗雅','陈浩','林睿'],['Alex Morgan','Maya Collins','Daniel Reed','Alex Morgan'],['佐藤 健太','田中 美咲','高橋 誠','佐藤 健太'])
  const text=[
    ['我们先从客户的采购节奏看起。这周三家云厂商都上调了 AI 服务器部署计划，但订单能不能转成新增装机，关键还是 HBM 的实际交付。','Let’s start with customer purchasing. All three hyperscalers raised AI server deployment plans this week, but whether orders turn into installed capacity still depends on actual HBM deliveries.','まず顧客の調達ペースから見ていきます。今週、クラウド大手三社が AI サーバーの導入計画を引き上げましたが、実際の納入状況が鍵となります。'],
    ['讨论资料上是二到四月的 HBM 计划和实际。二月计划 100、实际 92，三月 120 对 108，四月 135 对 126。缺口在收窄，但还没有完全追上。','The research materials show HBM plan versus actual for February to April. 100 vs 92, 120 vs 108, then 135 vs 126. The gap is narrowing but not closed.','打ち合わせ資料は2月から4月の HBM の計画と実績です。2月は100に対して92、3月は120対108、4月は135対126。差は縮まっていますが、まだ追いついていません。'],
    ['缺口主要在 12 层堆叠。客户认证比预期晚了大约三周，良率现在在 70% 出头，厂商给的目标是年底到 80%。','Most of the gap is 12-high stacks. Customer qualification landed about three weeks late, yield is just above 70%, and the target is 80% by year-end.','差の大半は12層品です。顧客認定が想定より3週間ほど遅れ、歩留まりは70%強。メーカーは年末に80%を目指しています。'],
    ['那我们四季度的交付假设先按 92% 的计划达成率做基准情形，乐观情形 97%。陈浩你把三家的认证时间线整理到表里。','Then our Q4 base case assumes 92% plan attainment, with 97% as the bull case. Daniel, can you put the three qualification timelines into the model?','では第4四半期は計画達成率92%を基本シナリオ、97%を強気シナリオとします。誠さん、3社の認定スケジュールを表にまとめてください。']
  ]
  const titles=L(['整理半导体研究周报','跟踪封装设备交期','核对 HBM 供需假设'],['Draft the semiconductor weekly report','Track packaging tool lead times','Check HBM supply-demand assumptions'],['半導体ウィークリーを作成','パッケージ装置の納期を追跡','HBM 需給前提を確認'])
  const details=L(['研究结论、来源和后续事项已整理完成。','正在整理专家访谈与设备订单跟踪表。','已对比三家厂商的产能、良率与认证时间线。'],['Findings, sources and follow-ups are organized.','Compiling expert interviews and the tool order tracker.','Compared capacity, yield and qualification timelines for three makers.'],['結論、出典、フォローアップを整理しました。','専門家取材と装置受注表をまとめています。','3社の能力、歩留まり、認定スケジュールを比較しました。'])
  const index=L(0,1,2),target=index===1?2:1
  const events=L(['半导体供应链研究会','台北封装专家电话','投委会材料整理'],['Semiconductor supply chain review','Taipei packaging expert call','IC materials prep'],['半導体サプライチェーン検討会','台北パッケージング専門家との通話','投資委員会資料の整理'])
  const times=['09:30 – 10:10','14:30 – 15:10','17:30 – 18:10']
  const lang=L(['简体中文','英语','日语'],['Chinese','English','Japanese'],['中国語','英語','日本語'])
  const nowLabel=L('现在','Now','今'),taskLabel=L('任务','Tasks','タスク')
  const resting=L('休息中','Resting','休止中')
  const transcript=L('实时转写','Live transcript','文字起こし'),translate=L('实时翻译','Live translation','リアルタイム翻訳')
  const summary=L('实时摘要','Live summary','リアルタイム要約')
  const keyPoint=L('HBM 交付缺口在收窄，四季度基准情形按计划达成率 92% 建模。CoWoS 有效产能约 2.9 万片/月，低于名义 3.5 万片。','The HBM delivery gap is narrowing. The Q4 base case models 92% plan attainment. Effective CoWoS capacity is about 29k wafers per month vs. 35k nameplate.','HBM の出荷ギャップは縮小。第4四半期の基本シナリオは計画達成率 92%。CoWoS の実効能力は月約 2.9 万枚で、公称 3.5 万枚を下回る。')
  const intro=L('对账 HBM 计划与实际交付、CoWoS 认证进展和封测设备验收，更新四季度交付假设。','Reconciled HBM plan vs. actual deliveries, CoWoS qualification and tool acceptance. Updated Q4 delivery assumptions.','HBM の計画と出荷実績、CoWoS 認定、装置検収を突き合わせ、第4四半期の前提を更新。')
  const circle=(id,cls='')=>`<span class="round ${cls}">${icon(id)}</span>`
  const tag=(id,s,cls='')=>`<span class="tag ${cls}">${icon(id)}${s}</span>`
  const heading=(t,actions,leading='sidebar')=>`<header>${side?'':circle(leading)}<h1>${t}</h1>${actions}</header>`
  const meter=`<span class="meter"><i></i></span>`
  const date=L('11月18日 周三','Wed Nov 18','11月18日 水曜日')
  const status=`<div class="status"><div>${mac?'viaim　'+L('文件　编辑　显示　窗口　帮助','File　Edit　View　Window　Help','ファイル　編集　表示　ウインドウ　ヘルプ'):'09:41'+(pad?'　'+date:'')}</div><div>${mac||pad?'':'<i class="signal"></i>'}${icon('wifi')}${meter}${mac?date+'　09:41':''}</div></div>`
  const links=[
    ['home',L('首页','Home','ホーム'),'home'],['file-audio',L('记录','Records','記録'),'recording'],
    ['clipboard-check',taskLabel,'tasks'],['radio',nowLabel,'now'],['binoculars',L('探索','Explore','探索'),'explore']
  ]
  const active=['editor','translation'].includes(mode)?'recording':mode
  const navigation=items=>items.map(([id,t,key])=>tag(id,t,key===active?'active':'')).join('')
  const account=`<div class="account">${circle('user','blue')}<b>${name[0]}</b>${icon('settings')}</div>`
  const rail=side?`<aside>${mac?'<div class="lights"><i></i><i></i><i></i></div>':''}
    <strong class="brand">viaim</strong>
    ${tag('search',L('搜索','Search','検索'),'search')}
    <nav>${navigation(links)}</nav>
    <small>${L('最近记录','Recent','最近の記録')}</small>
    <div class="recent">${events.map(t=>tag('audio-waveform',t)).join('')}</div>
    <div class="bottomUser">${tag('earbuds','viaim Rise　94%')}${account}</div>
  </aside>`:''
  const dock=side?'':`<nav class="dock">${navigation(links.filter((l,i)=>i!==3 && (i!==2||big||active==='tasks')))}${circle('plus','add')}</nav>`
  const wave=bars=>`<div class="wave">${Array.from({length:bars},(_,i)=>{
    const gain=Math.abs(Math.sin(i*.171)*Math.cos(i*.52)*Math.sin(i*2.08))
    return `<i style="height:${Math.round(10+90*gain)}%"></i>`
  }).join('')}</div>`
  const chevron=icon('chevron-right')
  const device=tag('earbuds','viaim Rise','device')
  const agenda=(full)=>events.map((event,i)=>`<div class="event">
    <time>${times[i]}</time><strong>${event}</strong>${full?tag('briefcase',L('工作','Work','仕事')):''}${chevron}
  </div>`).join('')
  function home(){
    const greeting=L('晚上好，林睿','Good evening, Alex Morgan','こんばんは、佐藤さん')
    const shortcuts=[
      ['battery','94%'],['user',L('关','Off','オフ')],['equalizer',L('声音风格','Equalizer','サウンド')],['record',L('录音','Record','録音開始')]
    ]
    const quick=`<div class="quick">${shortcuts.map(([id,t])=>`<div>${circle(id)}<span>${t}</span></div>`).join('')}</div>`
    const notice=`<div class="panel current">
      <h3>${tag('radio',nowLabel)}${wave(26)}</h3>
      <h2>${L('小万正在休息','Vitana is resting','Vitana は休憩中です')}${chevron}</h2>
      <div class="detail">${short||compact?'':'<small>'+L('当前活动','Current activity','現在のアクティビティ')+'</small>'}
      <p>${L('最近一小时暂无倾听内容','No events in the last hour.','過去1時間の出来事はありません。')}</p></div>
    </div>`
    const pending=`<div class="panel pending">
      <h3>${tag('clipboard-check',L('待我确认','Pending my confirmation','確認待ち'))}<span class="count">2</span></h3>
      <div class="detail"><strong>${L('把研究会归档到「半导体产业深度研究」','File the review in “Semiconductor Industry Deep Dive”','検討会を「半導体産業ディープダイブ」に整理')}</strong>
      ${short||compact?'':'<p>'+L('这场会议讨论了 HBM、先进封装和设备验收，建议归入专题，方便后续跟踪。','This meeting covered HBM, advanced packaging and tool acceptance. File it with the research project.','HBM、先端パッケージング、装置検収を議論した会議です。継続的な調査のために整理します。')+'</p>'}</div>
    </div>`
    const focus=`<div class="panel focus"><h3>${tag('message-square',L('今日重点','Today’s focus','今日の注目ポイント'))}${icon('rotate-cw')}</h3>
      <strong>${L('更新半导体研究框架','Update the semiconductor research framework','半導体調査フレームを更新')}</strong>
      ${compact?'':'<p>'+L('核对 HBM 供需与封装产能，列出尚未核实的假设。','Check HBM supply and packaging capacity. List the assumptions that still need verification.','HBM 需給とパッケージ能力を確認し、未検証の前提を整理します。')+'</p>'}
      ${big?tag('file-audio',events[0],'related'):''}</div>`
    const schedule=big?`<div class="panel schedule"><h3>${tag('calendar',L('今日活动','Today’s activity','今日の予定'))}<small>${date}</small></h3>${agenda(false)}</div>`:''
    return `<main class="home">
      <header>${side?'':circle('sidebar')}<h1>${greeting}</h1>${device}${circle('square-pen')}</header>
      <div class="dashboard">${quick}${notice}${pending}${short?'':focus}${schedule}</div>${dock}
    </main>`
  }
  function live(){
    const dual=mode==='translation'
    const stamp=`<span class="timer"><i></i>00:04:06</span>`
    const label=dual?translate:transcript
    const langPair=`<span class="lang">${lang[index]} ${dual?icon('arrow-right')+lang[target]:icon('chevron-down')}</span>`
    const bar=`<div class="subhead">${tag(dual?'languages':'mic',label)}${langPair}
      ${narrow?'':tag('users-round',group,'group')}</div>`
    const turns=text.map((row,i)=>{
      const by=`<div class="by"><span class="who who${i%3}">${name[i]}</span><time>${['00:00','00:46','01:58','03:25'][i]}</time>${i%2?icon('bookmark'):''}</div>`
      return `<section>${by}<div class="utterance"><p>${row[index]}</p>${dual?'<p class="target">'+row[target]+'</p>':''}</div></section>`
    }).join('')
    const notes=`<article class="turns">${turns}</article>`
    const extra=side&&!dual?`<div class="summary">
      <h3>${tag('sparkles',summary)}</h3><div><b>${L('交付进度','Deliveries','納入状況')}</b><p>${keyPoint}</p></div>
      <div><b>${L('认证进展','Qualification','認定状況')}</b><p>${text[2][index]}</p></div>
      <div class="follow">${tag('clipboard-check',taskLabel)}<p>${titles[2]}</p></div>
    </div>`:''
    const tools=`<div class="tools">${tag(dual?'volume':'languages',dual?L('播报','Audio','読み上げ'):translate)}
      ${tag('live',L('实时分享','Live sharing','ライブ共有'))}${tag('text-size',L('调整字号','Text size','文字サイズ'))}</div>`
    const controls=`<div class="recorder">${short||compact?'':tools}
      <div class="buttons">${circle('image-add')}${circle('pause')}<span class="stop"><i></i></span>${circle(dual?'volume':'bookmark')}${circle('chevron-down')}</div>
    </div>`
    return `<main class="live ${dual?'dual':''}">
      ${heading(title,stamp,'pencil')}
      <div class="meeting">${bar}<div class="stream">${notes}${extra}</div></div>
      ${big||fold?wave(Math.round(w/7)):''}${controls}</main>`
  }
  function editor(){
    const chartTitle=L('HBM 计划与实际交付','HBM plan vs. actual','HBM 計画と実績')
    const metrics=L(['计划','实际'],['Plan','Actual'],['計画','実績'])
    const months=L(['2月','3月','4月'],['Feb','Mar','Apr'],['2月','3月','4月'])
    const actual=[92,108,126],plan=[100,120,135]
    const chart=`<div class="chart">
      <h3>${chartTitle}<small>${metrics.map(t=>'<span>'+t+'</span>').join('')}</small></h3>
      <div class="plot">${months.map((m,i)=>`<div class="month"><div class="bars">
        ${[plan[i],actual[i]].map(n=>`<div style="height:${n/1.48}%"><b>${n}</b></div>`).join('')}</div><small>${m}</small></div>`).join('')}
      </div></div>`
    const supply=L('供需与交付关系','Supply and delivery chain','需給と出荷の関係')
    const nodes=L(['AI 服务器计划','HBM 实际交付','CoWoS 有效产能','GPU 出货'],['AI server plans','HBM deliveries','CoWoS capacity','GPU shipments'],['AI サーバー計画','HBM 実績','CoWoS 実効能力','GPU 出荷'])
    const chain=`<div class="chain">${nodes.map(t=>'<span>'+t+'</span>').join(icon('arrow-right'))}</div>`
    const risk=L('缺口集中在 12 层堆叠，客户认证晚约三周。良率 70% 出头，年底目标 80%。','The gap is concentrated in 12-high stacks. Qualification is three weeks late. Yield is just above 70%, with an 80% year-end target.','ギャップは 12 層品に集中し、顧客認定は約 3 週間遅延。歩留まりは 70% 強、年末目標は 80%。')
    const overview=`<div class="overview"><h2>${title}</h2>${short||compact?'':'<p class="intro">'+intro+'</p>'}
      <p><b>${L('结论　','Takeaway　','結論　')}</b>${keyPoint}</p></div>`
    const flow=`<div class="flow"><h3>${supply}</h3>${big||fold?chain:''}<p>${risk}</p></div>`
    const icons=['undo','redo','heading','bold','italic','underline','list','list-ordered','image-add','table','link-2']
    const actions=`<span class="format">${icons.slice(0,narrow?7:11).map(icon).join('')}</span>`
    return `<main class="editor"><header>${circle('x')}${actions}${circle('check','confirm')}</header>
      <article class="paper">${overview}${chart}${short||compact?'':flow}</article></main>`
  }
  function tasks(){
    const state=i=>i===1?L('执行中','Running','実行中'):L('已完成','Completed','完了')
    const taskDate=i=>'2026/11/'+[18,18,17][i]+'　'+['07:30','02:30','21:30'][i]
    const cards=titles.map((t,i)=>`<section class="task ${i===1?'running':''}">
      <div class="author">${tag('clipboard-list','Codex')}<small>${state(i)}</small></div>
      <div class="taskText"><h3>${t}${chevron}</h3><p>${short?'<small>'+L('任务摘要','Task summary','タスクの要約')+'</small>':''}${details[i]}</p>${tag('clock',taskDate(i),'created')}</div>
    </section>`).join('')
    const detail=side?`<section class="taskInfo">
      ${tag('clipboard-check',L('任务详情','Task details','タスク詳細'))}
      <h2>${titles[1]}</h2>
      <div class="meta">${tag('clock',taskDate(1))}${tag('sync',state(1))}</div>
      <div><small>${L('任务摘要','Task summary','タスクの要約')}</small><p>${details[1]}</p></div>
      <div><small>${L('关联记录','Related record','関連する記録')}</small><div class="reference">${tag('file-audio',title)}<p>${intro}</p></div></div>
      <div class="sourceNote">${tag('bookmark','01:58　'+name[2])}<p>${text[2][index]}</p></div>
    </section>`:''
    const filters=(big||fold)?`<div class="filters"><span>${L('全部','All','すべて')}　3</span>
      <span>${state(1)}　1</span><span>${state(0)}　2</span>${icon('filter')}</div>`:''
    return `<main class="tasks">${heading(taskLabel,circle('more-horizontal'))}
      <div class="tasksBody"><div class="taskList">${filters}${cards}</div>${detail}</div>${dock}</main>`
  }
  function now(){
    const days=[13,14,15,16,17,18].map((d,i)=>`<span><small>${L('五六日一二三'[i],['Fri','Sat','Sun','Mon','Tue','Wed'][i],'金土日月火水'[i])}</small>${d}</span>`).join('')
    const month=L('2026 年 11 月','November 2026','2026 年 11 月')
    const end=L('11月18日 20:19 结束倾听','Listening ended Nov 18, 10:16 PM','11月18日 23:07 に聞き取りを終了')
    const state=`<div class="rest">${tag('circle-pause',resting)}<small>${end}</small>${narrow?'':wave(36)}</div>`
    const listen=`<div class="listen">${device}${short||narrow?'':meter}${tag('audio-waveform',L('开始倾听','Start listening','聞き取りを開始'),'start')}</div>`
    const calendar=`<div class="dates"><h3>${month}${icon('chevron-down')}</h3><div class="days">${days}</div></div>`
    return `<main class="now">${heading(nowLabel,circle('settings'),'chevron-left')}
      <div class="timeline">${state}${calendar}<div class="agenda">${agenda(!short&&!narrow)}</div>${listen}</div></main>`
  }
  const content={home,recording:live,translation:live,editor,tasks,now}[mode]()
  const classes=[v.layoutId,side&&'wide',big&&'large',portrait&&'tall',short&&'short',compact&&'compact',narrow&&'narrow',fold&&'fold'].filter(Boolean).join(' ')
  return `<!doctype html><html lang="${locale}"><meta charset="utf-8"><style>${css}</style>
    <body class="${classes}">${status}<div class="app">${rail}${content}</div>
    <footer>${mac?'':'<i></i>'}<span>SIMULATED · 模拟布局</span></footer></body></html>`
}
