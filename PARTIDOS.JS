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
  const goalMinute = g => {const value=g?.minuto;if(Number.isFinite(Number(value)))return Number(value);const added=String(value??'').match(/^(\d+)\+(\d+)$/);if(added)return Number(added[1])+Number(added[2]);if(/^\d+\s*segundos?$/i.test(String(value??'')))return 1;return NaN};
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
  const seasonYears = p => [...new Set((String(p.temporada||'').match(/\d{4}/g)||[String(year(p))]).filter(y=>y!=='0'))];
  const seasons = uniq(matches.flatMap(p=>seasonYears(p)));
  const calendarYears = uniq(matches.map(p=>String(year(p))).filter(y=>y!=='0'));
  const seasonOrder = s => Number(String(s).match(/\d{4}/)?.[0] || 0);
  function competitionLabel(p){
    const comp=String(p.competencia||''), s=String(p.temporada||''), y=seasonOrder(s), m=date(p)?.getMonth()+1;
    if(/copa chile/i.test(comp))return 'Copa Nacional';
    if(/torneo de apertura/i.test(comp))return 'Copa Nacional · Apertura 2000';
    if(/campeonato nacional/i.test(comp)){
      if(/transición/i.test(s)||s==='2013')return `Liga ${y||2013}`;
      if(/clausura/i.test(s))return 'Campeonato Nacional · Clausura';
      if(/apertura/i.test(s))return 'Campeonato Nacional · Apertura';
      if((y>=2002&&y<=2009)||y===2011||y===2012||/\d{4}\/\d{4}/.test(s))return `Campeonato Nacional · ${m&&m<=6?'Clausura':'Apertura'}`;
      return 'Campeonato Nacional';
    }
    if(/amistoso/i.test(comp))return 'Amistosos';
    if(/copa libertadores/i.test(comp))return 'Copa Libertadores';
    if(/copa sudamericana/i.test(comp))return 'Copa Sudamericana';
    if(/copa mercosur/i.test(comp))return 'Copa Mercosur';
    if(/copa suruga bank/i.test(comp))return 'Copa Suruga Bank';
    if(/copa de la liga/i.test(comp))return 'Copa de la Liga';
    if(/supercopa/i.test(comp))return 'Supercopa';
    if(/liguilla pre-libertadores/i.test(comp))return 'Liguilla Pre-Libertadores';
    return comp;
  }
  const competitionOrder=['Campeonato Nacional','Campeonato Nacional · Apertura','Campeonato Nacional · Clausura','Liga 2013','Liga 2017','Copa Libertadores','Copa Nacional','Copa Nacional · Apertura 2000','Copa de la Liga','Supercopa','Copa Sudamericana','Copa Mercosur','Copa Suruga Bank','Liguilla Pre-Libertadores','Amistosos'];
  const competitionItems = [...new Map(matches.map(p=>{const label=competitionLabel(p);return [label,{key:label,label,competition:label}]})).values()].sort((a,b)=>competitionOrder.indexOf(a.label)-competitionOrder.indexOf(b.label));
  const rivals = uniq(matches.map(rival));
  const intlClubs = new Map(Object.entries({
    'Alianza Lima':'Perú','Universitario':'Perú','Universitario de Lima':'Perú','Sport Boys':'Perú','Nacional':'Uruguay','Peñarol':'Uruguay','River Plate de Montevideo':'Uruguay','Defensor Sporting':'Uruguay','Fénix':'Uruguay','Liverpool de Montevideo':'Uruguay','Internacional':'Brasil','Botafogo':'Brasil','Corinthians':'Brasil','Cruzeiro':'Brasil','Flamengo':'Brasil','Fluminense':'Brasil','Gremio':'Brasil','Palmeiras':'Brasil','Santos':'Brasil','Sao Paulo':'Brasil','Vasco da Gama':'Brasil','Boca Juniors':'Argentina','River Plate':'Argentina','Racing':'Argentina','Racing Club':'Argentina','Newell\'s Old Boys':'Argentina','Godoy Cruz':'Argentina','Independiente':'Argentina','Lanús':'Argentina','Quilmes':'Argentina','San Lorenzo':'Argentina','Argentinos Juniors':'Argentina','Estudiantes de La Plata':'Argentina','Velez Sarsfield':'Argentina','Olimpia':'Paraguay','Nacional (Paraguay)':'Paraguay','Cerro Porteño':'Paraguay','Libertad':'Paraguay','Guaraní':'Paraguay','Emelec':'Ecuador','Liga Deportiva Universitaria':'Ecuador','Deportivo Quito':'Ecuador','Independiente del Valle':'Ecuador','América de Cali':'Colombia','Atlético Nacional':'Colombia','Deportivo Cali':'Colombia','Boyacá Chicó':'Colombia','Jaguares':'Colombia','Aurora':'Bolivia','Oriente Petrolero':'Bolivia','Real Potosí':'Bolivia','The Strongest':'Bolivia','Caracas FC':'Venezuela','CD Lara':'Venezuela','Carabobo':'Venezuela','Atlante':'México','Atlas':'México','Cruz Azul':'México','Dorados de Culiacán':'México','Guadalajara':'México','Pachuca':'México','Kashima Antlers':'Japón'}));
  const countryFor = name => intlClubs.get(name)||(/^(?:Nacional|Olimpia)$/i.test(name)?'Internacional': 'Chile');
  const rawStadium = p => p.estadio || stadiums[`${p.temporada}|${p.competencia}|${p.fechaPartido}`] || stadiums[`${year(p)}|${p.competencia}|${p.fechaPartido}`] || '';
  function normalizeStadium(value){
    let s=String(value||'').trim().replace(/Ã‘/g,'Ñ').replace(/Ã±/g,'ñ').replace(/Ã¡/g,'á').replace(/Ã³/g,'ó').replace(/Ã©/g,'é').replace(/Ãº/g,'ú').replace(/[“”]/g,'"').replace(/\s+/g,' ');
    const n=clean(s);
    if(!n)return '';
    // Canonical names follow the national stadium list supplied by the user.
    // Each rule reads only the stadium string; the opposing club is never used.
    if(/sancarlosdeapoquindo|claroarena/.test(n))return 'Claro Arena (San Carlos de Apoquindo), Las Condes, Santiago';
    if(/(?:^|estadio)santalaura/.test(n))return 'Estadio Santa Laura, Santiago';
    if(/collao|esterroa/.test(n))return 'Estadio Ester Roa Rebolledo, Concepción';
    if(/eliasfigueroa/.test(n))return 'Estadio Elías Figueroa Brander, Valparaíso';
    if(/sausalito/.test(n))return 'Estadio Sausalito, Viña del Mar';
    if(/laportada/.test(n))return 'Estadio La Portada, La Serena';
    if(/elteniente/.test(n))return 'Estadio El Teniente, Rancagua';
    if(/monumental.*(?:macul|santiago)|(?:macul|santiago).*monumental|hoyodepedrero/.test(n))return 'Estadio Monumental David Arellano, Santiago';
    if(/nacional/.test(n)&&/(?:nunoa|santiago|stgo|julio martinez)/.test(n))return 'Estadio Nacional Julio Martínez, Santiago';
    if(/(?:^|estadio)nacional/.test(n)&&!/(?:lima|peru|uruguay)/.test(n))return 'Estadio Nacional Julio Martínez, Santiago';
    if(/municipal.*calama|calama.*municipal|zorrosdeldesierto/.test(n))return 'Estadio Zorros del Desierto, Calama';
    if(/elcobre/.test(n))return 'Estadio El Cobre, El Salvador';
    if(/playaancha|eliasfigueroa/.test(n))return 'Estadio Elías Figueroa Brander, Valparaíso';
    if(/fiscal.*talca|talca.*fiscal/.test(n))return 'Estadio Fiscal de Talca';
    if(/tierradecampeones|cavancha/.test(n))return 'Estadio Tierra de Campeones, Iquique';
    if(/germanbecker/.test(n))return 'Estadio Germán Becker, Temuco';
    if(/municipal.*sanfelipe|sanfelipe.*municipal/.test(n))return 'Estadio Municipal Javier Muñoz Delgado, San Felipe';
    if(/cap|lashigueras/.test(n)&&/talcahuano/.test(n))return 'Estadio Huachipato-CAP Acero, Talcahuano';
    if(/franciscosanchezrumoroso|sanchezrumoroso/.test(n))return 'Estadio Francisco Sánchez Rumoroso, Coquimbo';
    if(/bicentenario/.test(n)&&/coquimbo/.test(n))return 'Estadio Francisco Sánchez Rumoroso, Coquimbo';
    if(/regional.*antofagasta|calvoybascunan/.test(n))return 'Estadio Regional Calvo y Bascuñán, Antofagasta';
    if(/bicentenario.*laflorida|municipal.*laflorida|laflorida.*bicentenario/.test(n))return 'Estadio Bicentenario de La Florida, Santiago';
    if(/luciofarina|municipal.*quillota|quillota.*municipal/.test(n))return 'Estadio Lucio Fariña Fernández, Quillota';
    if(/nicolaschahuan/.test(n))return 'Estadio Nicolás Chahuán Nazar, La Calera';
    if(/nelsonoyarzun/.test(n))return 'Estadio Nelson Oyarzún Arenas, Chillán';
    if(/chinquih?ue|chinquijue|bicentenariopuertomontt/.test(n))return 'Estadio Bicentenario Chinquihue, Puerto Montt';
    if(/municipal.*puertomontt|puertomontt.*municipal/.test(n))return 'Estadio Bicentenario Chinquihue, Puerto Montt';
    if(/rubenmarcos|parqueschott/.test(n))return 'Estadio Rubén Marcos Peralta, Osorno';
    if(/carlosdittborn/.test(n))return 'Estadio Carlos Dittborn, Arica';
    if(/lagranja/.test(n))return 'Estadio La Granja, Curicó';
    if(/luisvalenzuelahermosilla/.test(n))return 'Estadio Luis Valenzuela Hermosilla, Copiapó';
    if(/municipal.*cisterna/.test(n))return 'Estadio Municipal de La Cisterna, Santiago';
    if(/municipal.*lapintana/.test(n))return 'Estadio Municipal de La Pintana, Santiago';
    if(/leonelsanchezlineros/.test(n))return 'Estadio Municipal Leonel Sánchez Lineros, Recoleta';
    if(/municipal.*lobarnechea/.test(n))return 'Estadio Municipal de Lo Barnechea, Santiago';
    if(/luisnavarroaviles/.test(n))return 'Estadio Municipal Luis Navarro Avilés, San Bernardo';
    if(/javiermunozdelgado/.test(n))return 'Estadio Municipal Javier Muñoz Delgado, San Felipe';
    if(/albertolarraguibel/.test(n))return 'Estadio Municipal Alberto Larraguibel, Angol';
    if(/joaquinmunozgarcia/.test(n))return 'Estadio Joaquín Muñoz García, Santa Cruz';
    if(/diaguita/.test(n))return 'Estadio Diaguita, Ovalle';
    if(/municipal.*salamanca/.test(n))return 'Estadio Municipal de Salamanca';
    if(/olegariohenriquez/.test(n))return 'Estadio Municipal Olegario Henríquez, San Antonio';
    if(/atleticomunicipal/.test(n))return 'Estadio Atlético Municipal, Concón';
    if(/municipal.*sanjoaquin/.test(n))return 'Estadio Municipal de San Joaquín, Santiago';
    if(/municipal.*penalolen/.test(n))return 'Estadio Municipal de Peñalolén, Santiago';
    if(/municipal.*puentealto/.test(n))return 'Estadio Municipal de Puente Alto';
    if(/municipal.*chimbarongo/.test(n))return 'Estadio Municipal de Chimbarongo';
    if(/luisfigueroa/.test(n))return 'Estadio Luis Figueroa, Cabrero';
    if(/donnmuller/.test(n))return 'Estadio Enrique Donn Müller, Constitución';
    if(/municipal.*elalto/.test(n))return 'Estadio Municipal El Alto, Nueva Imperial';
    if(/elmorro/.test(n))return 'Estadio El Morro, Talcahuano';
    if(/municipal.*quintero|raulvargasverdejo/.test(n))return 'Estadio Raúl Vargas Verdejo, Quintero';
    if(/patriciomekis/.test(n))return 'Estadio Municipal Patricio Mekis, Rancagua';
    if(/guillermosaavedra/.test(n))return 'Estadio Municipal Guillermo Saavedra, Rancagua';
    if(/lautarodebuin|lautaro/.test(n))return 'Estadio Lautaro de Buin, Buin';
    if(/federicoschwager/.test(n))return 'Estadio Federico Schwager, Coronel';
    if(/municipal.*losandes/.test(n))return 'Estadio Municipal de Los Andes';
    if(/guillermoguzmandiaz/.test(n))return 'Estadio Municipal Guillermo Guzmán Díaz, Rengo';
    if(/augustorodriguez/.test(n))return 'Estadio Municipal Augusto Rodríguez, San Vicente de Tagua Tagua';
    if(/jorgesilvavalen/.test(n))return 'Estadio Jorge Silva Valenzuela, San Fernando';
    if(/manuelrojasdelrio/.test(n))return 'Estadio Manuel Rojas del Río, Colina';
    if(/santiagobueras/.test(n))return 'Estadio Municipal Santiago Bueras, Maipú';
    if(/olimpicodecuyuncavi/.test(n))return 'Estadio Olímpico de Cuyuncaví, Curacaví';
    if(/lasgolondrinas/.test(n))return 'Estadio Las Golondrinas, Hualpén';
    if(/facela/.test(n))return 'Estadio Facela, Laja';
    if(/nelsonrojas/.test(n))return 'Estadio Nelson Rojas, Vallenar';
    if(/felixgallardo/.test(n))return 'Estadio Félix Gallardo, Valdivia';
    if(/municipal.*conchali/.test(n))return 'Estadio Municipal de Conchalí';
    if(/fiscalnelsonvalenzuelarojas/.test(n))return 'Estadio Fiscal Nelson Valenzuela Rojas, Parral';
    if(/municipal.*hualqui/.test(n))return 'Estadio Municipal de Hualqui';
    if(/municipal.*nacimiento/.test(n))return 'Estadio Municipal de Nacimiento';
    if(/municipal.*losangeles/.test(n))return 'Estadio Municipal de Los Ángeles';
    if(/municipal.*mejillones/.test(n))return 'Estadio Municipal de Mejillones';
    if(/ascaniocortes/.test(n))return 'Estadio Ascanio Cortés Torres, Tocopilla';
    if(/robertobravo/.test(n))return 'Por confirmar · Melipilla';
    if(/lucaspachecotoro/.test(n))return 'Por confirmar · Talagante';
    if(/fiscal.*losangeles|losangeles.*fiscal/.test(n))return 'Por confirmar · Los Ángeles';
    if(/^illapel$/.test(n))return 'Por confirmar · Illapel';
    if(/^\?\s*,?\s*uruguay\.?$/i.test(s))return 'Por confirmar · Uruguay';
    if(/^asuncionparaguay$/.test(n))return 'Por confirmar · Asunción, Paraguay';
    if(/^medellincolombia$/.test(n))return 'Por confirmar · Medellín, Colombia';
    if(/^\??cabildo$/.test(n))return 'Por confirmar · Cabildo';
    return s.replace(/, Santiago de Chile\.?$/i,', Santiago').replace(/, Stgo\.?(?: de Chile)?\.?$/i,', Santiago').replace(/, Valparaiso\.?$/i,', Valparaíso').replace(/, Chillan\.?$/i,', Chillán').replace(/\.$/,'');
  }
  const getStadium = p => normalizeStadium(rawStadium(p));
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
  fill('event-season',calendarYears); fill('rival-a',rivals,'Selecciona un rival'); fill('rival-b',rivals,'No comparar'); fill('stadium',nationalStadiums,'Todos los estadios nacionales'); fill('phase',phases,'Todas las instancias mata-mata');
  $('players-list').innerHTML=players.map(p=>`<option value="${esc(p)}"></option>`).join('');
  function syncMulti(id){const select=$(id),list=$(`${id}-options`);list.querySelectorAll('input[type="checkbox"]').forEach(c=>{const opt=[...select.options].find(o=>o.value===c.value);c.checked=!!opt?.selected})}
  function mountMulti(id,vals){const select=$(id),list=$(`${id}-options`),search=document.querySelector(`[data-search-options="${id}"]`);if(!select||!list||!search)throw new Error(`No se pudo iniciar el filtro ${id}`);select.innerHTML=vals.map(v=>`<option value="${esc(v)}"></option>`).join('');list.innerHTML=vals.map(v=>`<div class="multi-option"><input type="checkbox" aria-label="${esc(v)}" value="${esc(v)}"><span>${esc(v)}</span></div>`).join('');list.addEventListener('change',e=>{if(e.target.matches('input[type="checkbox"]')){const option=[...select.options].find(o=>o.value===e.target.value);if(option)option.selected=e.target.checked;select.dispatchEvent(new Event('change',{bubbles:true}))}});search.addEventListener('input',e=>{const q=clean(e.target.value);list.querySelectorAll('.multi-option').forEach(row=>row.hidden=!clean(row.textContent).includes(q))})}
  try{mountMulti('season',seasons);mountMulti('opponent',rivals);mountMulti('competition',competitionItems.map(x=>x.label));}catch(err){console.error(err)}
  const opponentList=$('opponent-options');
  if(opponentList){const rows=[...opponentList.querySelectorAll('.multi-option')];const domestic=rows.filter(row=>countryFor(row.querySelector('input').value)==='Chile').sort((a,b)=>a.textContent.localeCompare(b.textContent,'es'));const abroad=rows.filter(row=>countryFor(row.querySelector('input').value)!=='Chile');const heading=(title,cls)=>{const h=document.createElement('div');h.className=`multi-group-title ${cls}`;h.textContent=title;return h};const grouped=[heading('NACIONALES · CHILE','domestic-title'),...domestic];const countries=uniq(abroad.map(row=>countryFor(row.querySelector('input').value))).sort((a,b)=>a.localeCompare(b,'es'));for(const country of countries)grouped.push(heading(country.toLocaleUpperCase('es'),'international-title'),...abroad.filter(row=>countryFor(row.querySelector('input').value)===country).sort((a,b)=>a.textContent.localeCompare(b.textContent,'es')));opponentList.replaceChildren(...grouped);const countrySelect=$('rival-country');countries.forEach(country=>{const option=document.createElement('option');option.value=country;option.textContent=country;countrySelect.append(option)})}
  const months=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  months.forEach((m,i)=>{const o=document.createElement('option');o.value=String(i+1).padStart(2,'0');o.textContent=m;$('event-month').append(o)});
  const minYear=Math.min(...matches.map(year).filter(Boolean)), maxYear=Math.max(...matches.map(year).filter(Boolean));
  $('coverage').textContent=minYear<=2000?`Archivo actual: ${matches.length} partidos · ${minYear}–${maxYear}. El detalle disponible varía según el registro histórico.`:`Archivo actual: ${matches.length} partidos · ${minYear}–${maxYear}. La base recibida no incluye registros de 2000–${minYear-1}.`;
  const tally = rows => ({pj:rows.length,v:rows.filter(p=>outcome(p)==='victoria').length,e:rows.filter(p=>outcome(p)==='empate').length,d:rows.filter(p=>outcome(p)==='derrota').length,gf:rows.reduce((n,p)=>n+uGoals(p),0),gc:rows.reduce((n,p)=>n+oppGoals(p),0)});
  const total=tally(matches); $('stats').innerHTML=[['PARTIDOS REGISTRADOS',total.pj],['VICTORIAS',total.v],['GOLES A FAVOR',total.gf],['GOLES EN CONTRA',total.gc]].map(([a,b])=>`<article class="stat"><small>${a}</small><strong>${b}</strong></article>`).join('');
  let view='advanced', shown=0, current=[]; const pageSize=30;
  const normalIds=['season','competition','opponent','scope','venue','result'];
  const advIds=['stadium','scorer','phase','coach','player-a','player-b','minute-exact','minute-from','minute-to','goal-kind','red-cards'];
  const combinedIds=['explore','day','event-month','event-season','event-scorer','event-score'];
  const values=id=>$(id).value;
  const selectedValues=el=>[...el.selectedOptions].map(o=>o.value).filter(Boolean);
  function scorerMatch(p,needle){return [...(p.goleadores||[]),...(p.goleadoresU||[])].some(g=>clean(g.nombre).includes(clean(needle)))}
  function filtered(){let rows=matches.slice();
    if(['normal','advanced','players','combined'].includes(view)){
      if(['normal','advanced','players','combined'].includes(view)){
        const selected=selectedValues($('season'));
        if(selected.length) rows=rows.filter(p=>selected.some(y=>seasonYears(p).includes(y)));
        const selectedComps=selectedValues($('competition'));
        if(selectedComps.length)rows=rows.filter(p=>selectedComps.includes(competitionLabel(p)));
        const selectedRivals=selectedValues($('opponent'));
        if(selectedRivals.length)rows=rows.filter(p=>selectedRivals.some(name=>clean(rival(p))===clean(name)));
        if(values('scope'))rows=rows.filter(p=>{const intl=/libertadores|sudamericana|mercosur|recopa|suruga|internacional/i.test(p.competencia);return values('scope')==='internacional'?intl:!intl});
        if(values('venue'))rows=rows.filter(p=>values('venue')==='local'?clean(p.local)===clean(U):values('venue')==='visita'?clean(p.visita)===clean(U):Boolean(p.sedeNeutral||p.localia==='neutral'||p.neutral===true));
        if(values('result'))rows=rows.filter(p=>outcome(p)===values('result'));
      }
      if(view==='advanced'||view==='players'){
        if(values('stadium'))rows=rows.filter(p=>clean(getStadium(p))===clean(values('stadium')));
        if(values('scorer'))rows=rows.filter(p=>scorerMatch(p,values('scorer')));
        if(values('phase'))rows=rows.filter(p=>knockoutStage(p)===values('phase'));
        if(values('coach'))rows=rows.filter(p=>clean(p.entrenador).includes(clean(values('coach'))));
        if(values('red-cards'))rows=rows.filter(p=>clean(p.expulsiones).includes(clean(values('red-cards'))));
        const minuteExact=values('minute-exact'), minuteFrom=values('minute-from'), minuteTo=values('minute-to');
        if(minuteExact||minuteFrom||minuteTo)rows=rows.filter(p=>(p.goleadoresU||[]).some(g=>{const minute=goalMinute(g);return Number.isFinite(minute)&&(minuteExact?minute===Number(minuteExact):(minuteFrom===''||minute>=Number(minuteFrom))&&(minuteTo===''||minute<=Number(minuteTo)))}));
        if(values('goal-kind'))rows=rows.filter(p=>(p.goleadoresU||[]).some(g=>values('goal-kind')==='penal'?g.penal:g.autogol));
        if(view==='players'&&values('player-a'))rows=rows.filter(p=>clean(p.alineacionU).includes(clean(values('player-a'))));
        if(view==='players'&&values('player-b'))rows=rows.filter(p=>clean(p.alineacionU).includes(clean(values('player-b'))));
        if(view==='advanced'&&values('player-a')&&values('player-b'))rows=rows.filter(p=>clean(p.alineacionU).includes(clean(values('player-a')))&&clean(p.alineacionU).includes(clean(values('player-b'))));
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
      if(selectedComps.length)rows=rows.filter(p=>selectedComps.includes(competitionLabel(p)));
      const selectedRivals=selectedValues($('opponent'));
      if(selectedRivals.length)rows=rows.filter(p=>selectedRivals.some(name=>clean(rival(p))===clean(name)));
    }
    const order=values('sort'); if(order==='random')rows.sort(()=>Math.random()-.5);else rows.sort((a,b)=>order==='asc'?String(a.fechaPartido).localeCompare(String(b.fechaPartido)):String(b.fechaPartido).localeCompare(String(a.fechaPartido)));
    return rows;
  }
  function showRival(){const names=[values('rival-a'),values('rival-b')].filter(Boolean);$('rival-summary').innerHTML=names.map(name=>{const rows=matches.filter(p=>clean(rival(p))===clean(name));const t=tally(rows),sorted=rows.slice().sort((a,b)=>String(a.fechaPartido).localeCompare(String(b.fechaPartido)));return `<article class="rival-card"><h3>${esc(name)}</h3><p><strong>${t.pj}</strong> partidos · <strong>${t.v}</strong> victorias · <strong>${t.e}</strong> empates · <strong>${t.d}</strong> derrotas<br>Goles: <strong>${t.gf}–${t.gc}</strong><br>Primer partido: ${sorted[0]?esc(dateText(sorted[0])):'Sin datos'}<br>Último partido: ${sorted.at(-1)?esc(dateText(sorted.at(-1))):'Sin datos'}<br>Competiciones: ${esc(uniq(rows.map(p=>p.competencia)).join(', ')||'Sin datos')}</p></article>`}).join('')||'<div class="empty">Selecciona un rival para consultar su historial.</div>'}
  function card(p){const l=clean(p.local)===clean(U)?U:p.local,v=clean(p.visita)===clean(U)?U:p.visita,st=getStadium(p),scorers=(p.goleadoresU||[]).map(g=>`${g.nombre}${g.minuto!=null?` ${g.minuto}′`:''}`).join(', ');return `<article class="match" tabindex="0" role="button" data-index="${matches.indexOf(p)}"><div class="match-main"><img class="badge" src="${esc(logo(l))}" alt="" onerror="this.hidden=true"><span class="team">${esc(l)}</span><span class="score">${esc(p.golesLocal)}–${esc(p.golesVisita)}</span><span class="team away">${esc(v)}</span><img class="badge" src="${esc(logo(v))}" alt="" onerror="this.hidden=true"></div><div class="match-meta">${esc(dateText(p))} · ${esc(competitionLabel(p))} · La U ${clean(p.local)===clean(U)?'local':'visitante'}${st?` · ${esc(st)}`:''}${p.fase?` · ${esc(p.fase)}`:''}</div>${scorers?`<div class="match-scorers">Goles U: ${esc(scorers)}</div>`:''}</article>`}
  function renderSummary(rows){const t=tally(rows),scorers=new Map(),rivalStats=new Map(),competitionStats=new Map(),yearsMap=new Map();for(const p of rows){for(const g of (p.goleadoresU||[])){if(g?.nombre&&!g.autogol)scorers.set(g.nombre,(scorers.get(g.nombre)||0)+1)}const opp=rival(p),old=rivalStats.get(opp)||{pj:0,v:0,e:0,d:0};old.pj++;old[outcome(p)==='victoria'?'v':outcome(p)==='empate'?'e':'d']++;rivalStats.set(opp,old);const comp=competitionLabel(p),ct=competitionStats.get(comp)||{pj:0,v:0,e:0,d:0,gf:0,gc:0};ct.pj++;ct[outcome(p)==='victoria'?'v':outcome(p)==='empate'?'e':'d']++;ct.gf+=uGoals(p);ct.gc+=oppGoals(p);competitionStats.set(comp,ct);const yr=String(year(p)||'Sin año');yearsMap.set(yr,(yearsMap.get(yr)||0)+1)}const top=[...scorers].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'es')).slice(0,5),topRivals=[...rivalStats].sort((a,b)=>b[1].pj-a[1].pj||a[0].localeCompare(b[0],'es')).slice(0,5),comps=[...competitionStats].sort((a,b)=>b[1].pj-a[1].pj||a[0].localeCompare(b[0],'es')),years=[...yearsMap].filter(([y])=>y!=='Sin año').sort((a,b)=>Number(a[0])-Number(b[0])).slice(-12),home=tally(rows.filter(p=>clean(p.local)===clean(U))),away=tally(rows.filter(p=>clean(p.visita)===clean(U))),maxYear=Math.max(1,...years.map(x=>x[1])),winPct=t.pj?Math.round(t.v/t.pj*100):0;const bar=(label,n,total,kind='')=>`<div class="stat-bar-row"><span>${esc(label)}</span><div class="stat-bar-track"><i class="${kind}" style="width:${total?Math.max(n?3:0,n/total*100):0}%"></i></div><b>${n}</b></div>`;const venue=(label,x)=>`<article class="venue-stat"><h4>${label}</h4><strong>${x.pj} <small>partidos</small></strong><p>${x.v} ganados · ${x.e} empatados · ${x.d} perdidos</p><p>${x.gf} goles a favor · ${x.gc} en contra</p></article>`;$('search-summary').innerHTML=`<section class="dashboard-kpis"><article class="kpi-main"><small>PARTIDOS ANALIZADOS</small><strong>${t.pj}</strong><span>${winPct}% de victorias</span></article><article><small>GANADOS</small><strong>${t.v}</strong></article><article><small>EMPATADOS</small><strong>${t.e}</strong></article><article><small>PERDIDOS</small><strong>${t.d}</strong></article><article><small>GOLES U</small><strong>${t.gf}</strong></article><article><small>GOLES RECIBIDOS</small><strong>${t.gc}</strong></article><article><small>DIFERENCIA</small><strong>${t.gf-t.gc>0?'+':''}${t.gf-t.gc}</strong></article></section><div class="dashboard-grid"><article class="dashboard-card"><div class="dashboard-title"><span>01</span><h3>Balance de resultados</h3></div><div class="outcome-total"><strong>${t.pj}</strong><span>partidos</span><em>${winPct}% victorias</em></div>${bar('Victoria',t.v,t.pj,'win')}${bar('Empate',t.e,t.pj,'draw')}${bar('Derrota',t.d,t.pj,'loss')}</article><article class="dashboard-card"><div class="dashboard-title"><span>02</span><h3>La U según localía</h3></div><div class="venue-grid">${venue('EN CASA',home)}${venue('DE VISITA',away)}</div></article><article class="dashboard-card"><div class="dashboard-title"><span>03</span><h3>Goleadores principales</h3></div>${top.length?`<ol class="ranking-list">${top.map(([name,n],i)=>`<li><span class="rank-number">${String(i+1).padStart(2,'0')}</span><span>${esc(name)}</span><b>${n}<small> goles</small></b></li>`).join('')}</ol>`:'<p class="stat-empty">No hay goleadores registrados en esta selección.</p>'}</article><article class="dashboard-card"><div class="dashboard-title"><span>04</span><h3>Rivales más frecuentes</h3></div>${topRivals.length?`<ol class="ranking-list">${topRivals.map(([name,x],i)=>`<li><span class="rank-number">${String(i+1).padStart(2,'0')}</span><span>${esc(name)}<small>${x.v}G · ${x.e}E · ${x.d}P</small></span><b>${x.pj}<small> pj</small></b></li>`).join('')}</ol>`:'<p class="stat-empty">No hay rivales en esta selección.</p>'}</article><article class="dashboard-card dashboard-wide"><div class="dashboard-title"><span>05</span><h3>Desglose por competición</h3></div><div class="table-scroll"><table class="competition-table"><thead><tr><th>Competición</th><th>PJ</th><th>G</th><th>E</th><th>P</th><th>GF</th><th>GC</th></tr></thead><tbody>${comps.length?comps.map(([name,x])=>`<tr><td>${esc(name)}</td><td>${x.pj}</td><td>${x.v}</td><td>${x.e}</td><td>${x.d}</td><td>${x.gf}</td><td>${x.gc}</td></tr>`).join(''):'<tr><td colspan="7">No hay datos para mostrar.</td></tr>'}</tbody></table></div></article><article class="dashboard-card dashboard-wide"><div class="dashboard-title"><span>06</span><h3>Actividad por temporada</h3></div><div class="year-bars">${years.map(([yr,n])=>`<div class="year-bar"><b>${n}</b><i style="height:${Math.max(4,n/maxYear*100)}%"></i><span>${esc(yr)}</span></div>`).join('')||'<p class="stat-empty">No hay temporadas con año definido.</p>'}</div></article></div>`;}
  function renderResults(reset=true){if(view==='rivals'){showRival();const names=[values('rival-a'),values('rival-b')].filter(Boolean);current=names.length?matches.filter(p=>names.some(n=>clean(rival(p))===clean(n))):[];shown=Math.min(current.length,pageSize);$('count').textContent=`${current.length} partido${current.length===1?'':'s'} frente a los rivales seleccionados`;$('search-summary').innerHTML='';$('results').innerHTML=current.length?current.slice(0,shown).map(card).join(''):'<div class="empty">Selecciona un rival para ver sus partidos.</div>';$('more').hidden=shown>=current.length;return}current=filtered();if(reset)shown=0;$('count').textContent=`${current.length} partido${current.length===1?'':'s'} encontrado${current.length===1?'':'s'}`;renderSummary(current);const pairA=values('player-a'),pairB=values('player-b');$('player-pair-count').textContent=pairA&&pairB?`${current.length} partidos con ${pairA} y ${pairB} en la alineación registrada.`:'';const cap=['normal','advanced'].includes(view)&&values('limit')!=='all'?Math.min(current.length,Number(values('limit'))):current.length;shown=Math.min(cap,Math.max(shown,pageSize));$('results').innerHTML=current.length?current.slice(0,shown).map(card).join(''):'<div class="empty">No hay partidos que coincidan con estos filtros.</div>';$('more').hidden=shown>=cap;}
  function detail(p){const st=getStadium(p);const allScorers=(p.goleadores||p.goleadoresU||[]).map(g=>`${esc(g.nombre)}${g.minuto!=null?` · ${esc(g.minuto)}′`:''}${g.penal?' · penal':''}${g.autogol?' · autogol':''}`).join('<br>')||'No disponible';const scorers=(p.goleadoresU||[]).map(g=>`${esc(g.nombre)}${g.minuto!=null?` · ${esc(g.minuto)}′`:''}${g.penal?' · penal':''}${g.autogol?' · autogol':''}`).join('<br>')||'No disponible';const fields=[['Fecha',dateText(p)],['Temporada',p.temporada],['Competición',competitionLabel(p)],['Instancia mata-mata',knockoutStage(p)||'No es mata-mata o no está informada'],['Local',p.local],['Visitante',p.visita],['Resultado U',outcome(p)==='victoria'?'Victoria':outcome(p)==='empate'?'Empate':'Derrota'],['Estadio',st||'No disponible'],['Goleadores reportados',allScorers],['Goleadores de la U',scorers],['Entrenador U',p.entrenador||'No disponible'],['Alineación publicada',p.alineacionU||'No disponible'],['Expulsiones',p.expulsiones||'No disponible'],['Definición por penales',p.definicionPenales||'No disponible'],['Asistencia',p.asistencia||'No disponible'],['Incidencias',p.incidencia||'No disponible'],['Detalle de fuente',p.detalleFuente||'No disponible'],['Notas',p.nota||'No disponible']];$('detail-content').innerHTML=`<p class="eyebrow">FICHA DEL PARTIDO</p><h2 class="detail-title">${esc(p.local)} vs ${esc(p.visita)}</h2><div class="detail-score">${esc(p.golesLocal)} – ${esc(p.golesVisita)}</div><div class="detail-meta">${fields.map(([a,b])=>`<div><small>${esc(a)}</small><strong>${b===allScorers||b===scorers?b:esc(b)}</strong></div>`).join('')}</div>${p.fuente?`<p class="helper"><a href="${esc(p.fuente)}" target="_blank" rel="noopener noreferrer">Consultar fuente del registro ↗</a></p>`:''}`;$('detail').showModal()}
  const titles={normal:'Búsqueda avanzada',advanced:'Búsqueda avanzada',players:'Búsqueda por jugadores',combined:'Búsqueda combinada',rivals:'Historial por rival',timeline:'Cronología'};
  const help={normal:'Combina temporada, torneo, rival y resultado para encontrar encuentros.',advanced:'Filtra por goleadores, minutos, estadios, instancias, entrenador y expulsiones.',players:'Cruza hasta dos jugadores con la alineación registrada y consulta sus partidos en común.',combined:'Explora efemérides, días de semana, marcadores, goleadores y récords calculados desde los partidos disponibles.',rivals:'Consulta resultados y estadísticas frente a uno o dos equipos.',timeline:'Recorre los registros por temporada, competición y rival, en orden cronológico.'};
  function setView(next){view=next;document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.view===view));$('mode-title').textContent=titles[view];$('mode-help').textContent=help[view];$('normal-fields').hidden=!['normal','advanced','players','combined','timeline'].includes(view);$('advanced-fields').hidden=!['normal','advanced'].includes(view);$('player-fields').hidden=view!=='players';$('combined-fields').hidden=view!=='combined';$('search-panel').hidden=view==='rivals';$('rival-panel').hidden=view!=='rivals';$('limit').closest('label').hidden=!['normal','advanced'].includes(view);$('sort').closest('label').hidden=view==='rivals';if(view==='timeline'){$('season').closest('label').hidden=true;$('event-season').closest('label').hidden=false}else{$('season').closest('label').hidden=false;$('event-season').closest('label').hidden=view!=='combined'}renderResults();}
  document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
  $('apply').addEventListener('click',()=>renderResults());$('more').addEventListener('click',()=>{const cap=['normal','advanced'].includes(view)&&values('limit')!=='all'?Math.min(current.length,Number(values('limit'))):current.length;const end=Math.min(cap,shown+pageSize);$('results').insertAdjacentHTML('beforeend',current.slice(shown,end).map(card).join(''));shown=end;$('more').hidden=shown>=cap});
  document.querySelectorAll('#search-panel select').forEach(x=>x.addEventListener('change',()=>renderResults()));document.querySelectorAll('#search-panel input').forEach(x=>x.addEventListener('input',()=>renderResults()));
  document.querySelectorAll('[data-select-all]').forEach(b=>b.addEventListener('click',()=>{const el=$(b.dataset.selectAll);[...el.options].forEach(o=>o.selected=true);syncMulti(b.dataset.selectAll);el.dispatchEvent(new Event('change',{bubbles:true}))}));
  document.querySelectorAll('[data-clear]').forEach(b=>b.addEventListener('click',()=>{const el=$(b.dataset.clear);[...el.options].forEach(o=>o.selected=false);syncMulti(b.dataset.clear);el.dispatchEvent(new Event('change',{bubbles:true}))}));
  document.querySelectorAll('[data-rival-group]').forEach(b=>b.addEventListener('click',()=>{const mode=b.dataset.rivalGroup;const el=$('opponent');[...el.options].forEach(o=>{const country=countryFor(o.value);o.selected=mode==='clear'?false:mode==='chile'?country==='Chile':mode==='international'?country!=='Chile':mode.startsWith('country:')?country===mode.slice(8):false});syncMulti('opponent');el.dispatchEvent(new Event('change',{bubbles:true}))}));
  $('rival-country').addEventListener('change',e=>{const country=e.target.value;if(!country)return;const el=$('opponent');[...el.options].forEach(o=>o.selected=countryFor(o.value)===country);syncMulti('opponent');el.dispatchEvent(new Event('change',{bubbles:true}));e.target.selectedIndex=0});
  $('clear').addEventListener('click',()=>{document.querySelectorAll('input').forEach(x=>x.value='');document.querySelectorAll('select').forEach(x=>{[...x.options].forEach(o=>o.selected=false);if(!x.multiple&&x.options.length)x.selectedIndex=0});['season','competition','opponent'].forEach(syncMulti);renderResults()});
  ['rival-a','rival-b'].forEach(id=>$(id).addEventListener('change',showRival));
  $('results').addEventListener('click',e=>{const c=e.target.closest('.match');if(c)detail(matches[Number(c.dataset.index)])});$('results').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const c=e.target.closest('.match');if(c){e.preventDefault();detail(matches[Number(c.dataset.index)])}}});
  document.querySelector('.dialog-close').addEventListener('click',()=>$('detail').close());$('detail').addEventListener('click',e=>{if(e.target===$('detail'))$('detail').close()});
  setView('advanced');
  if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js'));
})();
