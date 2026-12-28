const g=c.getContext('2d'),P='#FCF9F4',I='#181719',O='#ff641b',B='#233BFA',Y='#ffc600',W=1080,H=1920,
{sin,cos,abs,PI,max,min,pow,exp}=Math,cl=x=>min(1,max(0,x)),s=(x,a,b)=>cl((x-a)/(b-a)),e=x=>x*x*(3-2*x),m=(x,a,b)=>e(s(x,a,b)),l=(a,b,x)=>a+(b-a)*x,r=i=>(sin(i*71.03)*28392%1+1)%1;
g.scale(2,2);
const art=ZAWVEE_DATA.art[0],hand=new Path2D('M'+art.d.slice(0,2).join(' ')+'C'+art.d.slice(2).join(' ')+'Z');
function disk(x,y,d,col){g.fillStyle=col;g.beginPath();g.arc(x,y,d,0,PI*2);g.fill()}
function line(pts,col,w){g.beginPath();pts.forEach(p=>g.lineTo(...p));g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke()}
function type(str,x,y,size,color=I,weight=760,space=-.048){g.save();g.textAlign='center';g.font=weight+' '+size+'px Geist';g.letterSpacing=size*space+'px';g.fillStyle=color;g.fillText(str,x,y,915);g.restore()}
function end(t){let q=m(t,25.05,25.76),jump=s(t,25.25,26.12),f=t-26.12,u=cl(f/.56),k=m(t,26.49,27.24),scale=1.55-.51*k,x=540-110*(1-k),y=573+181*(1-k),dy=24*exp(-max(f,0)*6)*sin(max(f,0)*16);
g.save();g.translate(x,y+dy+1250*(1-m(t,25.49,26.11)));g.scale(scale,scale);g.translate(-256,-256);g.fillStyle=O;g.fill(hand);g.restore();
let by=y-92.4*scale+dy;disk(l(540,x+107.52*scale,q),l(980,by,jump)-510*4*jump*(1-jump)-135*4*u*(1-u),(42-14*k)*m(t,25.23,25.32),I);
g.save();g.globalAlpha=k;type('zawvee',540,997+70*(1-k),212,I,820,-.062);g.restore();
let z=m(t,27.03,27.61);g.save();g.globalAlpha=z;type('The learning platform',540,1144+35*(1-z),61,I,470,-.037);type('for curious kids.',540,1220+35*(1-z),61,I,470,-.037);g.globalAlpha=m(t,27.57,28.18);type('zawvee.com',540,1400,66,O,690,-.036);g.restore()}
function renderFrame(frame){
 const t=25.2+frame/30;
 g.fillStyle=P;g.fillRect(0,0,W,H);end(t);
 g.save();g.globalAlpha=m(t,25.75,26.04)*(1-m(t,26.83,27.24));type('Explore more with',540,1155,80,I,610);g.restore()
}