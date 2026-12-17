// Terminal de prácticas: un subconjunto de órdenes reales. Sin red ni acceso al equipo.
function crearTerminal(FS0,{carpeta,ZONA='Europe/Madrid',usuario='agente'}){
 // FS: ruta absoluta -> texto. DIRS se deduce de las rutas.
 const CASA='/home/agente',FS={},DIRS=new Set(['/','/home',CASA]);let cwd=CASA+'/'+carpeta;
 for(const k in FS0){const a=CASA+'/'+k;FS[a]=FS0[k];let d=a;while((d=d.slice(0,d.lastIndexOf('/')))&&d!==CASA)DIRS.add(d)}
 const ruta=f=>{const a=f==='~'?CASA:f.startsWith('~/')?CASA+f.slice(1):f[0]==='/'?f:cwd+'/'+f,o=[];for(const p of a.split('/')){if(p==='..')o.pop();else if(p&&p!=='.')o.push(p)}return'/'+o.join('/')};
 const dentro=d=>{const b=d==='/'?'/':d+'/',s=new Set();for(const x of[...Object.keys(FS),...DIRS])if(x.startsWith(b)&&x!==d)s.add(x.slice(b.length).split('/')[0]);return[...s].sort()};
 const peso=t=>new TextEncoder().encode(t).length;
 class Er extends Error{}
 const lin=t=>{const a=t.split('\n');if(a.at(-1)==='')a.pop();return a},jun=a=>a.length?a.join('\n')+'\n':'';
 function partes(s){const out=[[]];let w=null,i=0;const fin=()=>{if(w!==null){out.at(-1).push(w);w=null}};
  while(i<s.length){const c=s[i];
   if(c==="'"){const j=s.indexOf("'",i+1);if(j<0)throw new Er('Falta cerrar una comilla simple.');w=(w??'')+s.slice(i+1,j);i=j+1}
   else if(c==='"'){let j=i+1,t='';while(j<s.length&&s[j]!=='"'){if(s[j]==='\\'&&'"\\$`'.includes(s[j+1]))j++;t+=s[j++]}if(j>=s.length)throw new Er('Falta cerrar una comilla doble.');w=(w??'')+t;i=j+1}
   else if(c==='\\'&&i+1<s.length){w=(w??'')+s[i+1];i+=2}
   else if(/\s/.test(c)){fin();i++}
   else if(c==='|'){fin();out.push([]);i++}
   else if('<>;&$`'.includes(c))throw new Er(`Esta terminal de prácticas no usa «${c}» fuera de comillas.`);
   else{w=(w??'')+c;i++}}
  fin();if(out.length>1&&out.some(p=>!p.length))throw new Er('Falta una orden junto a la barra |.');return out}
 function ops(cmd,args,ok,conv=''){const o={},r=[];let fin=false;
  for(let i=0;i<args.length;i++){const a=args[i];
   if(!fin&&a==='--'){fin=true;continue}
   if(!fin&&/^-\d+$/.test(a)&&conv.includes('n')){o.n=a.slice(1);continue}
   if(!fin&&a[0]==='-'&&a.length>1&&!a.startsWith('--')){for(let k=1;k<a.length;k++){const c=a[k];if(!ok.includes(c)&&!conv.includes(c))throw new Er(`${cmd}: no conozco la opción -${c}. Escribe: ayuda ${cmd}`);
     if(conv.includes(c)){const v=a.slice(k+1)||args[++i];if(v===undefined)throw new Er(`${cmd}: a la opción -${c} le falta su valor.`);o[c]=v;break}o[c]=true}}
   else if(!fin&&a.startsWith('--'))throw new Er(`${cmd}: no conozco la opción ${a}.`);
   else r.push(a)}
  return[o,r]}
 const lee=(cmd,f)=>{const n=ruta(f);if(DIRS.has(n))throw new Er(`${cmd}: ${f} es una carpeta. Para ver lo que tiene dentro: ls ${f}`);if(!Object.hasOwn(FS,n))throw new Er(`${cmd}: ${f}: no existe ese archivo. Escribe ls para ver los que hay.`);return FS[n]};
 const ent=(cmd,fs,inp)=>{if(fs.length)return fs.map(f=>f==='-'&&inp!==null?inp:lee(cmd,f)).join('');if(inp===null)throw new Er(`${cmd}: falta decirle qué archivo. Por ejemplo: ${cmd} ${dentro(cwd).find(x=>FS[cwd+'/'+x]!==undefined)??'archivo'}`);return inp};
 const bre=p=>{let r='',i=0;for(;i<p.length;i++){const c=p[i];if(c==='['){const j=p.indexOf(']',i+2);if(j>0){r+=p.slice(i,j+1);i=j;continue}}if(c==='\\'&&i+1<p.length){const d=p[++i];r+='|(){}+?'.includes(d)?d:'\\'+d}else r+='|(){}+?'.includes(c)?'\\'+c:c}return r};
 const DI=['dom','lun','mar','mié','jue','vie','sáb'],ME=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
 const AWK=crearAwk(Er),sha=t=>{const b=new TextEncoder().encode(t),K=[],H=[];for(let n=2,c=0;c<64;n++){let p=1;for(let d=2;d*d<=n;d++)if(n%d===0){p=0;break}if(p){if(c<8)H.push(n**.5*2**32|0);K.push(n**(1/3)*2**32|0);c++}}
  const m=new Uint8Array(((b.length+8>>6)+1)*64);m.set(b);m[b.length]=128;const V=new DataView(m.buffer);V.setUint32(m.length-4,b.length*8);const rt=(x,n)=>x>>>n|x<<32-n;for(let o=0;o<m.length;o+=64){const W=[];for(let i=0;i<64;i++)W[i]=i<16?V.getInt32(o+i*4):(W[i-16]+(rt(W[i-15],7)^rt(W[i-15],18)^W[i-15]>>>3)+W[i-7]+(rt(W[i-2],17)^rt(W[i-2],19)^W[i-2]>>>10))|0;let[a,B,c,d,e,f,g,h]=H;for(let i=0;i<64;i++){const t1=(h+(rt(e,6)^rt(e,11)^rt(e,25))+(e&f^~e&g)+K[i]+W[i])|0,t2=((rt(a,2)^rt(a,13)^rt(a,22))+(a&B^a&c^B&c))|0;h=g;g=f;f=e;e=d+t1|0;d=c;c=B;B=a;a=t1+t2|0}[a,B,c,d,e,f,g,h].forEach((v,i)=>H[i]=H[i]+v|0)}return H.map(v=>(v>>>0).toString(16).padStart(8,'0')).join('')};
 const cmp=(a,b)=>a<b?-1:a>b?1:0;
 const C={
  ls(a){const[o,r]=ops('ls',a,'la1hAF');const L=(r.length?r:['.']),b=[];const t=n=>{n=String(n);return o.h&&+n>=1024?(+n/1024<10?(Math.ceil(+n/102.4)/10).toFixed(1):Math.ceil(+n/1024))+'K':n};
   const fila=(ab,n)=>DIRS.has(ab)?`drwxr-x--- 2 ${usuario} vanthos ${t(4096).padStart(5)} dic  8 08:50 ${n}`:`-rw-r----- 1 ${usuario} vanthos ${t(peso(FS[ab])).padStart(5)} dic  8 08:50 ${n}`;
   for(const f of L){const d=ruta(f);if(!DIRS.has(d)){lee('ls',f);b.push(o.l?fila(d,f):f);continue}let c=dentro(d);if(o.a)c=['.','..',...c];if(L.length>1)b.push(f+':');b.push(...c.map(x=>o.l?fila(x==='.'?d:x==='..'?ruta(f+'/..'):d+'/'+x,x):x))}return jun(b)},
  cd(a){const d=ruta(a[0]??'~');if(!DIRS.has(d))throw new Er(`cd: ${a[0]}: no existe esa carpeta.`);cwd=d;return''},
  find(a){let b=[],i=0;while(a[i]&&a[i][0]!=='-')b.push(a[i++]);if(!b.length)b=['.'];let ty,nm,ci='';for(;i<a.length;i++){if(a[i]==='-type')ty=a[++i];else if(a[i]==='-name'||a[i]==='-iname'){ci=a[i]==='-iname'?'i':'';nm=a[++i];if(nm===undefined)throw new Er("find: falta el nombre. Por ejemplo: find . -name '*.txt'")}else throw new Er(`find: aquí no conozco ${a[i]}.`)}
   const re=nm!==undefined&&new RegExp('^'+nm.replace(/[.+^${}()|\\]/g,'\\$&').replace(/\*/g,'.*').replace(/\?/g,'.')+'$',ci),o=[];
   const va=(d,n)=>{const e=DIRS.has(d);if((!ty||ty===(e?'d':'f'))&&(!re||re.test(n.split('/').pop())))o.push(n);if(e)for(const x of dentro(d))va((d==='/'?'':d)+'/'+x,n.replace(/\/$/,'')+'/'+x)};
   for(const x of b){const d=ruta(x);if(!DIRS.has(d)&&FS[d]===undefined)throw new Er(`find: ${x}: no existe esa carpeta.`);va(d,x)}return jun(o)},
  awk(a,i){let fs=null;const ini={};a=[...a];while(a[0]?.[0]==='-'&&a[0].length>1){const x=a.shift();if(x.startsWith('-F'))fs=(x.slice(2)||a.shift()||'').replace('\\t','\t');else if(x==='-v'){const[k,...w]=(a.shift()??'').split('=');ini[k]=w.join('=')}else throw new Er(`awk: no conozco la opción ${x}.`)}
   const p=a.shift();if(p===undefined)throw new Er('awk: falta decirle qué hacer, entre comillas simples.');return AWK(p,fs,()=>lin(ent('awk',a,i)),ini)},
  sha256sum(a,i){const[o,r]=ops('sha256sum',a,'c');if(!o.c)return r.length?jun(r.map(f=>sha(lee('sha256sum',f))+'  '+f)):sha(ent('sha256sum',r,i))+'  -\n';let mal=0;const L=lin(ent('sha256sum',r,i)).map(l=>/^([0-9a-f]{64}) [ *](.+)$/.exec(l)).filter(Boolean);if(!L.length)throw new Er('sha256sum: ese archivo no es una lista de huellas.');const b=L.map(([,h,f])=>{const ok=sha(lee('sha256sum',f))===h;mal+=!ok;return f+': '+(ok?'OK':'FAILED')});if(mal)b.push(`(${mal===1?'una huella no coincide':mal+' huellas no coinciden'})`);return jun(b)},
  diff(a){const[o,r]=ops('diff',a,'uq');if(r.length!==2)throw new Er('diff: necesita dos archivos. Por ejemplo: diff -u uno.txt otro.txt');const A=lin(lee('diff',r[0])),B=lin(lee('diff',r[1]));if(A.length*B.length>4e6)throw new Er('diff: esos archivos son demasiado grandes para esta terminal.');if(A.join('\n')===B.join('\n'))return'';if(o.q)return`Files ${r[0]} and ${r[1]} differ\n`;
   const n=A.length,m=B.length,D=Array.from({length:n+1},()=>new Int32Array(m+1));for(let x=n-1;x>=0;x--)for(let y=m-1;y>=0;y--)D[x][y]=A[x]===B[y]?D[x+1][y+1]+1:Math.max(D[x+1][y],D[x][y+1]);const E=[];let x=0,y=0;while(x<n||y<m){if(x<n&&y<m&&A[x]===B[y])E.push([' ',A[x],x++,y++]);else if(x<n&&(y>=m||D[x+1][y]>=D[x][y+1]))E.push(['-',A[x],x++,y]);else E.push(['+',B[y],x,y++])}
   const b=[],C=o.u?3:0,G=[];E.forEach((e,k)=>{if(e[0]===' ')return;const g=G.at(-1);if(g&&k-g[1]<=2*C+1)g[1]=k;else G.push([k,k])});if(o.u)b.push('--- '+r[0],'+++ '+r[1]);
   for(const[k,l]of G){const H=E.slice(Math.max(0,k-C),l+C+1),q=H.filter(e=>e[0]!=='+').length,w=H.filter(e=>e[0]!=='-').length,f=(v,c)=>c===1?`${v+1}`:`${c?v+1:v},${c}`;if(o.u){b.push(`@@ -${f(H[0][2],q)} +${f(H[0][3],w)} @@`,...H.map(e=>e[0]+e[1]))}
    else{const R=(v,c)=>c>1?`${v+1},${v+c}`:`${c?v+1:v}`;b.push(R(H[0][2],q)+(q&&w?'c':q?'d':'a')+R(H[0][3],w),...H.filter(e=>e[0]==='-').map(e=>'< '+e[1]),...(q&&w?['---']:[]),...H.filter(e=>e[0]==='+').map(e=>'> '+e[1]))}}return jun(b)},
  pwd:()=>cwd+'\n',whoami:()=>usuario+'\n',
  echo:a=>a.join(' ')+'\n',
  cat(a,i){const[o,r]=ops('cat',a,'n');const t=ent('cat',r,i);return o.n?jun(lin(t).map((l,k)=>String(k+1).padStart(6)+'\t'+l)):t},
  head(a,i){const[o,r]=ops('head',a,'','n');return jun(lin(ent('head',r,i)).slice(0,+(o.n??10)))},
  tail(a,i){const[o,r]=ops('tail',a,'','n');const n=+(o.n??10);if(/^\+\d+$/.test(o.n))return jun(lin(ent('tail',r,i)).slice(Math.max(0,n-1)));return n?jun(lin(ent('tail',r,i)).slice(-n)):''},
  wc(a,i){const[o,r]=ops('wc',a,'lwc');const t=ent('wc',r,i),v=[[o.l,(t.match(/\n/g)||[]).length],[o.w,(t.match(/\S+/g)||[]).length],[o.c,new TextEncoder().encode(t).length]],al=!o.l&&!o.w&&!o.c;return v.filter(x=>al||x[0]).map(x=>x[1]).join(' ')+(r.length?' '+r.join(' '):'')+'\n'},
  sort(a,i){const[o,r]=ops('sort',a,'rnu');let l=lin(ent('sort',r,i)).sort((x,y)=>(o.n?(parseFloat(x)||0)-(parseFloat(y)||0):0)||cmp(x,y));if(o.r)l.reverse();if(o.u)l=l.filter((x,k)=>x!==l[k-1]);return jun(l)},
  uniq(a,i){const[o,r]=ops('uniq',a,'c');const s=[];for(const l of lin(ent('uniq',r,i)))s.length&&s.at(-1)[1]===l?s.at(-1)[0]++:s.push([1,l]);return jun(s.map(([n,l])=>o.c?String(n).padStart(7)+' '+l:l))},
  cut(a,i){const[o,r]=ops('cut',a,'','dfc');const s=o.f??o.c;if(!s||!/^[\d,-]+$/.test(s))throw new Er('cut: dile qué parte quieres. Por ejemplo: cut -d: -f1');const q=k=>s.split(',').some(x=>{const[b,e]=x.includes('-')?x.split('-'):[x,x];return k>=(+b||1)&&k<=(+e||1e9)});const d=o.c?'':(o.d??'\t');return jun(lin(ent('cut',r,i)).map(l=>d&&!l.includes(d)?l:l.split(d).filter((_,k)=>q(k+1)).join(d)))},
  grep(a,i){const[o,r]=ops('grep',a,'nivcEFowhHl','e');const p=o.e??r.shift();if(p===undefined)throw new Er("grep: falta decirle qué buscas. Por ejemplo: grep 'aviso' peticion.eml");
   if(!r.length&&i===null)throw new Er('grep: falta decirle en qué archivo buscar.');
   let s=o.F?p.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'):o.E?p:bre(p);if(o.w)s=`\\b(?:${s})\\b`;let re;try{re=new RegExp(s,'g'+(o.i?'i':''))}catch{throw new Er('grep: no entiendo ese patrón. Revisa los paréntesis y los corchetes.')}
   const src=r.length?r.map(f=>[f,lee('grep',f)]):[['',i]],mu=(src.length>1||o.H)&&!o.h,out=[];
   for(const[f,t]of src){let n=0;const pr=mu?f+':':'',L=lin(t),sa=[];L.forEach((l,k)=>{re.lastIndex=0;if(re.test(l)===!!o.v)return;n++;const c=pr+(o.n?k+1+':':'');if(o.o){re.lastIndex=0;if(!o.v)for(const m of l.matchAll(re))m[0]&&sa.push(c+m[0])}else sa.push(c+l)});
    if(o.l)n&&out.push(f);else if(o.c)out.push(pr+n);else out.push(...sa)}
   return jun(out)},
  date(a,i,env){let d=new Date(),f=null;for(let k=0;k<a.length;k++){if(a[k]==='-d'){const v=a[++k]??'';d=new Date(v.replace(/^(\d{4}-\d\d-\d\d) (\d\d:\d\d(?::\d\d)?) ?(UTC|Z)?$/,(m,x,y,z)=>z?`${x}T${y}Z`:`${x}T${y}Z`));if(!v||isNaN(d))throw new Er("date: no entiendo esa fecha. Prueba así: date -d 'Tue, 08 Dec 2026 07:38:20 +0000'")}else if(a[k]==='-u')env={...env,TZ:'UTC'};else if(a[k][0]==='+')f=a[k].slice(1);else throw new Er('date: no entiendo «'+a[k]+'».')}
   const z=env.TZ||ZONA;let p;try{p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:z,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(d).map(x=>[x.type,x.value]))}catch{throw new Er('date: no conozco la zona horaria '+z+'.')}
   const of=Math.round((Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second)-Math.floor(d/1e3)*1e3)/6e4),s=(of<0?'-':'+')+String(Math.abs(of)/60|0).padStart(2,0)+String(Math.abs(of)%60).padStart(2,0);
   const ab=z==='UTC'?'UTC':z==='Europe/Madrid'?(of===60?'CET':'CEST'):s,w=DI[new Date(Date.UTC(p.year,p.month-1,p.day)).getUTCDay()];
   const M={H:p.hour,M:p.minute,S:p.second,Y:p.year,m:p.month,d:p.day,Z:ab,z:s,F:`${p.year}-${p.month}-${p.day}`,T:`${p.hour}:${p.minute}:${p.second}`,s:String(Math.floor(d/1e3)),a:w,b:ME[p.month-1]};
   return(f===null?`${w} ${p.day} ${ME[p.month-1]} ${p.year} ${M.T} ${ab}`:f.replace(/%(.)/g,(m,c)=>c==='%'?'%':M[c]??m))+'\n'},
 };
 const AY={ls:'ls · muestra los archivos de la carpeta.\n  -l  con detalles\n  -a  también los ocultos\n  -h  tamaños fáciles de leer',cd:'cd carpeta · entra en una carpeta. Con cd .. sales.',find:"find . -name '*.txt' · busca archivos por su nombre, también dentro de las carpetas.\n  -type f  solo archivos\n  *  significa «lo que sea»",cat:'cat archivo · enseña un archivo entero.',head:'head -n 5 archivo · las primeras líneas.',tail:'tail -n 5 archivo · las últimas líneas.',grep:"grep 'texto' archivo · enseña solo las líneas que contienen ese texto.\n  -n  pone el número de línea\n  -i  no distingue mayúsculas\n  -v  enseña las que NO lo contienen\n  -c  las cuenta\n  -E  permite buscar varias cosas: 'esto|aquello'\n  ^   dentro del patrón significa «al empezar la línea»",wc:'wc -l archivo · cuenta líneas.',sort:'sort archivo · ordena las líneas.',uniq:'uniq -c · junta las repetidas que van seguidas y las cuenta.',cut:"cut -d: -f1 archivo · corta cada línea y se queda con un trozo.",awk:"awk -F, '{print $2}' archivo · trabaja con columnas. Aquí enseña la segunda.\n  -F,  las columnas van separadas por comas\n  NR>1  sáltate la primera línea\n  {s+=$3} END {print s}  suma la tercera columna y al final enseña el total",sha256sum:'sha256sum archivo · calcula su huella.\n  -c lista  comprueba las huellas apuntadas en una lista',diff:'diff -u uno.txt otro.txt · enseña en qué se diferencian.\n  - está solo en el primero\n  + está solo en el segundo',date:"date -d 'fecha' · traduce una fecha a la hora de Madrid.\n  Delante puedes cambiar de zona: TZ='America/Mexico_City' date -d 'fecha'",echo:'echo texto · lo repite.',pwd:'pwd · dice en qué carpeta estás.',whoami:'whoami · dice qué usuario eres.',clear:'clear · limpia la pantalla.'};
 C.ayuda=C.help=C.man=a=>{const c=a[0];if(c){if(!AY[c])throw new Er(`No tengo ayuda sobre «${c}».`);return AY[c]+'\n'}return'Órdenes que puedes usar:\n  '+Object.keys(AY).join('  ')+'\nPara saber más de una: ayuda grep\nLa barra | pasa lo que sale de una orden a la siguiente.\n'};
 return{ejecuta(s){try{const ps=partes(s.trim());if(!ps[0].length)return{out:''};let d=null;
   for(const p of ps){const env={};while(p.length&&/^[A-Z_]+=/.test(p[0])){const x=p.shift(),k=x.indexOf('=');env[x.slice(0,k)]=x.slice(k+1)}if(!p.length)return{out:''};
    const c=p[0];if(c==='clear')return{limpia:true,out:''};
    if(!Object.hasOwn(C,c)){const m=Object.hasOwn(C,c.toLowerCase())?` ¿Querías escribir ${c.toLowerCase()}, en minúsculas?`:' Escribe ayuda para ver las que hay.';throw new Er(`${c}: aquí no conozco esa orden.${m}`)}
    d=C[c](p.slice(1),d,env)}
   return{out:d}}catch(e){if(e instanceof Er)return{err:e.message,out:''};return{err:'No he podido hacer eso. Escribe ayuda para ver ejemplos.',out:''}}},
  ordenes:Object.keys(AY),lista:p=>{const i=p.lastIndexOf('/'),b=i<0?'':p.slice(0,i+1),d=ruta(b||'.');return DIRS.has(d)?dentro(d).map(x=>b+x+(DIRS.has(d+'/'+x)?'/':'')):[]},dir:()=>cwd.replace(CASA,'~')}}
if(typeof module!=='undefined'){globalThis.crearAwk=require('./awk.js');module.exports=crearTerminal}
