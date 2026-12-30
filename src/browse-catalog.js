// Each glyph has one home in the gallery. A collection can bring glyphs
// from several categories together in the order of a product workflow.
function buildBrowseCatalog(icons) {
  const available = new Set(icons.map(icon => icon.id));
  const categories = [];
  const keywords = {};

  function category(id, name, icon, entries) {
    const ids = Object.keys(entries).filter(key => available.has(key));
    if (!ids.length) return;
    categories.push({id, name, icon, ids});
    for (const key of ids) keywords[key] = entries[key];
  }

  category('business', 'viaim 业务', 'flash-record', {
    'flash-record': '耳机闪录 闪录耳机 耳机录音 录音耳机 一键录音 快速录音 耳机侧键 闪记 quick record instant recording earbud recorder',
    'field-record': '现场录音 实时录音 录音机 会议录音 线下录音 环境收音 面谈 采访 voice memo meeting recorder ambient interview',
    'call-record': '通话录音 电话录音 双方声音 来电 拨号 phone call recording conversation',
    'time-marker': '录音标记 插入标记 打点 时间戳 重点 回听 bookmark timestamp flag marker',
    'live-transcript': '实时转写 实时字幕 语音转文本 录音转文字 语音转文字 音频转文字 听写 字幕 速记 转录 transcription speech to text captions stt asr',
    'speaker-identify': '发言人识别 说话人区分 区分说话人 说话人分离 人声 声纹识别 参会者 speaker identification diarization voiceprint',
    'face-translate': '面对面翻译 双向翻译 实时翻译 对话翻译 语音翻译 口译 同传 face to face translation interpreter bilingual',
    'speech-rate': '翻译播报速度 语音速度 朗读速度 语速 倍速 合成语音 speech speed read aloud tts',
    'meeting-summary': '会议纪要 会议记录 AI总结 AI摘要 AI纪要 会议摘要 录音摘要 智能总结 会议总结 要点 ai summary minutes recap highlights',
    'action-items': '行动项 会议待办 智能待办 任务清单 跟进事项 ai todo to do tasks follow up checklist',
    'mind-map': '思维导图 脑图 关系图 知识结构 树状图 分支 mindmap diagram tree brainstorm outline',
    'record-space': '录音空间 记录空间 资料空间 项目 文件库 工作区 records library workspace project recordings',
    assistant: '智能助手 AI助手 语音助手 人工智能 智能体 问答 机器人 vitana ai agent chatbot copilot',
    'git-branch': '对话分支 继续处理 继续对话 分叉 节点 流程图 continue conversation fork branch workflow',
    'device-case': '耳机与充电盒 充电仓 耳机仓 耳机盒 设备管理 查找设备 charging case earbuds dock',
    'earbud-left': '左耳机 左侧耳塞 左耳 单只耳机 left earphone earbud',
    'earbud-right': '右耳机 右侧耳塞 右耳 单只耳机 right earphone earbud',
    'channel-left': '左声道 左耳闪录 单声道 左侧录音 left audio channel mono',
    'channel-right': '右声道 右耳闪录 单声道 右侧录音 right audio channel mono',
    'channel-pair': '录音双声道 全部声道 左右声道 双耳录音 dual audio channels both'
  });

  category('actions', '常用操作', 'search', {
    search: '搜索 查找 检索 放大镜 查询 find lookup magnifier query',
    filter: '筛选 过滤 漏斗 过滤器 funnel refine filters',
    plus: '加号 新增 新建 添加 增加 add new create increase',
    minus: '减号 移除 减少 删除 subtract remove decrease',
    check: '确认 对勾 完成 通过 勾选 确定 ok tick done confirm success',
    x: '关闭 叉号 取消 清除 退出 close cross cancel dismiss clear',
    'plus-square': '方框加号 新建 添加 新增 create new add square',
    'circle-plus': '圆形加号 添加 新增 放入 add create plus circle',
    'circle-minus': '圆形减号 移除 删除 减去 remove subtract minus circle',
    'circle-x': '圆形关闭 取消 清空 清除 删除 clear cancel close dismiss cross',
    'more-horizontal': '更多操作 更多选项 省略号 三点 菜单 ellipsis dots overflow options',
    'circle-ellipsis': '更多 圆形三点 菜单 省略号 more menu dots options',
    copy: '复制 拷贝 副本 复制正文 duplicate clone clipboard',
    share: '分享 共享 转发 邀请 share forward invite',
    link: '链接 复制链接 网页地址 超链接 链条 url hyperlink chain copy link',
    'link-2': '链接 关联 连接 链条 绑定 url hyperlink chain connect bind',
    unlink: '取消链接 断开连接 解绑 断开设备 disconnect remove link unbind',
    bookmark: '书签 收藏 保存 稍后阅读 favorite save read later',
    star: '星标 收藏 五角星 评分 重点 favorites rating starred',
    heart: '喜欢 爱心 关注 收藏 点赞 love like favorite',
    pin: '置顶 固定 图钉 钉住 sticky pushpin pinned',
    tag: '标签 标记 分类 价格签 label category hashtag',
    trash: '删除 移入回收站 垃圾桶 清理 delete bin remove recycle'
  });

  category('arrows', '箭头与方向', 'arrow-up-right', {
    'arrow-left': '向左 返回 上一步 后退 back previous return left arrow',
    'arrow-right': '向右 前进 下一步 继续 forward next continue right arrow',
    'arrow-up': '向上 上移 顶部 move up top upward',
    'arrow-down': '向下 下移 底部 move down bottom downward',
    'arrow-up-left': '左上 西北 斜箭头 返回上级 northwest diagonal up left',
    'arrow-up-right': '右上 东北 跳转 外链 northeast diagonal external up right',
    'arrow-left-right': '左右互换 切换 交换 双向 swap switch horizontal exchange',
    'arrow-up-down': '排序 上下互换 升降序 双向 sort order swap vertical',
    'arrow-down-to-line': '移到底部 滚动到底 跳到末尾 bottom scroll to end',
    'circle-arrow-down': '圆形向下箭头 下移 下降 下载 arrow down circle download',
    'square-arrow-up-right': '外部链接 跳转 跳出 新窗口打开 open in new external link',
    'chevron-left': '左折角 返回 上一页 后退 previous back caret left',
    'chevron-right': '右折角 进入详情 下一页 前往 next forward details caret right',
    'chevron-up': '上折角 收起 折叠 向上 collapse caret up',
    'chevron-down': '下折角 展开 下拉 向下 dropdown expand caret down',
    'chevrons-up-down': '上下折角 下拉选择 切换 排序 select dropdown sort switch'
  });

  category('interface', '界面与布局', 'layout-template', {
    home: '首页 主页 起始页 房子 main dashboard house',
    menu: '菜单 三横线 导航栏 目录 hamburger navigation drawer',
    sidebar: '侧边栏 侧栏 抽屉 分栏 side panel drawer navigation',
    'panel-top': '顶部面板 顶栏 页头 工具栏 header toolbar top bar',
    'layout-grid': '宫格 网格 图标视图 四宫格 grid gallery tiles',
    'layout-template': '版式模板 布局 模板 栅格 layout template dashboard',
    'columns-2': '两栏 双列 分栏 分屏 左右布局 split columns two',
    rows: '分行 横排 上下布局 行视图 split rows horizontal',
    table: '表格 数据表 电子表格 表单 grid sheet spreadsheet',
    layers: '图层 层级 堆叠 任务列表 stack layer hierarchy',
    'grip-vertical': '拖动手柄 拖拽 排序 拖动 六点 drag handle reorder grip',
    expand: '展开 扩展 放大 撑开 enlarge full size open',
    shrink: '收起 缩小 还原 退出全屏 collapse minimize exit fullscreen',
    maximize: '全屏 最大化 扩大视图 fullscreen full screen fit',
    'fold-vertical': '上下折叠 纵向收起 合拢 collapse compress vertical',
    'unfold-vertical': '上下展开 纵向展开 撑开 expand stretch vertical',
    toggle: '切换 开关 启用 控制项 switch on off control',
    sliders: '调节 滑杆 滑块 参数 偏好 调整 adjust controls preferences tune',
    settings: '设置 配置 偏好 齿轮 gear preferences config options',
    'sun-moon': '日夜 昼夜 浅色 深色 主题 外观 light dark theme appearance mode',
    'moon-star': '星月 夜间 睡眠 勿扰 深色模式 night dark sleep do not disturb'
  });

  category('files', '文件与存储', 'folder', {
    folder: '文件夹 目录 资料夹 路径 directory collection',
    folders: '多个文件夹 目录集合 分类 directories collections',
    'folder-bookmark': '收藏文件夹 保存目录 书签 favorites saved folder',
    archive: '归档 存档 收纳 历史资料 文件箱 storage box archived',
    file: '文件 空白文档 页面 纸张 blank document page',
    'file-text': '文本文件 文档 文字 稿件 正文 text document article',
    files: '多个文件 批量文档 多页 documents batch pages',
    'file-audio': '音频文件 录音文件 声音 音轨 voice sound audio recording',
    'file-image': '图片文件 图像 照片 相片 image photo picture',
    'file-spreadsheet': '表格文件 电子表格 工作表 spreadsheet table workbook',
    'file-type': '字体文件 字库 字型 字体 font typography typeface',
    'file-search': '搜索文件 查找文件 文档检索 find document file search',
    save: '保存 存储 另存为 软盘 floppy disk save as',
    'file-output': '导出文件 输出文档 分享文件 export document output',
    'file-up': '上传文件 提交文档 文件导入 upload document import',
    download: '下载 存到本地 离线 保存文件 save locally offline get',
    upload: '上传 提交 导入 发送文件 import submit upload',
    export: '导出 输出 分享 打开外部 share export open external',
    cloud: '云端 云存储 云空间 云盘 cloud storage drive',
    'cloud-download': '云端下载 从云端恢复 拉取 云盘下载 restore fetch cloud download',
    'cloud-upload': '上传云端 云备份 云同步 云盘上传 backup sync cloud upload',
    'hard-drive': '硬盘 磁盘 本地存储 存储空间 disk ssd hdd storage',
    database: '数据库 数据存储 数据表 database data sql',
    server: '服务器 主机 服务端 后端 host backend server'
  });

  category('formats', '文件格式', 'format-pdf', {
    'format-document': '文档文件 通用文档 文本格式 doc document',
    'format-word': '文字文档 办公文档 docx doc word',
    'format-excel': '电子表格 工作簿 电子表单 xls xlsx excel spreadsheet',
    'format-ppt': '幻灯片 演示文稿 演示文件 slides pptx presentation',
    'format-pdf': '便携文档 电子文档 pdf document',
    'format-txt': '纯文本 文本文件 text plain text txt',
    'format-md': '标记文本 轻量标记文档 markdown md',
    'format-csv': '逗号分隔值 数据表 电子表格 csv spreadsheet data',
    'format-photo': '图片 照片 图像 相片 image photo jpg jpeg png',
    'format-mp3': '音频 音乐 录音文件 mp3 audio music',
    'format-m4a': '音频 录音文件 m4a audio recording',
    'format-wav': '波形音频 无损音频 录音文件 wav wave audio pcm',
    'format-flac': '无损音频 音频文件 flac lossless audio',
    'format-aac': '音频文件 高级音频编码 aac audio',
    'format-wma': '音频文件 媒体文件 wma audio',
    'export-format-docx': '导出文档 保存文字文档 export word docx',
    'export-format-pdf': '导出文档 保存电子文档 export pdf',
    'export-format-markdown': '导出标记文本 导出笔记 export markdown md',
    'export-format-txt': '导出纯文本 保存文字 export plain text txt',
    'export-format-jpeg': '导出图片 保存图片 导出照片 export image photo jpeg jpg'
  });

  category('editor', '编辑与排版', 'pencil', {
    pencil: '编辑 修改 重命名 铅笔 写入 rename edit modify write',
    'square-pen': '编写 撰写 新建笔记 写作 编辑 compose draft edit write',
    eraser: '橡皮擦 擦除 清除格式 清空 erase clear format',
    undo: '撤销 后退 上一步 回退 revert undo back',
    redo: '重做 恢复 前进 下一步 repeat redo forward',
    replace: '替换 查找替换 交换 变更 find and replace change swap',
    merge: '合并 汇合 拼接 整合 combine join merge',
    'clipboard-copy': '复制到剪贴板 粘贴 复制内容 copy paste clipboard',
    type: '字体 文字 文本 字形 font text typeface',
    'text-size': '字号 字体大小 文字大小 缩放 font size typography',
    'a-arrow-up': '增大字号 放大文字 增大字体 larger text increase font size',
    'a-arrow-down': '减小字号 缩小文字 减小字体 smaller text decrease font size',
    bold: '加粗 粗体 字重 强调 strong bold weight',
    italic: '斜体 倾斜 文字样式 emphasis italic oblique',
    underline: '下划线 底线 文字装饰 underline underscore',
    strikethrough: '删除线 划掉 文字装饰 strike through strikeout',
    heading: '标题 标题样式 大标题 heading title header',
    'heading-1': '一级标题 大标题 主标题 title heading 1 h1',
    'heading-2': '二级标题 副标题 子标题 subtitle heading 2 h2',
    'heading-3': '三级标题 小标题 heading 3 h3',
    'heading-4': '四级标题 小标题 heading 4 h4',
    'align-left': '左对齐 段落对齐 文本对齐 left align paragraph',
    indent: '增加缩进 右缩进 降级 indent increase tab',
    outdent: '减少缩进 左缩进 提级 outdent decrease indent',
    pilcrow: '段落标记 换行 格式符号 paragraph mark return',
    quote: '引用 引号 摘录 引用块 quotation blockquote excerpt',
    list: '列表 无序列表 项目符号 清单 bullet list unordered',
    'list-ordered': '编号列表 有序列表 数字序号 numbered list ordered',
    code: '代码 代码块 编程 源码 source code snippet programming'
  });

  category('media', '音频与播放', 'play', {
    mic: '麦克风 话筒 语音输入 录音 收音 拾音 语音 microphone audio input record',
    record: '录制 录音 录音机 开始录音 录音键 recorder recording capture',
    'audio-waveform': '声波 波形 音频波形 声纹 音量 waveform voice wave sound',
    equalizer: '均衡器 音效 调音 频段 音量 audio eq mixer levels',
    volume: '音量 声音 扬声器 喇叭 外放 sound loudspeaker speaker audio',
    play: '播放 开始 继续播放 三角 按钮 start resume player',
    pause: '暂停 暂停播放 暂停录音 hold suspend playback',
    stop: '停止 结束 终止 停止录音 end finish recording',
    'circle-pause': '圆形暂停 暂停按钮 pause circle player',
    'circle-stop': '圆形停止 停止按钮 stop circle player',
    rewind: '快退 倒退 回听 后退 seek backward replay rewind',
    'skip-back': '上一首 上一段 上一个 跳回 previous track skip backward',
    'skip-forward': '下一首 下一段 下一个 跳过 next track skip forward',
    'playback-speed': '播放速度 倍速 加速 变速 播放速率 playback rate speed',
    playlist: '播放列表 播放队列 歌单 queue playlist tracks',
    music: '音乐 乐曲 歌曲 双音符 song notes tune',
    'music-2': '单音符 音乐 音调 melody music note',
    disc: '光盘 唱片 黑胶 专辑 cd vinyl album',
    radio: '收音机 电台 广播 音频广播 broadcast fm station',
    live: '直播 实时 广播 直播间 broadcast live stream',
    'picture-in-picture': '画中画 悬浮播放 小窗 视频播放器 pip floating video'
  });

  category('devices', '设备与连接', 'headphones', {
    earbuds: '无线耳机 真无线 入耳式 蓝牙耳机 双耳 耳塞 earphone buds tws wireless',
    headphones: '头戴式耳机 耳罩 音频设备 headset headphones audio',
    headset: '客服耳麦 客服 技术支持 耳机 麦克风 support help desk call center',
    bluetooth: '蓝牙 无线连接 蓝牙配对 bt ble pairing wireless',
    wifi: '无线网络 无线局域网 上网 信号 wi-fi wlan network',
    antenna: '天线 无线连接 网络信号 接收器 信号塔 signal wireless receiver',
    radar: '雷达 探测 查找附近设备 扫描 nearby scan discovery locator',
    battery: '电池 电量 续航 剩余电量 power charging battery level',
    zap: '电源 闪电 电力 快充 开机 power lightning charge bolt',
    socket: '插座 插头 供电 电源 power outlet plug',
    smartphone: '手机 移动端 智能手机 移动设备 mobile phone',
    'smartphone-nfc': '手机感应 近场通信 非接触式连接 nfc contactless tap',
    tablet: '平板电脑 平板设备 触控屏 tablet pad',
    watch: '智能手表 手腕 可穿戴设备 smart watch wearable',
    laptop: '笔记本电脑 便携电脑 notebook laptop computer',
    desktop: '台式电脑 桌面端 显示器 屏幕 desktop monitor pc computer',
    'monitor-smartphone': '电脑和手机 多端 跨端 跨屏 屏幕 desktop mobile devices',
    'tablet-smartphone': '平板和手机 多设备 多端 移动设备 tablet mobile devices',
    tv: '电视 智能电视 屏幕 投屏 television display screen',
    cpu: '芯片 处理器 硬件 processor chip hardware',
    'memory-stick': '内存条 内存 硬件 ram memory hardware'
  });

  category('communication', '消息与通话', 'messages-square', {
    'message-circle': '消息 圆形气泡 会话 聊天 评论 chat bubble comment',
    'message-square': '消息 方形气泡 会话 聊天 留言 message chat bubble',
    'message-square-text': '文字消息 文本 聊天记录 评论 text message sms comment',
    'messages-square': '对话 聊天 多人会话 沟通 chat conversation discussion',
    'message-square-plus': '新建消息 发起对话 新建问答 添加聊天 new chat compose message',
    'message-circle-question': '咨询 问答 提问 帮助 客服 疑问 ask question faq support',
    'bot-message-square': '机器人消息 智能对话 智能助手 ai robot chatbot assistant',
    'at-sign': '提及 艾特 联系人 邮箱 at mention email',
    send: '发送 纸飞机 提交 消息 send submit paper plane',
    paperclip: '附件 附加文件 回形针 attach attachment clip',
    mail: '邮件 电子邮件 信封 邮箱 email envelope letter',
    inbox: '收件箱 收件托盘 消息中心 mail inbox tray',
    'inbox-arrow-down': '收取 收件 接收 保存到收件箱 receive incoming inbox',
    bell: '通知 消息提醒 提醒 铃铛 notification reminder alert',
    phone: '电话 通话 拨号 接听 话筒 call dial handset',
    'phone-vibrate': '来电振动 手机震动 振动提醒 手机响铃 vibration ring incoming call',
    voicemail: '语音信箱 留言 语音消息 voice mail audio message',
    speech: '说话 发言 语音 朗读 播报 speak talk voice speech'
  });

  category('people', '人物与互动', 'users', {
    user: '用户 个人 我的 头像 账户 账号 person profile account avatar',
    'user-square': '个人资料 头像 方形用户 名片 user profile avatar',
    users: '多人 团队 群组 成员 协作 people group team members',
    'users-round': '成员 联系人 团队 参会者 群聊 participants people team',
    contact: '联系人 名片 个人信息 contact card profile',
    'contact-round': '联系人卡片 身份证件 工牌 名片 id card badge contact',
    'contact-book': '通讯录 联系人 电话簿 地址簿 address book contacts directory',
    hand: '举手 手掌 参与互动 手势 raise hand gesture',
    'hand-tap': '轻点 点击 触控 触摸 手势 tap touch click gesture',
    ear: '耳朵 听力 聆听 听觉 助听 hearing listen ear audio',
    brain: '大脑 思考 智能 记忆 人工智能 intelligence mind ai thinking',
    smile: '微笑 笑脸 表情 开心 emoji smiley happy',
    'thumbs-up': '点赞 赞同 支持 好评 满意 like approve positive feedback',
    'thumbs-down': '点踩 反对 差评 不满意 dislike negative feedback'
  });

  category('productivity', '时间与任务', 'calendar', {
    calendar: '日历 日期 日程 排期 计划 date schedule event',
    clock: '时钟 时间 时刻 钟表 time hour',
    'alarm-clock': '闹钟 提醒 定时唤醒 alarm wake up reminder',
    timer: '计时器 倒计时 秒表 计时 stopwatch countdown duration',
    hourglass: '沙漏 等待 耗时 加载 waiting pending delay',
    history: '历史记录 最近 历史版本 时间线 recent timeline versions',
    notebook: '笔记本 笔记 记事本 备忘录 notes memo journal',
    checkbox: '复选框 多选 勾选 待办 多选框 select checkbox todo',
    'list-checks': '任务清单 待办事项 核对列表 tasks to do checklist',
    'clipboard-list': '剪贴板 清单 任务列表 表单 clipboard checklist tasks',
    'clipboard-check': '剪贴板 确认任务 完成审核 核对 clipboard done verified',
    'number-1': '编号一 序号 数字1 第一步 圆圈一 one step 1',
    'number-2': '编号二 序号 数字2 第二步 圆圈二 two step 2',
    'number-3': '编号三 序号 数字3 第三步 圆圈三 three step 3'
  });

  category('reading', '语言与阅读', 'book-open-text', {
    languages: '语言 翻译 语言切换 外语 国际化 translate translation language locale',
    'book-a': '词典 字典 词汇表 个人词库 专业词库 dictionary glossary vocabulary',
    'book-a+zh': '中文 汉语 语种 字典 词典 简体 繁体 chinese mandarin dictionary',
    'book-a+ja': '日文 日语 语种 字典 词典 japanese dictionary',
    'book-a+ko': '韩文 韩语 语种 字典 词典 korean dictionary',
    'book-a+ar': '阿拉伯文 阿拉伯语 语种 字典 词典 arabic dictionary',
    'book-a+th': '泰文 泰语 语种 字典 词典 thai dictionary',
    book: '书本 书籍 读物 阅读 book reading',
    'book-text': '文本书 教材 手册 书籍 文本 manual textbook book',
    'book-open-text': '打开的书本 阅读 帮助文档 使用说明 read open book documentation',
    'book-stack': '书堆 多本书 书籍 资料合集 stack books collection',
    library: '书架 图书馆 知识库 资料库 bookshelf knowledge library'
  });

  category('image', '图像与设计', 'image', {
    camera: '相机 拍摄 拍照 照相机 摄像头 shoot photo capture',
    image: '图片 相片 图像 照片 配图 picture photo image',
    images: '照片 相册 图库 多张图片 gallery photos album pictures',
    eye: '查看 浏览 预览 眼睛 可见 visible view preview show',
    focus: '对焦 聚焦 取景框 识别 focus viewfinder scan',
    crosshair: '十字准星 定位 瞄准 目标 target aim locate',
    'zoom-in': '放大 镜头拉近 放大镜 增大 zoom in magnify enlarge',
    'zoom-out': '缩小 镜头拉远 放大镜 减小 zoom out reduce',
    crop: '裁剪 截图 剪裁 尺寸裁切 crop trim cut',
    'rotate-ccw': '逆时针旋转 向左旋转 rotate counterclockwise rotate left',
    'rotate-cw': '顺时针旋转 向右旋转 刷新 reload refresh rotate clockwise',
    contrast: '对比度 明暗 色调 明暗调节 contrast brightness tone',
    'wand-sparkles': '魔法棒 特效 智能美化 自动增强 magic wand effects enhance ai',
    sparkles: '智能生成 星光 闪耀 生成式 智能润色 ai generate sparkle magic',
    'broom-sparkles': '智能清理 清除 清扫 扫帚 整理 clean broom cleanup ai'
  });

  category('system', '系统与安全', 'shield-check', {
    lock: '锁定 上锁 加密 隐私 安全 lock security private',
    'lock-keyhole': '锁孔 密码 密钥 访问权限 加密 password access secure keyhole',
    'shield-check': '安全模式 安全验证 盾牌 安全防护 verified shield protection secure',
    'shield-user': '账户安全 用户保护 隐私 账号安全 account security privacy',
    'log-out': '退出登录 注销 登出 退出账号 logout sign out exit',
    sync: '同步 刷新 循环 更新 数据同步 refresh sync update',
    'qr-code': '二维码 扫描码 条码 qr code barcode',
    'scan-qr': '扫码 扫一扫 扫描二维码 识别码 scan code qr scanner',
    command: '命令键 快捷键 键盘 cmd shortcut keyboard',
    terminal: '终端 命令行 控制台 shell console cli',
    info: '信息 详情 关于 说明 提示 information about details',
    'circle-help': '帮助 问题 问号 说明 常见问题 help question faq',
    'circle-alert': '注意 提醒 圆形感叹号 警示 alert notice attention',
    'triangle-alert': '警告 警示 三角感叹号 风险 错误 warning alert risk error',
    'exclamation-mark': '感叹号 叹号 注意 异常 提示 exclamation attention error'
  });

  category('shapes', '图形与标识', 'circle', {
    circle: '圆形 圆圈 圆环 几何 ring round shape',
    'circle-dashed': '虚线圆 虚线圆圈 点线轮廓 dashed circle dotted outline',
    square: '正方形 方框 方块 几何 box square shape',
    'rectangle-horizontal': '矩形 长方形 横向 方框 rectangle landscape shape',
    'chart-bar-increasing': '条形图 柱状图 统计 图表 增长 趋势 bar chart analytics growth',
    gauge: '仪表 速度表 仪表盘 性能 指针 speedometer meter dashboard performance',
    badge: '认证 徽章 标识 资质 verified badge seal',
    crown: '皇冠 王冠 会员 高级特权 权益 premium vip membership pro'
  });

  category('travel', '位置与出行', 'map-pin', {
    'map-pin': '位置 定位 地点 坐标 标记 location place pin gps',
    'map-pinned': '地图标记 定位 标注位置 目的地 marked location destination',
    map: '地图 区域 地理 平面图 geography map area',
    navigation: '导航 方向 指针 指南针 directions location compass',
    route: '路线 路径 行程 导航 itinerary path directions',
    globe: '地球 世界 全球 国际 网络 网站 world earth international web',
    building: '楼房 建筑 公司 办公楼 企业 office company building',
    'person-walking': '步行 走路 行人 散步 walk pedestrian',
    'person-running': '跑步 运动 奔跑 健身 run sport fitness',
    car: '汽车 驾车 车辆 出行 drive automobile vehicle',
    plane: '飞机 航班 飞行 出差 flight airplane travel',
    binoculars: '双筒望远镜 观察 探索 查找 explore binoculars discover'
  });

  category('life', '商务与生活', 'briefcase', {
    briefcase: '公文包 工作 办公 职业 商务 work business portfolio',
    'circle-yuan': '人民币 金额 价格 钱 支付 货币 rmb cny yuan price payment',
    'shopping-bag': '购物袋 购买 商城 订单 shop store purchase order',
    gift: '礼物 礼品 奖励 赠送 福利 present reward bonus',
    'gift-card': '礼品卡 兑换卡 优惠券 卡券 voucher coupon redeem gift card',
    glasses: '眼镜 视力 阅读 眼镜框 spectacles eyewear',
    gamepad: '游戏手柄 游戏 娱乐 控制器 controller gaming game',
    popcorn: '爆米花 电影 影院 娱乐 movie cinema popcorn',
    utensils: '餐具 餐饮 美食 用餐 刀叉 food dining restaurant',
    hammer: '锤子 工具 维修 修理 tools repair hammer',
    flask: '烧瓶 实验室 实验 测试 lab experiment test'
  });

  for(const icon of icons){
    const def=icon.dev320;
    if(!def.added)continue;
    const home=categories.find(group=>group.id===def.cat);
    if(!home)throw Error('Unknown category for '+icon.id);
    home.ids.push(icon.id);
    keywords[icon.id]=def.keywords;
  }

  function collection(id, name, icon, members) {
    const ids = members.split(/\s+/).filter(key => available.has(key));
    return {id, name, icon, ids};
  }

  const collections = [
    collection('recording', '录音与转写', 'mic',
      'flash-record field-record call-record mic record audio-waveform time-marker pause stop live-transcript speaker-identify book-a file-text record-space'),
    collection('meetings', '会议效率', 'meeting-summary',
      'calendar clock users-round field-record live-transcript speaker-identify time-marker meeting-summary mind-map action-items list-checks clipboard-check share export-format-pdf'),
    collection('intelligence', 'AI 工具', 'sparkles',
      'assistant bot-message-square message-square-plus brain git-branch live-transcript meeting-summary mind-map action-items sparkles wand-sparkles broom-sparkles'),
    collection('translation', '跨语言沟通', 'face-translate',
      'face-translate languages globe live-transcript speech speech-rate volume book-a book-a+zh book-a+ja book-a+ko book-a+ar book-a+th'),
    collection('listening', '耳机与音频设备', 'earbuds',
      'device-case earbuds earbud-left earbud-right channel-left channel-right channel-pair headphones headset bluetooth battery radar audio-waveform equalizer volume ear hand-tap settings'),
    collection('playback', '录音回听', 'playback-speed',
      'record-space file-audio audio-waveform play pause stop skip-back skip-forward rewind playback-speed time-marker volume playlist headphones download'),
    collection('mobile', '移动端导航', 'home',
      'home search menu sidebar arrow-left chevron-left chevron-right chevron-down chevron-up more-horizontal plus x check filter bell user settings'),
    collection('documents', '文件处理', 'files',
      'folder file-search file-text file-audio file-image files tag bookmark archive save cloud-upload cloud-download download file-up file-output export-format-docx export-format-pdf export-format-markdown export-format-txt export-format-jpeg share'),
    collection('writing', '笔记编辑', 'notebook',
      'notebook square-pen pencil heading heading-1 heading-2 text-size bold italic underline strikethrough align-left list list-ordered quote indent outdent table image link undo redo save')
  ].filter(group => group.ids.length);

  const related={
    recording:'media-record flash-call flash-mic translation-record assistant-record transcript-optimize microphone-access record-settings smart-title audio-convert split-speaker retry-speaker long-audio voice-to-text smart-capture',
    meetings:'meeting-group summary-template schedule-pause presentation voice-message transcript-export todo-follow todo-board',
    intelligence:'ai-settings assistant-record ai-extract ai-expand ai-shorten ai-play realtime-qa regenerate regenerate-reply desktop-agent mcp-connector idea smart-capture',
    translation:'translation-record listening-translate summary-translate language-detect multi-language',
    listening:'speaker bluetooth-access earbuds-charge earbuds-add device-connect conversation-awareness ear-tip-fit head-control noise-control spatial-audio firmware-update voice-control stereo noise-auto transparency-mode noise-cancellation earbuds-location case-location dual-pairing voice-style gesture-long-press gesture-double-press gesture-swipe gesture-pinch head-nod head-shake wear-detection',
    playback:'replay-15 forward-15 audio-edit audio-search ai-play audio-group video-player',
    documents:'audio-import audio-export transcript-export import-from-space add-to-space import-from-recordings folder-create restore-file batch-export batch-download batch-delete',
    writing:'text-selection insert-link quote-message copy-code copy-all template-add ai-expand ai-shorten'
  };
  for(const set of collections) set.ids.push(...(related[set.id]||'').split(' ').filter(id=>available.has(id)));
  return {categories, collections, keywords};
}

function createIconSearch(icons,{categories,keywords}) {
  // Search names and definitions. Source modules are too broad (e.g. an arrow
  // used on a recording screen should not match a search for "recording").
  const fold=value=>String(value||'').normalize('NFKC').toLowerCase().replace(/[\s_.·/+\-]+/g,'');
  const searchRows=icons.map(icon=>{
    const main=[icon.name,icon.id].map(fold);
    const aliases=(keywords[icon.id]||'').split(/\s+/).map(fold);
    const original=icon.sourceRows.map(row=>fold(row.id));
    const labels=[icon.dev320.name,...icon.sourceRows.map(row=>row.label)].map(fold);
    const terms=[...main,...aliases,fold(icon.use),...icon.id.split('-')];
    const section=categories.find(c=>c.ids.includes(icon.id));
    if(section)terms.push(fold(section.name),fold(section.en));
    return {icon,main,aliases,original,labels,terms};
  });
  const recordingModes=['field-record','call-record','flash-record','media-record','translation-record','assistant-record','record'];
  const bestMatches=new Map([['录音',recordingModes],['recording',recordingModes],['record',recordingModes]]);
  const matches=(row,term)=>/^[a-z]{1,2}$/.test(term)
    ? row.terms.some(w=>term==='ai'?w===term||/^ai[\u3400-\u9fff]/.test(w):w.startsWith(term))
    : row.terms.some(w=>w.includes(term));
  return function searchIcons(text){
    if(text.trim()==='+')text='plus';
    const q=fold(text),tokens=text.trim().split(/\s+/).map(fold).filter(Boolean);
    if(!tokens.length)return [];
    const best=bestMatches.get(q)||[];
    const score=row=>{
      if(row.main.includes(q))return 0;
      if(row.original.includes(q))return 1;
      const position=best.indexOf(row.icon.id);
      if(position>=0)return 1+(position+1)/(best.length+1);
      if(row.main.some(w=>w.startsWith(q)))return 2;
      if(row.main.some(w=>w.includes(q)))return 3;
      if(row.aliases.includes(q))return 4;
      if(row.aliases.some(w=>w.includes(q)))return 5;
      return 6;
    };
    // "播放搜索结果" is an alias for Play, not a match for "搜索".
    // Allow partial resource IDs when the query looks like a resource ID.
    const resource=/[_.-]/.test(text);
    return searchRows.filter(row=>best.includes(row.icon.id)||row.labels.includes(q)||
      row.original.some(id=>id===q||(resource&&id.includes(q)))||
      matches(row,q)||(tokens.length>1&&tokens.every(term=>matches(row,term))))
      .map(row=>({icon:row.icon,score:score(row)})).sort((a,b)=>a.score-b.score).map(row=>row.icon);
  };
}
