{
const $=q=>document.querySelector(q),sal=$('#sal'),linea=$('#linea');
const LISTA=[['cap01',1,'Tu primer día','Quién eres, dónde estás y qué hay a tu alrededor',6],['cap02',2,'¿A qué hora llegó el correo?','Leer los sellos de un mensaje',5],['cap03',3,'Los kilos que sobran','Sumar una tabla y no sacar conclusiones',5],['cap04',4,'Los minutos que faltaban','Buscar lo que no está en un registro',7],['cap05',5,'Dos copias del mismo papel','Huellas y diferencias entre documentos',7],['cap06',6,"Cuatro folios con índice","Leer lo que falta en un papel",5],['cap07',7,"Una bata no es una persona","Qué demuestra un nombre en una lista",8],['cap08',8,"La fecha que faltaba","Preguntar a una foto cuándo nació",7],['cap09',9,"¿Cuál respira?","Un testigo que no sabe mentir",9],['cap10',10,"Un corazón grabado","Paquetes, un barco y dos casillas vacías",9],['cap11',11,"La tortuga Velocidad","Lo que alguien dice, supone y sabe",8],['cap12',12,"Rosquillas y una memoria USB","Escuchar lo que un documento murmura",7],['cap13',13,"El yogur caducado","Un puerto parado y una línea de menos",6],['cap14',14,"Los zapatos de otro","Seguir a un intruso por dos registros",8],['cap15',15,"Entró por la puerta y llevaba zapatos","Comparar sospechosos sin acusar a nadie",8],['cap16',16,"Tres preguntas amables","Releer una conversación tranquila",8],['cap17',17,"El talonario del armario","Un ataque que son dos cosas distintas",8],['cap18',18,"«¡Soy la tía!»","Encontrar una antena que no debería estar",9],['cap19',19,"Noventa y siete segundos","Qué cuenta una llamada bienintencionada",8],["comarcal", "Interludio", "El ladrón en la foto", "Elegir una copia de seguridad a las once de la noche", 6],['cap20',20,"Ocho minutos de luz","Interrogar a un contador eléctrico",8],["cap21", 21, "Seis tazas de LUNES", "Buscar palabras en una memoria borrada", 7],["cap22", 22, "Que los cuente la máquina", "Cuando no quieres que algo sea verdad", 7],["cap23", 23, "Tres números bailados", "Averiguar quién cuenta lo que oye", 8],["cap24", 24, "La línea pequeña", "Mirar quién más recibe un mensaje", 7],["cap25", 25, "Todo es verdad", "Un documento auténtico que engaña", 8],["cap26", 26, "Treinta horas", "Contar el tiempo y los errores", 6, 1],["cap27", 27, "El carné impreso en casa", "Comprobar una firma digital", 8, 1],["cap28", 28, "El espejo", "Leer unas conversaciones en orden", 9, 1],["cap29", 29, "La página doscientos once", "Encontrar lo que un cálculo daba por supuesto", 8, 1],["cap30", 30, "¿Y después?", "Dar una noticia difícil", 7, 1],["cap31", 31, "Cuidado, archivadores", "Desconectar una máquina sin apagarla", 7, 1],["cap32", 32, "Ya puede dormir", "Un acta, una suma y una ficha nueva", 8, 1]];
window.hora=s=>{const m=s.trim().match(/^(\d{1,2})[:.h ](\d{2})(?:[:.]\d{2})?( ?h)?$/i);return m?+m[1]+':'+m[2]:''};
let G={},id=null,C=null,T=null,E=null,h=null;
const LL='vanthos-laboratorio';try{G=JSON.parse(localStorage.getItem(LL))||{}}catch{}
const nom=n=>typeof n==='number'?'capítulo '+n:'interludio';
const nuevo=()=>({n:0,c:[],pi:0});
const el=(t,k,x)=>{const e=document.createElement(t);if(k)e.className=k;if(x!=null)e.textContent=x;return e};
const guarda=()=>{if(id)G[id]=E;try{localStorage.setItem(LL,JSON.stringify(G))}catch{}window.claude?.hot?.snapshot?.(()=>G)};
function tarjetas(L,q){L.replaceChildren();let sig=null;
 for(const[k,n,t,d,tot]of q){const e=G[k]?.n|0,a=el('a');a.href='#'+k;const im=el('img');im.src=`${k}.jpg`;im.alt='';im.width=1000;im.height=667;im.loading='lazy';a.append(im,el('h3','',`${n}. ${t}`),el('span','',d),el('br'),el('span',e>=tot?'si':'',e>=tot?'Hecha':e?`Vas por el paso ${e+1} de ${tot}`:`${tot} pasos`));L.append(a);if(!sig&&e<tot)sig=[k,n,e]}return sig}
function portada(){const sig=tarjetas($('#lista'),LISTA.filter(x=>!x[5])),b=$('#sigue'),q=!sig&&LISTA.some(x=>x[5]&&(G[x[0]]?.n|0)<x[4]);b.href='#'+(sig?sig[0]:q?'final':'cap01');b.textContent=q?'Ir a las prácticas del final':!sig?'Repasar desde el capítulo 1':sig[2]||sig[1]!==1?`Seguir por el ${nom(sig[1])}`:'Empezar por el capítulo 1'}
function elfinal(){const ya=!!G.final;$('#aviso').hidden=ya;$('#finales').hidden=!ya;if(ya)tarjetas($('#lista2'),LISTA.filter(x=>x[5]))}
$('#abre').onclick=()=>{G.final=true;guarda();elfinal();$('#tfin').focus()};
function pinta(foco){const ol=$('#pasos'),P=C.pasos;ol.replaceChildren();
 P.forEach((s,i)=>{const li=el('li',i===E.n?'act':'');li.append(el('h2','',s.t));if(i<E.n)li.append(el('p','hecho',s.ok));
  if(i===E.n){li.append(el('p','',s.x));if(s.img){const g=el('img','vista');g.src=s.img;g.alt=s.alt;g.width=1000;g.height=667;li.append(g)}const r=el('p','r mal');r.setAttribute('role','status');
   if(s.r){const f=el('form','op'),I=el('input');I.id='resp';I.placeholder=s.r.ph;I.autocomplete='off';I.spellcheck=false;I.setAttribute('aria-label',s.r.et);f.append(I,el('button','','Comprobar'));f.onsubmit=e=>{e.preventDefault();const v=s.r.val(I.value.trim());if(v===true)avanza();else r.textContent=v};li.append(f)}
   if(s.q){const d=el('div','op');s.q.forEach(([t,m,b])=>{const B=el('button','',t);B.onclick=()=>b?avanza():r.textContent=m;d.append(B)});li.append(d)}
   if(s.p){const N=s.p.length,tot=N+(s.c?1:0),k=Math.min(E.pi,tot);if(k){const u=el('ul','pis');s.p.slice(0,k).forEach(x=>u.append(el('li','',x)));if(k>N){const l=el('li');l.append('Puedes escribir: ',el('code','',s.c));u.append(l)}li.append(u)}
    const d=el('div','op'),b=el('button','',k<N?(k?'Otra pista':'Dame una pista'):k<tot?'Enséñame la orden':'Ponerla en la terminal');if(k<tot){b.id='pista';b.onclick=()=>{E.pi=k+1;guarda();pinta();$('#pista,#pon')?.focus()};d.append(b)}else if(s.c){b.id='pon';b.onclick=()=>{linea.value=s.c;linea.focus()};d.append(b)}if(d.childNodes.length)li.append(d)}
   li.append(r)}
  ol.append(li)});
 if(E.n>=P.length){const li=el('li','act');li.append(el('h2','','Para tu vida diaria'),el('p','',C.vida));const d=el('div','op'),k=LISTA.findIndex(x=>x[0]===id),s=LISTA[k+1],z=s&&s[5]&&!G.final,a=el('a','bot',z?'Ir a las prácticas del final':s?`Ir al ${nom(s[1])}`:'Volver a la portada');a.href='#'+(z?'final':s?s[0]:'inicio');const b=el('button','','Repetir esta práctica');b.onclick=()=>{E=nuevo();guarda();arranca()};d.append(a,b);li.append(d);ol.append(li)}
 if(foco)ol.querySelector('.act')?.scrollIntoView({block:'nearest'})}
const avanza=()=>{E.n++;E.pi=0;guarda();pinta(1)};
const pon=(k,x)=>sal.append(el('span',k,x)),saluda=()=>pon('n','Escribe ayuda si te pierdes.\n');
function corre(s,solo){const r=T.ejecuta(s);if(r.limpia)sal.replaceChildren();else{pon('o','$ '+s+'\n');pon(r.err?'e':'',r.err?r.err+'\n':r.out&&!r.out.endsWith('\n')?r.out+'\n':r.out)}$('#dir').textContent=T.dir();sal.scrollTop=sal.scrollHeight;if(solo)return;E.c.push(s);E.c=E.c.slice(-60);
 const p=C.pasos[E.n];if(!r.err&&p?.v?.(s.trim(),r.out||''))avanza();else guarda()}
function arranca(){T=crearTerminal(C.fs,{carpeta:id,fecha:C.fecha});sal.replaceChildren();linea.value='';h=null;saluda();$('#dir').textContent=T.dir();E.c.forEach(s=>corre(s,1));pinta()}
$('#f').onsubmit=e=>{e.preventDefault();const s=linea.value.trim();linea.value='';h=null;if(s&&C)corre(s)};
$('#limpia').onclick=()=>{sal.replaceChildren();linea.focus()};
linea.onkeydown=e=>{const n=E.c.length;if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();h=Math.max(0,Math.min(n,(h??n)+(e.key==='ArrowUp'?-1:1)));linea.value=E.c[h]??''}
 else if(e.key==='Tab'&&!e.shiftKey&&linea.value){const a=linea.value.split(' '),u=a.at(-1),m=u?(a.length>1?T.lista(u):T.ordenes).filter(x=>x.startsWith(u)):[];if(m.length){let c=m[0];for(const x of m)while(!x.startsWith(c))c=c.slice(0,-1);if(c.length>u.length){e.preventDefault();a[a.length-1]=c;linea.value=a.join(' ')}}}};
const carga=k=>CAP[k]?Promise.resolve():new Promise((ok,no)=>{const s=el('script');s.src=`${k}.js`;s.onload=ok;s.onerror=no;document.head.append(s)});
async function ve(){const a=location.hash.slice(1),x=LISTA.find(l=>l[0]===a);if(x?.[5]&&!G.final){location.replace('#final');return}const v=x?'cap':a==='guia'||a==='final'?a:'inicio';if(a==='principal')return;
 for(const n of['inicio','guia','final','cap'])$('#v-'+n).hidden=n!==v;
 if(!x){id=C=null;if(v==='inicio')portada();if(v==='final')elfinal();scrollTo(0,0);return}
 $('#tit').textContent=x[2];$('#cuando').textContent='';$('#intro').textContent='Cargando la práctica…';$('#pasos').replaceChildren();$('#foto').src=`${a}.jpg`;scrollTo(0,0);
 try{await carga(a)}catch{$('#intro').textContent='No se ha podido cargar esta práctica. Comprueba la conexión y vuelve a abrir la página.';return}
 if(location.hash.slice(1)!==a)return;id=a;C=CAP[a];const g=G[a];E=g&&Array.isArray(g.c)?g:nuevo();$('#tit').textContent=C.titulo;$('#cuando').textContent=C.cuando;$('#intro').textContent=C.intro;arranca()}
addEventListener('hashchange',ve);
const inicia=d=>{if(d&&typeof d==='object'&&Object.keys(d).length)G=d;ve()};
window.claude?.hot?.ready?window.claude.hot.ready(inicia):inicia(window.claude?.hot?.data);
}
