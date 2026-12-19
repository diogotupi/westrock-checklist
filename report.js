function cableAlerts(extras){
  return (extras?.[cableGroup] || []).filter(c=>extras.cableReturns?.[c]==='Não')
    .map(c=>'Lembrar de pegar o cabo '+c);
}

// Lay out at a fixed width so the PNG is identical on phones and desktops.
async function renderPng(entry){
  await Promise.all([document.fonts.load('40px Archivo'),document.fonts.load('700 36px DM')]);
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d');
  const ink='#191916', orange='#ff7038', muted='#68665e', green='#116749';
  function lines(text,width,font){
    ctx.font=font;
    const result=[];
    let line='';
    for(const word of text.split(/\s+/)){
      if(line && ctx.measureText(line+' '+word).width>width){
        result.push(line);
        line='';
      }
      if(line)line+=' ';
      for(const char of word){
        if(ctx.measureText(line+char).width>width){
          result.push(line);
          line='';
        }
        line+=char;
      }
    }
    return result.concat(line);
  }
  const rows=[];
  function section(title){rows.push({title,height:96})}
  const alerts=cableAlerts(entry.extras);
  if(alerts.length)rows.push({alerts,height:52*alerts.length+54});
  section('Itens principais');
  entry.items.forEach((name,i)=>{
    const label=lines(name,565,'700 36px DM');
    rows.push({label,yes:entry.answers[i],height:44*label.length+32});
  });
  if(entry.extras){
    section('Lembretes do show');
    const extras=entry.extras;
    for(const [name] of groups){
      const value=extras[name]?.map(item=>{
        if(name!==cableGroup || !extras.cableReturns?.[item])return item;
        return item+(extras.cableReturns[item]==='Sim'?' (devolvido)':' (pendente)');
      }).join(', ');
      if(value){
        const label=lines(name+' — '+value,835,'600 34px DM');
        rows.push({label,height:44*label.length+28});
      }
    }
    if(extras.notes){
      const label=lines('Outros — '+extras.notes,835,'600 34px DM');
      rows.push({label,height:44*label.length+28});
    }
    if(rows.at(-1).title)rows.push({label:['Nenhum extra marcado'],height:76});
  }
  const titleFont='800 44px DM';
  const titleLines=entry.showName?lines(entry.showName,890,titleFont):[];
  const titleHeight=titleLines.length*54;
  const height=rows.reduce((h,row)=>h+row.height,322+titleHeight);
  const scale=Math.min(1,12000/height);
  canvas.width=Math.round(1000*scale);
  canvas.height=Math.ceil(height*scale);
  ctx.scale(scale,scale);
  function rect(x,y,w,h,color,radius=0){
    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.roundRect(x,y,w,h,radius);
    ctx.fill();
  }
  function text(value,x,y,font,color=ink){
    ctx.fillStyle=color;
    ctx.font=font;
    ctx.textBaseline='middle';
    ctx.fillText(value,x,y);
  }
  rect(0,0,1000,height,'#f8f7f3');
  rect(0,0,1000,218+titleHeight,orange);
  [22,48,70,42,20].forEach((h,i)=>rect(52+i*15,78-h/2,9,h,ink,5));
  text('Westrock Check',146,81,'52px Archivo');
  titleLines.forEach((line,i)=>text(line,56,150+i*54,titleFont));
  text(new Date(entry.date).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}),56,160+titleHeight,'700 32px DM');
  text('CHECAGEM CONCLUÍDA',601,160+titleHeight,'800 29px DM');
  let y=218+titleHeight;
  for(const row of rows){
    const mid=y+row.height/2;
    if(row.alerts){
      rect(48,y+22,904,row.height-30,'#b81929',18);
      row.alerts.forEach((alert,i)=>text('!   '+alert,80,y+61+i*52,'800 39px DM','white'));
    }else if(row.title){
      text(row.title,54,mid+4,'40px Archivo');
    }else{
      const main=typeof row.yes==='boolean';
      rect(48,y,904,row.height-4,'white',14);
      row.label.forEach((line,i)=>text(line,80,y+row.height/2+(i-(row.label.length-1)/2)*44,main?'700 36px DM':'600 34px DM'));
      if(main){
        rect(674,mid-27,251,52,row.yes?'#def4e7':'#efeee9',26);
        ctx.textAlign='center';
        text(row.yes?'Peguei':'Não se aplica',800,mid,'800 30px DM',row.yes?green:muted);
        ctx.textAlign='left';
      }
    }
    y+=row.height;
  }
  rect(55,y+38,8,34,orange,4);
  text('Principais • '+stats(entry),82,y+56,'700 32px DM');
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('PNG indisponível')),'image/png'));
}

async function showReport(root,entry){
  root.innerHTML=`<div class="tools">
    <button class="primary copy" disabled>${icon('copy')} Copiar relatório</button>
    <button class="secondary download" disabled>${icon('download')} Baixar PNG</button>
    <button class="secondary share" aria-label="Compartilhar imagem" hidden>${icon('share')}</button>
    </div><p role="status">Gerando imagem…</p>`;
  const message=root.querySelector('[role=status]');
  const copy=root.querySelector('.copy');
  const download=root.querySelector('.download');
  const share=root.querySelector('.share');
  try{
    const blob=await renderPng(entry);
    if(!root.isConnected)return;
    const name='westrock-check-'+entry.date+'.png';
    const img=new Image();
    img.alt='Relatório de '+(entry.showName?entry.showName+' • ':'')+date(entry)+'. '+
      [...cableAlerts(entry.extras),...entry.items.map((item,i)=>item+' — '+(entry.answers[i]?'Peguei':'Não se aplica'))].join('. ')+'. '+
      Object.entries(entry.extras||{}).filter(([k,v])=>k!=='cableReturns' && v.length).map(([k,v])=>(k==='notes'?'Outros':k)+' — '+(Array.isArray(v)?v.join(', '):v)).join('. ');
    const reader=new FileReader();
    reader.onload=()=>{img.src=reader.result};
    reader.readAsDataURL(blob);
    root.append(img);
    message.textContent='';
    download.disabled=false;
    download.onclick=()=>{
      const a=document.createElement('a');
      a.href=URL.createObjectURL(blob);
      a.download=name;
      a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),60000);
    };
    copy.disabled=false;
    copy.onclick=async()=>{
      try{
        await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);
        message.textContent='Imagem copiada! Agora é só colar no WhatsApp.';
      }catch{
        message.textContent='Este navegador bloqueou a cópia. Baixe o PNG e anexe a imagem no WhatsApp.';
      }
    };
    const data={files:[new File([blob],name,{type:'image/png'})]};
    if(navigator.canShare?.(data)){
      share.hidden=false;
      share.onclick=async()=>{
        try{await navigator.share(data)}
        catch(error){if(error.name!=='AbortError')message.textContent='Baixe o PNG para anexar no WhatsApp.'}
      };
    }
  }catch{
    message.textContent='Não foi possível gerar a imagem. Abra a checagem pelo histórico para tentar de novo.';
    root.insertAdjacentHTML('beforeend',results(entry));
  }
}
