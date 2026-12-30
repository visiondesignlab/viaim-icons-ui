// Geometry lives in Kubai's layered coordinate system, centred at (15.5, 12.5).
const edge = 'class="ol" data-t="stroke:#5393FF"';
const deepInk = 'data-t="stroke:#2F6FE0"';
const whiteInk = 'stroke="#fff" data-w="stroke"';
function plate(d, fill) {
  return '<path d="' + d + '" fill="' + fill + '"/><path d="' + d + '" ' + edge + ' stroke-linejoin="round"/>';
}
function mark(d, ink = deepInk, width = 1.7, name = '') {
  return '<path d="' + d + '" ' + ink + ' fill="none" stroke-width="' + width +
    '" stroke-linecap="round" stroke-linejoin="round" data-n="' + name + '"/>';
}
const group = (name, body) => '<g data-n="' + name + '">' + body + '</g>';
const move = (el, x, y) => at(el, {transform: 'translate(' + f(x) + ' ' + f(y) + ')'});
function business(id, zh, category, use, motion, svg, draw) {
  return {id, name: zh, category, use, motion, svg, draw, target: hover => ({progress: Number(hover)})};
}
// The approved line cap at 1.25×, anchored to the layered stem at (13, 12).
const flashCapSeam = 'C10.0125 6.525 11.4 9.425 13 12';
const BUSINESS = [
  business('flash-record', '耳机闪录', '声音采集', '从耳机侧键快速发起录音。', '侧键按下，声纹升起。', u =>
    plate('M10 2Q9.4 2.6 9 3.9375'+flashCapSeam+'V21Q13 24 16 24Q19 24 19 21V8Q19 3 15 2Z', u.loS, u, true) +
    plate('M13 12A4.675 4.675 0 1 1 9 3.9375'+flashCapSeam+'Z', u.upS, u) +
    group('key', mark('M16 14V17', whiteInk, 2.2)) +
    mark('M22.5 9V13M26 7V15', deepInk, 1.8, 'wave'),
    (p,e) => {move(e.key,.7*p.progress,0); at(e.wave,{d:'M22.5 '+f(9-2*p.progress)+'V'+f(13+2*p.progress)+'M26 '+f(7+2*p.progress)+'V'+f(15-2*p.progress)});}),
  business('field-record', '现场录音', '声音采集', '面对面交谈或线下会议的收音入口。','话筒电平逐格上升。', u =>
    plate(rr(10,1,11,16,5.5),u.loS,u,true) +
    mark('M13 6H18M13 9.5H16',whiteInk,1.6,'meter') +
    plate('M6.4 12Q7.9 12 8 13.5Q8.5 19 15.5 19Q22.5 19 23 13.5Q23.2 12 24.6 12Q26 12 25.7 14Q24.8 20.9 17 22V23.8H14V22Q6 21 5.3 14Q5 12 6.4 12Z',u.upS,u),
    (p,e)=>at(e.meter,{d:'M13 6H'+f(18-2*p.progress)+'M13 9.5H'+f(16+2*p.progress)})),
  business('call-record', '通话录音', '声音采集', '保存通话中的双方声音。','听筒上方的通话电平变化。', u =>
    plate('M6.2 2Q7.5 1 9 2.3L12 6.4Q13 7.9 11.7 9.1L9.8 11Q11.6 15.7 17.1 18L19.4 15.4Q20.1 14.7 21.4 15.1L25.6 17.6Q27.5 18.9 26.1 21L24 23Q22.4 24.7 19 23.8Q7.5 20.7 4.4 9.6Q3 5.1 6.2 2Z',u.upS,u,true) +
    mark('M18 6V9M21.5 3V11M25 5V9',deepInk,2,'meter'),
    (p,e)=>at(e.meter,{d:'M18 '+f(6-2*p.progress)+'V'+f(9+2*p.progress)+'M21.5 '+f(3+2*p.progress)+'V'+f(11-2*p.progress)+'M25 '+f(5-2*p.progress)+'V'+f(9+2*p.progress)})),
  business('device-case','耳机与充电盒','设备管理','查看已连接耳机与充电盒状态。','盒盖抬起，露出左右耳机。',u=>
    plate(rr(4,7,23,15,5),u.loS,u,true) +
    plate(rr(7.3,7.2,6.5,8,3),u.upS,u) + plate(rr(17.2,7.2,6.5,8,3),u.upS,u) +
    plate('M4 12H27V17Q27 22 22 22H9Q4 22 4 17Z',u.upS,u) +
    group('lid',plate('M4 12V9Q4 4 9 4H22Q27 4 27 9V12Z',u.loS,u)) +
    mark('M14 17H17',deepInk,1.7),
    (p,e)=>move(e.lid,0,-4.4*p.progress)),
  business('live-transcript','实时转写','理解对话','边录音边查看逐行生成的转写。','光标随新文字向前移动。',u=>
    plate(rr(4,3.3,23,18.4,3),u.loS,u,true) +
    plate(rr(5.8,9.2,19.4,11,2),u.upS,u) +
    mark('M8.8 6.4H12',whiteInk,1.6) + mark('M9.4 13H20M9.4 16.7H14',deepInk,1.5,'type') +
    mark('M17 15.1V18.2',deepInk,1.5,'cursor'),
    (p,e)=>{at(e.type,{d:'M9.4 13H20M9.4 16.7H'+f(14+4.3*p.progress)});move(e.cursor,4.3*p.progress,0);}),
  business('face-translate','面对面翻译','理解对话','两位交谈者交替查看译文。','两张对话卡向各自的说话人展开。',u=>
    group('left',plate('M5 2.5H18Q20 2.5 20 4.5V12Q20 14 18 14H9L5.5 17V14H5Q3.3 14 3.3 12V4.5Q3.3 2.5 5 2.5Z',u.loS,u,true)+mark('M7.3 10.4L9.7 5.8L12 10.4M8.3 8.8H11.1',whiteInk,1.45)) +
    group('right',plate('M14.3 10H25.4Q27.4 10 27.4 12V19Q27.4 21 25.4 21H24.5V24L20.5 21H14.3Q12.3 21 12.3 19V12Q12.3 10 14.3 10Z',u.upS,u)+mark('M16.4 14H23M19.7 12.7V14M21.5 14Q20.5 17 17.3 18.6M18.2 15.3Q19.8 17.7 22.5 18.5',deepInk,1.3)),
    (p,e)=>{move(e.left,-.8*p.progress,-.7*p.progress);move(e.right,.8*p.progress,.7*p.progress);}),
  business('speaker-identify','说话人区分','理解对话','在转写中区分不同发言者。','发言电平从左侧切换到右侧。',u=>
    plate('M4 19Q4 12 10 12Q16 12 16 19V20H4Z',u.loS,u,true)+plate(circ(10,7.8,3.7),u.loS,u) +
    plate('M15 21Q15 15 21 15Q27 15 27 21V22H15Z',u.upS,u)+plate(circ(21,11,3.6),u.upS,u) +
    mark('M16 5V3M19.5 4V1.5',deepInk,1.7,'signal'),
    (p,e)=>move(e.signal,3.6*p.progress,.5*p.progress)),
  business('meeting-summary','会议摘要','整理与行动','在记录详情中查看会议结论与要点。','摘要卡从后面的逐字稿中抽出。',u=>
    plate(rr(7,1.7,16.7,20,2.4),u.loS,u,true)+mark('M10.5 5.1H20',whiteInk,1.6)+
    group('summary',plate(rr(5.5,8,20,15.5,2.3),u.upS,u)+mark('M9 12.2H15.5M9 16H21M9 19.2H17.5',deepInk,1.6)),
    (p,e)=>move(e.summary,0,-3*p.progress)),
  business('action-items','会议待办','整理与行动','从会议记录中查看行动项与完成情况。','清单上的勾随确认动作写入。',u=>
    plate(rr(6.3,3.1,18.4,20.6,2.6),u.loS,u,true)+plate(rr(8.4,6.3,14.2,15,1.5),u.upS,u)+plate(rr(11,1.2,9,5.5,1.7),u.upS,u)+
    mark('M11 11.9L12.3 13.2L14.6 10.4',deepInk,1.5,'tick')+mark('M17.4 12H19.6M11.2 17H19.6',deepInk,1.6),
    (p,e)=>{at(e.tick,{'pathLength':1,'stroke-dasharray':'1 1','stroke-dashoffset':f(.4*(1-p.progress))});}),
  business('time-marker','录音标记','声音采集','在当前录音时间点插入标记以便回听。','定位旗移动至下一个时间点。',u=>
    plate(rr(4,13,23,8,2.8),u.loS,u,true)+mark('M7.8 17H23.2',whiteInk,1.6)+
    group('flag',plate('M9 2.5H21L18.2 6L21 9.5H11.5V18H9Z',u.upS,u)),
    (p,e)=>move(e.flag,4*p.progress,0)),
  business('mind-map','思维导图','整理与行动','查看由记录内容整理出的分支结构。','右侧分支向外展开。',u=>
    mark('M10 12.5H15V6H20M15 12.5V19H20',deepInk,1.9,'tree')+
    plate(rr(3.5,8.8,9.8,7.4,2),u.loS,u,true)+group('nodes',plate(rr(18,2.6,8.5,6.4,1.6),u.upS,u)+plate(rr(18,16,8.5,6.4,1.6),u.upS,u)),
    (p,e)=>{move(e.nodes,1.3*p.progress,0);at(e.tree,{d:'M10 12.5H15V6H'+f(20+1.3*p.progress)+'M15 12.5V19H'+f(20+1.3*p.progress)});}),
  business('record-space','记录空间','整理与行动','集中查看录音文件与整理结果。','文件卡从收纳盒里抬起。',u=>
    plate(rr(4,6,23,15.5,2.6),u.loS,u,true)+
    group('sheet',plate(rr(8,3.7,15,14.5,1.8),u.upS,u)+mark('M11.8 7.4H19.4',deepInk,1.5))+
    plate('M4 12.5Q4 11 5.8 11H10.4L12.4 14H18.6L20.6 11H25.2Q27 11 27 12.5V20Q27 22.5 24.5 22.5H6.5Q4 22.5 4 20Z',u.upS,u),
    (p,e)=>move(e.sheet,0,-2.7*p.progress))
];
