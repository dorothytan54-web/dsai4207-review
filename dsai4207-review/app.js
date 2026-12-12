/* DSAI4207 复习站 · 纯前端逻辑，进度存 localStorage */
(function(){
  'use strict';

  const ALL = [
    ...(window.QBANK_TF||[]).map(q=>({...q, cat:'tf'})),
    ...(window.QBANK_SINGLE||[]).map(q=>({...q, cat:'single'})),
    ...(window.QBANK_MULTIPLE||[]).map(q=>({...q, cat:'multiple'})),
    ...(window.QBANK_CALC||[]).map(q=>({...q, cat:'calc'})),
  ];
  const BY_ID = Object.fromEntries(ALL.map(q=>[q.id,q]));
  const CHEATS = window.CHEATS||[];

  const CATS = {
    tf:      {name:'判断题', en:'True / False', icon:'T/F', c:'#3aa8bf', cb:'rgba(190,232,215,.38)', part:'Part 1 · 每题 1 分'},
    single:  {name:'单选题', en:'Single Choice', icon:'A', c:'#7666d9', cb:'rgba(207,224,255,.48)', part:'Part 2A · 每题 2 分'},
    multiple:{name:'多选题', en:'Multiple Choice', icon:'A+', c:'#c9932e', cb:'rgba(247,223,155,.42)', part:'Part 2B · 选全且仅选对才得分'},
    calc:    {name:'计算与简答', en:'Calculations & Short Answers', icon:'∑', c:'#3aa783', cb:'rgba(188,232,211,.42)', part:'Part 3 · 共 40 分'},
  };

  // ---------- 状态持久化 ----------
  const KEY='dsai4207_review_v1';
  const DEFAULT={done:{},wrong:{},star:{},history:[],exam:null};
  let S=load();
  function load(){try{return {...DEFAULT,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){return {...DEFAULT}}}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
  function esc(s){
    let v=String(s==null?'':s);
    if(window.katex&&window.mathify)v=window.mathify(v);
    return v.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
  function escAttr(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function formatAIAnswer(s){
    let v=String(s==null?'':s);
    v=v.replace(/\*\*|__/g,'');
    v=v.replace(/\$\$?([^$]+?)\$\$?/g,function(m,x){return x});
    v=v.replace(/\$/g,'');
    v=v.replace(/\\(?:left|right|displaystyle|text|mathrm|mathbf)\b/g,'');
    v=v.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g,'$1/$2');
    v=v.replace(/\\times|\\cdot/g,'×').replace(/\\mid/g,'|').replace(/\\le/g,'≤').replace(/\\ge/g,'≥');
    v=v.replace(/\\approx/g,'≈').replace(/\\sum/g,'Σ').replace(/\\prod/g,'∏').replace(/\\sqrt/g,'√').replace(/\\top/g,'ᵀ');
    v=v.replace(/\\theta/g,'θ').replace(/\\lambda/g,'λ').replace(/\\eta/g,'η').replace(/\\beta/g,'β').replace(/\\alpha/g,'α').replace(/\\sigma/g,'σ').replace(/\\pi/g,'π');
    v=v.replace(/[{}]/g,'').replace(/\\\s*/g,'');
    v=v.replace(/^\s*[-*]\s+/gm,'• ');
    return v.replace(/\n{3,}/g,'\n\n').trim();
  }
  // 把 $...$ 交给 KaTeX 排版（只处理文本节点，不碰标签与属性）
  function typeset(root){
    if(!window.katex||!document.createTreeWalker)return;
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null);
    const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
    for(const node of nodes){
      const text=node.nodeValue||'';
      if(text.indexOf('$')<0)continue;
      if(node.parentNode&&node.parentNode.classList&&node.parentNode.classList.contains('katex'))continue;
      const frag=document.createDocumentFragment();
      let pos=0,m,re=/\$([^$]+)\$/g;
      while((m=re.exec(text))!==null){
        if(m.index>pos)frag.appendChild(document.createTextNode(text.slice(pos,m.index)));
        const span=document.createElement('span');span.className='math-inline';
        try{span.innerHTML=window.katex.renderToString(m[1],{throwOnError:false,displayMode:false})}
        catch(e){span.textContent=m[0]}
        frag.appendChild(span);pos=m.index+m[0].length;
      }
      if(pos<text.length)frag.appendChild(document.createTextNode(text.slice(pos)));
      if(node.parentNode)node.parentNode.replaceChild(frag,node);
    }
  }

  let view='home', filterCat='all', filterLec=0, searchKw='', quizQueue=[], quizIdx=0, quizAnswered=false, quizSel=[], quizGrade=null;
  let examMode=false, examAnswers={}, examIdx=0, examStart=0, examTimer=null;
  let cheatLec=0, cheatKw='';
  let aiDraft='', aiLecture=0, aiAnswer='', aiError='', aiLoading=false, aiLastQuestion='';
  let aiOpen=false, aiPanelDraft='', aiPanelLecture=0, aiPanelAnswer='', aiPanelError='', aiPanelLoading=false, aiPanelLast='';

  function go(v){
    // 离开考试时重置考试态，避免点导航后被困在考试界面
    if(view==='practice'&&examMode&&v!=='practice'){examMode=false;examQueue=[];stopTimer()}
    view=v;
    if(v!=='practice')stopTimer();
    render();
    window.scrollTo({top:0,behavior:'smooth'});
  }
  function quitExam(){examMode=false;examQueue=[];examAnswers={};stopTimer();view='practice';quizQueue=[];render();window.scrollTo({top:0,behavior:'smooth'})}

  // ---------- 统计 ----------
  function total(){return ALL.length}
  function doneCount(list){return (list||ALL).filter(q=>S.done[q.id]).length}
  function acc(list){
    const arr=(list||ALL).filter(q=>S.done[q.id]);
    if(!arr.length)return 0;
    return Math.round(arr.filter(q=>S.done[q.id].ok).length/arr.length*100);
  }
  function toast(msg){
    const d=document.createElement('div');d.className='toast';d.textContent=msg;
    document.body.appendChild(d);setTimeout(()=>d.remove(),1800);
  }

  // ---------- 渲染入口 ----------
  function render(){
    document.querySelectorAll('.nav button').forEach(b=>b.classList.toggle('active',b.dataset.nav===view));
    document.getElementById('totalBadge').textContent=total()+' 题';
    const m=document.getElementById('main');
    if(view==='home')m.innerHTML=pageHome();
    else if(view==='practice')m.innerHTML=pagePractice();
    else if(view==='wrong')m.innerHTML=pageList('wrong');
    else if(view==='star')m.innerHTML=pageList('star');
    else if(view==='stats')m.innerHTML=pageStats();
    else if(view==='cheats')m.innerHTML=pageCheats();
    else if(view==='ai')m.innerHTML=pageAI();
    typeset(m);
    bind();
    renderAIWidget();
  }

  // ---------- 首页 ----------
  function pageHome(){
    const cats=Object.keys(CATS).map(k=>{
      const list=ALL.filter(q=>q.cat===k), dc=doneCount(list), pct=list.length?Math.round(dc/list.length*100):0;
      const c=CATS[k];
      return `<div class="card section-card hover" style="--c:${c.c};--cb:${c.cb}" onclick="startCat('${k}')">
        <div class="sec-top"><div class="sec-icon">${c.icon}</div><span class="badge-count">${c.part}</span></div>
        <div class="sec-name">${c.name}</div><div class="sec-en">${c.en}</div>
        <div class="sec-count"><b>${dc}</b> / ${list.length} 已练</div>
        <div class="progress"><i style="width:${pct}%"></i></div>
        <div class="sec-foot"><span>${pct}% 完成</span><span>正确率 ${acc(list)}%</span></div>
      </div>`;
    }).join('');
    return `<div class="page">
      <div class="hero">
        <div class="eyebrow">HKPolyU · DSAI4207 · Final Review</div>
        <h1>Practice 之外的盲区，<br>才是提分的主战场。</h1>
        <p>按真题四大板块组织，但题目<strong>全部改写或扩充自 Lecture 1–11 与 Final Review 知识点</strong>，不再重复 Practice Exam 原题。每题给出<strong>中英双语知识点提示</strong>，作答后展开<strong>详细讲解</strong>。</p>
        <div class="hero-meta"><span>📘 ${total()} 道改写/扩充题</span><span>🎯 4 大题型 · 对齐真题结构</span><span>🌏 中英双语</span><span>💾 进度自动保存</span></div>
        <div style="margin-top:24px;display:flex;gap:10px;flex-wrap:wrap">
          <button class="btn btn-primary" onclick="startCat('all')">开始刷题 →</button>
          <button class="btn btn-ghost" onclick="go('cheats')">⚡ 知识点速记</button>
          <button class="btn btn-ghost" onclick="toggleAIPanel()">🤖 AI 助教</button>
          <button class="btn btn-ghost" onclick="startExam()">📝 模拟考试（100 分 / 120 分钟）</button>
        </div>
      </div>
      <div class="grid g4" style="margin-bottom:16px">
        <div class="card stat c1"><div class="stat-value">${total()}</div><div class="stat-label">题库总量</div></div>
        <div class="card stat c2"><div class="stat-value">${doneCount()}</div><div class="stat-label">已练习</div></div>
        <div class="card stat c3"><div class="stat-value">${Object.keys(S.wrong).length}</div><div class="stat-label">错题待攻克</div></div>
        <div class="card stat c4"><div class="stat-value">${acc()}%</div><div class="stat-label">总正确率</div></div>
      </div>
      <div style="font-size:13px;color:var(--muted);margin:24px 0 13px;font-weight:600">选择板块开始</div>
      <div class="grid g2">${cats}</div>
    </div>`;
  }

  // ---------- 刷题页 ----------
  function filtered(){
    return ALL.filter(q=>
      (filterCat==='all'||q.cat===filterCat) &&
      (!filterLec||q.lec===filterLec) &&
      (!searchKw||(q.q+q.qzh+q.topic).toLowerCase().includes(searchKw.toLowerCase()))
    );
  }
  function pagePractice(){
    const list=filtered();
    const lecs=[...new Set(ALL.map(q=>q.lec))].sort((a,b)=>a-b);
    const seg=`<div class="seg"><button class="${filterCat==='all'?'on':''}" onclick="setCat('all')">全部</button>${Object.keys(CATS).map(k=>`<button class="${filterCat===k?'on':''}" onclick="setCat('${k}')">${CATS[k].name}</button>`).join('')}</div>`;
    const lecSel=`<select class="input" onchange="setLec(this.value)"><option value="0">全部 Lecture</option>${lecs.map(n=>`<option value="${n}" ${filterLec===n?'selected':''}>Lecture ${n}</option>`).join('')}</select>`;
    const search=`<input class="input" placeholder="搜索题目 / 知识点…" value="${escAttr(searchKw)}" oninput="setSearch(this.value)">`;

    if(examMode) return examPage();

    let body;
    if(quizQueue.length && quizIdx<quizQueue.length){
      body=quizCard(quizQueue[quizIdx], quizIdx+1, quizQueue.length);
    }else if(quizQueue.length && quizIdx>=quizQueue.length){
      body=`<div class="card" style="text-align:center;padding:60px 24px">
        <div style="font-size:44px;margin-bottom:12px">🎉</div>
        <h2 style="font-size:22px">这一轮刷完了！</h2>
        <p class="muted" style="margin:10px 0 22px">共 ${quizQueue.length} 题 · 正确率 ${acc(quizQueue)}%</p>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
          <button class="btn btn-primary" onclick="restartQuiz()">再来一轮</button>
          <button class="btn btn-ghost" onclick="quizQueue=[];render()">返回选题</button>
          ${Object.keys(S.wrong).length?`<button class="btn btn-ghost" onclick="go('wrong')">去错题本</button>`:''}
        </div></div>`;
    }else{
      body=`<div class="card" style="text-align:center;padding:46px 24px">
        <div style="font-size:34px;margin-bottom:10px">👈</div>
        <div style="font-size:16px;font-weight:650">选择筛选条件，然后开始</div>
        <p class="muted" style="margin-top:8px">当前筛选下共 <b style="color:var(--text)">${list.length}</b> 题</p>
        <button class="btn btn-primary" style="margin-top:20px" onclick="startFiltered()" ${list.length?'':'disabled'}>开始练习这 ${list.length} 题 →</button>
      </div>`;
    }

    return `<div class="page">
      <div class="page-head"><div class="eyebrow">Practice</div><h1>刷题练习</h1><p>选择板块或 Lecture，逐题作答并即时查看双语详解</p></div>
      <div class="toolbar">${seg}${lecSel}${search}<div class="spacer"></div><span class="badge-count">${list.length} 题</span></div>
      <div class="quiz-layout">
        <div>${body}</div>
        <aside>
          <div class="card side-card">
            <div class="side-title">本轮进度</div>
            <div class="mini-stat"><span>已答</span><b>${doneCount()}</b></div>
            <div class="mini-stat"><span>正确率</span><b style="color:var(--green)">${acc()}%</b></div>
            <div class="mini-stat"><span>错题</span><b style="color:var(--red)">${Object.keys(S.wrong).length}</b></div>
            <div class="mini-stat"><span>收藏</span><b style="color:var(--amber)">${Object.keys(S.star).length}</b></div>
          </div>
          <div class="card side-card" style="margin-top:16px">
            <div class="side-title">按 Lecture 掌握度</div>
            <div class="lec-list">${lecs.map(n=>{
              const l=ALL.filter(q=>q.lec===n), d=doneCount(l), p=l.length?Math.round(d/l.length*100):0;
              return `<div class="lec-item ${filterLec===n?'on':''}" onclick="setLec(${n})"><span class="n">${n}</span><span style="width:36px">L${n}</span><span class="bar"><i style="width:${p}%"></i></span><span>${d}/${l.length}</span></div>`;
            }).join('')}</div>
          </div>
        </aside>
      </div>
    </div>`;
  }

  function hintHtml(q){
    return `<div class="hint-box" id="hintBox">
      <div class="hint-head" onclick="document.getElementById('hintBox').classList.toggle('open')">
        💡 知识点提示（点击展开 / Hint）
        <span class="chev">▼</span>
      </div>
      <div class="hint-body">
        <div class="hint-row"><span class="lbl">中文提示</span><div class="zh">${esc(q.hint.zh)}</div></div>
        <div class="hint-row"><span class="lbl">ENGLISH HINT</span><div class="en">${esc(q.hint.en)}</div></div>
      </div>
    </div>`;
  }

  function optHtml(q,locked){
    if(q.cat==='tf'){
      return ['True','False'].map((o,i)=>optBtn(q,i,o,'',locked)).join('');
    }
    if(q.cat==='calc')return '';
    return (q.options||[]).map((o,i)=>{
      const zh=(q.optionsZh||[])[i];
      return optBtn(q,i,String.fromCharCode(65+i)+'. '+o.replace(/^[A-E][.、]\s*/,''),zh||'',locked);
    }).join('');
  }
  function optBtn(q,i,label,zh,locked){
    const isSel=quizSel.includes(i);
    const correctAns=q.a;
    const isCorrect=Array.isArray(correctAns)?correctAns.includes(i):correctAns===i;
    let cls='opt'+(isSel?' sel':'')+(locked?' locked':'');
    if(locked&&quizGrade!==null){
      if(isCorrect)cls+=' correct';
      else if(isSel)cls+=' wrong';
    }
    return `<button class="${cls}" onclick="pickOpt(${i})" ${locked?'disabled':''}>
      <span class="key">${q.cat==='tf'?(i===0?'T':'F'):String.fromCharCode(65+i)}</span>
      <span>${esc(label)}${zh?`<span class="opt-zh">${esc(zh)}</span>`:''}</span>
    </button>`;
  }

  function answerText(q){
    if(q.cat==='tf')return q.a===0?'True（正确）':'False（错误）';
    if(q.cat==='multiple')return (q.a||[]).map(i=>String.fromCharCode(65+i)).join(' ');
    if(q.cat==='single')return String.fromCharCode(65+q.a);
    return '';
  }

  function quizCard(q,num,totalN){
    const isCalc=q.cat==='calc';
    const answered=quizAnswered;
    let answerArea='';
    if(isCalc){
      if(answered){
        answerArea=`<div class="answer-box ${quizGrade?'ok':'no'}">
          <div class="ans-title">${quizGrade?'✅ 自评：掌握':'📌 已标记需复习'}</div>
          <div class="ans-correct">参考答案：<b>${esc(q.answer)}</b></div>
        </div>
        <div class="explain">
          <div class="explain-head">📖 详细讲解 / Explanation</div>
          <div class="en">${esc(q.ex.en)}</div>
          <div class="zh">${esc(q.ex.zh)}</div>
        </div>`;
      }else{
        answerArea=`<div class="grade-row">
          <button class="btn btn-primary" onclick="gradeCalc(true)">✅ 我答对了</button>
          <button class="btn btn-ghost" onclick="gradeCalc(false)">❌ 答错 / 看解析</button>
        </div>`;
      }
    }else{
      if(answered){
        const correctAns=Array.isArray(q.a)?q.a.join(','):q.a;
        answerArea=`<div class="answer-box ${quizGrade?'ok':'no'}">
          <div class="ans-title">${quizGrade?'✅ 回答正确':'❌ 回答错误'}</div>
          <div class="ans-correct">正确答案：<b>${esc(answerText(q))}</b>${!quizGrade&&quizSel.length?` · 你的选择：${quizSel.map(i=>String.fromCharCode(65+i)).join(' ')}`:''}</div>
        </div>
        <div class="explain">
          <div class="explain-head">📖 详细讲解 / Explanation</div>
          <div class="en">${esc(q.ex.en)}</div>
          <div class="zh">${esc(q.ex.zh)}</div>
        </div>`;
      }else{
        answerArea=`<button class="btn btn-primary" onclick="submitAnswer()" ${!quizSel.length?'disabled':''}>提交答案 ✓</button>`;
      }
    }

    return `<div class="card quiz-card">
      <div class="q-top">
        <span class="tag type">${CATS[q.cat].name}</span>
        <span class="tag lec">Lecture ${q.lec} · ${esc(q.topic)}</span>
        <span class="tag src">${q.src}</span>
        <span class="tag starred ${S.star[q.id]?'on':''}" onclick="toggleStar('${q.id}')">${S.star[q.id]?'★ 已收藏':'☆ 收藏'}</span>
        <span class="q-num">${num} / ${totalN}</span>
      </div>
      <div class="q-text">${esc(q.q)}</div>
      <div class="q-zh">${esc(q.qzh)}</div>
      ${hintHtml(q)}
      ${isCalc?'':`<div class="options">${optHtml(q,answered)}</div>`}
      ${isCalc&&!answered?`<div class="answer-simple" style="color:var(--muted);font-size:12.5px">简答题：先在脑中作答，再点下方按钮对照参考答案与详解。</div>`:''}
      <div class="quiz-actions">
        ${answerArea}
        ${answered?`<button class="btn btn-ghost" onclick="nextQ()">下一题 →</button>`:''}
      </div>
    </div>`;
  }

  // ---------- 刷题交互 ----------
  function resetQuizState(){quizAnswered=false;quizSel=[];quizGrade=null}
  function setCat(c){filterCat=c;quizQueue=[];resetQuizState();render()}
  function setLec(n){filterLec=Number(n);quizQueue=[];resetQuizState();render()}
  function setSearch(v){searchKw=v;quizQueue=[];resetQuizState();const m=document.getElementById('main');m.innerHTML=pagePractice();typeset(m);bind();
    const inp=m.querySelector('.toolbar .input[placeholder^="搜索"]');if(inp){inp.focus();inp.setSelectionRange(v.length,v.length)}}
  function startCat(c){view='practice';filterCat=c;filterLec=0;searchKw='';resetQuizState();quizQueue=shuffle(ALL.filter(q=>c==='all'||q.cat===c));quizIdx=0;render()}
  function startFiltered(){resetQuizState();quizQueue=shuffle(filtered());quizIdx=0;render()}
  function restartQuiz(){resetQuizState();quizQueue=shuffle(quizQueue.slice());quizIdx=0;render()}
  function shuffle(a){const r=a.slice();for(let i=r.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]]}return r}

  function pickOpt(i){
    if(quizAnswered)return;
    const q=quizQueue[quizIdx];
    if(q.cat==='multiple'){
      if(quizSel.includes(i))quizSel=quizSel.filter(x=>x!==i);else quizSel.push(i);
    }else quizSel=[i];
    render();
  }
  function submitAnswer(){
    if(quizAnswered||!quizSel.length)return;
    const q=quizQueue[quizIdx];
    const correct=Array.isArray(q.a)?JSON.stringify([...q.a].sort((a,b)=>a-b))===JSON.stringify([...quizSel].sort((a,b)=>a-b)):q.a===quizSel[0];
    quizGrade=correct;quizAnswered=true;
    record(q,correct);render();
  }
  function gradeCalc(ok){if(quizAnswered)return;quizGrade=ok;quizAnswered=true;record(quizQueue[quizIdx],ok);render()}
  function record(q,ok){
    S.done[q.id]={ok,t:Date.now()};
    if(ok) delete S.wrong[q.id]; else S.wrong[q.id]={t:Date.now()};
    S.history.unshift({id:q.id,ok,t:Date.now()});S.history=S.history.slice(0,500);
    save();
  }
  function nextQ(){quizIdx++;quizAnswered=false;quizSel=[];quizGrade=null;render()}
  function toggleStar(id){if(S.star[id])delete S.star[id];else S.star[id]={t:Date.now()};save();render();toast(S.star[id]?'已收藏':'已取消收藏')}

  // ---------- 列表页（错题 / 收藏） ----------
  function pageList(kind){
    const ids=kind==='wrong'?Object.keys(S.wrong):Object.keys(S.star);
    const list=ids.map(id=>BY_ID[id]).filter(Boolean);
    const title=kind==='wrong'?'错题本':'我的收藏';
    const sub=kind==='wrong'?'答错的题自动收录，掌握后可移除':'星标的重点题目';
    let body;
    if(!list.length){
      body=`<div class="card list-empty"><div class="ico">${kind==='wrong'?'🎯':'⭐'}</div><div>${kind==='wrong'?'还没有错题，继续保持！':'还没有收藏，刷题时点 ☆ 收藏'}</div>
        <button class="btn btn-primary" style="margin-top:18px" onclick="startCat('all')">去刷题</button></div>`;
    }else{
      body=`<div class="list">${list.map(q=>`<div class="card list-item">
        <span class="tag type">${CATS[q.cat].name}</span>
        <div class="li-body"><div class="li-q">${esc(q.q)}</div>
          <div class="li-meta"><span>Lecture ${q.lec}</span><span>${esc(q.topic)}</span><span>${q.src}</span></div></div>
        <button class="btn btn-ghost btn-sm" onclick="openOne('${q.id}')">重做</button>
        <button class="btn btn-ghost btn-sm" onclick="${kind==='wrong'?"removeWrong('"+q.id+"')":"toggleStar('"+q.id+"')"}">${kind==='wrong'?'移除':'取消'}</button>
      </div>`).join('')}</div>`;
    }
    return `<div class="page"><div class="page-head"><div class="eyebrow">${kind==='wrong'?'Review Mistakes':'Bookmarks'}</div>
      <h1>${title} <span style="color:var(--muted);font-size:17px">(${list.length})</span></h1><p>${sub}</p></div>
      ${list.length?`<div class="toolbar"><button class="btn btn-primary" onclick="startQueue(${JSON.stringify(JSON.stringify(list.map(q=>q.id)))})">重做全部 ${list.length} 题</button></div>`:''}
      ${body}</div>`;
  }
  function removeWrong(id){delete S.wrong[id];save();render();toast('已移出错题本')}
  function openOne(id){quizQueue=[BY_ID[id]];quizIdx=0;quizAnswered=false;quizSel=[];quizGrade=null;view='practice';render();window.scrollTo({top:0,behavior:'smooth'})}
  function startQueue(ids){const arr=JSON.parse(ids).map(id=>BY_ID[id]).filter(Boolean);quizQueue=shuffle(arr);quizIdx=0;quizAnswered=false;quizSel=[];quizGrade=null;view='practice';render();window.scrollTo({top:0,behavior:'smooth'})}

  // ---------- 进度页 ----------
  function pageStats(){
    const cats=Object.keys(CATS).map(k=>{
      const l=ALL.filter(q=>q.cat===k);
      return `<div class="card stat" style="--c:${CATS[k].c}">
        <div class="stat-value" style="color:${CATS[k].c}">${doneCount(l)}/${l.length}</div>
        <div class="stat-label">${CATS[k].name} · 正确率 ${acc(l)}%</div>
        <div class="progress" style="margin-top:10px"><i style="width:${l.length?Math.round(doneCount(l)/l.length*100):0}%;background:${CATS[k].c}"></i></div>
      </div>`;
    }).join('');
    // 近 7 天
    const days=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);days.push(d)}
    const counts=days.map(d=>{const key=d.toDateString();return S.history.filter(h=>new Date(h.t).toDateString()===key).length});
    const mx=Math.max(1,...counts);
    const chart=days.map((d,i)=>`<div class="chart-col"><div class="chart-bar" style="height:${Math.max(3,counts[i]/mx*130)}px"></div><div class="chart-lbl">${d.getMonth()+1}/${d.getDate()}</div><div class="chart-lbl" style="color:var(--text)">${counts[i]||''}</div></div>`).join('');
    const lecs=[...new Set(ALL.map(q=>q.lec))].sort((a,b)=>a-b);
    return `<div class="page">
      <div class="page-head"><div class="eyebrow">Progress</div><h1>学习进度</h1><p>数据保存在本机浏览器，换设备不会同步</p></div>
      <div class="grid g4" style="margin-bottom:16px">
        <div class="card stat c1"><div class="stat-value">${doneCount()}</div><div class="stat-label">已练题数</div></div>
        <div class="card stat c2"><div class="stat-value">${acc()}%</div><div class="stat-label">总正确率</div></div>
        <div class="card stat c3"><div class="stat-value">${Object.keys(S.wrong).length}</div><div class="stat-label">待攻克错题</div></div>
        <div class="card stat c4"><div class="stat-value">${S.history.length}</div><div class="stat-label">累计作答次数</div></div>
      </div>
      <div class="grid g4" style="margin-bottom:16px">${cats}</div>
      <div class="grid g2">
        <div class="card"><div class="side-title" style="margin-bottom:18px">近 7 天练习量</div><div class="chart">${chart}</div></div>
        <div class="card"><div class="side-title" style="margin-bottom:14px">Lecture 覆盖情况</div>
          ${lecs.map(n=>{const l=ALL.filter(q=>q.lec===n),d=doneCount(l),p=l.length?Math.round(d/l.length*100):0;
            return `<div class="mini-stat"><span>Lecture ${n}（${l.length}题）</span><b style="color:${p===100?'var(--green)':'var(--text)'}">${p}%</b></div>
            <div class="progress" style="margin:2px 0 8px"><i style="width:${p}%"></i></div>`}).join('')}
        </div>
      </div>
      <div style="margin-top:20px;text-align:center"><button class="btn btn-ghost" onclick="resetProgress()">清空进度数据</button></div>
    </div>`;
  }
  function resetProgress(){if(!confirm('确定清空所有练习进度、错题和收藏？此操作不可撤销。'))return;S={...DEFAULT};save();render();toast('已清空')}

  // ---------- 模拟考试 ----------
  function startExam(){
    examMode=true;view='practice';examAnswers={};examIdx=0;examStart=Date.now();
    examQueue=[...shuffle(ALL.filter(q=>q.cat==='tf')).slice(0,20),
               ...shuffle(ALL.filter(q=>q.cat==='single')).slice(0,10),
               ...shuffle(ALL.filter(q=>q.cat==='multiple')).slice(0,10),
               ...shuffle(ALL.filter(q=>q.cat==='calc')).slice(0,3)];
    startTimer();render();window.scrollTo({top:0,behavior:'smooth'});
  }
  let examQueue=[];
  function startTimer(){stopTimer();examTimer=setInterval(()=>{const el=document.getElementById('examTime');if(el){const s=Math.floor((Date.now()-examStart)/1000);el.textContent=`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`}},1000)}
  function stopTimer(){if(examTimer){clearInterval(examTimer);examTimer=null}}
  function examPage(){
    if(examIdx>=examQueue.length)return examResult();
    const q=examQueue[examIdx],ans=examAnswers[q.id]||[];
    let opts='';
    if(q.cat==='tf')opts=['True','False'].map((o,i)=>`<button class="opt ${ans.includes(i)?'sel':''}" onclick="examPick(${i})"><span class="key">${i===0?'T':'F'}</span><span>${o}</span></button>`).join('');
    else if(q.cat==='calc')opts=`<div class="answer-simple">计算/简答题：请在纸上作答，交卷后对照答案自评。</div><div class="grade-row"><button class="btn btn-ghost ${ans.includes(1)?'':'btn-primary'}" onclick="examPick(0)">✓ 我认为答对了</button><button class="btn btn-ghost ${ans.includes(1)?'btn-primary':''}" onclick="examPick(1)">✗ 我认为答错了</button></div>`;
    else opts=(q.options||[]).map((o,i)=>`<button class="opt ${ans.includes(i)?'sel':''}" onclick="examPick(${i})"><span class="key">${String.fromCharCode(65+i)}</span><span>${esc(o.replace(/^[A-E][.、]\s*/,''))}</span></button>`).join('');
    const dots=examQueue.map((_,i)=>`<div class="exam-dot ${i===examIdx?'cur':''} ${examAnswers[examQueue[i].id]&&examAnswers[examQueue[i].id].length?'done':''}" onclick="examGo(${i})">${i+1}</div>`).join('');
    return `<div class="page">
      <div class="page-head" style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:12px">
        <div><div class="eyebrow">Mock Examination · 100 marks</div><h1>模拟考试</h1><p>Part1 判断20题 · Part2A 单选10题 · Part2B 多选10题 · Part3 计算简答3题</p></div>
        <div style="text-align:right"><div class="exam-timer" id="examTime">00:00</div>
          <div style="display:flex;gap:6px;margin-top:6px;justify-content:flex-end">
            <button class="btn btn-ghost btn-sm" onclick="quitExam()">退出考试</button>
            <button class="btn btn-primary btn-sm" onclick="finishExam()">交卷</button>
          </div>
        </div>
      </div>
      <div class="exam-bar">${dots}</div>
      <div class="card quiz-card">
        <div class="q-top"><span class="tag type">${CATS[q.cat].name}</span><span class="tag lec">Lecture ${q.lec}</span><span class="q-num">${examIdx+1} / ${examQueue.length}</span></div>
        <div class="q-text">${esc(q.q)}</div><div class="q-zh">${esc(q.qzh)}</div>
        ${hintHtml(q)}
        <div class="options">${opts}</div>
        <div class="quiz-actions"><button class="btn btn-ghost" onclick="examGo(${examIdx-1})" ${examIdx===0?'disabled':''}>← 上一题</button>
        <button class="btn btn-primary" onclick="examGo(${examIdx+1})" ${examIdx===examQueue.length-1?'disabled':''}>下一题 →</button></div>
      </div>
    </div>`;
  }
  function examPick(i){
    const q=examQueue[examIdx];let ans=examAnswers[q.id]||[];
    if(q.cat==='multiple'){ans=ans.includes(i)?ans.filter(x=>x!==i):[...ans,i]}
    else if(q.cat==='calc'){ans=i===0?[0]:[1]}
    else ans=[i];
    examAnswers[q.id]=ans;render();
  }
  function examGo(i){if(i<0||i>=examQueue.length)return;examIdx=i;render();window.scrollTo({top:0,behavior:'smooth'})}
  function finishExam(){
    stopTimer();
    if(!confirm('确定交卷？交卷后将显示答案与详解。'))return;
    examIdx=examQueue.length;render();window.scrollTo({top:0,behavior:'smooth'});
  }
  function examResult(){
    let score=0,max=0,details=[];
    examQueue.forEach(q=>{
      const ans=examAnswers[q.id]||[];
      let ok=false,pts=0,m=0;
      if(q.cat==='tf'){m=1;ok=ans.length===1&&ans[0]===q.a;pts=ok?1:0}
      else if(q.cat==='single'){m=2;ok=ans.length===1&&ans[0]===q.a;pts=ok?2:0}
      else if(q.cat==='multiple'){m=2;const ca=[...q.a].sort((a,b)=>a-b),sa=[...ans].sort((a,b)=>a-b);ok=JSON.stringify(ca)===JSON.stringify(sa);pts=ok?2:0}
      else{m=1;ok=ans.includes(0);pts=ok?1:0}
      score+=pts;max+=m;details.push({q,ok,ans});
      S.done[q.id]={ok,t:Date.now()};if(ok)delete S.wrong[q.id];else S.wrong[q.id]={t:Date.now()};
    });
    save();
    const mins=Math.floor((Date.now()-examStart)/60000);
    return `<div class="page">
      <div class="page-head"><div class="eyebrow">Exam Result</div><h1>考试结束 🎓</h1><p>用时约 ${mins} 分钟 · 已按答案更新错题本</p></div>
      <div class="grid g3" style="margin-bottom:22px">
        <div class="card stat c1"><div class="stat-value">${score} / ${max}</div><div class="stat-label">客观题得分（换算满分 ${Math.round(score/max*100)}）</div></div>
        <div class="card stat c2"><div class="stat-value">${details.filter(d=>d.ok).length}</div><div class="stat-label">答对题数</div></div>
        <div class="card stat c3"><div class="stat-value">${details.filter(d=>!d.ok).length}</div><div class="stat-label">答错题数</div></div>
      </div>
      <div class="toolbar"><button class="btn btn-primary" onclick="startExam()">再考一次</button><button class="btn btn-ghost" onclick="examMode=false;go('home')">返回总览</button></div>
      <div class="list">${details.map((d,i)=>`<div class="card" style="padding:20px">
        <div class="q-top"><span class="tag type">${CATS[d.q.cat].name}</span><span class="tag ${d.ok?'src':''}" style="${d.ok?'color:var(--green);border-color:rgba(61,220,151,.3)':''}">${d.ok?'✓ 正确':'✗ 错误'}</span><span class="q-num">#${i+1}</span></div>
        <div class="q-text" style="font-size:14.5px">${esc(d.q.q)}</div>
        <div class="ans-correct" style="margin-top:10px">正确答案：<b>${esc(answerText(d.q))}</b>${d.q.cat==='calc'?`：${esc(d.q.answer)}`:''}</div>
        <div class="explain" style="margin-top:12px"><div class="explain-head">📖 详解</div><div class="zh">${esc(d.q.ex.zh)}</div><div class="en" style="margin-top:10px">${esc(d.q.ex.en)}</div></div>
      </div>`).join('')}</div>
    </div>`;
  }

  // ---------- 知识点速记 ----------
  function filteredCheats(){
    const kw=cheatKw.trim().toLowerCase();
    return CHEATS.map(c=>({
      ...c,
      items:(c.items||[]).filter(it=>!kw||[it.t,it.en,it.zh,it.f,it.tipEn,it.tipZh].join(' ').toLowerCase().includes(kw))
    })).filter(c=>(!cheatLec||c.lec===Number(cheatLec))&&c.items.length);
  }
  function pageCheats(){
    const list=filteredCheats();
    const totalItems=CHEATS.reduce((n,c)=>n+(c.items||[]).length,0);
    const lecSel=`<select class="input" onchange="setCheatLec(this.value)"><option value="0">全部 Lecture / All lectures</option>${CHEATS.map(c=>`<option value="${c.lec}" ${Number(cheatLec)===c.lec?'selected':''}>Lecture ${c.lec} · ${esc(c.title)}</option>`).join('')}</select>`;
    const search=`<input class="input" placeholder="搜索知识点 / Search cheats…" value="${escAttr(cheatKw)}" oninput="setCheatSearch(this.value)">`;
    const cards=list.length?list.map(c=>`<div class="cheat-sec">
      <div class="cheat-sec-head"><h2>Lecture ${c.lec}</h2><span>${esc(c.title)}</span><b>${c.items.length} 条</b></div>
      <div class="cheat-grid">${c.items.map(it=>`<div class="cheat-card">
        <div class="cheat-title">${esc(it.t)}</div>
        <div class="cheat-en"><span>EN</span>${esc(it.en)}</div>
        <div class="cheat-zh"><span>中</span>${esc(it.zh)}</div>
        ${it.f?`<div class="cheat-formula">${escAttr(window.cheatTex ? window.cheatTex(it.f) : it.f)}</div>`:''}
        <div class="cheat-tips">
          <div><b>Tip</b> ${esc(it.tipEn)}</div>
          <div><b>提示</b> ${esc(it.tipZh)}</div>
        </div>
      </div>`).join('')}</div>
    </div>`).join(''):`<div class="card list-empty"><div class="ico">🔎</div><div>没有匹配的知识点 / No matching notes</div></div>`;
    return `<div class="page">
      <div class="page-head"><div class="eyebrow">Cheat sheet</div><h1>知识点速记</h1><p>按 Lecture 整合解题时真正用得到的定义、公式、判断依据和陷阱。中英双语，点击导航或搜索即可定位。</p></div>
      <div class="toolbar">${lecSel}${search}<div class="spacer"></div><span class="badge-count">${totalItems} 条知识点</span></div>
      ${cards}
    </div>`;
  }
  function setCheatLec(n){cheatLec=Number(n)||0;render();window.scrollTo({top:0,behavior:'smooth'})}
  function setCheatSearch(v){
    cheatKw=v;
    const m=document.getElementById('main');m.innerHTML=pageCheats();typeset(m);bind();
    const inp=m.querySelector('input[placeholder^="搜索知识点"]');if(inp){inp.focus();inp.setSelectionRange(v.length,v.length)}
  }

  // ---------- AI 助教 ----------
  function pageAI(){
    const isWorkBuddy=window.location&&/workbuddy\.host/.test(window.location.hostname);
    const quick=[
      ['解释 injection 与 jailbreak 的区别', '用英文解释，再给中文对照'],
      ['给我一道 RoPE 相关计算题', '先给题，再给详细解析'],
      ['KV cache 为什么能加速 decode', '用中英双语解释'],
      ['AdamW 和 Adam+L2 有什么不同', '给一个数值例子']
    ];
    const qhtml=quick.map(x=>`<button class="chip" onclick="aiQuick('${escAttr(x[0])}')">${esc(x[0])}</button>`).join('');
    const answer=aiLoading?`<div class="ai-loading">AI 正在思考 / Thinking…</div>`:
      aiError?`<div class="ai-error"><b>出错了 / Error</b><div>${esc(aiError)}</div></div>`:
      aiAnswer?`<div class="ai-answer">${esc(aiAnswer)}</div>`:
      `<div class="ai-empty">答案会显示在这里。AI 只会辅助复习，关键结论请回到讲义和 Feedback 核对。</div>`;
    return `<div class="page">
      <div class="page-head"><div class="eyebrow">AI tutor</div><h1>AI 助教</h1><p>把这道题或这个知识点问清楚。AI 会结合 DSAI4207 的知识范围回答，中英双语都可以。</p></div>
      ${isWorkBuddy?`<div class="ai-notice"><b>当前是 WorkBuddy 静态备用链接</b><div>这个链接不能运行服务端 AI 接口。请在 Vercel 链接使用 AI 助教，或按 README 配置 DeepSeek 后部署。</div></div>`:''}
      <div class="ai-layout">
        <div class="card ai-panel">
          <div class="ai-label">1 · 选择上下文 / Context</div>
          <select class="input" onchange="setAILecture(this.value)"><option value="0">整门课 / Whole course</option>${CHEATS.map(c=>`<option value="${c.lec}" ${Number(aiLecture)===c.lec?'selected':''}>Lecture ${c.lec} · ${esc(c.title.split(' / ')[0])}</option>`).join('')}</select>
          <div class="ai-label">2 · 快捷问题 / Quick prompts</div>
          <div class="chip-row">${qhtml}</div>
          <div class="ai-label">3 · 你的问题 / Your question</div>
          <textarea id="aiQuestion" class="ai-input" placeholder="例如：为什么因果掩码要屏蔽未来位置？请用中英双语解释。" oninput="setAIDraft(this.value)">${escAttr(aiDraft)}</textarea>
          <div class="ai-actions">
            <button class="btn btn-primary" onclick="askAI()" ${aiLoading?'disabled':''}>${aiLoading?'生成中…':'提问 / Ask AI'}</button>
            <button class="btn btn-ghost" onclick="clearAI()">清空 / Clear</button>
          </div>
          <div class="ai-foot">API key 只保存在 Vercel 环境变量中，不会出现在网页源码里。</div>
        </div>
        <div class="card ai-result">
          <div class="ai-label">回答 / Answer</div>
          ${aiLastQuestion?`<div class="ai-q"><b>你问了 / Asked</b><div>${esc(aiLastQuestion)}</div></div>`:''}
          ${answer}
        </div>
      </div>
    </div>`;
  }
  function setAIDraft(v){aiDraft=v}
  function setAILecture(v){aiLecture=Number(v)||0}
  function aiQuick(q){aiDraft=q;render();const el=document.getElementById('aiQuestion');if(el){el.focus();el.setSelectionRange(q.length,q.length)}}
  function clearAI(){aiDraft='';aiAnswer='';aiError='';aiLastQuestion='';render()}
  function contextForAI(){
    const parts=[];
    if(view==='practice'&&quizQueue[quizIdx]){
      const q=quizQueue[quizIdx];
      parts.push('Lecture '+q.lec+' · '+q.topic,'Question: '+q.q,'中文题干: '+q.qzh);
    }else if(view==='cheats'){
      parts.push('Cheat sheet page'+(cheatLec?' Lecture '+cheatLec:''));
      if(cheatKw)parts.push('Search keyword: '+cheatKw);
    }else if(view==='wrong'||view==='star'){
      parts.push(view==='wrong'?'Wrong-answer book':'Starred question list');
    }
    return parts.join(' | ').slice(0,1200);
  }
  function effectiveLecture(){
    if(aiPanelLecture)return Number(aiPanelLecture);
    if(view==='practice'&&quizQueue[quizIdx])return quizQueue[quizIdx].lec;
    if(view==='cheats'&&cheatLec)return Number(cheatLec);
    return 0;
  }
  function renderAIWidget(){
    const root=document.getElementById('ai-widget-root');
    if(!root)return;
    const quick=[
      ['简短解释 RNN','解释 injection vs jailbreak'],
      ['RoPE 怎么算','KV cache 为什么快'],
      ['AdamW 区别','一句话讲 F1']
    ];
    const panel=aiOpen?`<div class="ai-fab-panel">
      <div class="ai-fab-head"><div><b>AI 助教</b><span>Cheat-note tutor</span></div><button class="ai-fab-close" onclick="toggleAIPanel()">×</button></div>
      <div class="ai-fab-body">
        <select class="input ai-fab-select" onchange="setAIPanelLecture(this.value)"><option value="0">当前页面上下文 / Auto</option>${CHEATS.map(c=>`<option value="${c.lec}" ${Number(aiPanelLecture)===c.lec?'selected':''}>Lecture ${c.lec}</option>`).join('')}</select>
        <div class="ai-fab-chips">${quick.map(q=>`<button class="chip" onclick="aiPanelQuick('${escAttr(q)}')">${esc(q)}</button>`).join('')}</div>
        <textarea class="ai-fab-input" placeholder="直接问，比如：RNN 瓶颈一句话" oninput="setAIPanelDraft(this.value)">${escAttr(aiPanelDraft)}</textarea>
        <div class="ai-fab-actions"><button class="btn btn-primary btn-sm" onclick="askAIPanel()" ${aiPanelLoading?'disabled':''}>${aiPanelLoading?'生成中…':'提问'}</button><button class="btn btn-ghost btn-sm" onclick="clearAIPanel()">清空</button></div>
        ${aiPanelLast?`<div class="ai-fab-asked"><b>你问了</b><div>${esc(aiPanelLast)}</div></div>`:''}
        ${aiPanelLoading?`<div class="ai-fab-answer ai-loading">思考中…</div>`:aiPanelError?`<div class="ai-fab-answer ai-error">${esc(aiPanelError)}</div>`:aiPanelAnswer?`<div class="ai-fab-answer">${esc(aiPanelAnswer)}</div>`:`<div class="ai-fab-answer ai-empty">回答会显示在这里。默认短答案，中英双语。</div>`}
      </div>
    </div>`:'';
    root.innerHTML=panel+`<button class="ai-fab" onclick="toggleAIPanel()" aria-label="AI tutor">${aiOpen?'×':'AI'}</button>`;
    typeset(root);
  }
  function toggleAIPanel(){aiOpen=!aiOpen;renderAIWidget();if(aiOpen){const el=document.querySelector('.ai-fab-input');if(el)el.focus()}}
  function setAIPanelDraft(v){aiPanelDraft=v}
  function setAIPanelLecture(v){aiPanelLecture=Number(v)||0}
  function aiPanelQuick(q){aiPanelDraft=q;renderAIWidget();const el=document.querySelector('.ai-fab-input');if(el){el.focus();el.setSelectionRange(q.length,q.length)}}
  function clearAIPanel(){aiPanelDraft='';aiPanelAnswer='';aiPanelError='';aiPanelLast='';renderAIWidget()}
  async function askAIPanel(){
    const q=(aiPanelDraft||'').trim();
    if(!q){toast('请先输入问题 / Enter a question first');return}
    aiPanelLast=q;aiPanelAnswer='';aiPanelError='';aiPanelLoading=true;renderAIWidget();
    try{
      const r=await fetch('/api/ai',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:q,lecture:effectiveLecture(),context:contextForAI()})});
      const data=await r.json().catch(()=>({error:'AI 服务返回格式错误 / Invalid response'}));
      if(!r.ok)throw new Error(data.error||('请求失败 HTTP '+r.status));
      aiPanelAnswer=formatAIAnswer(data.answer||'');
      if(!aiPanelAnswer)throw new Error('AI 返回为空 / Empty answer');
    }catch(e){aiPanelError=e&&e.message?e.message:String(e)}
    finally{aiPanelLoading=false;renderAIWidget()}
  }
  async function askAI(){
    const q=(aiDraft||'').trim();
    if(!q){toast('请先输入问题 / Enter a question first');return}
    aiLastQuestion=q;aiError='';aiAnswer='';aiLoading=true;render();
    try{
      const r=await fetch('/api/ai',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:q,lecture:Number(aiLecture)||0,context:contextForAI()})});
      const data=await r.json().catch(()=>({error:'Invalid response from AI service / AI 服务返回格式错误'}));
      if(!r.ok)throw new Error(data.error||('Request failed / 请求失败，HTTP '+r.status));
      aiAnswer=formatAIAnswer(data.answer||'');
      if(!aiAnswer)throw new Error('Empty answer from AI service / AI 返回为空');
    }catch(e){aiError=e&&e.message?e.message:String(e)}
    finally{aiLoading=false;render();}
  }

  // ---------- 事件绑定 ----------
  function bind(){
    // 目前全部使用内联 onclick，保留此函数以便扩展
  }

  // 暴露到全局供内联 onclick 使用（内部状态由闭包维护，无需导出）
  Object.assign(window,{go,startCat,startExam,startQueue,openOne,removeWrong,toggleStar,
    setCat,setLec,setSearch,startFiltered,restartQuiz,pickOpt,submitAnswer,gradeCalc,nextQ,
    examPick,examGo,finishExam,quitExam,resetProgress,
    setCheatLec,setCheatSearch,setAIDraft,setAILecture,aiQuick,clearAI,askAI,
    toggleAIPanel,setAIPanelDraft,setAIPanelLecture,aiPanelQuick,clearAIPanel,askAIPanel,
    formatAIAnswer,
    // 测试/调试用只读快照
    _state:()=>({queue:quizQueue.slice(),idx:quizIdx,answered:quizAnswered,exam:examMode}),
    _esc:esc,_typeset:typeset});

  render();
})();
