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
  // Normaliza acentos dañados, puntuación y abreviaturas conocidas sin alterar PARTIDOS.JS.
  const repairName = s => String(s||'').replace(/Ã¡/gi,'á').replace(/Ã©/gi,'é').replace(/Ã­/gi,'í').replace(/Ã³/gi,'ó').replace(/Ãº/gi,'ú').replace(/Ã±/gi,'ñ').replace(/Ã¼/gi,'ü').replace(/Ã‰/g,'É').replace(/Ã‘/g,'Ñ').replace(/Â·/g,'·').trim();
  const scorerCounts = new Map();
  matches.forEach(p=>(p.goleadoresU||[]).forEach(g=>{if(g?.nombre){const n=repairName(g.nombre);scorerCounts.set(n,(scorerCounts.get(n)||0)+1)}}));
  const scorerAliases = new Map(Object.entries(window.GOLEADORES_ALIASES||{}).map(([raw,canonical])=>[clean(repairName(raw)),repairName(canonical)]));
  const scorerGroups=new Map();
  scorerCounts.forEach((count,name)=>{const key=clean(name);if(!scorerGroups.has(key))scorerGroups.set(key,[]);scorerGroups.get(key).push({name,count})});
  const scorerCanonicalByKey=new Map();
  scorerGroups.forEach((variants,key)=>{const alias=scorerAliases.get(key);const canonical=alias||variants.sort((a,b)=>(b.count-a.count)||((b.name.match(/[áéíóúñ]/gi)||[]).length-(a.name.match(/[áéíóúñ]/gi)||[]).length)||a.name.localeCompare(b.name,'es'))[0].name;scorerCanonicalByKey.set(key,canonical)});
  const scorerCanonical = name => {const repaired=repairName(name),key=clean(repaired);return scorerAliases.get(key)||scorerCanonicalByKey.get(key)||repaired};
  const scorerTotals = new Map();
  matches.forEach(p=>(p.goleadoresU||[]).forEach(g=>{if(g?.nombre&&!g.autogol){const n=scorerCanonical(g.nombre);scorerTotals.set(n,(scorerTotals.get(n)||0)+1)}}));
  const scorerRoster = [...new Set(matches.flatMap(p=>(p.goleadoresU||[]).map(g=>g?.nombre?scorerCanonical(g.nombre):'').filter(Boolean)))].sort((a,b)=>a.localeCompare(b,'es',{sensitivity:'base'}));
  const scorerVariantsByCanonical=new Map();scorerCounts.forEach((_,raw)=>{const name=scorerCanonical(raw);if(!scorerVariantsByCanonical.has(name))scorerVariantsByCanonical.set(name,[]);scorerVariantsByCanonical.get(name).push(raw)});
  const logo = name => {
    if (clean(name) === clean(U)) return './escudos-clubes/universidad-de-chile.png';
    const n=clean(name), aliases={iquique:'deportes-iquique',temuco:'deportes-temuco',antofagasta:'deportes-antofagasta',concepcion:'deportes-concepcion',copiapo:'deportes-copiapo',' unioncalera':'union-la-calera',sanluis:'san-luis-de-quillota'};
    const base=aliases[n] || String(name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
    return `./escudos-clubes/${base}.png`;
  };
  const dateText = p => date(p)?.toLocaleDateString('es-CL',{day:'2-digit',month:'long',year:'numeric'}) || 'Fecha no disponible';
  const fill = (id, vals, first='Todas') => { const el=$(id); vals.forEach(v=>{const o=document.createElement('option');o.value=v;o.textContent=v;o.selected=false;el.append(o)}); if(!el.multiple && first && el.options[0])el.options[0].textContent=first; };
  fill('event-season',calendarYears); fill('rival-a',rivals,'Selecciona un rival'); fill('rival-b',rivals,'No comparar'); fill('stadium',nationalStadiums,'Todos los estadios nacionales'); fill('phase',phases,'Todas las instancias mata-mata');
  if($('players-list'))$('players-list').innerHTML=players.map(p=>`<option value="${esc(p)}"></option>`).join('');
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
  const advIds=['stadium','phase','coach','player-a','player-b','red-cards'];
  const combinedIds=['explore','day','event-month','event-season','event-scorer','event-score'];
  const values=id=>$(id).value;
  const selectedValues=el=>[...el.selectedOptions].map(o=>o.value).filter(Boolean);
  let selectedScorerNames=new Set();
  const selectedScorers=()=>[...selectedScorerNames];
  const scorerGoals=p=>(p.goleadoresU||[]).filter(g=>g?.nombre&&!g.autogol);
  function scorerMatch(p,needle){return [...(p.goleadores||[]),...(p.goleadoresU||[])].some(g=>clean(scorerCanonical(g?.nombre)).includes(clean(needle)))}
  function goalSequence(p){
    const text=repairName(p.detalleFuente||'');
    const re=/(\d+)\s*x\s*(\d+)\s*(\d+(?:\+\d+)?)\s*['′]/gi, events=[];let m;
    while((m=re.exec(text)))events.push({local:Number(m[1]),visit:Number(m[2]),minute:m[3]});
    const total=Number(p.golesLocal)+Number(p.golesVisita);
    if(!total||events.length!==total)return null;
    let prevL=0,prevV=0;
    for(const e of events){const dl=e.local-prevL,dv=e.visit-prevV;if(!((dl===1&&dv===0)||(dl===0&&dv===1)))return null;prevL=e.local;prevV=e.visit}
    if(prevL!==Number(p.golesLocal)||prevV!==Number(p.golesVisita))return null;
    return events.map(e=>({u:clean(p.local)===clean(U)?e.local:e.visit,opp:clean(p.local)===clean(U)?e.visit:e.local,minute:e.minute}));
  }
  function situationMatch(p,kind){
    const seq=goalSequence(p);if(!seq)return false;
    const first=seq[0], final=uGoals(p)-oppGoals(p), leads=seq.map(e=>e.u-e.opp), everLead=leads.some(x=>x>0), tiedAfterLead=seq.some((e,i)=>e.u===e.opp&&leads.slice(0,i).some(x=>x>0)), retook=seq.some((e,i)=>e.u>e.opp&&leads.slice(0,i).some(x=>x===0));
    const maxLead=Math.max(0,...leads);
    return kind==='u-open'?first.u>first.opp:kind==='u-lead-1'?maxLead===1:kind==='u-lead-2'?maxLead===2:kind==='u-lead-3'?maxLead>=3:kind==='equalized'?tiedAfterLead:kind==='retook'?retook:kind==='won-no-equal'?final>0&&everLead&&!tiedAfterLead:kind==='comeback'?final>0&&seq.some((e,i)=>e.u<e.opp)&&everLead:false;
  }
  function renderScorerOptions(query=''){
    const selected=new Set(selectedScorers()), q=clean(query);
    const visible=scorerRoster.filter(name=>{const variants=scorerVariantsByCanonical.get(name)||[];return selected.has(name)||(scorerTotals.get(name)||0)>=40||(q&&(clean(name).includes(q)||variants.some(raw=>clean(raw).includes(q))))});
    $('scorer-options').innerHTML=visible.map((name,i)=>`<label class="scorer-option"><input type="checkbox" value="${esc(name)}" id="scorer-${i}" ${selected.has(name)?'checked':''}><span>${esc(name)} <small>· ${scorerTotals.get(name)||0} goles</small></span></label>`).join('')||`<p class="scorer-empty">${q?'No encontré goleadores con ese texto.':'Escribe un nombre para buscar goleadores con menos de 40 goles.'}</p>`;
  }
  renderScorerOptions();
  const updateScorerCount=()=>{$('scorer-selected-count').textContent=`${selectedScorers().length} goleador${selectedScorers().length===1?'':'es'} seleccionado${selectedScorers().length===1?'':'s'}`};
  $('scorer-search').addEventListener('input',e=>renderScorerOptions(e.target.value));
  $('scorer-options').addEventListener('change',e=>{if(e.target.matches('input[type="checkbox"]')){e.target.checked?selectedScorerNames.add(e.target.value):selectedScorerNames.delete(e.target.value)}updateScorerCount();renderResults()});
  $('scorer-select-all').addEventListener('click',()=>{$('scorer-options').querySelectorAll('.scorer-option input').forEach(x=>{x.checked=true;selectedScorerNames.add(x.value)});updateScorerCount();renderResults()});
  $('scorer-clear').addEventListener('click',()=>{selectedScorerNames.clear();$('scorer-options').querySelectorAll('input').forEach(x=>x.checked=false);updateScorerCount();renderResults()});
  updateScorerCount();

  // Enciclopedia individual: estadísticas de goles + participaciones respaldadas por alineaciones.
  let activeProfilePlayer = '';
  const playerGoals = p => (p.goleadoresU||[]).filter(g=>g?.nombre&&!g.autogol);
  const playerGoalEntries = name => matches.flatMap(p=>playerGoals(p).filter(g=>scorerCanonical(g.nombre)===name).map(g=>({p,g})));
  const playerAliasKeys = name => {
    const keys = new Set([clean(name)]);
    (scorerVariantsByCanonical.get(name)||[]).forEach(v=>{if(/\s/.test(v))keys.add(clean(v))});
    Object.entries(window.GOLEADORES_ALIASES||{}).forEach(([raw,canonical])=>{if(clean(canonical)===clean(name)&&/\s/.test(raw))keys.add(clean(raw))});
    return [...keys].filter(x=>x.length>=5).sort((a,b)=>b.length-a.length);
  };
  const alignmentHasPlayer = (alignment, keys) => {
    const text=clean(repairName(alignment||''));
    return !!text && keys.some(k=>text.includes(k));
  };
  function playerAppearanceEntries(name){
    const keys=playerAliasKeys(name), goalsByMatch=new Map();
    playerGoalEntries(name).forEach(({p,g})=>{if(!goalsByMatch.has(p))goalsByMatch.set(p,[]);goalsByMatch.get(p).push(g)});
    return matches.filter(p=>{
      const fromLineup=alignmentHasPlayer(p.alineacionU,keys);
      const fromGoal=goalsByMatch.has(p);
      return fromLineup||fromGoal;
    }).map(p=>({p, goals:goalsByMatch.get(p)||[], proof:alignmentHasPlayer(p.alineacionU,keys)?'alineación':'gol registrado'}))
      .sort((a,b)=>String(a.p.fechaPartido).localeCompare(String(b.p.fechaPartido)));
  }
  function playerRows(name){
    const season=$('profile-season').value, comp=$('profile-competition').value, opp=$('profile-rival').value, kind=$('profile-goal-type').value;
    return playerAppearanceEntries(name).filter(x=>(!season||seasonYears(x.p).includes(season))&&(!comp||competitionLabel(x.p)===comp)&&(!opp||clean(rival(x.p))===clean(opp))&&(!kind||x.goals.some(g=>kind==='penal'?!!g.penal:!g.penal)));
  }
  function statCard(label,value,sub=''){return `<div class="player-profile-stat"><small>${esc(label)}</small><strong>${esc(value)}</strong>${sub?`<em>${esc(sub)}</em>`:''}</div>`}
  function foldSection(title,sub,content,open=false){return `<details class="player-fold" ${open?'open':''}><summary><span><strong>${esc(title)}</strong><small>${esc(sub||'')}</small></span><span class="fold-chevron" aria-hidden="true">⌄</span></summary><div class="player-fold-body">${content}</div></details>`}
  function renderPlayerProfile(){
    const name=activeProfilePlayer;
    if(!name){$('player-profile').innerHTML='<div class="empty">Busca un jugador para consultar su trayectoria, estadísticas y partidos.</div>';return}
    const all=playerAppearanceEntries(name), filteredRows=playerRows(name), goals=playerGoalEntries(name), confirmedLineup=all.filter(x=>x.proof==='alineación').length;
    const uniqueAppearances=new Set(all.map(x=>x.p)), wins=all.filter(x=>outcome(x.p)==='victoria').length, draws=all.filter(x=>outcome(x.p)==='empate').length, losses=all.filter(x=>outcome(x.p)==='derrota').length;
    const penalties=goals.filter(x=>x.g.penal).length, goalMatches=new Set(goals.map(x=>x.p)).size;
    const seasonMap=new Map(), compMap=new Map(), rivalMap=new Map();
    all.forEach(({p})=>{const sy=seasonYears(p).join(' / ')||String(year(p)||'Sin temporada');seasonMap.set(sy,(seasonMap.get(sy)||0)+1);const c=competitionLabel(p)||'Sin competición';compMap.set(c,(compMap.get(c)||0)+1);const r=rival(p)||'Sin rival';rivalMap.set(r,(rivalMap.get(r)||0)+1)});
    const goalsSeason=new Map(), goalsComp=new Map(), goalsRival=new Map();
    goals.forEach(({p})=>{const sy=seasonYears(p).join(' / ')||'Sin temporada',c=competitionLabel(p)||'Sin competición',r=rival(p)||'Sin rival';goalsSeason.set(sy,(goalsSeason.get(sy)||0)+1);goalsComp.set(c,(goalsComp.get(c)||0)+1);goalsRival.set(r,(goalsRival.get(r)||0)+1)});
    const table=(map,first='Concepto',second='Partidos')=>`<div class="player-table-wrap"><table class="player-table"><thead><tr><th>${first}</th><th>${second}</th></tr></thead><tbody>${[...map.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'es')).map(([k,v])=>`<tr><td>${esc(k)}</td><td>${v}</td></tr>`).join('')||'<tr><td colspan="2">Sin datos</td></tr>'}</tbody></table></div>`;
    const seasonTable=table(new Map([...seasonMap].map(([k,v])=>[k,`${v} PJ · ${goalsSeason.get(k)||0} G`])),'Temporada','PJ · G');
    const compTable=table(new Map([...compMap].map(([k,v])=>[k,`${v} PJ · ${goalsComp.get(k)||0} G`])),'Competición','PJ · G');
    const rivalTable=table(new Map([...rivalMap].map(([k,v])=>[k,`${v} PJ · ${goalsRival.get(k)||0} G`])),'Club rival','PJ · G');
    const first=all[0]?.p, last=all[all.length-1]?.p;
    const matchesHtml=filteredRows.map(({p,goals:gs,proof})=>`<article class="player-match"><div class="player-match-top"><span>${esc(dateText(p))} · ${esc(p.temporada||'Temporada no informada')}</span><span class="player-proof ${proof==='alineación'?'proof-lineup':'proof-goal'}">${proof==='alineación'?'Alineación':'Gol registrado'}</span></div><div class="player-match-score"><span>${esc(p.local)}</span><b>${esc(p.golesLocal)} – ${esc(p.golesVisita)}</b><span>${esc(p.visita)}</span></div><div class="player-match-bottom"><span>${esc(competitionLabel(p))}${p.fase?` · ${esc(p.fase)}`:''}</span><strong>${gs.length?gs.map(g=>`${g.minuto!=null?`${esc(g.minuto)}′`:''}${g.penal?' (penal)':''}`).join(', ')+' · '+gs.length+' gol(es)':'Sin gol'}</strong></div>${p.estadio?`<small class="player-match-stadium">${esc(getStadium(p)||p.estadio)}</small>`:''}</article>`).join('')||'<div class="empty">No hay partidos que coincidan con los filtros seleccionados.</div>';
    $('player-profile').innerHTML=`<section class="player-profile-head"><div class="profile-head-line"><div><p class="eyebrow">FICHA HISTÓRICA · UNIVERSIDAD DE CHILE</p><h3>${esc(name)}</h3><p class="player-profile-meta">Estadísticas calculadas desde PARTIDOS.JS y el diccionario de nombres.</p></div><span class="profile-player-mark">U</span></div><div class="player-profile-stats player-profile-main-stat">${statCard('PARTIDOS REGISTRADOS',all.length,`${confirmedLineup} en alineaciones`)}</div></section>
    <p class="player-data-note">Los partidos se cuentan cuando el jugador aparece en una alineación registrada o tiene un gol individual registrado. Los registros de alineación incompletos no permiten afirmar que un jugador estuvo ausente.</p>
    ${foldSection('Estadísticas generales',`${goals.length} goles · ${wins} victorias · ${draws} empates · ${losses} derrotas`,`${statCard('GOLES',goals.length,`${goalMatches} partidos anotando`)}${statCard('VICTORIAS',wins)}${statCard('EMPATES',draws)}${statCard('DERROTAS',losses)}${statCard('PENALES',penalties)}`)}
    ${foldSection('Trayectoria y resumen','Primer y último partido registrado',`<div class="player-facts"><div><small>Primer registro</small><strong>${first?`${esc(dateText(first))} · ${esc(first.temporada||'')}`:'Sin datos'}</strong></div><div><small>Último registro</small><strong>${last?`${esc(dateText(last))} · ${esc(last.temporada||'')}`:'Sin datos'}</strong></div><div><small>Rivales enfrentados</small><strong>${rivalMap.size}</strong></div><div><small>Competiciones</small><strong>${compMap.size}</strong></div><div><small>Participaciones confirmadas por alineación</small><strong>${confirmedLineup}</strong></div><div><small>Participaciones confirmadas por gol</small><strong>${all.length-confirmedLineup}</strong></div></div>`,true)}
    ${foldSection('Temporadas y años',`${seasonMap.size} temporadas registradas`,seasonTable)}
    ${foldSection('Competiciones',`${compMap.size} competiciones registradas`,compTable)}
    ${foldSection('Clubes rivales',`${rivalMap.size} rivales registrados`,rivalTable)}
    ${foldSection('Goles y rendimiento',`${goals.length} goles registrados`,`${table(goalsSeason,'Temporada','Goles')}${table(goalsComp,'Competición','Goles')}${table(goalsRival,'Rival','Goles')}`)}
    <section class="player-history"><div class="player-history-head"><div><p class="eyebrow">TRAYECTORIA PARTIDO A PARTIDO</p><h3>Todos sus partidos</h3></div><strong>${filteredRows.length} PJ</strong></div><p class="helper">Se muestran los encuentros encontrados en alineaciones y los partidos donde anotó. Usa los filtros de arriba para acotar el historial.</p>${matchesHtml}</section>`;
  }
  function renderPlayerSuggestions(query){
    const q=clean(query), box=$('player-suggestions');
    if(q.length<2){box.hidden=true;box.innerHTML='';return}
    const found=scorerRoster.filter(n=>clean(n).includes(q)||(scorerVariantsByCanonical.get(n)||[]).some(v=>clean(v).includes(q))).slice(0,18);
    box.innerHTML=found.map(n=>`<button type="button" class="player-suggestion" role="option" data-player="${esc(n)}">${esc(n)} <small>· ${scorerTotals.get(n)||0} goles · ${playerAppearanceEntries(n).length} PJ registrados</small></button>`).join('')||'<div class="player-suggestion">No se encontraron jugadores.</div>';
    box.hidden=false;
  }
  function chooseProfilePlayer(name){
    activeProfilePlayer=name;$('player-search').value=name;$('player-name').value=name;$('player-suggestions').hidden=true;
    const entries=playerAppearanceEntries(name).map(x=>x.p);
    const add=(id,items)=>{const el=$(id),previous=el.value;el.innerHTML=`<option value="">${id==='profile-season'?'Todas las temporadas':id==='profile-competition'?'Todas las competiciones':'Todos los rivales'}</option>`+items.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('');if(items.includes(previous))el.value=previous};
    add('profile-season',uniq(entries.flatMap(seasonYears)).sort((a,b)=>Number(a)-Number(b)));
    add('profile-competition',uniq(entries.map(competitionLabel)));
    add('profile-rival',uniq(entries.map(rival)));
    renderPlayerProfile();
  }
  $('player-search').addEventListener('input',e=>renderPlayerSuggestions(e.target.value));
  $('player-suggestions').addEventListener('click',e=>{const b=e.target.closest('[data-player]');if(b)chooseProfilePlayer(b.dataset.player)});
  ['profile-season','profile-competition','profile-rival','profile-goal-type'].forEach(id=>$(id).addEventListener('change',renderPlayerProfile));
  document.addEventListener('click',e=>{if(!e.target.closest('.player-search-wrap'))$('player-suggestions').hidden=true});

  function filtered(){let rows=matches.slice();
    if(['normal','advanced','players','combined','scorers'].includes(view)){
      if(['normal','advanced','players','combined','scorers'].includes(view)){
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
        if(values('phase'))rows=rows.filter(p=>knockoutStage(p)===values('phase'));
        if(values('coach'))rows=rows.filter(p=>clean(p.entrenador).includes(clean(values('coach'))));
        if(values('red-cards'))rows=rows.filter(p=>clean(p.expulsiones).includes(clean(values('red-cards'))));
        if(view==='players'&&values('player-a'))rows=rows.filter(p=>clean(p.alineacionU).includes(clean(values('player-a'))));
        if(view==='players'&&values('player-b'))rows=rows.filter(p=>clean(p.alineacionU).includes(clean(values('player-b'))));
        if(view==='advanced'&&values('player-a')&&values('player-b'))rows=rows.filter(p=>clean(p.alineacionU).includes(clean(values('player-a')))&&clean(p.alineacionU).includes(clean(values('player-b'))));
      }
      if(view==='scorers'){
        const selected=selectedScorers(), count=values('scorer-count'), kind=values('goal-kind'), mode=values('minute-mode'), exact=Number(values('minute-exact')), from=Number(values('minute-from')), to=Number(values('minute-to')), situation=values('goal-situation');
        if(selected.length)rows=rows.filter(p=>selected.every(name=>{const goals=scorerGoals(p).filter(g=>scorerCanonical(g.nombre)===name);return goals.length>0&&(!count||(count==='4'?goals.length>=4:goals.length===Number(count)))}));
        if(kind==='penal')rows=rows.filter(p=>scorerGoals(p).some(g=>g.penal));
        if(kind==='autogol')rows=rows.filter(p=>(p.goleadoresU||[]).some(g=>g.autogol));
        if(kind==='winner'||kind==='equalizer')rows=rows.filter(p=>{const seq=goalSequence(p);if(!seq)return false;return scorerGoals(p).some(g=>{const index=seq.findIndex(e=>String(e.minute)===String(g.minuto??''));if(index<0)return false;const prior=index?seq[index-1].u-seq[index-1].opp:0,after=seq.slice(index).map(e=>e.u-e.opp);return kind==='winner'?outcome(p)==='victoria'&&prior<=0&&after.every(x=>x>0):seq[index].u===seq[index].opp&&prior!==0})});
        if(mode==='exact'&&Number.isFinite(exact)&&exact>0)rows=rows.filter(p=>scorerGoals(p).some(g=>goalMinute(g)===exact));
        if(mode==='range'&&(values('minute-from')!==''||values('minute-to')!==''))rows=rows.filter(p=>scorerGoals(p).some(g=>{const m=goalMinute(g);return Number.isFinite(m)&&(values('minute-from')===''||m>=from)&&(values('minute-to')===''||m<=to)}));
        if(mode==='first')rows=rows.filter(p=>scorerGoals(p).some(g=>Number(String(g.minuto??'').match(/^\d+/)?.[0])<=45));
        if(mode==='second')rows=rows.filter(p=>scorerGoals(p).some(g=>Number(String(g.minuto??'').match(/^\d+/)?.[0])>=46));
        if(mode==='late')rows=rows.filter(p=>scorerGoals(p).some(g=>goalMinute(g)>=80));
        if(situation)rows=rows.filter(p=>situationMatch(p,situation));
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
  function card(p){const l=clean(p.local)===clean(U)?U:p.local,v=clean(p.visita)===clean(U)?U:p.visita,st=getStadium(p),scorers=(p.goleadoresU||[]).map(g=>`${scorerCanonical(g.nombre)}${g.minuto!=null?` ${g.minuto}′`:''}`).join(', ');return `<article class="match" tabindex="0" role="button" data-index="${matches.indexOf(p)}"><div class="match-main"><img class="badge" src="${esc(logo(l))}" alt="" onerror="this.hidden=true"><span class="team">${esc(l)}</span><span class="score">${esc(p.golesLocal)}–${esc(p.golesVisita)}</span><span class="team away">${esc(v)}</span><img class="badge" src="${esc(logo(v))}" alt="" onerror="this.hidden=true"></div><div class="match-meta">${esc(dateText(p))} · ${esc(competitionLabel(p))} · La U ${clean(p.local)===clean(U)?'local':'visitante'}${st?` · ${esc(st)}`:''}${p.fase?` · ${esc(p.fase)}`:''}</div>${scorers?`<div class="match-scorers">Goles U: ${esc(scorers)}</div>`:''}</article>`}
  function renderSummary(rows){const t=tally(rows),scorers=new Map(),rivalStats=new Map(),competitionStats=new Map(),yearsMap=new Map();for(const p of rows){for(const g of (p.goleadoresU||[])){if(g?.nombre&&!g.autogol)scorers.set(scorerCanonical(g.nombre),(scorers.get(scorerCanonical(g.nombre))||0)+1)}const opp=rival(p),old=rivalStats.get(opp)||{pj:0,v:0,e:0,d:0};old.pj++;old[outcome(p)==='victoria'?'v':outcome(p)==='empate'?'e':'d']++;rivalStats.set(opp,old);const comp=competitionLabel(p),ct=competitionStats.get(comp)||{pj:0,v:0,e:0,d:0,gf:0,gc:0};ct.pj++;ct[outcome(p)==='victoria'?'v':outcome(p)==='empate'?'e':'d']++;ct.gf+=uGoals(p);ct.gc+=oppGoals(p);competitionStats.set(comp,ct);const yr=String(year(p)||'Sin año');yearsMap.set(yr,(yearsMap.get(yr)||0)+1)}const top=[...scorers].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'es')).slice(0,5),topRivals=[...rivalStats].sort((a,b)=>b[1].pj-a[1].pj||a[0].localeCompare(b[0],'es')).slice(0,5),comps=[...competitionStats].sort((a,b)=>b[1].pj-a[1].pj||a[0].localeCompare(b[0],'es')),years=[...yearsMap].filter(([y])=>y!=='Sin año').sort((a,b)=>Number(a[0])-Number(b[0])).slice(-12),home=tally(rows.filter(p=>clean(p.local)===clean(U))),away=tally(rows.filter(p=>clean(p.visita)===clean(U))),maxYear=Math.max(1,...years.map(x=>x[1])),winPct=t.pj?Math.round(t.v/t.pj*100):0;const bar=(label,n,total,kind='')=>`<div class="stat-bar-row"><span>${esc(label)}</span><div class="stat-bar-track"><i class="${kind}" style="width:${total?Math.max(n?3:0,n/total*100):0}%"></i></div><b>${n}</b></div>`;const venue=(label,x)=>`<article class="venue-stat"><h4>${label}</h4><strong>${x.pj} <small>partidos</small></strong><p>${x.v} ganados · ${x.e} empatados · ${x.d} perdidos</p><p>${x.gf} goles a favor · ${x.gc} en contra</p></article>`;$('search-summary').innerHTML=`<section class="dashboard-kpis"><article class="kpi-main"><small>PARTIDOS ANALIZADOS</small><strong>${t.pj}</strong><span>${winPct}% de victorias</span></article><article><small>GANADOS</small><strong>${t.v}</strong></article><article><small>EMPATADOS</small><strong>${t.e}</strong></article><article><small>PERDIDOS</small><strong>${t.d}</strong></article><article><small>GOLES U</small><strong>${t.gf}</strong></article><article><small>GOLES RECIBIDOS</small><strong>${t.gc}</strong></article><article><small>DIFERENCIA</small><strong>${t.gf-t.gc>0?'+':''}${t.gf-t.gc}</strong></article></section><div class="dashboard-grid"><article class="dashboard-card"><div class="dashboard-title"><span>01</span><h3>Balance de resultados</h3></div><div class="outcome-total"><strong>${t.pj}</strong><span>partidos</span><em>${winPct}% victorias</em></div>${bar('Victoria',t.v,t.pj,'win')}${bar('Empate',t.e,t.pj,'draw')}${bar('Derrota',t.d,t.pj,'loss')}</article><article class="dashboard-card"><div class="dashboard-title"><span>02</span><h3>La U según localía</h3></div><div class="venue-grid">${venue('EN CASA',home)}${venue('DE VISITA',away)}</div></article><article class="dashboard-card"><div class="dashboard-title"><span>03</span><h3>Goleadores principales</h3></div>${top.length?`<ol class="ranking-list">${top.map(([name,n],i)=>`<li><span class="rank-number">${String(i+1).padStart(2,'0')}</span><span>${esc(name)}</span><b>${n}<small> goles</small></b></li>`).join('')}</ol>`:'<p class="stat-empty">No hay goleadores registrados en esta selección.</p>'}</article><article class="dashboard-card"><div class="dashboard-title"><span>04</span><h3>Rivales más frecuentes</h3></div>${topRivals.length?`<ol class="ranking-list">${topRivals.map(([name,x],i)=>`<li><span class="rank-number">${String(i+1).padStart(2,'0')}</span><span>${esc(name)}<small>${x.v}G · ${x.e}E · ${x.d}P</small></span><b>${x.pj}<small> pj</small></b></li>`).join('')}</ol>`:'<p class="stat-empty">No hay rivales en esta selección.</p>'}</article><article class="dashboard-card dashboard-wide"><div class="dashboard-title"><span>05</span><h3>Desglose por competición</h3></div><div class="table-scroll"><table class="competition-table"><thead><tr><th>Competición</th><th>PJ</th><th>G</th><th>E</th><th>P</th><th>GF</th><th>GC</th></tr></thead><tbody>${comps.length?comps.map(([name,x])=>`<tr><td>${esc(name)}</td><td>${x.pj}</td><td>${x.v}</td><td>${x.e}</td><td>${x.d}</td><td>${x.gf}</td><td>${x.gc}</td></tr>`).join(''):'<tr><td colspan="7">No hay datos para mostrar.</td></tr>'}</tbody></table></div></article><article class="dashboard-card dashboard-wide"><div class="dashboard-title"><span>06</span><h3>Actividad por temporada</h3></div><div class="year-bars">${years.map(([yr,n])=>`<div class="year-bar"><b>${n}</b><i style="height:${Math.max(4,n/maxYear*100)}%"></i><span>${esc(yr)}</span></div>`).join('')||'<p class="stat-empty">No hay temporadas con año definido.</p>'}</div></article></div>`;}
  function renderScorerSummary(rows){
    const selected=selectedScorers();
    if(!selected.length){$('search-summary').innerHTML='<div class="scorer-summary-empty">Busca y marca un goleador para ver sus estadísticas individuales y sus partidos.</div>';return}
    $('search-summary').innerHTML=`<div class="scorer-stat-cards">${selected.map(name=>{
      const career=matches.flatMap(p=>(p.goleadoresU||[]).filter(g=>g?.nombre&&!g.autogol&&scorerCanonical(g.nombre)===name).map(g=>({p,g}))), found=rows.flatMap(p=>(p.goleadoresU||[]).filter(g=>g?.nombre&&!g.autogol&&scorerCanonical(g.nombre)===name).map(g=>({p,g}))), appearances=new Set(found.map(x=>x.p)), doubles=[...appearances].filter(p=>scorerGoals(p).filter(g=>scorerCanonical(g.nombre)===name).length>=2).length, pens=found.filter(x=>x.g.penal).length, sorted=career.slice().sort((a,b)=>String(a.p.fechaPartido).localeCompare(String(b.p.fechaPartido))), rivals=uniq(found.map(x=>rival(x.p)));
      return `<article class="scorer-stat-card"><h3>${esc(name)}</h3><div class="scorer-stat-grid"><div><small>GOLES HISTÓRICOS</small><strong>${career.length}</strong></div><div><small>GOLES EN RESULTADOS</small><strong>${found.length}</strong></div><div><small>PARTIDOS CON GOL</small><strong>${appearances.size}</strong></div><div><small>DOBLETES O MÁS</small><strong>${doubles}</strong></div><div><small>PENALES</small><strong>${pens}</strong></div><div><small>PRIMER / ÚLTIMO GOL</small><strong class="scorer-stat-dates">${sorted[0]?esc(dateText(sorted[0].p)):'—'}<br>${sorted.at(-1)?esc(dateText(sorted.at(-1).p)):'—'}</strong></div></div><p>Rivales a los que anotó en esta búsqueda: ${esc(rivals.join(', ')||'ninguno')}</p></article>`;
    }).join('')}</div>`;
  }
  function renderResults(reset=true){if(view==='players'){renderPlayerProfile();const pairA=values('player-a'),pairB=values('player-b');const pairRows=pairA&&pairB?matches.filter(p=>clean(p.alineacionU).includes(clean(pairA))&&clean(p.alineacionU).includes(clean(pairB))).sort((a,b)=>String(b.fechaPartido).localeCompare(String(a.fechaPartido))):[];if($('player-pair-count'))$('player-pair-count').textContent=pairA&&pairB?`${pairRows.length} partidos con ${pairA} y ${pairB} en la alineación registrada.`:'';$('count').textContent=activeProfilePlayer?`${playerRows(activeProfilePlayer).length} goles encontrados para ${activeProfilePlayer}`:'Busca un jugador para comenzar.';$('results').innerHTML=pairRows.length?`<h3>Partidos en común de ${esc(pairA)} y ${esc(pairB)}</h3>${pairRows.slice(0,pageSize).map(card).join('')}`:'';$('search-summary').innerHTML='';$('more').hidden=true;return}if(view==='rivals'){showRival();const names=[values('rival-a'),values('rival-b')].filter(Boolean);current=names.length?matches.filter(p=>names.some(n=>clean(rival(p))===clean(n))):[];shown=Math.min(current.length,pageSize);$('count').textContent=`${current.length} partido${current.length===1?'':'s'} frente a los rivales seleccionados`;$('search-summary').innerHTML='';$('results').innerHTML=current.length?current.slice(0,shown).map(card).join(''):'<div class="empty">Selecciona un rival para ver sus partidos.</div>';$('more').hidden=shown>=current.length;return}current=filtered();if(reset)shown=0;$('count').textContent=`${current.length} partido${current.length===1?'':'s'} encontrado${current.length===1?'':'s'}`;if(view==='scorers')renderScorerSummary(current);else renderSummary(current);const pairA=values('player-a'),pairB=values('player-b');$('player-pair-count').textContent=pairA&&pairB?`${current.length} partidos con ${pairA} y ${pairB} en la alineación registrada.`:'';const cap=['normal','advanced'].includes(view)&&values('limit')!=='all'?Math.min(current.length,Number(values('limit'))):current.length;shown=Math.min(cap,Math.max(shown,pageSize));$('results').innerHTML=current.length?current.slice(0,shown).map(card).join(''):'<div class="empty">No hay partidos que coincidan con estos filtros.</div>';$('more').hidden=shown>=cap;}
  function detail(p){const st=getStadium(p);const allScorers=(p.goleadores||p.goleadoresU||[]).map(g=>`${esc(scorerCanonical(g.nombre))}${g.minuto!=null?` · ${esc(g.minuto)}′`:''}${g.penal?' · penal':''}${g.autogol?' · autogol':''}`).join('<br>')||'No disponible';const scorers=(p.goleadoresU||[]).map(g=>`${esc(scorerCanonical(g.nombre))}${g.minuto!=null?` · ${esc(g.minuto)}′`:''}${g.penal?' · penal':''}${g.autogol?' · autogol':''}`).join('<br>')||'No disponible';const fields=[['Fecha',dateText(p)],['Temporada',p.temporada],['Competición',competitionLabel(p)],['Instancia mata-mata',knockoutStage(p)||'No es mata-mata o no está informada'],['Local',p.local],['Visitante',p.visita],['Resultado U',outcome(p)==='victoria'?'Victoria':outcome(p)==='empate'?'Empate':'Derrota'],['Estadio',st||'No disponible'],['Goleadores reportados',allScorers],['Goleadores de la U',scorers],['Entrenador U',p.entrenador||'No disponible'],['Alineación publicada',p.alineacionU||'No disponible'],['Expulsiones',p.expulsiones||'No disponible'],['Definición por penales',p.definicionPenales||'No disponible'],['Asistencia',p.asistencia||'No disponible'],['Incidencias',p.incidencia||'No disponible'],['Detalle de fuente',p.detalleFuente||'No disponible'],['Notas',p.nota||'No disponible']];$('detail-content').innerHTML=`<p class="eyebrow">FICHA DEL PARTIDO</p><h2 class="detail-title">${esc(p.local)} vs ${esc(p.visita)}</h2><div class="detail-score">${esc(p.golesLocal)} – ${esc(p.golesVisita)}</div><div class="detail-meta">${fields.map(([a,b])=>`<div><small>${esc(a)}</small><strong>${b===allScorers||b===scorers?b:esc(b)}</strong></div>`).join('')}</div>${p.fuente?`<p class="helper"><a href="${esc(p.fuente)}" target="_blank" rel="noopener noreferrer">Consultar fuente del registro ↗</a></p>`:''}`;$('detail').showModal()}
  const titles={normal:'Búsqueda avanzada',advanced:'Búsqueda avanzada',scorers:'Goleadores',players:'Búsqueda por jugadores',combined:'Búsqueda combinada',rivals:'Historial por rival',timeline:'Cronología'};
  const help={normal:'Combina temporada, torneo, rival y resultado para encontrar encuentros.',advanced:'Filtra por estadios, instancias, entrenador y expulsiones.',scorers:'Selecciona uno o varios goleadores y encuentra partidos donde anotaron todos.',players:'Busca un goleador desde dos letras, revisa su ficha histórica y filtra sus goles. También puedes cruzar dos jugadores por alineación.',combined:'Explora efemérides, días de semana, marcadores, goleadores y récords calculados desde los partidos disponibles.',rivals:'Consulta resultados y estadísticas frente a uno o dos equipos.',timeline:'Recorre los registros por temporada, competición y rival, en orden cronológico.'};
  function setView(next){view=next;document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.view===view));$('mode-title').textContent=titles[view];$('mode-help').textContent=help[view];$('normal-fields').hidden=!['normal','advanced','scorers','players','combined','timeline'].includes(view);$('advanced-fields').hidden=!['normal','advanced'].includes(view);$('scorer-fields').hidden=view!=='scorers';$('player-fields').hidden=view!=='players';$('combined-fields').hidden=view!=='combined';$('search-panel').hidden=view==='rivals';$('rival-panel').hidden=view!=='rivals';$('limit').closest('label').hidden=!['normal','advanced'].includes(view);$('sort').closest('label').hidden=view==='rivals';if(view==='timeline'){$('season').closest('label').hidden=true;$('event-season').closest('label').hidden=false}else{$('season').closest('label').hidden=false;$('event-season').closest('label').hidden=view!=='combined'}const mode=values('minute-mode');$('minute-exact-wrap').hidden=mode!=='exact';$('minute-from-wrap').hidden=mode!=='range';$('minute-to-wrap').hidden=mode!=='range';renderResults();}
  document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
  $('apply').addEventListener('click',()=>renderResults());$('more').addEventListener('click',()=>{const cap=['normal','advanced'].includes(view)&&values('limit')!=='all'?Math.min(current.length,Number(values('limit'))):current.length;const end=Math.min(cap,shown+pageSize);$('results').insertAdjacentHTML('beforeend',current.slice(shown,end).map(card).join(''));shown=end;$('more').hidden=shown>=cap});
  let inputRenderTimer=0;const scheduleRender=()=>{clearTimeout(inputRenderTimer);inputRenderTimer=setTimeout(()=>renderResults(),100)};
  document.querySelectorAll('#search-panel select').forEach(x=>x.addEventListener('change',()=>{if(x.id==='minute-mode'){const mode=x.value;$('minute-exact-wrap').hidden=mode!=='exact';$('minute-from-wrap').hidden=mode!=='range';$('minute-to-wrap').hidden=mode!=='range'}renderResults()}));document.querySelectorAll('#search-panel input').forEach(x=>x.addEventListener('input',scheduleRender));
  document.querySelectorAll('[data-select-all]').forEach(b=>b.addEventListener('click',()=>{const el=$(b.dataset.selectAll);[...el.options].forEach(o=>o.selected=true);syncMulti(b.dataset.selectAll);el.dispatchEvent(new Event('change',{bubbles:true}))}));
  document.querySelectorAll('[data-clear]').forEach(b=>b.addEventListener('click',()=>{const el=$(b.dataset.clear);[...el.options].forEach(o=>o.selected=false);syncMulti(b.dataset.clear);el.dispatchEvent(new Event('change',{bubbles:true}))}));
  document.querySelectorAll('[data-rival-group]').forEach(b=>b.addEventListener('click',()=>{const mode=b.dataset.rivalGroup;const el=$('opponent');[...el.options].forEach(o=>{const country=countryFor(o.value);o.selected=mode==='clear'?false:mode==='chile'?country==='Chile':mode==='international'?country!=='Chile':mode.startsWith('country:')?country===mode.slice(8):false});syncMulti('opponent');el.dispatchEvent(new Event('change',{bubbles:true}))}));
  $('rival-country').addEventListener('change',e=>{const country=e.target.value;if(!country)return;const el=$('opponent');[...el.options].forEach(o=>o.selected=countryFor(o.value)===country);syncMulti('opponent');el.dispatchEvent(new Event('change',{bubbles:true}));e.target.selectedIndex=0});
  $('clear').addEventListener('click',()=>{document.querySelectorAll('input').forEach(x=>{x.value='';if(x.type==='checkbox')x.checked=false});selectedScorerNames.clear();renderScorerOptions();document.querySelectorAll('select').forEach(x=>{[...x.options].forEach(o=>o.selected=false);if(!x.multiple&&x.options.length)x.selectedIndex=0});['season','competition','opponent'].forEach(syncMulti);updateScorerCount();$('minute-exact-wrap').hidden=true;$('minute-from-wrap').hidden=true;$('minute-to-wrap').hidden=true;renderResults()});
  ['rival-a','rival-b'].forEach(id=>$(id).addEventListener('change',showRival));
  $('results').addEventListener('click',e=>{const c=e.target.closest('.match');if(c)detail(matches[Number(c.dataset.index)])});$('results').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const c=e.target.closest('.match');if(c){e.preventDefault();detail(matches[Number(c.dataset.index)])}}});
  document.querySelector('.dialog-close').addEventListener('click',()=>$('detail').close());$('detail').addEventListener('click',e=>{if(e.target===$('detail'))$('detail').close()});
  setView('advanced');
  if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js'));
})();
