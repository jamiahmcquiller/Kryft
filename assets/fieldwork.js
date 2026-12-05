(() => {
  const tabs = Array.from(document.querySelectorAll('.field-tabs [role=tab]'));
  const panel = document.getElementById('field-panel');
  const detail = document.getElementById('field-detail');
  const examples = [
    ['EXTERNAL ASSESSMENT','Exposure overview','Sample assessment of public-facing systems.','Report ready',
      [['12','Assets reviewed'],['24','Example findings'],['8','High or critical']],
      ['FINDING','PRIORITY'],[['Outdated component','High','high'],['TLS configuration','Medium','medium']]],
    ['ASSET INVENTORY','Public footprint','Sample assets grouped by service.','Inventory ready',
      [['12','Sample assets'],['4','Public services'],['3','Review areas']],
      ['ASSET','SERVICE'],[['example.com','Website'],['mail.example.com','Email gateway']]],
    ['FIX-FIRST GUIDANCE','Remediation priorities','Sample actions an IT provider can validate.','Checklist ready',
      [['6','High findings'],['3','Evidence groups'],['1','Sample report']],
      ['RECOMMENDED ACTION','PRIORITY'],[['Review affected software','High','high'],['Verify TLS settings','Medium','medium']]]
  ];
  function el(tag,text,cls) {
    const node=document.createElement(tag);
    if(text) node.textContent=text;
    if(cls) node.className=cls;
    return node;
  }
  function select(index) {
    tabs.forEach((tab,i)=>{tab.tabIndex=i===index?0:-1;tab.setAttribute('aria-selected',String(i===index));});
    const chosen=tabs[index];
    const [label,title,desc,status,metrics,head,rows]=examples[index];
    const scope=el('div',null,'field-scope');
    scope.append(el('span',`0${index+1} / ${label}`),el('span','example.com'));
    const summary=el('div',null,'field-summary');
    const copy=el('div');
    copy.append(el('h2',title),el('p',desc));
    summary.append(copy,el('span','● '+status,'field-tag'));
    const counters=el('div',null,'field-metrics');
    metrics.forEach(([number,caption])=>{const node=el('div');node.append(el('strong',number),el('span',caption));counters.append(node);});
    const list=el('div',null,'field-list');
    list.append(...head.map(name=>el('span',name)));
    rows.forEach(([name,value,type=''])=>list.append(el('strong',name),el('span',value,'signals '+type)));
    panel.replaceChildren(scope,summary,counters,list);
    panel.setAttribute('aria-labelledby',chosen.id);
    detail.href='#'+chosen.id.replace('field-','');
    detail.textContent='Explore '+chosen.textContent+' →';
  }
  tabs.forEach((tab,i)=>{
    tab.addEventListener('click',()=>select(i));
    tab.addEventListener('keydown',event=>{
      const length=tabs.length;
      const targets={ArrowRight:(i+1)%length,ArrowLeft:(i+length-1)%length,Home:0,End:length-1};
      if(!Object.hasOwn(targets,event.key))return;
      event.preventDefault();
      const next=targets[event.key];
      select(next);
      tabs[next].focus();
    });
  });
})();
