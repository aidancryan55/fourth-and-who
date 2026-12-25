{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const store={get(k,d){try{return JSON.parse(localStorage.getItem('faw-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('faw-'+k,JSON.stringify(v))}catch{}}};
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];

/* ---------- teams and questions ---------- */
const DIV={'AFC East':'BUF Bills,MIA Dolphins,NE Patriots,NYJ Jets','AFC North':'BAL Ravens,CIN Bengals,CLE Browns,PIT Steelers','AFC South':'HOU Texans,IND Colts,JAX Jaguars,TEN Titans','AFC West':'DEN Broncos,KC Chiefs,LAC Chargers,LV Raiders','NFC East':'DAL Cowboys,NYG Giants,PHI Eagles,WAS Commanders','NFC North':'CHI Bears,DET Lions,GB Packers,MIN Vikings','NFC South':'ATL Falcons,CAR Panthers,NO Saints,TB Buccaneers','NFC West':'ARI Cardinals,LAR Rams,SEA Seahawks,SF 49ers'};
const CITY={BUF:'Buffalo',MIA:'Miami',NE:'New England',NYJ:'New York',BAL:'Baltimore',CIN:'Cincinnati',CLE:'Cleveland',PIT:'Pittsburgh',HOU:'Houston',IND:'Indianapolis Baltimore',JAX:'Jacksonville',TEN:'Tennessee Houston Oilers',DEN:'Denver',KC:'Kansas City',LAC:'Los Angeles San Diego',LV:'Las Vegas Oakland',DAL:'Dallas',NYG:'New York',PHI:'Philadelphia',WAS:'Washington Redskins',CHI:'Chicago',DET:'Detroit',GB:'Green Bay',MIN:'Minnesota',ATL:'Atlanta',CAR:'Carolina',NO:'New Orleans',TB:'Tampa Bay Bucs',ARI:'Arizona Phoenix St. Louis',LAR:'Los Angeles St. Louis',SEA:'Seattle',SF:'San Francisco Niners'};
const TN={},TD={};
for(const d in DIV)for(const x of DIV[d].split(',')){const[a,...n]=x.split(' ');TN[a]=n.join(' ');TD[a]=d}
const POS=[['QB','Quarterback','qb passer'],['RB','Running back','rb fullback halfback'],['WR','Wide receiver','wr wideout'],['TE','Tight end','te'],['OL','Offensive lineman','ol tackle guard center'],['DL','Defensive lineman','dl defensive end tackle edge'],['LB','Linebacker','lb edge'],['DB','Defensive back','db cornerback safety corner'],['K','Kicker or punter','k p special teams']];
const PN={QB:'Quarterback',RB:'Running back',WR:'Wide receiver',TE:'Tight end',OL:'Offensive line',DL:'Defensive line',LB:'Linebacker',DB:'Defensive back',K:'Kicker',P:'Punter'};
const ft=h=>Math.floor(h/12)+"'"+h%12+'"';
function buildQ(mode){
 const cur=mode==='current',P=POOLS[mode],Q=[],add=(id,cat,t,f,k='')=>{const n=P.filter(f).length;if(n&&n<P.length)Q.push({id,cat,t,f,k:(t+' '+k).toLowerCase(),n})};
 const OFF='QB RB WR TE OL'.split(' '),DEF='DL LB DB'.split(' ');
 for(const[p,t,k]of POS)add('p'+p,'Position',t+'?',x=>x.p===p||(p==='K'&&x.p==='P'),k);
 add('off','Position','Plays offense?',x=>OFF.includes(x.p),'offence');add('def','Position','Plays defense?',x=>DEF.includes(x.p),'defence');
 add('skill','Position','RB, WR or TE?',x=>['RB','WR','TE'].includes(x.p),'skill pass catcher');
 const inT=(x,f)=>cur?f(x.ct):x.t.some(f);
 for(const c of['AFC','NFC'])add(c,'Team',cur?c+' team?':'Ever on an '+c+' team?',x=>inT(x,t=>TD[t].startsWith(c)),'conference');
 for(const d in DIV)add(d,'Team',cur?d+' team?':'Ever in the '+d+'?',x=>inT(x,t=>TD[t]===d),'division');
 for(const t of Object.keys(TN).sort((a,b)=>TN[a]<TN[b]?-1:1))add('t'+t,'Team',cur?'On the '+TN[t]+'?':'Ever on the '+TN[t]+'?',x=>inT(x,y=>y===t),CITY[t]+' '+t);
 add('one','Career','Only ever on one team?',x=>x.t.length===1,'single franchise');add('t3','Career','On three or more teams?',x=>x.t.length>2,'journeyman');
 if(cur)for(const y of[2015,2018,2020,2022,2023,2024,2025])add('a'+y,'Career','Entered the NFL in '+y+' or later?',x=>x.a>=y,'rookie year debut young');
 else{add('act','Career','Played in 2026?',x=>x.z===2026,'active current still playing retired');
  for(const y of[1950,1960,1970,1980,1990,2000,2010,2020])add('d'+y,'Career','Played in the '+y+'s?',x=>x.a<=y+9&&x.z>=y,'era decade');
  for(const y of[1980,1990,2000,2010])add('a'+y,'Career','NFL debut in '+y+' or later?',x=>x.a>=y,'rookie started')}
 add('yr10','Career','Career spans 10+ seasons?',x=>x.z-x.a>=9,'long veteran');add('yr15','Career','Career spans 15+ seasons?',x=>x.z-x.a>=14,'long veteran');
 add('r1','Draft','First-round pick?',x=>x.r===1,'1st round drafted');add('r2','Draft','Second-round pick?',x=>x.r===2,'2nd round');add('r3','Draft','Third round or later?',x=>x.r>2,'late 3rd 4th 5th 6th 7th');add('r0','Draft','Undrafted?',x=>x.r===0,'udfa');add('o1','Draft','First overall pick?',x=>!!x.o,'#1 number one 1st');
 add('sb','Awards','Won a Super Bowl?',x=>x.s>0,'ring champion');add('sb2','Awards','Won 2 or more Super Bowls?',x=>x.s>1,'rings champion multiple');add('mvp','Awards','Won NFL MVP?',x=>!!x.mvp,'most valuable');add('sbm','Awards','Won Super Bowl MVP?',x=>!!x.sbm,'');add('he','Awards','Won the Heisman?',x=>!!x.he,'trophy college');add('hof','Awards','In the Hall of Fame?',x=>!!x.hof,'canton hof');
 for(const h of[70,72,74,76,78])add('h'+h,'Body',ft(h)+' or taller?',x=>x.h>=h,'height tall feet');
 for(const w of[200,220,250,300])add('w'+w,'Body',w+' lbs or heavier?',x=>x.w>=w,'weight pounds heavy');
 for(const j of[10,20,50,80,90])add('j'+j,'Jersey','Jersey number '+j+' or higher?',x=>x.j>=j,'number wore');
 add('je','Jersey','Even jersey number?',x=>x.j%2===0,'number odd');
 const last=n=>{const w=n.replace(/ (Jr\.|Sr\.|II|III)$/,'').split(' ');return(w.at(-2)==='St.'?'S':w.at(-1)[0]).toUpperCase()};
 for(const c of'GMS')add('l'+c,'Name','Last name starts A to '+c+'?',x=>last(x.n)<=c,'letter alphabet');
 for(const c of'FM')add('f'+c,'Name','First name starts A to '+c+'?',x=>x.n[0].toUpperCase()<=c,'letter alphabet');
 add('ini','Name','Goes by initials?',x=>/^([A-Z]\.){2}|^[A-Z]{2} /.test(x.n),'aj tj jj cj letters');
 const C={};P.forEach(x=>C[x.c]=(C[x.c]||0)+1);
 for(const c of Object.keys(C).sort((a,b)=>C[b]-C[a]||(a<b?-1:1)))add('c'+c,'College',c+'?',x=>x.c===c,'college school university');
 return Q}
const QS={},QI={};for(const m of['all','current']){QS[m]=buildQ(m);QI[m]=Object.fromEntries(QS[m].map(q=>[q.id,q]))}

/* ---------- state ---------- */
const HUE=['#c8322b','#2456b8','#e8e8e8','#5a2d91'],CPU=['Coach Hank','Blitz','Mo Chains','Audible Al','Big Lou','Tex','Coach Rita'];
let S=null,secret=null,me=0,isHost=true,peer=null,conn=null,links={},cpuT=0,clock=0,shownLen=-1,opt=store.get('opt',{mode:'current',diff:'1',goal:'3',help:'0'}),tab='q',cat='Position',turnAt=0,turnKey='';
const SECS=45,token=(()=>{try{return sessionStorage.fawT||(sessionStorage.fawT=Math.random().toString(36).slice(2))}catch{return Math.random().toString(36).slice(2)}})();
const pool=()=>POOLS[S.mode],online=()=>!!S?.room;
const seat=(name,kind)=>({name,kind,score:0});
function fits(log=S.log){const P=pool();let c=P.map((_,i)=>i);for(const l of log){if(l.k==='q'){const f=QI[S.mode][l.id].f;c=c.filter(i=>!!f(P[i])===l.a)}else if(l.k==='g'&&!l.a)c=c.filter(i=>i!==l.i)}return c}
function newGame(room){const n=($('nm').value.trim()||'Player 1').slice(0,14);store.set('name',n);
 const c=CPU.slice().sort(()=>Math.random()-.5);
 S={phase:room?'lobby':'play',room:room||'',mode:opt.mode,diff:+opt.diff,goal:+opt.goal,help:+opt.help,round:0,starter:rnd(4),turn:0,log:[],seats:[seat(n,'human'),...c.slice(0,3).map(x=>seat(x,'cpu'))]};me=0;isHost=true}
function startRound(){const P=pool(),used=store.get('used-'+S.mode,[]);let i;do i=rnd(P.length);while(used.includes(P[i].n));
 store.set('used-'+S.mode,[P[i].n,...used].slice(0,80));secret=i;
 if(S.champ!=null){S.seats.forEach(s=>s.score=0);S.round=0}
 Object.assign(S,{phase:'play',round:S.round+1,log:[],reveal:null,winner:null,champ:null,starter:(S.starter+1)%4});S.turn=S.starter;sync()}

/* ---------- host rules ---------- */
function act(s,m){if(!isHost||!S||S.phase!=='play'||s!==S.turn)return;const P=pool();
 if(m.t==='q'){const q=QI[S.mode][m.id];if(!q||S.log.some(l=>l.k==='q'&&l.id===m.id))return;S.log.push({s,k:'q',id:q.id,a:!!q.f(P[secret])})}
 else if(m.t==='g'){const i=m.i;if(!Number.isInteger(i)||!P[i]||S.log.some(l=>l.k==='g'&&l.i===i))return;const a=i===secret;S.log.push({s,k:'g',i,a});
  if(a){S.phase='over';S.winner=s;S.reveal=secret;if(++S.seats[s].score>=S.goal)S.champ=s;return sync()}}
 else S.log.push({s,k:'p'});
 S.turn=(S.turn+1)%4;sync()}
function cpuMove(){const P=pool(),Q=QS[S.mode],d=S.diff;let log=S.log;
 if(d===0)log=log.filter(l=>l.k==='g'||Math.random()<.8);
 let c=fits(log);const wrong=new Set(S.log.filter(l=>l.k==='g').map(l=>l.i));c=c.filter(i=>!wrong.has(i));if(!c.length)c=fits();
 const n=c.length;if(n<=[3,2,3][d]||(d===0&&n<14&&Math.random()<.25))return{t:'g',i:pick(c)};
 const asked=new Set(S.log.filter(l=>l.k==='q').map(l=>l.id));
 const r=Q.filter(q=>!asked.has(q.id)).map(q=>({q,v:Math.abs(c.reduce((a,i)=>a+(q.f(P[i])?1:0),0)/n-.5)})).filter(x=>x.v<.5).sort((a,b)=>a.v-b.v);
 if(!r.length)return{t:'g',i:pick(c)};
 const ok=r.filter(x=>x.v<=[.44,.3,.12][d]);return{t:'q',id:(ok.length?pick(ok):r[0]).q.id}}
function drive(){clearTimeout(cpuT);if(!isHost||!S||S.phase!=='play')return;const s=S.turn,len=S.log.length,rd=S.round,ok=()=>S&&S.phase==='play'&&S.turn===s&&S.log.length===len&&S.round===rd;
 if(S.seats[s].kind==='cpu')cpuT=setTimeout(()=>ok()&&act(s,cpuMove()),len?2300:1400);
 else if(online())cpuT=setTimeout(()=>ok()&&act(s,{t:'p'}),SECS*1000+800)}
function sync(){if(isHost)for(const id in links)send(links[id].c,{t:'s',S:pub(),me:links[id].s});render();drive()}
const pub=()=>({...S,seats:S.seats.map(({name,kind,score})=>({name,kind,score}))});
const send=(c,m)=>{try{c?.open&&c.send(m)}catch{}};
function mine(m){if(S.phase!=='play'||S.turn!==me)return;isHost?act(me,m):send(conn,{t:'a',m})}

/* ---------- online ---------- */
const ID=c=>'fourth-and-who-'+c,fail=t=>{leave();$('err').textContent=t};
const mkCode=()=>Array.from({length:4},()=>pick([...'ABCDEFGHJKLMNPQRSTUVWXYZ'])).join('');
const perr=e=>e.type==='peer-unavailable'?'No open room with that code. Check it with your friend.':'Could not reach the online service. Check your connection and try again.';
function hostRoom(tries=0){$('err').textContent='Opening a room…';const code=mkCode(),p=peer=new Peer(ID(code));let up=false;
 p.on('open',()=>{if(peer!==p||up)return;up=true;$('err').textContent='';newGame(code);render()});
 p.on('error',e=>{if(peer!==p)return;if(e.type==='unavailable-id'&&tries<4){p.destroy();return hostRoom(tries+1)}if(!up)fail(perr(e))});
 p.on('disconnected',()=>{if(peer===p&&up)setTimeout(()=>{try{peer===p&&!p.destroyed&&p.reconnect()}catch{}},1500)});
 p.on('connection',c=>{const id=c.connectionId;
  c.on('data',m=>{if(peer!==p||!S||!m||typeof m!=='object')return;const L=links[id];
   if(m.t==='hi'&&!L){const tk=String(m.token).slice(0,40);let s=S.seats.findIndex(x=>x.token===tk);if(s<0)s=S.seats.findIndex(x=>x.kind==='cpu'&&!x.token);if(s<0)s=S.seats.findIndex(x=>x.kind==='cpu');
    if(s<0){send(c,{t:'full'});return}
    for(const k in links)if(links[k].s===s){links[k].c.close();delete links[k]}
    const z=S.seats[s];if(z.token!==tk)z.score=0;Object.assign(z,{name:String(m.name||'Guest').trim().slice(0,14)||'Guest',kind:'human',token:tk});links[id]={c,s,at:Date.now()};sync()}
   else if(L){L.at=Date.now();if(m.t==='a'&&m.m)act(L.s,m.m);else if(m.t==='bye')drop(id)}});
  c.on('close',()=>drop(id))})}
function drop(id){const L=links[id];if(!L||!S)return;delete links[id];const z=S.seats[L.s];z.kind='cpu';if(!/ \(CPU\)$/.test(z.name))z.name+=' (CPU)';sync()}
function joinRoom(code){code=code.trim().toUpperCase();if(!/^[A-Z]{4}$/.test(code)){$('err').textContent='Room codes are 4 letters.';return}
 const name=($('nm').value.trim()||'Guest').slice(0,14);store.set('name',name);$('err').textContent='Joining '+code+'…';isHost=false;
 const p=peer=new Peer();let got=false;setTimeout(()=>{if(peer===p&&!got)fail('That room did not answer. Check the code, or ask your friend to open a new room.')},15000);
 p.on('error',e=>{if(peer===p&&!got)fail(perr(e))});
 p.on('open',()=>{if(peer!==p||conn)return;const c=conn=p.connect(ID(code),{reliable:true});c.seen=Date.now();
  c.on('open',()=>send(c,{t:'hi',name,token}));
  c.on('data',m=>{if(conn!==c)return;c.seen=Date.now();if(m.t==='full')return fail('That room already has four people.');if(m.t==='s'){got=true;$('err').textContent='';S=m.S;me=m.me;render()}});
  c.on('close',()=>{if(conn===c)fail('The connection to the room closed. Join again with code '+code+' to get your seat back.')})})}
setInterval(()=>{const now=Date.now();if(isHost)for(const id in links){send(links[id].c,{t:'hb'});if(now-links[id].at>30000){links[id].c.close();drop(id)}}
 else if(conn&&S){send(conn,{t:'hb'});if(now-conn.seen>30000)fail('Lost the room. Join again with the same code to get your seat back.')}},5000);
function leave(){clearTimeout(cpuT);if(!isHost)send(conn,{t:'bye'});const p=peer;peer=conn=null;links={};S=null;secret=null;isHost=true;turnKey='';if(p)setTimeout(()=>p.destroy(),200);render()}

/* ---------- drawing ---------- */
const helmet=c=>`<svg viewBox="0 0 100 80" aria-hidden="true"><ellipse cx="50" cy="75" rx="36" ry="4" fill="#0003"/><path d="M12 48C8 20 28 4 50 5c22 0 36 15 37 34l-22 3c-4 1-5 5-4 9l2 12-22 7C24 72 14 64 12 48Z" fill="${c}"/><path d="M12 48c2 16 12 24 29 22l22-7-1-5C40 66 22 62 12 48Z" fill="#0003"/><path d="M27 17c8-7 17-8 25-7" stroke="#fff9" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M48 5c10 6 16 18 17 36" stroke="#fff" stroke-width="6" fill="none"/><circle cx="45" cy="47" r="5" fill="#0006"/><path d="M63 46h28c2 9-1 18-6 24L63 63M62 55h29M78 46l-1 21" stroke="#30363a" stroke-width="4.5" fill="none" stroke-linejoin="round"/></svg>`;
const mystery=(j,c='#1d3b6e')=>`<svg viewBox="0 0 100 138" role="img" aria-label="${j==null?'Hidden player':'Jersey '+j}"><defs><linearGradient id="sk" x2="0" y2="1"><stop stop-color="#9fd0ea"/><stop offset="1" stop-color="#e5f3f6"/></linearGradient></defs><path fill="url(#sk)" d="M0 0h100v138H0z"/><path d="M0 104q50-14 100 0v34H0z" fill="#2c8a4b"/><path d="M8 138c0-34 10-52 32-56h20c22 4 32 22 32 56Z" fill="${c}"/><path d="M70 85c14 8 22 25 22 53H76Z" fill="#0003"/><g transform="translate(16 14) scale(.72)"><path d="M12 48C8 20 28 4 50 5c22 0 36 15 37 34l-22 3c-4 1-5 5-4 9l2 12-22 7C24 72 14 64 12 48Z" transform="translate(-2 8) scale(1.1)" fill="${c}"/><path d="M66 58h30c2 9-1 20-6 26L66 76M65 67h31" stroke="#30363a" stroke-width="5" fill="none"/></g><text x="49" y="124" text-anchor="middle" font-family="Saira Condensed,Impact,sans-serif" font-weight="800" font-size="38" fill="#fff">${j==null?'?':j}</text></svg>`;
const txt=l=>l.k==='q'?QI[S.mode][l.id].t:l.k==='g'?pool()[l.i].n+'?':'Passed';
function render(){const on=!!S,ph=S?.phase;$('menu').hidden=on;$('lobby').hidden=ph!=='lobby';$('play').hidden=!(ph==='play'||ph==='over');$('quit').hidden=!on;
 $('seats').innerHTML=(S?S.seats:['You','CPU','CPU','CPU'].map(n=>({name:n,score:null}))).map((s,i)=>`<div class="seat ${ph==='play'&&S.turn===i?'on':''}">${helmet(HUE[i])}<b title="${esc(s.name)}">${esc(s.name)}${on&&i===me?' (you)':''}</b><small>${s.score==null?'':ph==='lobby'?(s.kind==='cpu'?'Open seat':'Ready'):s.score+(s.score===1?' win':' wins')}</small></div>`).join('');
 if(!S){$('info').textContent='';$('card').innerHTML=mystery();$('who').textContent='Four seats, one hidden NFL player';$('say').textContent='Quarterback? NFC East? Won a Super Bowl?';$('stamp').innerHTML='<span class="st y">Yes</span> <span class="st n">No</span>';$('bar').style.width=0;shownLen=-1;return}
 $('info').textContent=(S.mode==='all'?'All-time':'Current')+(S.round?', round '+S.round:'')+', first to '+S.goal;
 if(ph==='lobby'){$('card').innerHTML=mystery();$('who').textContent='Waiting in the tunnel';$('say').textContent=S.seats.filter(s=>s.kind==='human').length+' of 4 here';$('stamp').innerHTML='';$('code').textContent=S.room;$('start').hidden=!isHost;$('lmsg').textContent=isHost?'Send friends the code. Start whenever you like: CPUs take any open seats, and late friends can still jump in.':'You are in. The game begins when '+S.seats[0].name+' starts it.';return}
 const L=S.log.at(-1),P=pool(),over=ph==='over',my=!over&&S.turn===me;
 const key=[S.round,S.log.length,ph].join();if(key!==turnKey){turnKey=key;turnAt=Date.now();$('stamp').innerHTML=L&&L.k!=='p'?`<span class="st ${L.a?'y':'n'}">${L.a?'Yes':'No'}</span>`:'';
  if(my&&S.log.length){tab='q'}if(!S.log.length){tab='q';cat='Position';$('qi').value='';$('ni').value=''}}
 $('card').innerHTML=over?mystery(P[S.reveal].j,HUE[S.winner]==='#e8e8e8'?'#5b6670':HUE[S.winner]):mystery();
 $('who').textContent=L?S.seats[L.s].name+(L.k==='q'?' asked':L.k==='g'?' named':''):'Round '+S.round;$('say').textContent=L?txt(L):'Who is he? '+S.seats[S.turn].name+(S.turn===me?', you start.':' starts.');
 const c=fits();$('left').textContent=over?'':c.length+' of '+P.length+' players still fit.'+(S.help?' '+(c.length<=15?c.map(i=>P[i].n).join(', '):'Names appear at 15.'):'');
 $('log').innerHTML=S.log.map(l=>`<li><span>${esc(txt(l))}<small>${esc(S.seats[l.s].name)}</small></span>${l.k==='p'?'<span class="tag p">Pass</span>':`<span class="tag ${l.a?'y':'n'}">${l.a?'Yes':'No'}</span>`}</li>`).reverse().join('')||'<li>No clues yet.</li>';
 $('end').hidden=!over;$('act').hidden=over;
 if(over){const x=P[S.reveal],w=S.seats[S.winner].name,aw=[x.hof&&'Hall of Fame',x.mvp&&'NFL MVP',x.sbm&&'Super Bowl MVP',x.he&&'Heisman',x.s&&x.s+(x.s>1?' Super Bowl wins':' Super Bowl win')].filter(Boolean);
  $('end').innerHTML=`<h2>${S.champ!=null?esc(w)+(S.winner===me?' (you)':'')+' takes the game':S.winner===me?'You got him':esc(w)+' got him'}: ${esc(x.n)}</h2><dl><dt>Position</dt><dd>${PN[x.p]}</dd><dt>Teams</dt><dd>${x.t.map(t=>TN[t]).join(', ')}</dd><dt>College</dt><dd>${esc(x.c)}</dd><dt>Draft</dt><dd>${x.r?(x.o?'First overall':'Round '+x.r):'Undrafted'}</dd><dt>Years</dt><dd>${x.a} to ${x.z===2026?'now':x.z}</dd>${aw.length?`<dt>Honors</dt><dd>${aw.join(', ')}</dd>`:''}</dl>${isHost?`<button class="go" id="next">${S.champ!=null?'New game':'Next round'}</button>`:`<p>Waiting for ${esc(S.seats[0].name)} to start the next round.</p>`}`;
  if(isHost)$('next').onclick=startRound;return}
 $('turnmsg').textContent=my?'Your turn. Ask one question or name him.':S.seats[S.turn].name+' is up.'+((S.turn+1)%4===me?' You are next.':'');
 $('pass').disabled=!my;$('act').classList.toggle('wait',!my);panel(my)}
function panel(my=S&&S.phase==='play'&&S.turn===me){if(!S)return;for(const b of $('tab').children)b.setAttribute('aria-pressed',b.dataset.v===tab);$('pq').hidden=tab!=='q';$('pn').hidden=tab!=='n';
 const Q=QS[S.mode],f=$('qi').value.toLowerCase().replace(/[?.]/g,'').trim(),cats=[...new Set(Q.map(q=>q.cat))].sort((a,b)=>ORD.indexOf(a)-ORD.indexOf(b));
 $('cats').innerHTML=cats.map(c=>`<button data-c="${c}" aria-pressed="${!f&&c===cat}">${c}</button>`).join('');
 const ws=f.split(/\s+/),A={};S.log.forEach(l=>{if(l.k==='q')A[l.id]=l.a});
 let list=f?Q.filter(q=>ws.every(w=>(' '+q.k).includes(w.length<3?' '+w:w))):Q.filter(q=>q.cat===cat);
 $('qs').innerHTML=list.map(q=>`<button data-q="${esc(q.id)}" ${q.id in A||!my?'disabled':''}>${esc(q.cat==='College'?'College: '+q.t:q.t)}${q.id in A?`<i>${A[q.id]?'Yes':'No'}</i>`:''}</button>`).join('')||'<p>No question like that. Try a position, team, division, college, draft round or award.</p>';
 const n=$('ni').value.toLowerCase().replace(/[^a-z ]/g,'').trim(),g=new Set(S.log.filter(l=>l.k==='g').map(l=>l.i));
 $('ns').innerHTML=n.length<2?'<p>Type at least two letters.</p>':pool().map((x,i)=>[x.n,i]).filter(([a])=>a.toLowerCase().replace(/[^a-z ]/g,'').includes(n)).slice(0,24).map(([a,i])=>`<button data-n="${i}" ${g.has(i)||!my?'disabled':''}>${esc(a)}${g.has(i)?' (no)':''}</button>`).join('')||'<p>Nobody by that name in this mode.</p>'}
const ORD=['Position','Team','Career','Draft','Awards','College','Body','Jersey','Name'];
setInterval(()=>{const t=S&&online()&&S.phase==='play'&&S.seats[S.turn].kind==='human';$('bar').style.width=t?Math.max(0,100-(Date.now()-turnAt)/SECS/10)+'%':0},250);

/* ---------- controls ---------- */
for(const k in opt){const g=$('o-'+k);if(!g)continue;const d=()=>{for(const b of g.children)b.setAttribute('aria-pressed',b.dataset.v===String(opt[k]))};d();g.onclick=e=>{const v=e.target.dataset.v;if(v){opt[k]=v;store.set('opt',opt);d()}}}
$('nm').value=store.get('name','');
$('solo').onclick=()=>{$('err').textContent='';newGame();startRound()};$('host').onclick=()=>{if(!peer)hostRoom()};$('jf').onsubmit=e=>{e.preventDefault();if(!peer)joinRoom($('jc').value)};
$('start').onclick=startRound;$('quit').onclick=()=>{$('err').textContent='';leave()};
$('copy').onclick=async()=>{const u=location.href.split('#')[0]+'#'+S.room;try{await navigator.clipboard.writeText('Play Fourth and Who with me. Room '+S.room+': '+u);$('copy').textContent='Copied'}catch{$('copy').textContent='Copy blocked, send the code'}setTimeout(()=>$('copy').textContent='Copy invite',2000)};
$('tab').onclick=e=>{if(e.target.dataset.v){tab=e.target.dataset.v;panel();(tab==='n'?$('ni'):$('qi')).focus({preventScroll:true})}};
$('cats').onclick=e=>{if(e.target.dataset.c){cat=e.target.dataset.c;$('qi').value='';panel()}};
$('qi').oninput=$('ni').oninput=()=>panel();
$('qs').onclick=e=>{const b=e.target.closest('[data-q]');if(b&&!b.disabled){$('qi').value='';mine({t:'q',id:b.dataset.q})}};
$('ns').onclick=e=>{const b=e.target.closest('[data-n]');if(b&&!b.disabled){$('ni').value='';mine({t:'g',i:+b.dataset.n})}};
$('pass').onclick=()=>mine({t:'p'});
if(typeof Peer==='undefined'||window.claude||/claude/.test(location.hostname))$('online').innerHTML='<p>This copy plays against CPUs only. Online rooms need the version on its own website.</p>';
else if(/^#[A-Za-z]{4}$/.test(location.hash))$('jc').value=location.hash.slice(1).toUpperCase();
render();
}
