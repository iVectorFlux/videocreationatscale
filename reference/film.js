const g=c.getContext('2d'),P='#FCF9F4',I='#181719',O='#ff641b',B='#233BFA',Y='#ffc600',W=1080,H=1920,
{sin,cos,abs,PI,max,min,pow,exp}=Math,cl=x=>min(1,max(0,x)),s=(x,a,b)=>cl((x-a)/(b-a)),e=x=>x*x*(3-2*x),m=(x,a,b)=>e(s(x,a,b)),l=(a,b,x)=>a+(b-a)*x,r=i=>(sin(i*71.03)*28392%1+1)%1;
const art=ZAWVEE_DATA.art[0],hand=new Path2D('M'+art.d.slice(0,2).join(' ')+'C'+art.d.slice(2).join(' ')+'Z');
function disk(x,y,d,col){g.fillStyle=col;g.beginPath();g.arc(x,y,d,0,PI*2);g.fill()}
function line(pts,col,w){g.beginPath();pts.forEach(p=>g.lineTo(...p));g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke()}
function type(str,x,y,size,color=I,weight=760,space=-.048){g.save();g.textAlign='center';g.font=weight+' '+size+'px Geist';g.letterSpacing=size*space+'px';g.fillStyle=color;g.fillText(str,x,y,915);g.restore()}
function fade(k,fn){if(k<=0)return;g.save();g.globalAlpha=k;g.translate(0,26*(1-k));fn();g.restore()}
function equation(t,floating){
 let a=floating?20.04:5.58,b=floating?23.67:8.02;
 let f=m(t,a,a+.3)*(1-m(t,b-.28,b));
 fade(f,()=>{
  type('F',308,372,153,'#ba8200',720);
  type('B',374,394,64,'#ba8200',720);
  type('Upward push',326,478,54,I,570,-.034);
  type('W',756,372,147,O,720);
  type('Weight',756,478,54,I,570,-.034);
  let k=m(t,a+.12,a+.55);
  g.save();g.translate(540,321);g.scale(k,k);
  for(let i of [-1,1])line([[-42,i*(floating?18:0)],[42,i*(floating?18:46)]],I,15);
  g.restore();
 })
}
function caption(t){
 const cue=(a,b,fn)=>fade((a===0?1:m(t,a,a+.24))*(1-m(t,b-.2,b)),fn);
 cue(0,3.4,()=>{type('Can you make a',540,282,106,I,790);type('sinking ball',540,421,140,I,810);type('float?',540,576,165,O,810)});
 cue(3.85,5.28,()=>{type('Tightly packed foil',540,446,95,I,710);line([[540,496],[540,586]],I,4);disk(540,586,9,O)});
 equation(t,false);
 cue(6.42,7.98,()=>type('It sinks.',540,804,144,I,790));
 cue(8.55,10.45,()=>type('Same foil.',540,426,136,I,790));
 cue(11.72,13.06,()=>type('New shape.',540,426,128,O,790));
 cue(13.07,14.79,()=>{type('Same weight.',540,350,110,I,790);fade(m(t,13.67,13.91),()=>type('Same water.',540,478,110,B,790))});
 cue(14.8,16.28,()=>type('It floats!',540,426,153,O,810));
 cue(17.18,19.92,()=>{type('More water',540,347,124,I,790);type('pushed aside.',540,484,118,B,790)});
 equation(t,true);
 cue(23.65,25.33,()=>type('Buoyancy.',540,426,151,O,820));
}
const N=32,M=20,points=[],faces=[];
for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){let n=points.length,u=(i+(i&&i<N?(r(n+23)-.5)*.68:0))/N*2-1,v=(j+(j&&j<M?(r(n+98)-.5)*.68:0))/M*2-1;
points.push([u,v,r(n+121)-.5]);if(i&&j){let a=n-N-2,b=a+1,d=n-1;faces.push(...(r(n)>.5?[[a,b,n],[a,n,d]]:[[a,b,d],[b,n,d]]))}}
function foil(t){
let open=m(t,8.55,9.96),bend=m(t,10.53,12.15),drop=s(t,4.63,5.36),under=s(t,5.36,6.76),lift=m(t,7.75,8.65),land=s(t,13.68,14.77),f=max(0,t-14.77),bob=48*exp(-2.3*f)*sin(9*f)+6*sin(f*3),angle=l(.24+.19*t,.35*sin((t-9.8)*1.1)+.17*cos((t-10)*.63),open),
tilt=.14+.56*open-.51*bend+.06*sin(t*1.8),R=173-52*m(t,2.7,4.6),cy=880-88*m(t,2.9,4.55)+238*drop*drop+533*under-649*lift+181*land*land+bob*land,
roll=.035*sin(2*t)+.12*sin(5*f)*exp(-2*f);
let p=points.map(([u,v,h])=>{
let rad=R*(1+.12*h),a=u*PI,b=v*PI/2,edge=max(abs(u),abs(v)),fold=max(0,edge-.5)*2;
let x=l(rad*sin(a)*cos(b),u*(405-72*fold*bend),open),
y=l(rad*sin(b),h*13+16*sin(5*u+v)*(1-bend)-bend*(fold*151+34*u*u),open),
z=l(rad*cos(a)*cos(b),v*(259-83*fold*bend)*(1-.46*bend*abs(u)**3),open);
let X=x*cos(angle)+z*sin(angle),Z=z*cos(angle)-x*sin(angle),A=y*cos(tilt)+Z*sin(tilt);
return [540+X*cos(roll)-A*sin(roll),cy+A*cos(roll)+X*sin(roll),Z*cos(tilt)-y*sin(tilt)]});
let polys=faces.map(([i,j,k])=>{let a=p[i],b=p[j],c=p[k],x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2],nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u,d=Math.hypot(nx,ny,nz)||1;
let light=abs((-.41*nx-.8*ny+.43*nz)/d),q=cl(.16+.65*light+.21*cos(13*light)+.17*(r(i+j)-.5)),gray=68+q*178;return [a,b,c,a[2]+b[2]+c[2],'rgb('+(gray-9)+','+(gray+4)+','+(gray+16)+')']});
polys.sort((a,b)=>a[3]-b[3]);g.lineWidth=1.15;g.lineJoin='round';for(let [a,b,c,d,col] of polys){g.beginPath();for(let v of [a,b,c])g.lineTo(v[0],v[1]);g.closePath();g.fillStyle=g.strokeStyle=col;g.stroke();g.fill()}
}
function surface(t,front){let h=1160+220*(m(t,8,9)-m(t,12,13.6))-96*m(t,13.7,14.8),p=new Path2D();for(let x=-10;x<1100;x+=5){let d=abs(x-540),y=h+9*sin(.012*x-2.6*t)+4*cos(.026*x+1.4*t);for(let a of [5.36,8.28,14.74,17.56]){let f=t-a;if(f>=0)y+=40*exp(-1.65*f)*cos((d-430*f)*.032)*exp(-(((d-430*f)/190)**2))}p.lineTo(x,y+(front?8:-8))}
p.lineTo(1100,2100);p.lineTo(-10,2100);p.closePath();g.fillStyle=front?'#233bfa55':'#039FEF';g.fill(p);
if(front){g.save();g.clip();g.fillStyle='#233bfa77';g.fillRect(0,0,W,H);for(let j=0;j<17;j++){let x=(r(j+23)*1250+40*sin(t+j))-90,y=h+82+r(j+45)*800+12*sin(t*2+j);line([[x,y],[x+28+r(j+28)*63,y]],'#ffffff45',5)}g.restore()}}
function splash(t){for(let a of [5.35,8.29,14.68])for(let j=0;j<18;j++){let f=(t-a)/( .44+.55*r(j+48));if(f<0||f>1)continue;let dir=j%2?1:-1;disk(540+dir*((a>10?258:84)+f*(90+215*r(j+13))),(a>10?1060:1160)-4*f*(1-f)*(35+r(j+57)*134),4+10*r(j+2),'#039FEF')}
for(let j=0;j<24;j++){let f=t-5.55-r(j+52)*1.32;if(f>0&&f<1.65){let y=1190+(1.65-f)*r(j+21)*232;g.strokeStyle='#fff9';g.lineWidth=4;g.beginPath();g.arc(540+sin(j*12)*159+23*sin(j+f*6),y,13*r(j+36)*(1-f/1.65)+3,0,7);g.stroke()}}}
function arrow(x,y,theta,len,col){if(len<2)return;g.save();g.translate(x,y);g.rotate(theta);line([[0,0],[0,-len]],col,17);let d=min(32,len*.4);line([[-d,-len+d],[0,-len],[d,-len+d]],col,17);g.restore()}
function diagram(t){
let fold=m(t,10.38,10.72)*(1-m(t,11.63,12.12));
if(fold)for(let side of [-1,1]){
 g.save();g.translate(540,890);g.scale(side,1);g.globalAlpha=fold;
 let path=[],stop=m(t,10.37,11.31);
 for(let j=0;j<=40;j++){let a=stop*j/40*1.84;path.push([290+114*cos(a),-78-114*sin(a)])}
 line(path,O,11);let [x,y]=path[40];g.translate(x,y);g.rotate(-stop*1.84);line([[-19,22],[0,0],[19,22]],O,11);g.restore()
}
let q=m(t,5.72,6.12)*(1-m(t,7.72,8.04));if(q){let y=1030+533*s(t,5.36,6.76)-649*m(t,7.75,8.65);arrow(330,y+66,0,115*q,Y);arrow(750,y-110,PI,220*q,O)}let k=m(t,17.1,17.7)*(1-m(t,19.45,19.94));for(let i of [-1,1])arrow(540+i*(245+52*k),1175,i*PI/2,135*k,Y);
let up=m(t,20.15,20.65)*(1-m(t,24.84,25.11)),down=m(t,20.15,20.65)*(1-m(t,24.84,25.11));arrow(540,1345,0,200*up,Y);arrow(540,646,PI,200*down,O);
g.save();g.globalAlpha=up*m(t,23.36,23.76);type('Water’s push',540,1445,63,P,650);g.globalAlpha=down*m(t,23.36,23.76);type('Weight',540,601,60,O,650);g.restore()}
function end(t){let q=m(t,25.05,25.76),jump=s(t,25.25,26.12),f=t-26.12,u=cl(f/.56),k=m(t,26.49,27.24),scale=1.55-.51*k,x=540-110*(1-k),y=573+181*(1-k),dy=24*exp(-max(f,0)*6)*sin(max(f,0)*16);
g.save();g.translate(x,y+dy+1250*(1-m(t,25.49,26.11)));g.scale(scale,scale);g.translate(-256,-256);g.fillStyle=O;g.fill(hand);g.restore();
let by=y-92.4*scale+dy;disk(l(540,x+107.52*scale,q),l(980,by,jump)-510*4*jump*(1-jump)-135*4*u*(1-u),(42-14*k)*m(t,25.23,25.32),I);
g.save();g.globalAlpha=k;type('zawvee',540,997+70*(1-k),212,I,820,-.062);g.restore();
let z=m(t,27.03,27.61);g.save();g.globalAlpha=z;type('The learning platform',540,1144+35*(1-z),61,I,470,-.037);type('for curious kids.',540,1220+35*(1-z),61,I,470,-.037);g.globalAlpha=m(t,27.57,28.18);type('zawvee.com',540,1400,66,O,690,-.036);g.restore()}
function renderFrame(frame){let t=frame/30;g.fillStyle=P;g.fillRect(0,0,W,H);if(t<25.79){caption(t);g.save();g.translate(0,920*m(t,25.1,25.78));surface(t,false);g.save();let k=1-m(t,24.95,25.32);g.translate(540,978);g.scale(k,k);g.translate(-540,-978);if(k)foil(t);g.restore();surface(t,true);splash(t);diagram(t);g.restore()}if(t>=25.23){end(t);g.save();g.globalAlpha=m(t,25.75,26.04)*(1-m(t,26.83,27.24));type("Explore more with",540,1155,80,I,610);g.restore()}}
