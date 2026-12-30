(() => {
  'use strict';
  const matches = Array.isArray(window.PARTIDOS) ? window.PARTIDOS : [];
  const stadiums = window.ESTADIOS_CONFIRMADOS || {};
  const U = 'Universidad de Chile';
  const $ = id => document.getElementById(id);
  const uniq = xs => [...new Set(xs.filter(Boolean))].sort((a,b) => String(a).localeCompare(String(b),'es',{numeric:true}));
  const clean = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
  const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const date = p => p.fechaPartido && /^\d{4}-\d\d-\d\d$/.test(p.fechaPartido) ? new Date(`${p.fechaPartido}T12:00:00`) : null;
  const year = p => date(p)?.getFullYear() || Number(String(p.temporada || '').match(/\d{4}/)?.[0]) || 0;
  const rival = p => clean(p.local) === clean(U) ? p.visita : p.local;
  const uGoals = p => clean(p.local) === clean(U) ? Number(p.golesLocal) : Number(p.golesVisita);
  const oppGoals = p => clean(p.local) === clean(U) ? Number(p.golesVisita) : Number(p.golesLocal);
  const outcome = p => uGoals(p)>oppGoals(p)?'victoria':uGoals(p)===oppGoals(p)?'empate':'derrota';
  const isInternational = p => /libertadores|sudamericana|mercosur|recopa|suruga|internacional|mundial|intercontinental/i.test(String(p.competencia||''));
  function knockoutStage(p){
    const raw=String(p.fase||''), text=raw.toLocaleLowerCase('es');
    if(!raw||/amistoso/i.test(String(p.competencia||''))||/amistoso/i.test(raw)||/fase\s+de\s+grupos|\bgrupo\b|\bfecha\b/i.test(text))return '';
    if(/tercer\s+(?:lugar|puesto)|3er\s+(?:lugar|puesto)/i.test(text))return 'Tercer puesto';
    if(/dieciseisavos/i.test(text))return 'Dieciseisavos de final';
    if(/octavos/i.test(text))return 'Octavos de final';
    if(/cuartos/i.test(text))return 'Cuartos de final';
    if(/semifinal(?:es)?/i.test(text))return 'Semifinal';
    if(/\bfinal\b/i.test(text))return 'Final';
    if(/repechaje|repesca/i.test(text))return 'Repechaje';
    if(/clasificatorio|pre[-\s]?sudamericana|fase\s+preliminar|preliminar/i.test(text))return 'Fase preliminar';
    if(/quinta\s+fase/i.test(text))return 'Quinta fase';
    if(/cuarta\s+fase/i.test(text))return 'Cuarta fase';
    if(/tercera\s+fase/i.test(text))return 'Tercera fase';
    if(/segunda\s+fase/i.test(text))return 'Segunda fase';
    if(/primera\s+fase/i.test(text))return 'Primera fase';
    if(/liguilla/i.test(text))return 'Liguilla';
    return '';
  }
  const seasons = uniq(matches.map(p=>String(year(p))).filter(y=>y!=='0'));
  const comps = uniq(matches.map(p=>p.competencia));
  const rivals = uniq(matches.map(rival));
  const getStadium = p => p.estadio || stadiums[`${p.temporada}|${p.competencia}|${p.fechaPartido}`] || stadiums[`${year(p)}|${p.competencia}|${p.fechaPartido}`] || '';
  const phases = uniq(matches.map(knockoutStage));
  const stadiumCounts = new Map();
  matches.filter(p=>!isInternational(p)).map(getStadium).filter(Boolean).forEach(s=>{const k=clean(s),old=stadiumCounts.get(k);if(!old)stadiumCounts.set(k,{name:s,count:1});else old.count++});
  const nationalStadiums = [...stadiumCounts.values()].sort((a,b)=>a.name.localeCompare(b.name,'es',{sensitivity:'base'})).map(x=>x.name);
  const players = uniq(matches.flatMap(p=>String(p.alineacionU||'').split(/[;(),]/).map(s=>s.replace(/\b\d+\s*['′]\s*/g,'').trim()).filter(s=>s.length>2&&!/^\d/.test(s))));
  const logo = name => {
    if (clean(name) === clean(U)) return './escudos-clubes/universidad-de-chile.png';
    const n=clean(name), aliases={iquique:'deportes-iquique',temuco:'deportes-temuco',antofagasta:'deportes-antofagasta',concepcion:'deportes-concepcion',copiapo:'deportes-copiapo',' unioncalera':'union-la-calera',sanluis:'san-luis-de-quillota'};
    const base=aliases[n] || String(name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
    return `./escudos-clubes/${base}.png`;
  };
  const dateText = p => date(p)?.toLocaleDateString('es-CL',{day:'2-digit',month:'long',year:'numeric'}) || 'Fecha no disponible';
  const fill = (id, vals, first='Todas') => { const el=$(id); vals.forEach(v=>{const o=document.createElement('option');o.value=v;o.textContent=v;o.selected=false;el.append(o)}); if(!el.multiple && first && el.options[0])el.options[0].textContent=first; };
  fill('event-season',seasons); fill('rival-a',rivals,'Selecciona un rival'); fill('rival-b',rivals,'No comparar'); fill('stadium',nationalStadiums,'Todos los estadios nacionales'); fill('phase',phases,'Todas las instancias mata-mata');
  $('players-list').innerHTML=players.map(p=>`<option value="${esc(p)}"></option>`).join('');
  function syncMulti(id){const select=$(id),list=$(`${id}-options`);list.querySelectorAll('input[type="checkbox"]').forEach(c=>{const opt=[...select.options].find(o=>o.value===c.value);c.checked=!!opt?.selected})}
  function mountMulti(id,vals){const select=$(id),list=$(`${id}-options`),search=document.querySelector(`[data-search-options="${id}"]`);if(!select||!list||!search)throw new Error(`No se pudo iniciar el filtro ${id}`);select.innerHTML=vals.map(v=>`<option value="${esc(v)}"></option>`).join('');list.innerHTML=vals.map(v=>`<div class="multi-option"><input type="checkbox" aria-label="${esc(v)}" value="${esc(v)}"><span>${esc(v)}</span></div>`).join('');list.addEventListener('change',e=>{if(e.target.matches('input[type="checkbox"]')){const option=[...select.options].find(o=>o.value===e.target.value);if(option)option.selected=e.target.checked;select.dispatchEvent(new Event('change',{bubbles:true}))}});search.addEventListener('input',e=>{const q=clean(e.target.value);list.querySelectorAll('.multi-option').forEach(row=>row.hidden=!clean(row.textContent).includes(q))})}
  for(const [id,items] of [['season',seasons],['competition',comps],['opponent',rivals]]){try{mountMulti(id,items)}catch(err){console.error(err);$(`${id}-options`).textContent='No se pudieron cargar estas opciones.'}}
  const months=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  months.forEach((m,i)=>{for(const id of ['month','event-month']){const o=document.createElement('option');o.value=String(i+1).padStart(2,'0');o.textContent=m;$(id).append(o)}});
  const minYear=Math.min(...matches.map(year).filter(Boolean)), maxYear=Math.max(...matches.map(year).filter(Boolean));
  $('coverage').textContent=minYear<=2000?`Archivo actual: ${matches.length} partidos · ${minYear}–${maxYear}. El detalle disponible varía según el registro histórico.`:`Archivo actual: ${matches.length} partidos · ${minYear}–${maxYear}. La base recibida no incluye registros de 2000–${minYear-1}.`;
  const tally = rows => ({pj:rows.length,v:rows.filter(p=>outcome(p)==='victoria').length,e:rows.filter(p=>outcome(p)==='empate').length,d:rows.filter(p=>outcome(p)==='derrota').length,gf:rows.reduce((n,p)=>n+uGoals(p),0),gc:rows.reduce((n,p)=>n+oppGoals(p),0)});
  const total=tally(matches); $('stats').innerHTML=[['PARTIDOS REGISTRADOS',total.pj],['VICTORIAS',total.v],['GOLES A FAVOR',total.gf],['GOLES EN CONTRA',total.gc]].map(([a,b])=>`<article class="stat"><small>${a}</small><strong>${b}</strong></article>`).join('');
  let view='normal', shown=0, current=[]; const pageSize=30;
  const normalIds=['season','competition','opponent','scope','venue','result'];
  const advIds=['from','to','month','weekday','score','goals-for','goals-against','stadium','scorer','phase','coach','referee','player-a','player-b','minute-exact','minute-from','minute-to','goal-kind','red-cards'];
  const combinedIds=['explore','day','event-month','event-season','event-scorer','event-score'];
  const values=id=>$(id).value;
  const selectedValues=el=>[...el.selectedOptions].map(o=>o.value).filter(Boolean);
  function scorerMatch(p,needle){return [...(p.goleadores||[]),...(p.goleadoresU||[])].some(g=>clean(g.nombre).includes(clean(needle)))}
  function filtered(){let rows=matches.slice();
    if(view==='normal'||view==='advanced'||view==='combined'){
      if(['normal','advanced','combined'].includes(view)){
        const selected=selectedValues($('season'));
        if(selected.length) rows=rows.filter(p=>selected.includes(String(year(p))));
        const selectedComps=selectedValues($('competition'));
        if(selectedComps.length)rows=rows.filter(p=>selectedComps.includes(p.competencia));
        const selectedRivals=selectedValues($('opponent'));
        if(selectedRivals.length)rows=rows.filter(p=>selectedRivals.some(name=>clean(rival(p))===clean(name)));
        if(values('scope'))rows=rows.filter(p=>{const intl=/libertadores|sudamericana|mercosur|recopa|suruga|internacional/i.test(p.competencia);return values('scope')==='internacional'?intl:!intl});
        if(values('venue'))rows=rows.filter(p=>values('venue')==='local'?clean(p.local)===clean(U):values('venue')==='visita'?clean(p.visita)===clean(U):Boolean(p.sedeNeutral||p.localia==='neutral'||p.neutral===true));
        if(values('result'))rows=rows.filter(p=>outcome(p)===values('result'));
      }
      if(view==='advanced'){
        if(values('from'))rows=rows.filter(p=>p.fechaPartido>=values('from'));
        if(values('to'))rows=rows.filter(p=>p.fechaPartido<=values('to'));
        if(values('month'))rows=rows.filter(p=>date(p)&&String(date(p).getMonth()+1).padStart(2,'0')===values('month'));
        if(values('weekday'))rows=rows.filter(p=>date(p)&&String(date(p).getDay())===values('weekday'));
        if(values('score'))rows=rows.filter(p=>`${p.golesLocal}-${p.golesVisita}`===values('score').replace(/\s/g,''));
        if(values('goals-for')!=='')rows=rows.filter(p=>uGoals(p)>=Number(values('goals-for')));
        if(values('goals-against')!=='')rows=rows.filter(p=>oppGoals(p)>=Number(values('goals-against')));
        if(values('stadium'))rows=rows.filter(p=>clean(getStadium(p))===clean(values('stadium')));
        if(values('scorer'))rows=rows.filter(p=>scorerMatch(p,values('scorer')));
        if(values('phase'))rows=rows.filter(p=>knockoutStage(p)===values('phase'));
        if(values('coach'))rows=rows.filter(p=>clean(p.entrenador).includes(clean(values('coach'))));
        if(values('referee'))rows=rows.filter(p=>clean(p.arbitro).includes(clean(values('referee'))));
        if(values('red-cards'))rows=rows.filter(p=>clean(p.expulsiones).includes(clean(values('red-cards'))));
        const minuteExact=values('minute-exact'), minuteFrom=values('minute-from'), minuteTo=values('minute-to');
        if(minuteExact||minuteFrom||minuteTo)rows=rows.filter(p=>(p.goleadoresU||[]).some(g=>g.minuto!=null&&(minuteExact?Number(g.minuto)===Number(minuteExact):(minuteFrom===''||Number(g.minuto)>=Number(minuteFrom))&&(minuteTo===''||Number(g.minuto)<=Number(minuteTo)))));
        if(values('goal-kind'))rows=rows.filter(p=>(p.goleadoresU||[]).some(g=>values('goal-kind')==='penal'?g.penal:g.autogol));
        if(values('player-a')&&values('player-b'))rows=rows.filter(p=>clean(p.alineacionU).includes(clean(values('player-a')))&&clean(p.alineacionU).includes(clean(values('player-b'))));
      }
      if(view==='combined'){
        const kind=values('explore');
        if(kind==='date'&&values('day')&&values('event-month'))rows=rows.filter(p=>date(p)&&date(p).getDate()===Number(values('day'))&&String(date(p).getMonth()+1).padStart(2,'0')===values('event-month'));
        if(kind==='weekday'&&values('weekday'))rows=rows.filter(p=>date(p)&&String(date(p).getDay())===values('weekday'));
        if(kind==='score'&&values('event-score'))rows=rows.filter(p=>`${p.golesLocal}-${p.golesVisita}`===values('event-score').replace(/\s/g,''));
        if(kind==='biggest-win')rows=rows.filter(p=>outcome(p)==='victoria').sort((a,b)=>(uGoals(b)-oppGoals(b))-(uGoals(a)-oppGoals(a)));
        if(kind==='most-goals')rows.sort((a,b)=>(b.golesLocal+b.golesVisita)-(a.golesLocal+a.golesVisita));
        if(kind==='clean')rows=rows.filter(p=>oppGoals(p)===0);
        if((kind==='scorers'||values('event-scorer'))&&values('event-scorer'))rows=rows.filter(p=>scorerMatch(p,values('event-scorer')));
        if(values('event-season'))rows=rows.filter(p=>String(year(p))===values('event-season'));
      }
    }
    if(view==='rivals')return [];
    if(view==='timeline'){
      if(values('event-season'))rows=rows.filter(p=>String(year(p))===values('event-season'));
      const selectedComps=selectedValues($('competition'));
      if(selectedComps.length)rows=rows.filter(p=>selectedComps.includes(p.competencia));
      const selectedRivals=selectedValues($('opponent'));
      if(selectedRivals.length)rows=rows.filter(p=>selectedRivals.some(name=>clean(rival(p))===clean(name)));
    }
    const order=values('sort'); if(order==='random')rows.sort(()=>Math.random()-.5);else rows.sort((a,b)=>order==='asc'?String(a.fechaPartido).localeCompare(String(b.fechaPartido)):String(b.fechaPartido).localeCompare(String(a.fechaPartido)));
    return rows;
  }
  function showRival(){const names=[values('rival-a'),values('rival-b')].filter(Boolean);$('rival-summary').innerHTML=names.map(name=>{const rows=matches.filter(p=>clean(rival(p))===clean(name));const t=tally(rows),sorted=rows.slice().sort((a,b)=>String(a.fechaPartido).localeCompare(String(b.fechaPartido)));return `<article class="rival-card"><h3>${esc(name)}</h3><p><strong>${t.pj}</strong> partidos · <strong>${t.v}</strong> victorias · <strong>${t.e}</strong> empates · <strong>${t.d}</strong> derrotas<br>Goles: <strong>${t.gf}–${t.gc}</strong><br>Primer partido: ${sorted[0]?esc(dateText(sorted[0])):'Sin datos'}<br>Último partido: ${sorted.at(-1)?esc(dateText(sorted.at(-1))):'Sin datos'}<br>Competiciones: ${esc(uniq(rows.map(p=>p.competencia)).join(', ')||'Sin datos')}</p></article>`}).join('')||'<div class="empty">Selecciona un rival para consultar su historial.</div>'}
  function card(p){const l=clean(p.local)===clean(U)?U:p.local,v=clean(p.visita)===clean(U)?U:p.visita,st=getStadium(p);return `<article class="match" tabindex="0" role="button" data-index="${matches.indexOf(p)}"><div class="match-main"><img class="badge" src="${esc(logo(l))}" alt="" onerror="this.hidden=true"><span class="team">${esc(l)}</span><span class="score">${esc(p.golesLocal)}–${esc(p.golesVisita)}</span><span class="team away">${esc(v)}</span><img class="badge" src="${esc(logo(v))}" alt="" onerror="this.hidden=true"></div><div class="match-meta">${esc(dateText(p))} · ${esc(p.competencia)} · ${esc(p.temporada)} · La U ${clean(p.local)===clean(U)?'local':'visitante'}${st?` · ${esc(st)}`:''}</div></article>`}
  function renderResults(reset=true){if(view==='rivals'){showRival();$('count').textContent='';$('results').innerHTML='<div class="empty">La comparación de rivales está arriba.</div>';return}current=filtered();if(reset)shown=0;const cap=view==='normal'&&values('limit')!=='all'?Math.min(current.length,Number(values('limit'))):current.length;const end=Math.min(cap,shown+pageSize);const note=cap<current.length?` · mostrando los primeros ${cap}`:'';$('count').textContent=`${current.length} partido${current.length===1?'':'s'} encontrado${current.length===1?'':'s'}${note}`;const pairA=values('player-a'),pairB=values('player-b');$('player-pair-count').textContent=pairA&&pairB?`${current.length} partidos con ${pairA} y ${pairB} en la alineación registrada.`:'';$('results').innerHTML=current.slice(0,end).map(card).join('')||'<div class="empty">No hay partidos que coincidan. Prueba otros criterios.</div>';shown=end;$('more').hidden=shown>=cap;}
  function detail(p){const st=getStadium(p);const allScorers=(p.goleadores||p.goleadoresU||[]).map(g=>`${esc(g.nombre)}${g.minuto!=null?` · ${esc(g.minuto)}′`:''}${g.penal?' · penal':''}${g.autogol?' · autogol':''}`).join('<br>')||'No disponible';const scorers=(p.goleadoresU||[]).map(g=>`${esc(g.nombre)}${g.minuto!=null?` · ${esc(g.minuto)}′`:''}${g.penal?' · penal':''}${g.autogol?' · autogol':''}`).join('<br>')||'No disponible';const fields=[['Fecha',dateText(p)],['Temporada',p.temporada],['Competición',p.competencia],['Instancia mata-mata',knockoutStage(p)||'No es mata-mata o no está informada'],['Local',p.local],['Visitante',p.visita],['Resultado U',outcome(p)==='victoria'?'Victoria':outcome(p)==='empate'?'Empate':'Derrota'],['Estadio',st||'No disponible'],['Goleadores reportados',allScorers],['Goleadores de la U',scorers],['Entrenador U',p.entrenador||'No disponible'],['Árbitro',p.arbitro||'No disponible'],['Alineación publicada',p.alineacionU||'No disponible'],['Amarillas',p.amarillas||'No disponible'],['Expulsiones',p.expulsiones||'No disponible'],['Definición por penales',p.definicionPenales||'No disponible'],['Asistencia',p.asistencia||'No disponible'],['Incidencias',p.incidencia||'No disponible'],['Detalle de fuente',p.detalleFuente||'No disponible'],['Notas',p.nota||'No disponible']];$('detail-content').innerHTML=`<p class="eyebrow">FICHA DEL PARTIDO</p><h2 class="detail-title">${esc(p.local)} vs ${esc(p.visita)}</h2><div class="detail-score">${esc(p.golesLocal)} – ${esc(p.golesVisita)}</div><div class="detail-meta">${fields.map(([a,b])=>`<div><small>${esc(a)}</small><strong>${b===allScorers||b===scorers?b:esc(b)}</strong></div>`).join('')}</div>${p.fuente?`<p class="helper"><a href="${esc(p.fuente)}" target="_blank" rel="noopener noreferrer">Consultar fuente del registro ↗</a></p>`:''}`;$('detail').showModal()}
  const titles={normal:'Búsqueda normal',advanced:'Búsqueda avanzada',combined:'Búsqueda combinada',rivals:'Historial por rival',timeline:'Cronología'};
  const help={normal:'Combina temporada, torneo, rival y resultado para encontrar encuentros.',advanced:'Los filtros se aplican juntos. Los datos complementarios solo se filtran cuando existen en el registro.',combined:'Explora efemérides, días de semana, marcadores, goleadores y récords calculados desde los partidos disponibles.',rivals:'Consulta resultados y estadísticas frente a uno o dos equipos.',timeline:'Recorre los registros por temporada, competición y rival, en orden cronológico.'};
  function setView(next){view=next;document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.view===view));$('mode-title').textContent=titles[view];$('mode-help').textContent=help[view];$('normal-fields').hidden=!['normal','advanced','combined','timeline'].includes(view);$('advanced-fields').hidden=view!=='advanced';$('combined-fields').hidden=view!=='combined';$('search-panel').hidden=view==='rivals';$('rival-panel').hidden=view!=='rivals';$('limit').closest('label').hidden=view!=='normal';$('sort').closest('label').hidden=view==='rivals';if(view==='timeline'){$('season').closest('label').hidden=true;$('event-season').closest('label').hidden=false}else{$('season').closest('label').hidden=false;$('event-season').closest('label').hidden=view!=='combined'}renderResults();}
  document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
  $('apply').addEventListener('click',()=>renderResults());$('more').addEventListener('click',()=>{const cap=view==='normal'&&values('limit')!=='all'?Math.min(current.length,Number(values('limit'))):current.length;const end=Math.min(cap,shown+pageSize);$('results').innerHTML=current.slice(0,end).map(card).join('');shown=end;$('more').hidden=shown>=cap});
  document.querySelectorAll('#search-panel select').forEach(x=>x.addEventListener('change',()=>renderResults()));document.querySelectorAll('#search-panel input').forEach(x=>x.addEventListener('input',()=>renderResults()));
  document.querySelectorAll('[data-select-all]').forEach(b=>b.addEventListener('click',()=>{const el=$(b.dataset.selectAll);[...el.options].forEach(o=>o.selected=true);syncMulti(b.dataset.selectAll);el.dispatchEvent(new Event('change',{bubbles:true}))}));
  document.querySelectorAll('[data-clear]').forEach(b=>b.addEventListener('click',()=>{const el=$(b.dataset.clear);[...el.options].forEach(o=>o.selected=false);syncMulti(b.dataset.clear);el.dispatchEvent(new Event('change',{bubbles:true}))}));
  $('clear').addEventListener('click',()=>{document.querySelectorAll('input').forEach(x=>x.value='');document.querySelectorAll('select').forEach(x=>{[...x.options].forEach(o=>o.selected=false);if(!x.multiple&&x.options.length)x.selectedIndex=0});['season','competition','opponent'].forEach(syncMulti);renderResults()});
  ['rival-a','rival-b'].forEach(id=>$(id).addEventListener('change',showRival));
  $('results').addEventListener('click',e=>{const c=e.target.closest('.match');if(c)detail(matches[Number(c.dataset.index)])});$('results').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const c=e.target.closest('.match');if(c){e.preventDefault();detail(matches[Number(c.dataset.index)])}}});
  document.querySelector('.dialog-close').addEventListener('click',()=>$('detail').close());$('detail').addEventListener('click',e=>{if(e.target===$('detail'))$('detail').close()});
  setView('normal');
  if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js'));
})();
