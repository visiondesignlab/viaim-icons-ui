// Original viaim geometry. The build injects the installed Kubai authoring kit.
export function businessOutlines({line, shell}) {
  const main = (d,n) => shell(d,{n,role:'primary'});
  const contour = (d,n) => line(d,{n,role:'primary'});
  const accent = (d,n,on) => line(d,{n,role:'secondary',...(on?{on}:{})});
  const write = (...on) => ({t:'draw',on});
  const pulse = (...on) => ({t:'variable',on});
  function icon(label,key,plan,share,fx,draw) {
    return {label,key,plan,weights:{primary:share,secondary:1-share},fx,draw};
  }
  return {
    'flash-record':icon('耳机闪录','square','侧视耳机配圆唇硅胶帽，双段声纹表示拾音。',.78,pulse('near','far'),g=>[
      main('M9 3C11.8 3 13 5 13 8V19C13 20.4 12.5 21 11 21C10 21 9 20.4 9 19V12A3.74 3.74 0 1 1 5.8 5.55C6.49 3.94 7.63 3 9 3Z','bud'),
      contour('M5.8 5.55C6.61 7.62 7.72 9.94 9 12','tip-lip'),
      accent(g.seg(17,8,17,12),'near'),accent(g.seg(21,6,21,14),'far')]),
    'field-record':icon('现场录音','portrait','无格栅的话筒胶囊在 U 形支架中拾音。',.48,{t:'keys',on:['capsule'],y:[.7,0]},g=>[
      main(g.box(8,1,8,14,4),'capsule'),
      accent('M4 10C4 15 7.2 18 12 18C16.8 18 20 15 20 10','cup'),
      accent(g.seg(12,18,12,23-g.h),'stem'),accent(g.span(7,23-g.h,17,23-g.h),'foot')]),
    'call-record':icon('通话录音','square','弯听筒旁的两段电平区分通话与录音设备。',.78,write('levels'),g=>[
      main('M5 3H7L10 7.5L7.5 10C9 13.1 10.9 15 14 16.5L16.5 14L21 17V19C21 20.5 19.6 21.4 18 21C10 19.6 4.4 14 3 6C2.7 4.4 3.5 3 5 3Z','receiver'),
      accent('M16 6V9M20 3V11','levels')]),
    'device-case':icon('耳机与充电盒','landscape','胶囊形充电盒有开合缝和短状态灯。',.75,write('indicator'),g=>[
      main(g.box(1,3,22,18,5.5),'case'),
      {...accent(g.seg(1+g.h,10,23-g.h,10),'hinge','case'),ends:'out'},
      accent(g.span(9,15,15,15),'indicator','case')]),
    'live-transcript':icon('实时转写','landscape','字幕屏内一条完整文字和一条持续写入的短文字。',.76,write('caption','typing'),g=>[
      main(g.box(1,3,22,18,3.5),'screen'),
      accent(g.span(5.5,10,18.5,10),'caption','screen'),
      accent(g.span(5.5,15,14,15),'typing','screen')]),
    'face-translate':icon('面对面翻译','square','文与 A 分占对角，保留交叉撇捺和字母横杠。',.54,write('a','bar'),g=>[
      contour('M7 3V5M3 6H13M11 6Q10 12.2 3 16M5 9Q7 12.3 10 14','wen'),
      accent('M11.5 21L16.5 9L21 21','a'),accent(g.seg(13.3,17,19.5,17),'bar')]),
    'speaker-identify':{...icon('说话人区分','square','一位发言者的头像和肩线配两段语音电平。',.78,pulse('near','far'),g=>[
      main(g.ring(10,5,4),'head'),
      contour('M3 20V18.5C3 15.7 6 14 10 14C13 14 16 15.7 16 18.5V20Z','shoulders'),
      accent(g.seg(17,7,17,11),'near'),accent(g.seg(21,5,21,13),'far')]),nudge:[0,-1]},
    'meeting-summary':icon('会议摘要','portrait','带折角的纵向文稿，保留两行提炼出的要点。',.78,write('row','short'),g=>[
      main(`M6 ${1+g.h}H14L20 8V20Q20 ${23-g.h} 18 ${23-g.h}H6Q4 ${23-g.h} 4 20V4Q4 ${1+g.h} 6 ${1+g.h}Z`,'page'),
      contour(`M14 ${1+g.h}V8H20`,'fold'),
      accent(g.span(8,12,16,12),'row','page'),accent(g.span(8,17,14,17),'short','page')]),
    'action-items':icon('会议待办','portrait','夹板和纸面中央的大勾表达确认行动项。',.82,write('check'),g=>[
      contour(`M${7+g.h} 5H6Q4 5 4 7V20Q4 ${23-g.h} 6 ${23-g.h}H18Q20 ${23-g.h} 20 20V7Q20 5 18 5H${17-g.h}`,'board'),
      main(g.box(7,1,10,7,2),'clip'),accent('M8 14L11 17L16 11.5','check')]),
    'time-marker':icon('录音标记','square','旗杆落在时间轴上，旗布单独展开。',.45,{t:'keys',on:['flag'],gx:[.75,1],o:[8,4]},g=>[
      contour('M3 21H21M8 21V3','timeline'),
      accent('M8 3H21L18 7L21 11H8','flag')]),
    'mind-map':icon('思维导图','landscape','主节点沿单一树干连接上下两个子节点。',.70,write('branch'),g=>[
      main(g.box(1,8,9,8,2),'root'),main(g.box(16,3,7,7,2),'top'),main(g.box(16,14,7,7,2),'bottom'),
      accent('M'+(10-g.h)+' 12H12M12 6H'+(16+g.h)+'M12 6V18H'+(16+g.h),'branch')]),
    'record-space':{...icon('记录空间','landscape','纸张进入有中央凹口的收纳托盘。',.68,{t:'keys',on:['sheet'],y:[-1,0]},g=>[
      main(`M${1+g.h} 12H7L9.5 15H14.5L17 12H${23-g.h}V17Q${23-g.h} 19 20 19H4Q${1+g.h} 19 ${1+g.h} 17Z`,'tray'),
      accent('M4 8V5Q4 3 6 3H18Q20 3 20 5V8M9 7H15','sheet')]),nudge:[0,-1]}
  };
}
