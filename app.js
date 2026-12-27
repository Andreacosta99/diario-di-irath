document.addEventListener("DOMContentLoaded",()=>{const a=document.getElementById("avatar-img");if(a&&window.IRATH_ASSETS)a.src=window.IRATH_ASSETS.avatar;});
"use strict";
/* Diario di Irath — web app statica (GitHub Pages), dati in localStorage. */
const KEY = "diario-irath-v1";
const XP = [0,300,900,2700,6500,14000,23000,34000,48000,64000,85000,100000,120000,140000,165000,195000,225000,265000,305000,355000];
const SLOTS = [[2,0,0,0,0],[2,0,0,0,0],[3,0,0,0,0],[3,0,0,0,0],[4,2,0,0,0],[4,2,0,0,0],[4,3,0,0,0],[4,3,0,0,0],[4,3,2,0,0],[4,3,2,0,0],[4,3,3,0,0],[4,3,3,0,0],[4,3,3,1,0],[4,3,3,1,0],[4,3,3,2,0],[4,3,3,2,0],[4,3,3,3,1],[4,3,3,3,1],[4,3,3,3,2],[4,3,3,3,2]];
const PREPARED = [2,3,4,5,6,6,7,7,9,9,10,10,11,11,12,12,14,14,15,15];
const CHANNEL = [0,0,2,2,2,2,2,2,2,2,3,3,3,3,3,3,3,3,3,3];
const ABILITIES = [["str","Forza"],["dex","Destrezza"],["con","Costituzione"],["int","Intelligenza"],["wis","Saggezza"],["cha","Carisma"]];
const MANUAL_URL = "https://drive.google.com/file/d/1NRRBVvQsblqrutjZb4b1pYpNNsPFkalF/view?usp=drivesdk";
/* SRD 5.2.1 italiano (CC-BY-4.0): manuale consultabile principale, incluso nel progetto. */
const SRD_URL = "https://media.dndbeyond.com/compendium-images/srd/5.2/IT_SRD_CC_v5.2.1.pdf";
const SRD_BOOKMARKS = [["Combattimento",14],["Condizioni",206],["Paladino",70],["Giuramento di Devozione",73],
  ["Incantesimi",118],["Descrizioni degli incantesimi",121],["Equipaggiamento",101],["Riposi",213],
  ["Danni, PF e tiri contro morte",18]];
const SRD_CHAPTERS = [["Informazioni legali e attribuzione",1],["Come si gioca",5],
  ["Prove con d20, vantaggio/svantaggio, competenza",6],["Azioni, azioni bonus e reazioni",10],
  ["Esplorazione, visione, pericoli e viaggio",12],["Combattimento",14],
  ["Danni e guarigione, PF, tiri contro morte",18],["Creazione del personaggio e avanzamento",21],
  ["Classi",32],["Paladino",70],["Lista degli incantesimi da paladino",73],["Giuramento di Devozione",73],
  ["Origini dei personaggi (background e specie)",93],["Dragonide",94],["Talenti",98],
  ["Equipaggiamento: monete, armi, armature",101],["Equipaggiamento d'avventura",107],
  ["Cavalcature, veicoli, vitto e alloggio",113],["Incantesimi: lanciarli e prepararli",118],
  ["Descrizioni degli incantesimi A–Z",121],["Glossario delle regole (condizioni, riposi…)",202],
  ["Strumenti di gioco",220],["Oggetti magici",232],["Oggetti magici A–Z",237],
  ["Mostri",289],["Mostri A–Z",294],["Animali",385]];

let state = load();
let tab = "scheda";
let query = "";
let diaryKind = "session";
let srdPage = 14;
let srdViewerOpen = false;

function clone(x){ return JSON.parse(JSON.stringify(x)); }
function load(){
  try{
    const raw = localStorage.getItem(KEY);
    if(raw){ const parsed = JSON.parse(raw); if(parsed && parsed.character && parsed.entries) return parsed; }
  }catch(e){/* seed */}
  return clone(window.IRATH_SEED);
}
function save(){
  localStorage.setItem(KEY, JSON.stringify(state));
  document.getElementById("save-status").textContent =
    "Salvato in questo browser alle " + new Date().toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"}) + ".";
}
function esc(s){ return String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function mod(score){ return Math.floor((score-10)/2); }
function signed(n){ return (n>=0?"+":"−") + Math.abs(n); }
function fmt(n){ return String(Math.trunc(n)).replace(/\B(?=(\d{3})+(?!\d))/g,"."); }
function toast(msg){
  const el = document.getElementById("toast");
  el.textContent = msg; el.hidden = false;
  clearTimeout(toast._t); toast._t = setTimeout(()=>{ el.hidden = true; }, 4200);
}
function roll(label, bonus){
  const die = 1 + Math.floor(Math.random()*20);
  toast(label + ": d20 " + die + " " + signed(bonus) + " = " + (die+bonus) + (die===20?" · Critico!":die===1?" · 1 naturale":""));
}

function channelOptions(c){
  const cha = signed(mod(c.abilities.cha));
  return [
    {id:"percezione", name:"Percezione del divino", lvl:3, action:"Azione bonus", target:"Entro 18 m", dur:"10 minuti",
     text:"Sai dove sono celestiali, immondi e non morti entro 18 m e percepisci luoghi/oggetti consacrati o profanati.",
     reminder:"Percezione del divino attiva (10 minuti, 18 m)."},
    {id:"arma-sacra", name:"Arma sacra (Giuramento di Devozione)", lvl:3, action:"Con l'azione di Attacco", target:"Un'arma da mischia impugnata", dur:"10 minuti",
     text:"Aggiungi il modificatore di Carisma ("+cha+") ai tiri per colpire con quell'arma; luce intensa 6 m e fioca altri 6 m; danni radianti a scelta.",
     reminder:"Arma sacra attiva: "+cha+" a colpire, luce 6+6 m (10 minuti)."},
    {id:"rimprovero", name:"Rimprovero dell'empio (Giuramento di Devozione)", lvl:3, action:"Azione di Magia", target:"Immondi e non morti entro 9 m", dur:"1 minuto",
     text:"Tiro salvezza su Saggezza CD "+c.spellSaveDc+" o Spaventati per 1 minuto e costretti ad allontanarsi.",
     reminder:"Rimprovero dell'empio attivo (CD "+c.spellSaveDc+", 1 minuto)."},
    {id:"scacciare", name:"Scacciare i nemici", lvl:9, action:"Azione di Magia", target:"Creature scelte entro 18 m", dur:"1 minuto",
     text:"Tiro salvezza su Saggezza CD "+c.spellSaveDc+" o Spaventate per 1 minuto con velocità 0.",
     reminder:"Scacciare i nemici attivo (CD "+c.spellSaveDc+", 1 minuto)."},
  ];
}

function pips(kind, count, total){
  let html = '<span class="pips" role="group" aria-label="'+kind+' '+count+' su '+total+'">';
  for(let i=0;i<total;i++){
    html += '<button type="button" class="pip'+(i<count?" filled":"")+'" data-death="'+kind+':'+i+'" aria-label="'+kind+': imposta a '+(i<count && i===count-1 ? i : i+1)+'"><span></span></button>';
  }
  return html + "</span>";
}

function viewScheda(){
  const c = state.character, s = state;
  const lvl = c.level, nextXp = lvl>=20 ? null : XP[lvl];
  const prog = nextXp===null ? 100 : Math.min(100, Math.max(0,(c.experiencePoints-XP[lvl-1])/(nextXp-XP[lvl-1])*100));
  const chanTotal = CHANNEL[lvl-1] || 0;
  const prepared = window.IRATH_SPELLS.filter(sp => c.preparedSpells.includes(sp.name));
  let h = "";
  h += '<section class="panel"><h2>Livello e punti esperienza</h2><div class="row wrap-row">'
    + '<label>Livello <input type="number" id="f-level" min="1" max="20" value="'+lvl+'" style="width:76px"></label>'
    + '<label>PE <input type="number" id="f-xp" min="0" value="'+c.experiencePoints+'" style="width:120px"></label>'
    + '<span class="small">'+(nextXp===null ? "Livello massimo." : fmt(c.experiencePoints)+" / "+fmt(nextXp)+" PE per il livello "+(lvl+1)+" · mancano "+fmt(Math.max(0,nextXp-c.experiencePoints))+" PE")+'</span></div>'
    + '<div class="progress" style="margin-top:10px"><div style="width:'+prog+'%"></div></div>'
    + (nextXp!==null && c.experiencePoints>=nextXp ? '<p><strong>Pronto per il livello '+(lvl+1)+'!</strong> <button class="btn btn-red" id="level-up" type="button">Sali di livello</button></p>' : "")
    + '<p class="small">Slot incantesimo al livello '+lvl+': '+(SLOTS[lvl-1].filter(x=>x>0).join(" / ")||"—")
    + ' · preparabili '+(PREPARED[lvl-1])+' · Incanalare Divinità '+chanTotal+' usi · Imposizione delle Mani '+(5*lvl)+' punti.</p></section>';

  h += '<section class="panel"><h2>Caratteristiche</h2><div class="grid abilities">'
    + ABILITIES.map(([k,name]) =>
        '<div class="ability"><div class="name">'+name+'</div>'
        + '<button type="button" class="mod" data-roll="'+name+':'+mod(c.abilities[k])+'" aria-label="Tira prova di '+name+'">'+signed(mod(c.abilities[k]))+'</button>'
        + '<div><span class="score">'+c.abilities[k]+'</span></div></div>').join("")
    + '</div><div class="grid stats" style="margin-top:10px">'
    + stat("CA", c.armorClass+" "+esc(c.armorNote)) + stat("Iniziativa", signed(c.initiative))
    + stat("Velocità", esc(c.speed)) + stat("Competenza", signed(c.proficiencyBonus))
    + stat("CD incantesimi", c.spellSaveDc) + stat("Attacco incantesimo", signed(c.spellAttackBonus))
    + stat("Percezione passiva", c.passivePerception) + stat("Dadi Vita", esc(c.hitDice))
    + '</div></section>';

  h += '<section class="panel"><h2>Punti Ferita</h2><div class="row wrap-row">'
    + '<span class="hp-num">'+s.hpCurrent+' / '+s.hpMax+'</span><span class="small">temporanei '+s.hpTemp+'</span>'
    + '<input type="number" id="hp-amt" min="0" placeholder="Quantità" style="width:110px" aria-label="Quantità di guarigione o danni">'
    + '<button class="btn" id="hp-heal" type="button">Guarigione</button>'
    + '<button class="btn" id="hp-dmg" type="button">Danni</button>'
    + '<button class="btn" id="short-rest" type="button">Riposo breve</button>'
    + '<button class="btn btn-red" id="long-rest" type="button">Riposo lungo</button></div>'
    + '<h3>Tiri contro morte</h3><div class="death">'
    + '<div><div class="lab ok">Successi '+c.deathSaves.successes+'/3</div>'+pips("successes",c.deathSaves.successes,3)+'</div>'
    + '<div><div class="lab bad">Fallimenti '+c.deathSaves.failures+'/3</div>'+pips("failures",c.deathSaves.failures,3)+'</div>'
    + '</div></section>';

  h += '<section class="panel"><h2>Attacchi</h2><table><thead><tr><th>Attacco</th><th>Bonus / CD</th><th class="hide-m">Danno e note</th></tr></thead><tbody>'
    + c.weapons.map(w => '<tr><td class="item-name">'+esc(w.name)+'<div class="cat">'+esc(w.extra)+'</div></td><td>'+esc(w.detail)+'</td><td class="hide-m">'+esc(w.extra)+'</td></tr>').join("")
    + '</tbody></table></section>';

  h += '<section class="panel"><h2>Incanalare Divinità</h2>'
    + '<p><strong>'+Math.min(s.channelDivinity,chanTotal)+' usi su '+chanTotal+'</strong> · CD incantesimi '+c.spellSaveDc
    + ' · riposo breve +1 uso, riposo lungo tutti. Ogni opzione consuma 1 uso.</p>'
    + (c.channelActive ? '<p><strong>Effetto attivo:</strong> '+esc(c.channelActive)+' <button class="btn" id="channel-end" type="button">Termina effetto</button></p>' : "")
    + channelOptions(c).map(o => {
        const locked = lvl < o.lvl;
        return '<details'+(locked?"":' open')+'><summary>'+esc(o.name)+(locked?' <span class="bad">dal livello '+o.lvl+'</span>':"")+'</summary><div class="body">'
          + '<p class="small"><strong>Azione:</strong> '+esc(o.action)+' · <strong>Bersaglio/area:</strong> '+esc(o.target)+' · <strong>Durata:</strong> '+esc(o.dur)+'</p>'
          + '<p>'+esc(o.text)+'</p>'
          + '<button class="btn '+(locked?"":"btn-red")+'" type="button" data-channel="'+o.id+'" '+(locked||s.channelDivinity<=0?"disabled":"")+'>'+(locked?"Dal liv. "+o.lvl:"Usa (1 uso)")+'</button>'
          + '</div></details>';
      }).join("")
    + '<h3>Incantesimi preparati ora</h3><p>'
    + (prepared.length ? prepared.map(sp=>'<span class="chip">'+sp.level+'° '+esc(sp.name)+'</span>').join("") : "Nessuno segnato.")
    + '</p><p class="small">Gli sempre preparati del Giuramento e dei privilegi si aggiungono in gioco; l\'elenco completo è in Incantesimi.</p></section>';

  h += '<section class="panel"><h2>Privilegi, tratti e talenti</h2>'
    + listBlock("Privilegi di classe", c.features) + listBlock("Tratti della specie", c.traits)
    + listBlock("Talenti", c.feats) + listBlock("Resistenze e immunità", c.resistances)
    + '<p class="small">'+esc(c.appearance)+'</p><p class="small">Lingue: '+esc(c.languages)+' · '+esc(c.alignment)+' · '+esc(c.background)+'</p></section>';
  return h;
}
function stat(l,v){ return '<div class="stat"><div class="v">'+v+'</div><div class="l">'+l+'</div></div>'; }
function listBlock(title, items){
  if(!items || !items.length) return "";
  return "<h3>"+title+"</h3><ul>"+items.map(i=>"<li><strong>"+esc(i.name)+"</strong>"+(i.detail?" · "+esc(i.detail):"")+(i.extra?"<div class='small'>"+esc(i.extra)+"</div>":"")+"</li>").join("")+"</ul>";
}

function inventoryRows(){
  const c = state.character;
  const magicNames = ["spezzamontagne","sigillo del firmamento","bracciali protettivi","pettorale di corteccia","bastione del sacrificio","astro di ghiaccio","medaglione del drago"];
  const invNames = new Set(c.inventory.map(i=>i.name.toLowerCase()));
  const rows = [];
  c.inventory.forEach((item,idx)=>rows.push({kind:"inv",idx,name:item.name,cat:item.category,qty:item.quantity,
    value:(item.unitGold?item.unitGold+" mo":"")+(item.unitSilver?" "+item.unitSilver+" ma":"")||"—",
    state:item.equipped?"Indossato":"", note:item.note||""}));
  c.equipment.filter(e=>!invNames.has(e.name.toLowerCase()) && !magicNames.some(m=>e.name.toLowerCase().includes(m)))
    .forEach((item,idx)=>rows.push({kind:"eq",idx,name:item.name,cat:"Equipaggiamento",qty:parseInt((item.detail.match(/\d+/)||[1])[0],10),
      value:"—",state:item.equipped?"Indossato":"",note:item.extra||""}));
  return rows.sort((a,b)=>a.cat.localeCompare(b.cat,"it")||a.name.localeCompare(b.name,"it"));
}
function viewInventario(){
  const c = state.character;
  const q = query.trim().toLowerCase();
  const rows = inventoryRows().filter(r=>!q || (r.name+" "+r.cat).toLowerCase().includes(q));
  let h = '<section class="panel"><h2>Inventario</h2>'
    + '<p style="font-size:20px"><strong class="bad">'+fmt(c.coins.gold)+' monete d\'oro</strong>'
    + ' <span class="small">· platino '+c.coins.platinum+' · electrum '+c.coins.electrum+' · argento '+c.coins.silver+' · rame '+c.coins.copper+'</span></p>'
    + '<input type="search" class="search" id="q" placeholder="Cerca un oggetto…" value="'+esc(query)+'" aria-label="Cerca un oggetto">'
    + '<p class="small" role="status">'+rows.length+' oggetti</p>'
    + '<table><thead><tr><th>Oggetto</th><th style="width:112px">Quantità</th><th class="hide-m" style="width:128px">Valore unitario</th><th class="hide-m" style="width:150px">Stato / note</th></tr></thead><tbody>';
  h += rows.map(r =>
    '<tr><td><span class="item-name">'+esc(r.name)+'</span><div class="cat">'+esc(r.cat)+(r.state?" · "+esc(r.state):"")+(r.note?" · "+esc(r.note):"")+'</div></td>'
    + '<td><span class="qty"><button type="button" data-qty="'+r.kind+':'+r.idx+':-1" aria-label="Diminuisci quantità di '+esc(r.name)+'">−</button><b>'+r.qty+'</b>'
    + '<button type="button" data-qty="'+r.kind+':'+r.idx+':1" aria-label="Aumenta quantità di '+esc(r.name)+'">+</button></span></td>'
    + '<td class="hide-m">'+esc(r.value)+'</td><td class="hide-m">'+esc(r.state||r.note||"—")+'</td></tr>').join("");
  h += '</tbody></table></section>';
  return h;
}

function viewIncantesimi(){
  const c = state.character;
  const q = query.trim().toLowerCase();
  const unlock = [0,1,5,9,13,17];
  let h = '<section class="panel"><h2>Incantesimi da paladino</h2>'
    + '<p>CD '+c.spellSaveDc+' · attacco '+signed(c.spellAttackBonus)+' · preparabili '+(PREPARED[c.level-1])
    + ' · slot '+(SLOTS[c.level-1].filter(x=>x>0).join(" / ")||"—")+'. Tocca il rombo per preparare.</p>'
    + '<input type="search" class="search" id="q" placeholder="Cerca un incantesimo…" value="'+esc(query)+'" aria-label="Cerca un incantesimo">';
  for(let lvl=1;lvl<=5;lvl++){
    const spells = window.IRATH_SPELLS.filter(sp=>sp.level===lvl && (!q || (sp.name+" "+sp.school+" "+sp.summary).toLowerCase().includes(q)));
    if(!spells.length) continue;
    const locked = c.level < unlock[lvl];
    h += '<h3>'+lvl+'° livello '+(locked?'<span class="bad">si sbloccano al livello '+unlock[lvl]+'</span>':"")+'</h3><table><tbody>'
      + spells.map(sp=>{
          const prep = c.preparedSpells.includes(sp.name);
          return '<tr class="'+(locked?"locked":"")+'"><td style="width:52px"><button type="button" class="pip'+(prep&&!locked?" filled":"")+'" data-prep="'+esc(sp.name)+'" '+(locked?"disabled":"")+' aria-label="'+(prep?"Togli dai preparati ":"Prepara ")+esc(sp.name)+'"><span></span></button></td>'
            + '<td><span class="item-name">'+esc(sp.name)+'</span><div class="cat">'+esc(sp.school)+(sp.concentration?" · concentrazione":"")+(sp.ritual?" · rituale":"")+'</div><div>'+esc(sp.summary)+'</div></td></tr>';
        }).join("")
      + '</tbody></table>';
  }
  return h + "</section>";
}

function viewDiario(){
  const kinds = [["session","Sessioni"],["lore","Lore e luoghi"],["party","Party"],["note","Note"]];
  const q = query.trim().toLowerCase();
  const entries = state.entries.filter(e=>e.kind===diaryKind && (!q || (e.title+" "+e.body+" "+e.extra).toLowerCase().includes(q)))
    .sort((a,b)=> diaryKind==="session" ? String(a.dateText||"").localeCompare(String(b.dateText||"")) || a.id-b.id : b.id-a.id);
  let h = '<section class="panel"><h2>Diario</h2><div class="row wrap-row">'
    + kinds.map(([k,label])=>'<button type="button" class="btn'+(diaryKind===k?" btn-red":"")+'" data-kind="'+k+'">'+label+'</button>').join("")
    + '</div><p><input type="search" class="search" id="q" placeholder="Cerca nel diario…" value="'+esc(query)+'" aria-label="Cerca nel diario"></p>'
    + '<p class="small" role="status">'+entries.length+' voci</p>';
  h += entries.map(e=>'<article class="entry"><h3>'+esc(e.title)+'</h3>'
    + ((e.dateText||e.extra)?'<div class="meta">'+esc([e.dateText,e.extra].filter(Boolean).join(" · "))+'</div>':"")
    + '<p>'+esc(e.body)+'</p></article>').join("") || '<p>Nessuna voce.</p>';
  h += '<h3>Aggiungi una nota</h3><div class="grid">'
    + '<input type="text" id="note-title" placeholder="Titolo della nota" aria-label="Titolo della nota">'
    + '<textarea id="note-body" rows="4" placeholder="Scrivi la nota…" aria-label="Testo della nota"></textarea>'
    + '<div><button class="btn btn-red" id="note-add" type="button">Salva nota</button></div></div></section>';
  return h;
}

function viewManuale(){
  const rules = [
    ["Azioni in combattimento","Attacco (Irath attacca due volte dal livello 5), Scatto, Disimpegno, Schivata, Afferrare/Spingere, Aiutare, Nascondersi (Furtività CD 15), Influenzare, Magia, Prepararsi, Cercare/Studiare, Utilizzare un oggetto. Reazione: attacco di opportunità quando una creatura esce dalla tua portata. Copertura: mezza +2 CA/TS Des, tre quarti +5, totale non bersagliabile."],
    ["Condizioni","Prono: svantaggio ai tuoi attacchi, vantaggio a chi ti attacca da entro 1,5 m. Spaventato: svantaggio se vedi la fonte, non puoi avvicinarti. Avvelenato: svantaggio ad attacchi e prove. Afferrato/Trattenuto: velocità 0. Incapacitato: niente azioni/reazioni, concentrazione interrotta. Paralizzato/Stordito: fallisci TS For/Des, attacchi contro di te con vantaggio. Concentrazione: TS Costituzione CD 10 o metà danni."],
    ["Riposi e tiri contro morte","Riposo breve (1 ora): spendi Dadi Vita per guarire, +1 uso di Incanalare Divinità. Riposo lungo (8 ore): PF, slot e risorse ripristinati. A 0 PF: tiri contro morte 1d20 (10+ successo); 3 successi stabile, 3 fallimenti morto; 20 naturale torni a 1 PF, 1 naturale vale due fallimenti."],
    ["Incanalare Divinità","2 usi dal livello 3 (3 dal livello 11): Percezione del divino, Arma sacra e Rimprovero dell'empio (Devozione), Scacciare i nemici dal livello 9. Dettagli e pulsante Usa nella Scheda."],
    ["Paladino: promemoria","Imposizione delle Mani: riserva 5 × livello, azione bonus. Punizione divina sempre preparata con 1 lancio gratuito per riposo lungo. Aura di protezione dal livello 6: +Carisma ai tiri salvezza tuoi e degli alleati vicini."],
  ];
  const chapters = SRD_CHAPTERS.filter(([name])=>!query || name.toLowerCase().includes(query.toLowerCase()));
  return '<section class="panel"><h2>Manuale — SRD 5.2.1 italiano</h2>'
    + '<p>Manuale consultabile principale: il <strong>System Reference Document 5.2.1 in italiano</strong> (405 pagine), incluso in questa web app. Leggilo qui dentro, aprilo a tutto schermo o salta subito alla pagina giusta con segnalibri e indice.</p>'
    + '<div class="row wrap-row">'
    + '<button type="button" class="btn btn-red" id="srd-toggle" aria-expanded="'+srdViewerOpen+'">'+(srdViewerOpen?"Nascondi il visore SRD":"Leggi l'SRD qui dentro")+'</button>'
    + '<a class="btn" href="'+SRD_URL+'#page='+srdPage+'" target="_blank" rel="noreferrer">Apri l\'SRD a tutto schermo (pag. '+srdPage+')</a>'
    + '<a class="btn" href="'+MANUAL_URL+'" target="_blank" rel="noreferrer">Manuale del Giocatore 2024 su Drive</a>'
    + '</div>'
    + '<div class="row wrap-row" style="margin-top:10px" aria-label="Segnalibri rapidi dell\'SRD">'
    + SRD_BOOKMARKS.map(([name,page])=>'<button type="button" class="btn'+(srdViewerOpen&&srdPage===page?" btn-red":"")+'" data-srd-page="'+page+'" aria-label="Vai a '+esc(name)+', pagina '+page+' dell\'SRD">'+esc(name)+' · pag. '+page+'</button>').join("")
    + '</div>'
    + (srdViewerOpen
      ? '<div class="row wrap-row" style="margin-top:12px"><label>Pagina <input type="number" id="srd-page-input" min="1" max="405" value="'+srdPage+'" style="width:84px" aria-label="Numero di pagina dell\'SRD"></label> di 405'
        + '<button type="button" class="btn" id="srd-go">Vai alla pagina</button>'
        + (query.trim() ? '<a class="btn" href="'+SRD_URL+'#search='+encodeURIComponent(query.trim())+'" target="_blank" rel="noreferrer">Cerca «'+esc(query.trim())+'» nel PDF</a>' : '')
        + '</div>'
        + '<iframe class="pdf-frame" title="Visore del System Reference Document 5.2.1 in italiano" src="'+SRD_URL+'#page='+srdPage+'"></iframe>'
        + '<p class="small">Se il visore incorporato non salta alla pagina (può succedere su iPhone), usa «Apri l\'SRD a tutto schermo»: il PDF si apre già alla pagina scelta e lì puoi cercare parole in tutto il testo.</p>'
      : '')
    + '<p style="margin-top:14px"><input type="search" class="search" id="q" placeholder="Cerca un capitolo dell\'indice (es. paladino, riposi, incantesimi)…" value="'+esc(query)+'" aria-label="Cerca nell\'indice dell\'SRD"></p>'
    + '<details'+(query?" open":"")+'><summary>Indice dell\'SRD per capitoli</summary><div class="body">'
    + (chapters.map(([name,page])=>'<p class="index-row"><button type="button" class="index-link" data-srd-page="'+page+'" aria-label="Apri '+esc(name)+' a pagina '+page+' dell\'SRD"><span>'+esc(name)+'</span><strong>pag. '+page+'</strong></button></p>').join("") || '<p>Nessun capitolo corrisponde alla ricerca.</p>')
    + '</div></details>'
    + '<h3>Regole rapide per la sessione</h3>'
    + rules.map(([t,text])=>'<details><summary>'+esc(t)+'</summary><div class="body"><p>'+esc(text)+'</p></div></details>').join("")
    + '<p class="small">Riassunti originali per consultazione rapida: per il testo completo fa fede l\'SRD qui sopra. Il Manuale del Giocatore 2024 su Drive resta un riferimento secondario personale.</p>'
    + '<p class="small">Quest\'opera include materiale tratto dal System Reference Document 5.2.1 ("SRD 5.2.1") di Wizards of the Coast LLC, disponibile all\'indirizzo <a href="https://www.dndbeyond.com/srd" target="_blank" rel="noreferrer">https://www.dndbeyond.com/srd</a>. Il SRD 5.2.1 è concesso in licenza ai sensi della licenza di attribuzione 4.0 Internazionale di Creative Commons, disponibile all\'indirizzo <a href="https://creativecommons.org/licenses/by/4.0/legalcode" target="_blank" rel="noreferrer">https://creativecommons.org/licenses/by/4.0/legalcode</a>.</p>'
    + '</section>';
}

function viewDadi(){
  const dice = [4,6,8,10,12,20,100];
  return '<section class="panel"><h2>Dadi digitali</h2>'
    + '<div class="row wrap-row"><label>Quantità <input type="number" id="dice-qty" min="1" max="20" value="1" style="width:76px"></label>'
    + '<label>Modificatore <input type="number" id="dice-mod" value="0" style="width:86px"></label></div>'
    + '<div class="dice-grid" style="margin-top:12px">'
    + dice.map(d=>'<button type="button" class="btn die" data-die="'+d+'">d'+d+'</button>').join("")
    + '</div><div id="dice-result" style="margin-top:14px"></div></section>';
}

function render(){
  const c = state.character;
  document.getElementById("char-title").textContent = c.title.full;
  document.getElementById("char-subtitle").textContent =
    c.name + " · " + c.className + " " + c.species + " · Livello " + c.level + " · " + fmt(c.experiencePoints) + " PE";
  document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active", b.dataset.tab===tab));
  const views = {scheda:viewScheda, inventario:viewInventario, incantesimi:viewIncantesimi, diario:viewDiario, manuale:viewManuale, dadi:viewDadi};
  document.getElementById("app").innerHTML = views[tab]();
  bind();
}
function bind(){
  const c = state.character;
  document.querySelectorAll("[data-roll]").forEach(b=>b.addEventListener("click",()=>{
    const [label,bonus] = b.dataset.roll.split(":"); roll("Prova di "+label, Number(bonus));
  }));
  const q = document.getElementById("q");
  if(q) q.addEventListener("input",()=>{ query = q.value; const pos = q.selectionStart; render();
    const nq = document.getElementById("q"); nq.focus(); nq.setSelectionRange(pos,pos); });
  const lvl = document.getElementById("f-level");
  if(lvl) lvl.addEventListener("change",()=>{ c.level = Math.min(20,Math.max(1,Number(lvl.value)||1)); c.hitDice = c.level+"d10"; save(); render(); });
  const xp = document.getElementById("f-xp");
  if(xp) xp.addEventListener("change",()=>{ c.experiencePoints = Math.max(0,Number(xp.value)||0); save(); render(); });
  const up = document.getElementById("level-up");
  if(up) up.addEventListener("click",()=>{ c.level = Math.min(20,c.level+1); c.hitDice = c.level+"d10";
    state.channelDivinity = CHANNEL[c.level-1]||0; state.layOnHands = 5*c.level;
    const sl = SLOTS[c.level-1]; state.slots1=sl[0];state.slots2=sl[1];state.slots3=sl[2];state.slots4=sl[3];state.slots5=sl[4];
    save(); render(); toast("Livello "+c.level+" raggiunto! Controlla slot, preparati e privilegi."); });
  const amt = ()=> Math.max(0, Number((document.getElementById("hp-amt")||{}).value)||0);
  const heal = document.getElementById("hp-heal");
  if(heal) heal.addEventListener("click",()=>{ state.hpCurrent = Math.min(state.hpMax, state.hpCurrent+amt()); save(); render(); });
  const dmg = document.getElementById("hp-dmg");
  if(dmg) dmg.addEventListener("click",()=>{ let n=amt(); const fromTemp=Math.min(state.hpTemp,n); state.hpTemp-=fromTemp; n-=fromTemp;
    state.hpCurrent=Math.max(0,state.hpCurrent-n); save(); render(); });
  const sr = document.getElementById("short-rest");
  if(sr) sr.addEventListener("click",()=>{ const total=CHANNEL[c.level-1]||0;
    state.channelDivinity=Math.min(total,state.channelDivinity+1); save(); render(); toast("Riposo breve: +1 uso di Incanalare Divinità."); });
  const lr = document.getElementById("long-rest");
  if(lr) lr.addEventListener("click",()=>{ state.hpCurrent=state.hpMax; state.hpTemp=0;
    const sl=SLOTS[c.level-1]; state.slots1=sl[0];state.slots2=sl[1];state.slots3=sl[2];state.slots4=sl[3];state.slots5=sl[4];
    state.channelDivinity=CHANNEL[c.level-1]||0; state.layOnHands=5*c.level; c.channelActive=""; c.breathUses=2; c.smiteFreeUsed=false;
    c.deathSaves={successes:0,failures:0}; save(); render(); toast("Riposo lungo completato: risorse ripristinate."); });
  document.querySelectorAll("[data-death]").forEach(b=>b.addEventListener("click",()=>{
    const [kind,i] = b.dataset.death.split(":"); const count = c.deathSaves[kind]; const idx = Number(i);
    c.deathSaves[kind] = (idx<count && idx===count-1) ? idx : idx+1; save(); render();
  }));
  document.querySelectorAll("[data-channel]").forEach(b=>b.addEventListener("click",()=>{
    const opt = channelOptions(c).find(o=>o.id===b.dataset.channel);
    if(!opt || state.channelDivinity<=0) return;
    state.channelDivinity -= 1; c.channelActive = opt.reminder; save(); render(); toast(opt.reminder);
  }));
  const cEnd = document.getElementById("channel-end");
  if(cEnd) cEnd.addEventListener("click",()=>{ c.channelActive=""; save(); render(); });
  document.querySelectorAll("[data-qty]").forEach(b=>b.addEventListener("click",()=>{
    const [kind,idx,delta] = b.dataset.qty.split(":");
    if(kind==="inv"){ const item=c.inventory[Number(idx)]; item.quantity=Math.max(0,item.quantity+Number(delta)); }
    else { const rows=inventoryRows(); const row=rows.find(r=>r.kind==="eq"&&r.idx===Number(idx));
      const item=c.equipment[Number(idx)]; const cur=row?row.qty:1; item.detail="×"+Math.max(0,cur+Number(delta)); }
    save(); render();
  }));
  document.querySelectorAll("[data-prep]").forEach(b=>b.addEventListener("click",()=>{
    const name=b.dataset.prep;
    c.preparedSpells = c.preparedSpells.includes(name) ? c.preparedSpells.filter(n=>n!==name) : [...c.preparedSpells,name];
    save(); render();
  }));
  document.querySelectorAll("[data-kind]").forEach(b=>b.addEventListener("click",()=>{ diaryKind=b.dataset.kind; render(); }));
  const noteAdd = document.getElementById("note-add");
  if(noteAdd) noteAdd.addEventListener("click",()=>{
    const title=document.getElementById("note-title").value.trim();
    const body=document.getElementById("note-body").value;
    if(!title){ toast("Serve un titolo per la nota."); return; }
    const id = Math.max(0,...state.entries.map(e=>e.id))+1;
    state.entries.push({id,kind:"note",title,dateText:"",body,extra:"",createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()});
    diaryKind="note"; save(); render(); toast("Nota salvata.");
  });
  const srdToggle = document.getElementById("srd-toggle");
  if(srdToggle) srdToggle.addEventListener("click",()=>{ srdViewerOpen=!srdViewerOpen; render(); });
  document.querySelectorAll("[data-srd-page]").forEach(b=>b.addEventListener("click",()=>{
    srdPage=Math.min(405,Math.max(1,Number(b.dataset.srdPage)||1)); srdViewerOpen=true; render();
  }));
  const srdGo = document.getElementById("srd-go");
  if(srdGo) srdGo.addEventListener("click",()=>{
    srdPage=Math.min(405,Math.max(1,Number(document.getElementById("srd-page-input").value)||1)); render();
  });
  document.querySelectorAll("[data-die]").forEach(b=>b.addEventListener("click",()=>{
    const sides=Number(b.dataset.die);
    const qty=Math.min(20,Math.max(1,Number(document.getElementById("dice-qty").value)||1));
    const modv=Number(document.getElementById("dice-mod").value)||0;
    const rolls=Array.from({length:qty},()=>1+Math.floor(Math.random()*sides));
    const total=rolls.reduce((a,x)=>a+x,0)+modv;
    document.getElementById("dice-result").innerHTML =
      '<div class="roll-total">'+total+'</div><p style="text-align:center">'+qty+'d'+sides+" "+signed(modv)+" · dadi: "+rolls.join(", ")+'</p>';
  }));
}

document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{ tab=b.dataset.tab; query=""; render(); window.scrollTo(0,0); }));

document.getElementById("export-btn").addEventListener("click",()=>{
  const blob = new Blob([JSON.stringify(state,null,2)],{type:"application/json"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "diario-irath-backup.json";
  a.click();
  URL.revokeObjectURL(a.href);
  toast("Backup JSON esportato.");
});
document.getElementById("import-input").addEventListener("change",(e)=>{
  const file = e.target.files[0]; if(!file) return;
  file.text().then(text=>{
    const parsed = JSON.parse(text);
    if(!parsed || !parsed.character || !Array.isArray(parsed.entries)) throw new Error("formato");
    state = parsed; save(); render(); toast("Backup importato.");
  }).catch(()=>toast("File non valido: serve un backup JSON del Diario di Irath."));
  e.target.value = "";
});
document.getElementById("reset-btn").addEventListener("click",()=>{
  if(!confirm("Ripristinare i dati iniziali? Le modifiche salvate in questo browser andranno perse (esporta prima un backup).")) return;
  state = clone(window.IRATH_SEED); save(); render(); toast("Dati iniziali ripristinati.");
});

/* Installazione PWA */
let deferredPrompt = null;
window.addEventListener("beforeinstallprompt",(e)=>{
  e.preventDefault(); deferredPrompt = e;
  document.getElementById("install-btn").hidden = false;
});
document.getElementById("install-btn").addEventListener("click",async()=>{
  if(!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  document.getElementById("install-btn").hidden = true;
});
if("serviceWorker" in navigator){
  window.addEventListener("load",()=>{ navigator.serviceWorker.register("sw.js").catch(()=>{}); });
}
render();
