// Un awk pequeño: lo justo para las prácticas.
function crearAwk(Er){
 const PAL=new Set(['BEGIN','END','print','printf','if','else','for','in','while','next','delete']);
 function lex(s){const T=[];let i=0;while(i<s.length){const c=s[i],u=T.at(-1);
  if(c==='\n'||c===';'){T.push({t:';'});i++;continue}
  if(/\s/.test(c)){i++;continue}
  if(c==='#'){while(i<s.length&&s[i]!=='\n')i++;continue}
  if(c==='"'){let r='',j=i+1;for(;s[j]!=='"';j++){if(j>=s.length)throw new Er('awk: falta cerrar una comilla doble.');if(s[j]==='\\'){j++;r+=({n:'\n',t:'\t'})[s[j]]??s[j]}else r+=s[j]}T.push({t:'str',v:r});i=j+1;continue}
  if(c==='/'&&!(u&&(u.t==='num'||u.t==='id'||u.t===')'||u.t===']'||u.t==='str'))){let r='',j=i+1;for(;s[j]!=='/';j++){if(j>=s.length)throw new Er('awk: falta cerrar una barra /.');if(s[j]==='\\'&&s[j+1]==='/'){j++;r+='/'}else if(s[j]==='\\'){r+=s[j]+s[++j]}else r+=s[j]}T.push({t:'re',v:r});i=j+1;continue}
  let m=/^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));if(m){T.push({t:'num',v:+m[0]});i+=m[0].length;continue}
  m=/^[A-Za-z_]\w*/.exec(s.slice(i));if(m){i+=m[0].length;T.push(PAL.has(m[0])?{t:m[0]}:{t:'id',v:m[0],f:s[i]==='('});continue}
  m=/^(\+\+|--|\+=|-=|\*=|\/=|==|!=|<=|>=|&&|\|\||!~|[-+*\/%<>=!~?:(){}\[\],$])/.exec(s.slice(i));if(!m)throw new Er(`awk: no entiendo «${c}».`);T.push({t:m[0]});i+=m[0].length}
  return T}
 function parse(src){const T=lex(src);let p=0;const es=t=>T[p]?.t===t,ve=t=>es(t)?T[p++]:null,pide=t=>{if(!es(t))throw new Er(`awk: esperaba «${t}». Revisa llaves y paréntesis.`);return T[p++]},salta=()=>{while(ve(';'));};
  const regla=[];salta();while(p<T.length){let pat=null,ac=null;if(ve('BEGIN'))pat='B';else if(ve('END'))pat='E';else if(!es('{'))pat=ex();if(es('{'))ac=bloque();else if(pat==='B'||pat==='E')throw new Er('awk: después de BEGIN o END van unas llaves { }.');regla.push([pat,ac]);salta()}return regla;
  function bloque(){pide('{');const b=[];salta();while(!es('}')){if(p>=T.length)throw new Er('awk: falta cerrar una llave }.');b.push(sent());salta()}p++;return b}
  function cuerpo(){salta();return es('{')?bloque():[sent()]}
  function sent(){
   if(ve('next'))return['next'];
   if(ve('print')){const a=[];if(!es(';')&&!es('}')&&p<T.length){do a.push(ex());while(ve(','))}return['print',a]}
   if(ve('printf')){const par=es('(')&&p++;const a=[];do a.push(ex());while(ve(','));if(par!==false&&par)pide(')');return['printf',a]}
   if(ve('if')){pide('(');const c=ex();pide(')');const a=cuerpo(),g=p;salta();if(ve('else'))return['if',c,a,cuerpo()];p=g;return['if',c,a]}
   if(ve('while')){pide('(');const c=ex();pide(')');return['for',null,c,null,cuerpo()]}
   if(ve('delete')){const n=pide('id').v;pide('[');const k=ex();pide(']');return['del',n,k]}
   if(ve('for')){pide('(');if(es('id')&&T[p+1]?.t==='in'&&T[p+3]?.t===')'){const v=T[p].v,n=T[p+2].v;p+=4;return['forin',v,n,cuerpo()]}const a=es(';')?null:ex();pide(';');const c=es(';')?null:ex();pide(';');const i=es(')')?null:ex();pide(')');return['for',a,c,i,cuerpo()]}
   return['ex',ex()]}
  function ex(){const l=ter();for(const o of['=','+=','-=','*=','/='])if(es(o)){if(!['var','idx','$'].includes(l[0]))throw new Er('awk: a la izquierda del = va un nombre.');p++;return['asig',o,l,ex()]}return l}
  function ter(){const c=oo();if(ve('?')){const a=ter();pide(':');return['?',c,a,ter()]}return c}
  function oo(){let l=yy();while(ve('||'))l=['||',l,yy()];return l}
  function yy(){let l=en();while(ve('&&'))l=['&&',l,en()];return l}
  function en(){let l=ma();while(ve('in'))l=['in',l,pide('id').v];return l}
  function ma(){let l=co();for(;;){if(ve('~'))l=['~',l,co()];else if(ve('!~'))l=['!',['~',l,co()]];else return l}}
  function co(){const l=cat();for(const o of['==','!=','<=','>=','<','>'])if(ve(o))return['cmp',o,l,cat()];return l}
  function cat(){let l=su();while(p<T.length&&['num','str','id','$','(','!','re'].includes(T[p].t))l=['cat',l,su()];return l}
  function su(){let l=pr();for(;;){if(ve('+'))l=['+',l,pr()];else if(ve('-'))l=['-',l,pr()];else return l}}
  function pr(){let l=un();for(;;){let o=['*','/','%'].find(es);if(!o)return l;p++;l=[o,l,un()]}}
  function un(){if(ve('!'))return['!',un()];if(ve('-'))return['-',['n',0],un()];if(ve('+'))return['+',['n',0],un()];return inc()}
  function inc(){for(const o of['++','--'])if(ve(o))return['pre',o,at()];const l=at();for(const o of['++','--'])if(es(o)&&['var','idx','$'].includes(l[0])){p++;return['post',o,l]}return l}
  function at(){const k=T[p++];if(!k)throw new Er('awk: la orden está incompleta.');
   if(k.t==='num')return['n',k.v];if(k.t==='str')return['s',k.v];if(k.t==='re')return['re',k.v];if(k.t==='$')return['$',at()];
   if(k.t==='('){const e=ex();pide(')');return e}
   if(k.t==='id'){if(k.f&&es('(')){p++;const a=[];if(!es(')'))do a.push(ex());while(ve(','));pide(')');return['fn',k.v,a]}if(ve('[')){const a=[ex()];while(ve(','))a.push(ex());pide(']');return['idx',k.v,a]}return['var',k.v]}
   throw new Er('awk: no entiendo esa orden. Revisa llaves, paréntesis y comillas.')}}
 const num=v=>typeof v==='number'?v:(parseFloat(String(v??''))||0),str=v=>v==null?'':typeof v==='number'?(Number.isInteger(v)?String(v):String(+v.toPrecision(6))):String(v),
  pn=v=>typeof v==='number'||v==null||(v instanceof String&&/^\s*[-+]?(\d+\.?\d*|\.\d+)\s*$/.test(v)),cam=x=>new String(x),ver=v=>v==null?false:typeof v==='number'?v!==0:pn(v)?num(v)!==0:String(v)!=='';
 const fmt=a=>{let i=1;return str(a[0]).replace(/%(-?)(0?)(\d*)(?:\.(\d+))?([dsfi%c])/g,(m,iz,z,w,d,c)=>{if(c==='%')return'%';let v=a[i++];v=c==='s'||c==='c'?str(v):c==='f'?num(v).toFixed(d??6):String(Math.trunc(num(v)));return iz?v.padEnd(+w):v.padStart(+w||0,z&&c!=='s'?'0':' ')})};
 return function(src,FS,ent,ini={}){const R=parse(src),V={OFS:' ',ORS:'\n',...ini,NR:0,NF:0},out=[];let F=[''],pasos=0;const SIG={};
  const sep=()=>V.FS??FS,trocea=(l,s)=>l===''?[]:s==null||s===' '?l.trim().split(/\s+/).filter(Boolean):s.length===1?l.split(s):l.split(new RegExp(s));
  const pon=l=>{F=[l,...trocea(l,sep())];V.NF=F.length-1};
  const re=e=>{try{return new RegExp(e[0]==='re'?e[1]:str(v(e)))}catch{throw new Er('awk: no entiendo ese patrón.')}},arr=n=>(V[n] instanceof Map?V[n]:V[n]=new Map()),cl=a=>a.map(x=>str(v(x))).join('\x1c');
  const lee=l=>l[0]==='var'?V[l[1]]:l[0]==='idx'?arr(l[1]).get(cl(l[2])):(i=>i===0?cam(F[0]):F[i]==null?undefined:cam(F[i]))(num(v(l[1])));
  const pone=(l,x)=>{if(l[0]==='var')V[l[1]]=x;else if(l[0]==='idx')arr(l[1]).set(cl(l[2]),x);else{const i=num(v(l[1]));if(!i)pon(str(x));else{while(F.length<=i)F.push('');F[i]=str(x);V.NF=F.length-1;F[0]=F.slice(1).join(V.OFS)}}return x};
  const op=(o,a,b)=>{a=num(a);b=num(b);if((o==='/'||o==='%')&&!b)throw new Er('awk: no se puede dividir entre cero.');return o==='+'?a+b:o==='-'?a-b:o==='*'?a*b:o==='/'?a/b:a%b};
  function v(e){switch(e[0]){case'n':case's':return e[1];case're':return re(e).test(F[0])?1:0;case'var':case'idx':case'$':return lee(e);
   case'asig':{const x=e[1]==='='?v(e[3]):op(e[1][0],lee(e[2]),v(e[3]));return pone(e[2],x)}
   case'?':return ver(v(e[1]))?v(e[2]):v(e[3]);case'||':return ver(v(e[1]))||ver(v(e[2]))?1:0;case'&&':return ver(v(e[1]))&&ver(v(e[2]))?1:0;case'!':return ver(v(e[1]))?0:1;
   case'in':return arr(e[2]).has(str(v(e[1])))?1:0;case'~':return re(e[2]).test(str(v(e[1])))?1:0;case'cat':return str(v(e[1]))+str(v(e[2]));
   case'cmp':{let a=v(e[2]),b=v(e[3]);const n=pn(a)&&pn(b);a=n?num(a):str(a);b=n?num(b):str(b);return({'==':a===b,'!=':a!==b,'<':a<b,'>':a>b,'<=':a<=b,'>=':a>=b})[e[1]]?1:0}
   case'pre':case'post':{const a=num(lee(e[2])),b=a+(e[1]==='++'?1:-1);pone(e[2],b);return e[0]==='pre'?b:a}
   case'fn':{const A=e[2];switch(e[1]){case'substr':{const s=str(v(A[0])),m=num(v(A[1])),n=A[2]?num(v(A[2])):Infinity;return s.slice(Math.max(0,m-1),Math.max(0,m-1+n))}case'length':return A.length&&A[0][0]==='var'&&V[A[0][1]]instanceof Map?V[A[0][1]].size:(A.length?str(v(A[0])):F[0]).length;
     case'split':{const m=arr(A[1][1]);m.clear();const t=trocea(str(v(A[0])),A[2]?str(v(A[2])):sep());t.forEach((x,i)=>m.set(String(i+1),cam(x)));return t.length}case'toupper':return str(v(A[0])).toUpperCase();case'tolower':return str(v(A[0])).toLowerCase();case'int':return Math.trunc(num(v(A[0])));case'index':return str(v(A[0])).indexOf(str(v(A[1])))+1;case'sprintf':return fmt(A.map(v));default:throw new Er(`awk: no conozco la función ${e[1]}.`)}}
   default:return op(e[0],v(e[1]),v(e[2]))}}
  function x(b){for(const s of b){if(++pasos>2e6)throw new Er('awk: esa orden no termina nunca. La he parado.');switch(s[0]){case'print':out.push((s[1].length?s[1].map(a=>str(v(a))).join(V.OFS):F[0])+V.ORS);break;case'printf':out.push(fmt(s[1].map(v)));break;case'if':if(ver(v(s[1])))x(s[2]);else if(s[3])x(s[3]);break;
   case'for':if(s[1])v(s[1]);while(!s[2]||ver(v(s[2]))){if(++pasos>2e6)throw new Er('awk: esa orden no termina nunca. La he parado.');x(s[4]);if(s[3])v(s[3])}break;case'forin':for(const k of[...arr(s[2]).keys()]){V[s[1]]=cam(k);x(s[3])}break;case'next':throw SIG;case'del':arr(s[1]).delete(str(v(s[2])));break;default:v(s[1])}}}
  for(const[p,a]of R)if(p==='B')x(a);
  if(R.some(r=>r[0]!=='B'))for(const l of ent()){V.NR++;pon(l);try{for(const[p,a]of R){if(p==='B'||p==='E')continue;if(p===null||ver(v(p)))a?x(a):out.push(F[0]+'\n')}}catch(e){if(e!==SIG)throw e}}
  for(const[p,a]of R)if(p==='E')x(a);
  return out.join('')}}
if(typeof module!=='undefined')module.exports=crearAwk;
