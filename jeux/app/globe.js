/* Moteur ! : le globe de Passeport. Une Terre peinte à plat, en aplats à grain, qui tourne en temps réel.
   La carte est dessinée une fois, en longitude et latitude, dans une grande texture ; la puce graphique la projette ensuite sur la sphère, point par point.
   De près, une fenêtre plus fine prend le relais. Sans WebGL, le même globe est dessiné au trait, sans grain. */
(function(){
'use strict';
var W=window,d=document,D=W.TERRE,RAD=Math.PI/180,G=W.GLOBE={};
/* ——— les contours ——— */
var ARC=[],TOUT=[],PAYS={};
function boite(a){var b=[1e9,1e9,-1e9,-1e9];for(var i=0;i<a.length;i+=2){if(a[i]<b[0])b[0]=a[i];if(a[i]>b[2])b[2]=a[i];if(a[i+1]<b[1])b[1]=a[i+1];if(a[i+1]>b[3])b[3]=a[i+1]}a.b=b;return a}
/* un contour qui franchit le 180e méridien est déplié, sans saut */
function deplie(a){for(var i=2;i<a.length;i+=2){while(a[i]-a[i-2]>180)a[i]-=360;while(a[i]-a[i-2]<-180)a[i]+=360}}
(function(){var s=atob(D.a),p=0;function v(){var r=0,k=1,b;do{b=s.charCodeAt(p++);r+=(b&127)*k;k*=128}while(b&128);return r&1?-(r+1)/2:r/2}
 while(p<s.length){var n=v(),f=v(),a=new Float32Array(n*2),x=0,y=0;for(var i=0;i<n;i++){x+=v();y+=v();a[2*i]=x/D.g;a[2*i+1]=y/D.g}deplie(a);a.f=f;ARC.push(boite(a))}
 function anneau(L){var o=[],i,j;L.forEach(function(r,q){var a=ARC[r<0?~r:r],m=a.length/2;for(i=q?1:0;i<m;i++){j=r<0?m-1-i:i;o.push(a[2*j],a[2*j+1])}});
  deplie(o);
  i=o.length;if(Math.abs(o[i-2]-o[0])>300)o.push(o[i-2],-90,o[0],-90);/* l'Antarctique se ferme au pôle */
  return boite(new Float32Array(o))}
 for(var c in D.c)PAYS[c]=D.c[c].map(function(P){return P.map(function(r){var a=anneau(r);TOUT.push(a);return a})})})();
G.pays=PAYS;G.ancre=D.n;
/* ——— géométrie : un point de la Terre est un vecteur de longueur 1 ——— */
G.vec=function(lo,la){var c=Math.cos(la*RAD);return[c*Math.cos(lo*RAD),c*Math.sin(lo*RAD),Math.sin(la*RAD)]};
G.ll=function(v){return{lo:Math.atan2(v[1],v[0])/RAD,la:Math.asin(Math.max(-1,Math.min(1,v[2])))/RAD}};
G.angle=function(a,b){return Math.acos(Math.max(-1,Math.min(1,a[0]*b[0]+a[1]*b[1]+a[2]*b[2])))};
G.km=function(a,b){return 6371*G.angle(a,b)};
/* un point à la fraction k du plus court chemin de a vers b */
G.entre=function(a,b,k){var w=G.angle(a,b),s=Math.sin(w);if(w<1e-6)return a.slice();if(Math.PI-w<1e-3){b=[b[0]+.01,b[1]-.01,b[2]+.006];s=Math.hypot(b[0],b[1],b[2]);b=[b[0]/s,b[1]/s,b[2]/s];w=G.angle(a,b);s=Math.sin(w)}var p=Math.sin((1-k)*w)/s,q=Math.sin(k*w)/s;return[a[0]*p+b[0]*q,a[1]*p+b[1]*q,a[2]*p+b[2]*q]};
/* le repère du regard : droite, haut, face */
G.repere=function(c){var a=c.lo*RAD,b=c.la*RAD,sa=Math.sin(a),ca=Math.cos(a),sb=Math.sin(b),cb=Math.cos(b);return{r:[-sa,ca,0],h:[-sb*ca,-sb*sa,cb],f:[cb*ca,cb*sa,sb],x:c.x,y:c.y,R:c.R}};
G.proj=function(B,v,alt){var k=B.R*(1+(alt||0)),x=v[0]*B.r[0]+v[1]*B.r[1],y=v[0]*B.h[0]+v[1]*B.h[1]+v[2]*B.h[2],z=v[0]*B.f[0]+v[1]*B.f[1]+v[2]*B.f[2];return{x:B.x+k*x,y:B.y-k*y,z:z,ok:z>0||(x*x+y*y)*(1+(alt||0))*(1+(alt||0))>1}};
/* du doigt à la Terre ; hors du disque, le bord le plus proche */
G.vise=function(B,x,y,alt){var k=B.R*(1+(alt||0)),u=(x-B.x)/k,v=(B.y-y)/k,r=Math.hypot(u,v),z;if(r>1){u/=r;v/=r;z=0}else z=Math.sqrt(1-r*r);var a=B.r,b=B.h,c=B.f;return[a[0]*u+b[0]*v+c[0]*z,a[1]*u+b[1]*v+c[1]*z,b[2]*v+c[2]*z]};
/* ——— dedans, et à quelle distance ——— */
function dans(a,lo,la){var n=a.length,o=false,b=a.b;if(la<b[1]||la>b[3])return false;for(var q=-360;q<=360;q+=360){var x=lo+q;if(x<b[0]||x>b[2])continue;for(var i=0,j=n-2;i<n;j=i,i+=2)if((a[i+1]>la)!==(a[j+1]>la)&&x<(a[j]-a[i])*(la-a[i+1])/(a[j+1]-a[i+1])+a[i])o=!o}return o}
G.dedans=function(c,lo,la){return(PAYS[c]||[]).some(function(P){return dans(P[0],lo,la)&&!P.slice(1).some(function(t){return dans(t,lo,la)})})};
G.proche=function(c,v){var B=null;(PAYS[c]||[]).forEach(function(P){P.forEach(function(a){for(var i=0;i<a.length-2;i+=2){var x=a[i],y=a[i+1],dx=a[i+2]-x,dy=a[i+3]-y,n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/1.5));for(var k=0;k<n;k++){var p=G.vec(x+dx*k/n,y+dy*k/n),q=G.vec(x+dx*(k+1)/n,y+dy*(k+1)/n),e=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],t=l?Math.max(0,Math.min(1,((v[0]-p[0])*e[0]+(v[1]-p[1])*e[1]+(v[2]-p[2])*e[2])/l)):0,m=[p[0]+e[0]*t,p[1]+e[1]*t,p[2]+e[2]*t],z=(m[0]-v[0])*(m[0]-v[0])+(m[1]-v[1])*(m[1]-v[1])+(m[2]-v[2])*(m[2]-v[2]);if(!B||z<B.z)B={z:z,v:m}}}})});if(!B)return null;var h=Math.hypot(B.v[0],B.v[1],B.v[2]);B.v=[B.v[0]/h,B.v[1]/h,B.v[2]/h];return{v:B.v,d:G.km(v,B.v)}};
/* ——— la carte à plat. Un seul gris : 0 la mer, .8 les frontières, 1 la terre. La lisière des côtes a sa propre image, la distance au rivage ——— */
var LIS=new Image();LIS.src='decors/passeport/lisiere.webp';
G.lisiere=function(){return LIS.complete&&LIS.naturalWidth?Promise.resolve():new Promise(function(ok){LIS.onload=LIS.onerror=function(){ok()}})};
/* chaque contour devient une fois pour toutes un tracé natif, en degrés ; f : longitude et latitude du coin, points par degré, taille */
var NAT=!!(W.Path2D&&W.DOMMatrix&&Path2D.prototype.addPath);
function trace(L,f,ferme){var T=NAT?new Path2D():null,n,i,q,a,b;L.forEach(function(a){b=a.b;if((f.b-b[3])*f.y>f.h+4||(f.b-b[1])*f.y<-4)return;for(q=-360;q<=360;q+=360){var o=q-f.l;if((b[0]+o)*f.x>f.w+4||(b[2]+o)*f.x<-4)continue;
  if(NAT){if(!a.p){a.p=new Path2D();a.p.moveTo(a[0],a[1]);for(i=2;i<a.length;i+=2)a.p.lineTo(a[i],a[i+1]);if(ferme)a.p.closePath()}T.addPath(a.p,new DOMMatrix([f.x,0,0,-f.y,o*f.x,f.b*f.y]))}
  else{T=T||[];T.push([a,o])}}});return T}
function suit(c,T,f,ferme){c.beginPath();(T||[]).forEach(function(t){var a=t[0],o=t[1];c.moveTo((a[0]+o)*f.x,(f.b-a[1])*f.y);for(var i=2;i<a.length;i+=2)c.lineTo((a[i]+o)*f.x,(f.b-a[i+1])*f.y);if(ferme)c.closePath()})}
var TO={};function toile(n,w,h){var t=TO[n]||(TO[n]=d.createElement('canvas'));if(t.width!==w||t.height!==h){t.width=w;t.height=h}var c=t.c||(t.c=t.getContext('2d',{willReadFrequently:true}));c.globalCompositeOperation='source-over';c.fillStyle='#000';c.fillRect(0,0,w,h);c.lineJoin='bevel';return c}
function carte(f){var c=toile('b',f.w,f.h),T=trace(TOUT,f,1);c.fillStyle='#fff';if(NAT)c.fill(T);else{suit(c,T,f,1);c.fill()}
 c.globalCompositeOperation='darken';c.strokeStyle='#ccc';c.lineWidth=f.e;T=trace(ARC,f);if(NAT)c.stroke(T);else{suit(c,T,f);c.stroke()}return c.canvas}
/* une bande d'une grande carte : on la peint par petits bouts, un par image, pour ne jamais bloquer le téléphone */
function bande(f,i,n){var h=f.h/n;return carte({l:f.l,b:f.b-i*h/f.y,x:f.x,y:f.y,w:f.w,h:h,e:f.e})}
/* le pays cherché : blanc, avec un liseré gris autour */
function masque(f,L){var c=toile('m',f.w,f.h);c.lineJoin='round';L.forEach(function(k){var A=[];(PAYS[k]||[]).forEach(function(P){A=A.concat(P)});var T=trace(A,f,1);c.strokeStyle='#808080';c.lineWidth=f.o;c.fillStyle='#fff';if(NAT){c.stroke(T);c.fill(T,'evenodd')}else{suit(c,T,f,1);c.stroke();c.fill('evenodd')}});return c.canvas}
/* une fenêtre fine autour d'un point : ±a degrés, n points de côté */
G.fenetre=function(lo,la,a,n){var c=Math.max(.2,Math.cos(Math.min(80,Math.abs(la))*RAD)),y=n/(2*a);return{c:lo,l:lo-a/c,b:la+a,x:y*c,y:y,w:n,h:n,e:Math.max(1,y*.085)}};
/* ——— les couleurs, celles de l'affiche ——— */
var hx=function(h){return[1,3,5].map(function(i){return parseInt(h.substr(i,2),16)/255})},V3=function(h){return'vec3('+hx(h).map(function(x){return x.toFixed(4)}).join(',')+')'};
var CIEL=['#0b1230','#131d48','#1f2f68','#30498c'],MER=['#0e2c52','#164b74','#24748f','#4ea3a6','#8fd0bd'],TER=['#a14f45','#d6734f','#eea263','#fbcf8c','#ffe9bd'],ROU=['#a8242f','#d23a3c','#ea5a4e'];
var VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}',
FS='#extension GL_OES_standard_derivatives:enable\nprecision highp float;uniform vec2 uC,uT,uE;uniform float uR,uK,uS,uG;uniform vec3 uF;uniform mat3 uM;uniform sampler2D t0,t1,t2,tp,tg,tl;uniform vec4 w1,w2,wp,uA;'
+'vec3 bd(float t,vec3 a,vec3 b,vec3 c,vec3 e,vec3 f,vec4 s,float d){vec3 o=mix(a,b,smoothstep(s.x-d,s.x+d,t));o=mix(o,c,smoothstep(s.y-d,s.y+d,t));o=mix(o,e,smoothstep(s.z-d,s.z+d,t));return mix(o,f,smoothstep(s.w-d,s.w+d,t));}'
+'vec3 fe(vec4 w,float lo,float la){vec2 u=vec2((mod(lo-w.x+540.,360.)-180.)*w.z+.5,(w.y-la)*w.w),e=min(u,1.-u);return vec3(u,smoothstep(0.,.05,min(e.x,e.y)));}'
+'void main(){vec2 q=vec2(gl_FragCoord.x,uT.y-gl_FragCoord.y)/uK,qe=q*uE;vec4 n=texture2D(tg,gl_FragCoord.xy/256.);float g=(n.r-.5)*8.;'
+'vec3 c=bd(clamp(qe.y/844.,0.,1.)*.86+.05*cos((qe.x-120.)/200.)+g*.06,'+CIEL.map(V3).join(',')+','+V3(CIEL[3])+',vec4(.24,.50,.76,9.),.10);'
+'float fo=1.-uF.z*(1.-smoothstep(uF.x,uF.y,q.y));vec2 p=(q-uC)/uR;p.y=-p.y;float r2=dot(p,p),dz=(sqrt(r2)-1.)*uR,h=min(uR*.13,46.);c=mix(c,'+V3('#79c9d2')+',fo*exp(-max(dz,0.)/(h*.42))*.62);'
+'float z=sqrt(max(1.-r2,0.));vec3 P=uM*vec3(p,z);float la=degrees(asin(clamp(P.z,-1.,1.))),lo=degrees(atan(P.y,P.x));'
+'float ua=lo/360.,ub=fract(ua),u=fwidth(ua)<fwidth(ub)+.0001?ua:ub,v=texture2D(t0,vec2(u+.5,(90.-la)/180.),-.6).r;'
+'vec3 f1=fe(w1,lo,la),f2=fe(w2,lo,la),fp=fe(wp,lo,la);v=mix(v,texture2D(t1,f1.xy,-.4).r,f1.z);v=mix(v,texture2D(t2,f2.xy,-.4).r,f2.z);'
+'float L=clamp((v-.4)/max(fwidth(v),.3)+.5,0.,1.),F=clamp((1.-v)/.2,0.,1.),m=4.*(1.-texture2D(tl,vec2(u+.5,(90.-la)/180.),-1.).r),lum=clamp(.52+.60*(-p.x*.50+p.y*.62)+.34*(z-.5),0.,1.1);'
+'vec3 o=bd(lum+g*.05,'+MER.map(V3).join(',')+',vec4(.20,.40,.63,.90),.06);o=mix(o,'+V3('#a5e0cf')+',clamp((2.6-m)*3.2,0.,1.)*.20);o=mix(o,'+V3('#a5e0cf')+',clamp((1.15-m)*3.2,0.,1.)*.30);'
+'vec3 t=bd(lum+g*.055,'+TER.map(V3).join(',')+',vec4(.20,.38,.60,.88),.06);t=mix(t,'+V3('#a4553f')+',F*.46);vec3 e=mix(o,t,L);'
+'vec2 gl=vec2(lo,la),gw=fwidth(gl),gm=clamp(1.1-abs(mod(gl+uG*.5,uG)-uG*.5)/max(gw,vec2(1e-4))/(.42*uK),0.,1.)*step(gw,vec2(3.));e=mix(e,'+V3('#fff1d2')+',max(gm.x,gm.y)*.15*(1.-L*.6));'
+'vec2 be=min(fp.xy,1.-fp.xy);float B=texture2D(tp,fp.xy,-.4).r*step(0.,min(be.x,be.y))*(1.-smoothstep(uA.w-.012,uA.w,length(P-uA.xyz))),bw=max(fwidth(B),.12);e=mix(e,'+V3('#fff6e0')+',clamp((B-.25)/bw+.5,0.,1.));e=mix(e,bd(lum+g*.06,'+ROU.map(V3).join(',')+','+V3(ROU[2])+','+V3(ROU[2])+',vec4(.40,.72,9.,9.),.06),clamp((B-.75)/bw+.5,0.,1.));'
+'float bo=clamp(1.-z/.42,0.,1.);e*=1.-.34*bo*bo;e=mix(e,e*'+V3('#4b62a8')+',.62*uS*smoothstep(-60.,520.,(qe.x-150.)*.75+(qe.y-420.)*.62));'
+'c=mix(c,e,fo*clamp(.5-dz*uK,0.,1.));c+=(n.g-.5)*8.*.018*(.45+c);gl_FragColor=vec4(c,1.);}';
/* ——— la puce graphique ——— */
G.cree=function(cv){
 var o={},gl=null,U={},T={},w1,w2,wp,ancre=[0,0,1,-1],pret=0,perdu=false;try{if(!/[?&#]plat/.test(location.search+location.hash))gl=cv.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false})}catch(e){}
 if(gl&&!gl.getExtension('OES_standard_derivatives'))gl=null;if(!gl)return plat(cv);
 var grand=Math.min(4096,gl.getParameter(gl.MAX_TEXTURE_SIZE)),AF;if(navigator.deviceMemory&&navigator.deviceMemory<=2)grand=Math.min(grand,2048);
 /* une texture grise, ou le grain (net) ; sans source, elle est réservée, vide, et remplie ensuite par bandes */
 function texture(u,src,w,h,rep){var t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);var k=rep==='grain'?gl.RGBA:gl.LUMINANCE;if(src&&!(src instanceof Uint8Array))gl.texImage2D(gl.TEXTURE_2D,0,k,k,gl.UNSIGNED_BYTE,src);else gl.texImage2D(gl.TEXTURE_2D,0,k,w,h,0,k,gl.UNSIGNED_BYTE,src||null);
  var p=function(a,b){gl.texParameteri(gl.TEXTURE_2D,a,b)};p(gl.TEXTURE_WRAP_S,rep?gl.REPEAT:gl.CLAMP_TO_EDGE);p(gl.TEXTURE_WRAP_T,rep==='grain'?gl.REPEAT:gl.CLAMP_TO_EDGE);p(gl.TEXTURE_MAG_FILTER,rep==='grain'?gl.NEAREST:gl.LINEAR);p(gl.TEXTURE_MIN_FILTER,rep==='grain'?gl.NEAREST:gl.LINEAR);t.w=w;t.h=h;return t}
 function etages(){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(AF)gl.texParameterf(gl.TEXTURE_2D,AF.TEXTURE_MAX_ANISOTROPY_EXT,4)}
 function lie(u,t){gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t)}
 function monte(){T={};AF=gl.getExtension('EXT_texture_filter_anisotropic');gl.getExtension('OES_standard_derivatives');
  var P=gl.createProgram();[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]].forEach(function(s){var h=gl.createShader(s[0]);gl.shaderSource(h,s[1]);gl.compileShader(h);gl.attachShader(P,h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(h))});
  gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(gl.getProgramInfoLog(P));gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(P,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(P,'a'),2,gl.FLOAT,false,0,0);
  'uC uT uE uR uK uS uG uF uM t0 t1 t2 tp tg tl w1 w2 wp uA'.split(' ').forEach(function(n){U[n]=gl.getUniformLocation(P,n)});['t0','t1','t2','tp','tg','tl'].forEach(function(n,i){gl.uniform1i(U[n],i)});
  var g=new Uint8Array(256*256*4),i;for(i=0;i<g.length;i++)if(i%4<2)g[i]=Math.max(0,Math.min(255,127.5+(Math.random()+Math.random()+Math.random()+Math.random()-2)*55.2));
  var z=new Uint8Array(1);T={v:[texture(1,z,1,1),texture(2,z,1,1)],p:texture(3,z,1,1)};texture(4,g,256,256,'grain');LIS.naturalWidth?texture(5,LIS,0,0,1):texture(5,z,1,1);lie(1,T.v[0]);lie(2,T.v[1]);T.m=texture(0,null,grand,grand/2,1);w1=w2=wp=null;file=[];pret=0}
 var file=[],libre=null,BM=16;try{monte()}catch(e){return G.trait(cv)}o.gl=true;
 /* la carte entière, une fois pour toutes : une bande par appel, ou tout d'un coup */
 o.prepare=function(tout){if(perdu)return true;var f={l:-180,b:90,x:grand/360,y:grand/360,w:grand,h:grand/2,e:Math.max(1,grand/3600)};do{if(pret>=BM)return true;lie(0,T.m);var c=bande(f,pret,BM);gl.texSubImage2D(gl.TEXTURE_2D,0,0,pret*f.h/BM,gl.LUMINANCE,gl.UNSIGNED_BYTE,c);if(++pret===BM)etages()}while(tout);return pret>=BM};
 /* une fenêtre fine se peint dans une texture de réserve, puis prend la place de l'ancienne */
 o.fenetre=function(n,f){file=file.filter(function(j){return j.n!==n});var g=n?w2:w1;if(!f){if(n)w2=null;else w1=null;return}if(g&&g.id===f.id)return;file.push({n:n,f:f,i:0})};
 o.avance=function(tout){while(file.length&&!perdu){var j=file[0],f=j.f,N=f.h/256;if(!j.i){if(!libre||libre.w!==f.w||libre.h!==f.h){if(libre)gl.deleteTexture(libre);libre=texture(6,null,f.w,f.h)}}lie(6,libre);gl.texSubImage2D(gl.TEXTURE_2D,0,0,j.i*256,gl.LUMINANCE,gl.UNSIGNED_BYTE,bande(f,j.i,N));
   if(++j.i>=N){etages();var a=T.v[j.n];T.v[j.n]=libre;libre=a.w>1?a:null;lie(j.n+1,T.v[j.n]);if(j.n)w2=f;else w1=f;file.shift()}if(!tout)return}};
 o.cible=function(f,L){o._L=L;if(!f){wp=null;return}if(wp&&wp.id===f.id)return;gl.deleteTexture(T.p);T.p=texture(3,masque(f,L),0,0);etages();wp=f};
 o.revele=function(v,r){ancre=[v[0],v[1],v[2],r]};
 o.taille=function(w,h,k){cv.width=Math.round(w*k);cv.height=Math.round(h*k);o.w=w;o.h=h;o.k=cv.width/w};
 function f4(u,f){if(f)gl.uniform4f(u,f.c,f.b,f.x/f.w,f.y/f.h);else gl.uniform4f(u,0,0,0,0)}
 o.peins=function(c){if(perdu)return;var B=G.repere(c),r=B.r,h=B.h,f=B.f;gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(U.uC,c.x,c.y);gl.uniform2f(U.uT,cv.width,cv.height);gl.uniform2f(U.uE,390/o.w,844/o.h);gl.uniform1f(U.uR,c.R);gl.uniform1f(U.uK,o.k);gl.uniform1f(U.uS,c.soir||0);gl.uniform1f(U.uG,15);gl.uniform3f(U.uF,c.f0||0,c.f1||1,c.f||0);
  gl.uniformMatrix3fv(U.uM,false,[r[0],r[1],r[2],h[0],h[1],h[2],f[0],f[1],f[2]]);f4(U.w1,w1);f4(U.w2,w2);f4(U.wp,wp);gl.uniform4f(U.uA,ancre[0],ancre[1],ancre[2],ancre[3]);gl.drawArrays(gl.TRIANGLES,0,3)};
 cv.addEventListener('webglcontextlost',function(e){e.preventDefault();perdu=true});
 cv.addEventListener('webglcontextrestored',function(){perdu=false;var a=w1,b=w2,c=wp;libre=null;monte();o.prepare(1);if(a)o.fenetre(0,a);if(b)o.fenetre(1,b);o.avance(1);if(c&&o._L)o.cible(c,o._L)});
 return o};
/* ——— sans WebGL : le trait. Un point caché glisse jusqu'au bord du disque ——— */
G.trait=function(cv){var n=cv.cloneNode(false);cv.parentNode.replaceChild(n,cv);return plat(n)};
function plat(cv){
 var o={gl:false},c=cv.getContext('2d'),L=null,cib=null,anc=[0,0,1],ray=-1;
 function vecs(a){var o=[],i,k;for(i=0;i<a.length;i+=2){if(i){var dx=a[i]-a[i-2],dy=a[i+1]-a[i-1],n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/4);for(k=1;k<n;k++){var p=G.vec(a[i-2]+dx*k/n,a[i-1]+dy*k/n);o.push(p[0],p[1],p[2])}}var q=G.vec(a[i],a[i+1]);o.push(q[0],q[1],q[2])}var r=new Float32Array(o),b=a.b;r.g=Math.max((b[2]-b[0])*Math.cos((b[1]+b[3])/2*RAD),b[3]-b[1]);return r}
 function chemin(A,B,ferme){var R=B.R,r=B.r,h=B.h,f=B.f;c.beginPath();A.forEach(function(a){if(a.g*RAD*R<1.6)return;var vu=false,i,n=a.length;for(i=0;i<n;i+=9)if(a[i]*f[0]+a[i+1]*f[1]+a[i+2]*f[2]>-.02){vu=true;break}if(!vu)return;var pas=3,neuf=true;for(i=0;i<n;i+=pas){var x=a[i]*r[0]+a[i+1]*r[1],y=a[i]*h[0]+a[i+1]*h[1]+a[i+2]*h[2],z=a[i]*f[0]+a[i+1]*f[1]+a[i+2]*f[2];if(z<0){if(!ferme){neuf=true;continue}var l=Math.hypot(x,y)||1;x/=l;y/=l}if(neuf){c.moveTo(B.x+R*x,B.y-R*y);neuf=false}else c.lineTo(B.x+R*x,B.y-R*y)}if(ferme)c.closePath()})}
 o.prepare=function(){if(!L)L={t:TOUT.map(vecs),f:ARC.filter(function(a){return a.f}).map(vecs)};return true};
 o.fenetre=o.avance=function(){};o.cible=function(f,l){cib=f?[].concat.apply([],l.map(function(k){return[].concat.apply([],PAYS[k]||[]).map(vecs)})):null};o.revele=function(v,r){anc=v;ray=r};
 o.taille=function(w,h,k){k=Math.min(k,1.5);cv.width=Math.round(w*k);cv.height=Math.round(h*k);o.w=w;o.h=h;o.k=cv.width/w};
 function deg(B,C,S){var g=c.createLinearGradient(B.x-B.R*.62,B.y-B.R*.78,B.x+B.R*.62,B.y+B.R*.78),n=C.length-1;C.forEach(function(q,i){g.addColorStop(S[i],q)});return g}
 o.peins=function(m){o.prepare();var B=G.repere(m);c.setTransform(o.k,0,0,o.k,0,0);var g=c.createLinearGradient(0,0,0,o.h);CIEL.forEach(function(q,i){g.addColorStop([0,.34,.66,1][i],q)});c.fillStyle=g;c.fillRect(0,0,o.w,o.h);
  var a=Math.min(m.R*.13,46);g=c.createRadialGradient(m.x,m.y,m.R,m.x,m.y,m.R+a);g.addColorStop(0,'rgba(121,201,210,.6)');g.addColorStop(.4,'rgba(121,201,210,.2)');g.addColorStop(1,'rgba(121,201,210,0)');c.fillStyle=g;c.beginPath();c.arc(m.x,m.y,m.R+a,0,7);c.fill();
  c.save();c.beginPath();c.arc(m.x,m.y,m.R,0,7);c.clip();c.fillStyle=deg(B,[MER[4],MER[3],MER[2],MER[1],MER[0]],[0,.24,.55,.8,1]);c.fillRect(0,0,o.w,o.h);
  chemin(L.t,B,1);c.lineJoin='round';c.strokeStyle='rgba(165,224,207,.34)';c.lineWidth=Math.min(16,Math.max(3,m.R*.022));c.stroke();c.fillStyle=deg(B,[TER[4],TER[3],TER[2],TER[1],TER[0]],[0,.26,.62,.86,1]);c.fill('nonzero');
  chemin(L.f,B);c.strokeStyle='rgba(164,85,63,.5)';c.lineWidth=.8;c.stroke();
  if(cib&&ray>0){chemin(cib,B,1);c.strokeStyle='#fff6e0';c.lineWidth=3.4;c.globalAlpha=Math.min(1,ray*8);c.stroke();c.fillStyle='#d9433f';c.fill('evenodd');c.globalAlpha=1}
  g=c.createRadialGradient(m.x,m.y,m.R*.9,m.x,m.y,m.R);g.addColorStop(0,'rgba(9,20,50,0)');g.addColorStop(1,'rgba(9,20,50,.36)');c.fillStyle=g;c.fillRect(0,0,o.w,o.h);
  if(m.soir){g=c.createLinearGradient(o.w*.2,o.h*.45,o.w,o.h);g.addColorStop(0,'rgba(40,56,120,0)');g.addColorStop(1,'rgba(40,56,120,'+.42*m.soir+')');c.fillStyle=g;c.fillRect(0,0,o.w,o.h)}c.restore();
  if(m.f){g=c.createLinearGradient(0,m.f0,0,m.f1);g.addColorStop(0,'rgba(17,26,66,'+m.f+')');g.addColorStop(1,'rgba(17,26,66,0)');c.fillStyle=g;c.fillRect(0,0,o.w,m.f1)}};
 return o}
})();
