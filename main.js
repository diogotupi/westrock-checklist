const initial = [
  "Caixa stahner", "Bolsa de cabos", "Mesa de som", "Pedestal da caixa",
  "Pedestal do diogo", "Pedestal do daniel", "Pedestal do markinho", "Chapéus", "Sub"
];
const paths = {
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M5 16H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1v1"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  share:'<path d="M12 15V2m-5 5 5-5 5 5M7 10H4v11h16V10h-3"/>',
  speaker:'<rect x="5" y="2" width="14" height="20" rx="2"/><circle cx="12" cy="7" r="1.5"/><circle cx="12" cy="15" r="4"/><path d="M12 15h.01"/>',
  bag:'<path d="M8 7V5q0-2 2-2h4q2 0 2 2v2M5 7h14q2 0 2 2l1 9q0 2-2 2H4q-2 0-2-2l1-9q0-2 2-2ZM3 11h18M7 11v3M5 20l1-9m13 9-1-9"/>',
  mixer:'<rect x="2" y="3" width="20" height="18" rx="2"/><path d="M7 7v4m0 3v3m5-10v7m0 3v.1M17 7v2m0 3v5M5.5 12h3m2 3h3m2-5h3"/>',
  stand:'<path d="M12 2v20m-8-1 8-9 8 9M10 3h4m-4 7h4M9 16h6"/>',
  mic:'<path d="m5 9 10-5 1 2L6 11Zm6-1v14M4 22l7-6 7 6"/><circle cx="18.4" cy="3.8" r="2.6"/>',
  hat:'<path d="M5 14 7 6q.5-2 3-1l2 .8 2-.8q2.5-1 3 1l2 8q-7 3-14 0Zm1-3q6 2.6 12 0M5 13C-6 16 6 20 12 20s18-4 7-7"/>',
  box:'<path d="m3 7 9-5 9 5v10l-9 5-9-5Zm0 0 9 5 9-5m-9 5v10M7.5 4.5l9 5"/>',
  arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  edit:'<path d="m4 15 12-12q1-1 2 0l3 3q1 1 0 2L9 20l-6 1Zm10-10 5 5"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  dash:'<path d="M5 12h14"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  plus:'<path d="M4 12h16M12 4v16"/>',
  trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>'
};
const icon = key => `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24">${paths[key]}</svg>`;
function symbol(name){
  const key = [/pedestal da caixa/i,/pedestal/i,/caixa|^sub$/i,/bolsa/i,/mesa/i,/chapéu/i].findIndex(re=>re.test(name));
  return `<span class="symbol">${icon(['stand','mic','speaker','bag','mixer','hat'][key] || 'box')}</span>`;
}
const escapeText = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const count = n => n === 1 ? '1 item' : n+' itens';
const main = document.querySelector('main');
const dialog = document.querySelector('dialog');
const inside = dialog.firstElementChild;
const warning = document.querySelector('#warning');
const key = 'showcheck.v1';
let state = {items:initial, answers:[], history:[], subAdded:true};
try {state = JSON.parse(localStorage.getItem(key)) || state} catch {warning.hidden=false}
// Append once so saved answers keep their original item positions.
if(!state.subAdded){
  if(!state.items.some(item=>/^sub$/i.test(item.trim())))state.items.push('Sub');
  state.subAdded=true;
  save();
}
function save(){
  try {localStorage.setItem(key, JSON.stringify(state))} catch {warning.hidden=false}
}
function page(html){
  main.innerHTML=html;
  main.focus({preventScroll:true});
  window.scrollTo(0,0);
}
function home(){
  const {items, answers} = state;
  const paused = answers.length>0;
  page(`<section class="hero">
    <h1>${paused?'Bora<br>continuar?':'Tudo pronto<br>pro show?'}</h1>
    <p>${paused?answers.length+' de '+count(items.length)+' já conferidos.':'Confira os equipamentos antes de sair.'}</p>
    <img src="gear.png" alt="">
    <button class="primary" data-do="step">${paused?'Continuar':'Iniciar'} checagem ${icon('arrow')}</button>
  </section>
  <section class="inventory">
    <div class="line"><div class="heading"><h2>Itens principais</h2><span class="count">${count(items.length)}</span></div>
    <button class="plain" data-do="${paused?'reset':'edit'}">${paused?'Reiniciar':icon('edit')+' Editar lista'}</button></div>
    <ul class="grid">${items.map(name=>`<li class="tile">${symbol(name)}${escapeText(name)}</li>`).join('')}</ul>
  </section>`);
}
function askShowName(target, next, editing=false){
  modal('Nome do show',`<form class="show-form">
    <input id="show-name" aria-label="Nome do show" required maxlength="80" autofocus
      placeholder="Ex. Show na Trip" value="${escapeText(target.showName || '')}">
    <p class="muted">Esse nome vai aparecer no relatório e no histórico.</p>
    <button class="primary">${editing?'Salvar nome':'Continuar'} ${icon(editing?'check':'arrow')}</button>
  </form>`);
  const field=inside.querySelector('#show-name');
  field.focus();
  field.oninput=()=>field.setCustomValidity('');
  field.form.onsubmit=e=>{
    e.preventDefault();
    if(!field.value.trim()){
      field.setCustomValidity('Digite o nome do show.');
      field.reportValidity();
      return;
    }
    target.showName=field.value.trim();
    save();
    dialog.close();
    next();
  };
}
function showLabel(entry,action){
  return `<button class="plain show-label" data-do="${action}" aria-label="Editar nome do show"><span>${escapeText(entry.showName)}</span>${icon('edit')}</button>`;
}
function step(){
  if(state.answers.length===state.items.length)return reminders();
  const i=state.answers.length, total=state.items.length, name=state.items[i];
  page(`<section class="flow">
    ${showLabel(state,'rename')}
    <div class="line"><button class="plain" data-do="back">${icon('back')}Voltar</button>
    <strong>Item ${i+1} de ${total}</strong><button class="plain" data-do="home">${i?'Pausar':'Sair'}${icon('close')}</button></div>
    <progress aria-label="Itens conferidos" value="${i}" max="${total}"></progress>
    <div class="hero focus">${symbol(name)}<h1>${escapeText(name)}</h1></div>
    <div class="actions"><button class="primary" data-do="yes">${icon('check')} Peguei</button>
    <button class="secondary" data-do="no">${icon('dash')} Não se aplica</button></div>
  </section>`);
}
function answer(yes){
  state.answers.push(yes);
  save();
  step();
}

const cableGroup='Cabos retirados da bolsa';
const groups=[
  ['Daniel','O que vai do Daniel?', ['Ampli','Guitarra','Pedaleira']],
  ['Diogo','Tem algo do Diogo pra levar?', ['Violão','Caixa de som SR88','Mala']],
  ['Markinho','Algo do Markinho?', ['Ampli','Baixo']],
  [cableGroup,'Tirou algum cabo da bolsa?', ['AC','Mini P10','P10','XLR']],
  ['Divulgação','Alguma coisa extra?', ['Crachá','Flyers','Material de divulgação específico']]
];
function cableQuestion(cable,current){
  const answer=current.cableReturns?.[cable];
  return `<fieldset class="cable" data-cable="${cable}" hidden disabled>
    <legend><strong>${cable}</strong> · Já colocou de volta na bolsa?</legend>
    <div class="chips">${['Sim','Não'].map(value=>`<label>
      <input type="radio" required name="return-${cable}" value="${value}" ${value===answer?'checked':''}>${value}
    </label>`).join('')}</div>
  </fieldset>`;
}
function reminders(editing=false){
  const current=(editing?state.history[0].extras:state.extras) || {};
  page(`<section class="flow extras">
    <div class="line"><button class="plain" data-do="${editing?'summary':'back'}">${icon('back')}${editing?'Cancelar':'Voltar'}</button>
    ${editing?'':`<button class="plain" data-do="home">Pausar ${icon('close')}</button>`}</div>
    <div class="hero intro"><h1>Lembretes finais</h1>
    <p>Marque só o que vai neste show e os cabos que tirou da bolsa. Se nada se aplicar, é só finalizar.</p></div>
    <form>
      ${groups.map(([key,title,options],n)=>`<div class="group" role="group" aria-labelledby="g${n}">
        <h2 id="g${n}">${title}</h2>
        <div class="chips">${options.map(option=>`<label><input type="checkbox" name="${key}" value="${option}" ${current[key]?.includes(option)?'checked':''}>${option}</label>`).join('')}</div>
        ${key===cableGroup?options.map(c=>cableQuestion(c,current)).join(''):''}
      </div>`).join('')}
      <label for="notes">Outros itens ou detalhes</label>
      <input id="notes" name="notes" maxlength="180" value="${escapeText(current.notes || '')}" placeholder="Ex. banner da turnê (opcional)">
      <button class="primary">${editing?'Salvar alterações':'Finalizar e gerar relatório'} ${icon('arrow')}</button>
    </form></section>`);
  const form=main.querySelector('form');
  function updateQuestions(){
    const selected=new FormData(form).getAll(cableGroup);
    for(const field of form.querySelectorAll('.cable')){
      const inactive=!selected.includes(field.dataset.cable);
      field.hidden=field.disabled=inactive;
      if(inactive)for(const radio of field.elements)radio.checked=false;
    }
  }
  updateQuestions();
  function read(){
    const data=new FormData(form);
    const extras={notes:data.get('notes')};
    for(const [name] of groups) extras[name]=data.getAll(name);
    extras.cableReturns=Object.fromEntries(extras[cableGroup].map(c=>[c,data.get('return-'+c)]));
    return extras;
  }
  form.oninput=e=>{
    if(e.target.name===cableGroup)updateQuestions();
    if(!editing){state.extras=read();save()}
  };
  form.onsubmit=e=>{
    e.preventDefault();
    const extras=read();
    extras.notes=extras.notes.trim();
    if(editing)state.history[0].extras=extras;
    else{
      state.history.unshift({showName:state.showName,items:state.items,answers:state.answers,extras,date:Date.now()});
      delete state.showName;
      state.history=state.history.slice(0,50);
      state.answers=[];
      delete state.extras;
    }
    save();
    summary();
  };
}
function stats(entry){
  const n=entry.answers.filter(Boolean).length;
  return `${n} na bagagem · ${entry.items.length-n} fora deste show`;
}
function results(entry, editable=false){
  return '<div class="results">'+entry.items.map((name,i)=>{
    const yes=entry.answers[i];
    const status=`<span class="status ${yes?'':'skip'}">${icon(yes?'check':'dash')}${yes?'Peguei':'Não se aplica'}</span>`;
    return `<div class="row">${symbol(name)}<strong>${escapeText(name)}</strong>${editable?`<button class="plain" data-do="change" data-index="${i}" aria-label="Alterar resposta de ${escapeText(name)}">${status}${icon('edit')}</button>`:status}</div>`;
  }).join('')+'</div>';
}
function summary(){
  const entry=state.history[0];
  page(`<section class="flow summary"><h1>Checagem concluída!</h1>
    ${showLabel(entry,'rename-report')}
    <p>Copie o relatório e cole no grupo do WhatsApp.</p>
    <div class="report"></div>
    <div class="line review"><button class="plain" data-do="review">${icon('edit')} Itens principais</button>
    <button class="plain" data-do="extras">${icon('edit')} Lembretes</button></div>
    <button class="secondary" data-do="home">Voltar ao início ${icon('arrow')}</button></section>`);
  showReport(main.querySelector('.report'),entry);
}
function modal(title,html){
  inside.innerHTML=`<div class="line"><h2 id="title">${title}</h2><button class="square" data-do="close" aria-label="Fechar">${icon('close')}</button></div>`+html;
  dialog.showModal();
  dialog.scrollTop=0;
}
const date = entry=>new Date(entry.date).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});
function historyList(){
  modal('Histórico',state.history.length?state.history.map((entry,i)=>`<div class="row"><div>
    <strong>${escapeText(entry.showName || date(entry))}</strong><br>
    ${entry.showName?`<small>${date(entry)}</small><br>`:''}
    <small>${stats(entry)}</small></div><button class="plain" data-do="view" data-index="${i}">Ver ${icon('arrow')}</button></div>`).join(''):'<p class="muted">As checagens concluídas vão aparecer aqui.</p>');
}
function field(name){
  return `<div class="row">${symbol(name)}<input aria-label="Nome do item" maxlength="80" required pattern=".*\\S.*" value="${escapeText(name)}" placeholder="Nome do item"><button type="button" class="square" data-do="remove" aria-label="Excluir item">${icon('trash')}</button></div>`;
}
function edit(){
  modal('Editar lista',`<form><div id="fields">${state.items.map(field).join('')}</div>
    <div class="save"><button type="button" data-do="add" class="secondary">${icon('plus')}Adicionar item</button>
    <button class="primary">Salvar lista</button></div></form>`);
  inside.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    const items=Array.from(inside.querySelectorAll('input'),el=>el.value.trim());
    if(!items.length || items.includes(''))return;
    state.items=items;save();dialog.close();home();
  };
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-do]');
  if(!btn)return;
  const i=Number(btn.dataset.index);
  switch(btn.dataset.do){
    case 'home': home();break;
    case 'close': dialog.close();break;
    case 'step': if(state.answers.length && state.showName)step();else askShowName(state,step);break;
    case 'rename': askShowName(state,step,true);break;
    case 'rename-report': askShowName(state.history[0],summary,true);break;
    case 'back': if(state.answers.length){state.answers.pop();save();step()}else home();break;
    case 'yes': case 'no': if(e.detail<2)answer(btn.dataset.do==='yes');break;
    case 'history': historyList();break;
    case 'view': modal(date(state.history[i]),'<div class="report"></div><button class="plain" data-do="history">Voltar ao histórico</button>');
      showReport(inside.querySelector('.report'),state.history[i]);break;
    case 'summary': summary();break;
    case 'extras': reminders(true);break;
    case 'review': modal('Itens principais',results(state.history[0],true));break;
    case 'change': {
      const entry=state.history[0];
      modal(escapeText(entry.items[i]),`<div class="actions"><button class="primary" data-do="correct" data-index="${i}">${entry.answers[i]?'Não se aplica':'Peguei'}</button><button class="secondary" data-do="close">Cancelar</button></div>`);
      break;
    }
    case 'correct': state.history[0].answers[i]=!state.history[0].answers[i];save();dialog.close();summary();break;
    case 'reset': modal('Reiniciar checagem?','<p class="muted">Você vai perder as respostas desta checagem.</p><div class="actions"><button class="secondary" data-do="close">Cancelar</button><button class="primary" data-do="clear">Reiniciar</button></div>');break;
    case 'clear': delete state.showName;delete state.extras;state.answers=[];save();dialog.close();home();break;
    case 'edit': edit();break;
    case 'add': {
      const fields=inside.querySelector('#fields');
      fields.insertAdjacentHTML('beforeend',field(''));
      fields.lastElementChild.querySelector('input').focus();
      dialog.scrollTop=dialog.scrollHeight;
      inside.querySelector('.primary').disabled=false;break;
    }
    case 'remove': btn.closest('.row').remove();inside.querySelector('.primary').disabled=!inside.querySelector('input');break;
  }
});
home();
