const canvas=document.querySelector('#table'),ctx=canvas.getContext('2d');
const message=document.querySelector('#message'),turnEl=document.querySelector('#turn'),modeLabel=document.querySelector('#modeLabel');
const scoreEls=[document.querySelector('#score1'),document.querySelector('#score2')],powerFill=document.querySelector('#powerFill');
const winner=document.querySelector('#winner'),winnerText=document.querySelector('#winnerText');
const W=1000,H=540,L=55,R=945,T=55,B=485,rad=11;
const pockets=[[L,T],[(L+R)/2,T],[R,T],[L,B],[(L+R)/2,B],[R,B]];
let mode='three',balls=[],turn=0,scores=[0,0],groups=[null,null],drag=null,shot=null,gameOver=false,last=0,acc=0;
let spinX=0,spinY=0;
const spinBall=document.querySelector('#spinBall'),spinDot=document.querySelector('#spinDot');
function showSpin(){spinDot.style.left=`${50+spinX*40}%`;spinDot.style.top=`${50+spinY*40}%`}
function chooseSpin(e){const r=spinBall.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/(r.width*.4),y=(e.clientY-r.top-r.height/2)/(r.height*.4);const length=Math.hypot(x,y);if(length>1){x/=length;y/=length}spinX=x;spinY=y;showSpin()}
spinBall.addEventListener('pointerdown',e=>{e.preventDefault();spinBall.setPointerCapture(e.pointerId);chooseSpin(e)});
spinBall.addEventListener('pointermove',e=>{if(spinBall.hasPointerCapture(e.pointerId))chooseSpin(e)});
document.querySelector('#spinReset').addEventListener('click',()=>{spinX=spinY=0;showSpin()});
const descriptions={three:['3 CUSHION','3쿠션 규칙','자기 공으로 두 목적구를 맞히되, 두 번째 목적구에 닿기 전까지 쿠션을 3회 이상 맞히면 1점입니다. 5점 선취 승리!'],four:['FOUR BALL','4구 규칙','자기 공으로 빨간 공 두 개를 모두 맞히면 1점입니다. 상대 공을 맞히면 파울이에요. 5점 선취 승리!'],eight:['8 BALL','8볼 규칙','먼저 넣은 공으로 솔리드/스트라이프를 정합니다. 자기 공을 모두 넣고 8번 공을 넣으면 승리! 스크래치 시 수구는 자동 배치됩니다.']};
function ball(id,x,y,color,kind='object'){return{id,x,y,vx:0,vy:0,color,kind,active:true}}
function setup(){
  turn=0;scores=[0,0];groups=[null,null];drag=null;shot=null;gameOver=false;winner.classList.add('hidden');powerFill.style.width='0%';
  if(mode==='three')balls=[ball('white',275,270,'#f9f8ed','cue1'),ball('yellow',700,170,'#f3d251','cue2'),ball('red',700,360,'#d9554e')];
  else if(mode==='four')balls=[ball('white',270,270,'#f9f8ed','cue1'),ball('yellow',730,270,'#f3d251','cue2'),ball('red1',500,180,'#d9554e'),ball('red2',500,360,'#d9554e')];
  else{
    balls=[ball(0,270,270,'#f9f8ed','cue1')];
    const order=[1,9,2,10,8,3,4,11,5,12,13,6,14,7,15];
    const colors=['','#e9bf42','#4774b5','#d7514b','#78579a','#e79242','#5b966a','#8a453f','#252c2a','#e9bf42','#4774b5','#d7514b','#78579a','#e79242','#5b966a','#8a453f'];
    let n=0;for(let row=0;row<5;row++)for(let j=0;j<=row;j++){let id=order[n++];balls.push(ball(id,680+row*rad*1.78,270+(j-row/2)*rad*2.05,colors[id]))}
  }
  const info=descriptions[mode];modeLabel.textContent=info[0];document.querySelector('#ruleTitle').textContent=info[1]+' 규칙';document.querySelector('#rules').textContent=info[2];
  setMessage('수구에서 원하는 방향으로 드래그해 샷을 하세요.');renderStatus();draw();
}
function cue(){return mode==='eight'?balls[0]:balls.find(b=>b.kind===(turn?'cue2':'cue1'))}
function setMessage(text){message.textContent=text}
function renderStatus(){turnEl.textContent=`플레이어 ${turn+1}`+(mode==='eight'&&groups[turn]?` · ${groups[turn]==='solid'?'솔리드':'스트라이프'}`:'');scoreEls.forEach((e,i)=>e.textContent=scores[i]);}
function draw(){
  ctx.clearRect(0,0,W,H);ctx.fillStyle='#654a35';ctx.fillRect(0,0,W,H);ctx.fillStyle='#907053';ctx.fillRect(14,14,W-28,H-28);ctx.fillStyle='#2b5748';ctx.fillRect(38,38,W-76,H-76);ctx.fillStyle='#39765f';ctx.fillRect(L,T,R-L,B-T);
  ctx.strokeStyle='#d6d3b2';ctx.fillStyle='#d6d3b2';for(let i=1;i<8;i++){let x=L+(R-L)*i/8;ctx.beginPath();ctx.arc(x,26,2.5,0,7);ctx.arc(x,H-26,2.5,0,7);ctx.fill()}for(let i=1;i<4;i++){let y=T+(B-T)*i/4;ctx.beginPath();ctx.arc(26,y,2.5,0,7);ctx.arc(W-26,y,2.5,0,7);ctx.fill()}
  if(mode==='eight')for(const [x,y] of pockets){ctx.fillStyle='#1c3129';ctx.beginPath();ctx.arc(x,y,19,0,7);ctx.fill()}
  if(drag&&!shot){const c=cue(),dx=drag.x-c.x,dy=drag.y-c.y,len=Math.hypot(dx,dy);if(len>3){ctx.save();ctx.setLineDash([7,7]);ctx.strokeStyle='#ffffff99';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(c.x,c.y);ctx.lineTo(c.x+dx/len*230,c.y+dy/len*230);ctx.stroke();ctx.setLineDash([]);ctx.strokeStyle='#d9b789';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(c.x-dx/len*25,c.y-dy/len*25);ctx.lineTo(c.x-dx/len*(120+Math.min(len,150)*.4),c.y-dy/len*(120+Math.min(len,150)*.4));ctx.stroke();ctx.restore()}}
  for(const b of balls.filter(b=>b.active)){
    ctx.fillStyle='#152b2280';ctx.beginPath();ctx.ellipse(b.x+3,b.y+5,rad,rad*.65,0,0,7);ctx.fill();ctx.fillStyle=b.color;ctx.beginPath();ctx.arc(b.x,b.y,rad,0,7);ctx.fill();
    if(mode==='eight'&&b.id>=9){ctx.save();ctx.beginPath();ctx.arc(b.x,b.y,rad,0,7);ctx.clip();ctx.fillStyle='#f7f5e9';ctx.fillRect(b.x-rad,b.y-rad,rad*2,5);ctx.fillRect(b.x-rad,b.y+6,rad*2,5);ctx.restore()}
    if(mode==='eight'&&b.id>0){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(b.x,b.y,5.5,0,7);ctx.fill();ctx.fillStyle='#27322d';ctx.font='bold 7px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(b.id,b.x,b.y+.5)}
    ctx.fillStyle='#ffffffaa';ctx.beginPath();ctx.arc(b.x-4,b.y-4,2.5,0,7);ctx.fill();
  }
}
function position(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}}
canvas.addEventListener('pointerdown',e=>{if(shot||gameOver)return;const p=position(e),c=cue();if(Math.hypot(p.x-c.x,p.y-c.y)>45){setMessage('수구를 누른 채 원하는 방향으로 드래그하세요.');return}drag=p;canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(!drag)return;drag=position(e);powerFill.style.width=Math.min(100,Math.hypot(drag.x-cue().x,drag.y-cue().y)/180*100)+'%'});
function shoot(e){if(!drag)return;const p=position(e),c=cue(),dx=p.x-c.x,dy=p.y-c.y,len=Math.hypot(dx,dy);drag=null;powerFill.style.width='0%';if(len<8)return;let velocity=Math.min(len,180)*.057;c.vx=dx/len*velocity;c.vy=dy/len*velocity;shot={cue:c,contacts:[],rails:0,railsAtSecond:0,pocketed:[],first:null,sideSpin:spinX,verticalSpin:-spinY,legalTargets:mode==='eight'?balls.filter(b=>b.active&&b.id>0&&legalFirst(b.id)).map(b=>b.id):[]};setMessage('공이 움직이고 있어요...')}
canvas.addEventListener('pointerup',shoot);canvas.addEventListener('pointercancel',()=>{drag=null;powerFill.style.width='0%'});
function group(id){return id<=7?'solid':'stripe'}
function legalFirst(id){if(id==null)return false;if(!groups[turn])return id!==8;const remaining=balls.some(b=>b.active&&b.id>0&&b.id!==8&&group(b.id)===groups[turn]);return remaining? id!==8&&group(id)===groups[turn] : id===8}
function resolveShot(){
  const s=shot;shot=null;
  if(mode!=='eight'){
    const required=mode==='three'?['red',turn?'white':'yellow']:['red1','red2'];
    const foul=mode==='four'&&s.contacts.includes(turn?'white':'yellow');
    const success=!foul&&required.every(id=>s.contacts.includes(id))&&(mode!=='three'||s.railsAtSecond>=3);
    if(success){scores[turn]++;if(scores[turn]>=5){finish(turn);return}setMessage('득점! 한 번 더 칠 수 있어요.')}else{turn=1-turn;setMessage(foul?'상대 공을 맞혀 파울! 차례가 넘어갑니다.':'아쉽네요! 다음 플레이어 차례입니다.')}
  }else{
    const scratch=s.pocketed.includes(0),firstOK=s.legalTargets.includes(s.first),eight=s.pocketed.includes(8);
    // Determine whether the 8-ball was legal before this shot, not after pocketing the final group ball.
    const remainingBefore=balls.some(b=>b.id>0&&b.id!==8&&groups[turn]&&group(b.id)===groups[turn]&&(b.active||s.pocketed.includes(b.id)));
    if(eight){finish(groups[turn]&&!remainingBefore&&!scratch&&s.first===8?turn:1-turn);return}
    const foul=scratch||!firstOK;
    const ownPots=s.pocketed.filter(id=>id>0&&id!==8);
    if(!foul&&!groups[turn]&&ownPots.length){groups[turn]=group(ownPots[0]);groups[1-turn]=groups[turn]==='solid'?'stripe':'solid'}
    scores=[balls.filter(b=>!b.active&&b.id>0&&b.id!==8&&groups[0]&&group(b.id)===groups[0]).length,balls.filter(b=>!b.active&&b.id>0&&b.id!==8&&groups[1]&&group(b.id)===groups[1]).length];
    const keep=!foul&&ownPots.some(id=>group(id)===groups[turn]);
    if(scratch)replaceCue();
    if(!keep)turn=1-turn;
    setMessage(foul?'파울! 차례가 넘어갑니다. 스크래치 수구는 자동 배치됩니다.':keep?'성공! 한 번 더 칠 수 있어요.':'다음 플레이어 차례입니다.');
  }
  renderStatus();
}
function replaceCue(){const c=balls[0];c.active=true;c.vx=c.vy=0;for(let x=220;x<550;x+=25){let found=false;for(let y=100;y<=440;y+=25){if(balls.every(b=>b===c||!b.active||Math.hypot(b.x-x,b.y-y)>rad*2+2)){c.x=x;c.y=y;found=true;break}}if(found)break}}
function finish(player){gameOver=true;winnerText.textContent=`플레이어 ${player+1} 승리!`;winner.classList.remove('hidden');setMessage('게임 종료!');renderStatus()}
function applySideSpin(b,wall){
  const speed=Math.hypot(b.vx,b.vy); if(!speed)return;
  // Side spin changes the outgoing angle while preserving the ball's speed.
  if(wall==='x') b.vy+=shot.sideSpin*speed*.24*Math.sign(b.vx);
  else b.vx-=shot.sideSpin*speed*.24*Math.sign(b.vy);
  const adjusted=Math.hypot(b.vx,b.vy); b.vx*=speed/adjusted; b.vy*=speed/adjusted;
  shot.sideSpin*=.78;
}
function physics(){
  const active=balls.filter(b=>b.active);
  for(const b of active){b.x+=b.vx/4;b.y+=b.vy/4;
    if(mode==='eight'&&pockets.some(([x,y])=>Math.hypot(b.x-x,b.y-y)<18)){b.active=false;b.vx=b.vy=0;shot.pocketed.push(b.id);continue}
    if(b.x<L+rad||b.x>R-rad){b.x=Math.max(L+rad,Math.min(R-rad,b.x));b.vx*=-.99;if(b===shot.cue){shot.rails++;applySideSpin(b, 'x')}}
    if(b.y<T+rad||b.y>B-rad){b.y=Math.max(T+rad,Math.min(B-rad,b.y));b.vy*=-.99;if(b===shot.cue){shot.rails++;applySideSpin(b, 'y')}}
    b.vx*=.9989985;b.vy*=.9989985;if(Math.hypot(b.vx,b.vy)<.025)b.vx=b.vy=0;
  }
  for(let i=0;i<active.length;i++)for(let j=i+1;j<active.length;j++){const a=active[i],b=active[j];if(!a.active||!b.active)continue;let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>=rad*2||d===0)continue;let nx=dx/d,ny=dy/d,overlap=rad*2-d;a.x-=nx*overlap/2;a.y-=ny*overlap/2;b.x+=nx*overlap/2;b.y+=ny*overlap/2;let relative=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(relative<0){let cueSpeed=Math.hypot(shot.cue.vx,shot.cue.vy),cueDirX=cueSpeed?shot.cue.vx/cueSpeed:0,cueDirY=cueSpeed?shot.cue.vy/cueSpeed:0;let impulse=-relative*.98;a.vx-=impulse*nx;a.vy-=impulse*ny;b.vx+=impulse*nx;b.vy+=impulse*ny;if(a===shot.cue||b===shot.cue){shot.cue.vx+=cueDirX*cueSpeed*shot.verticalSpin*.3;shot.cue.vy+=cueDirY*cueSpeed*shot.verticalSpin*.3;shot.verticalSpin*=.45;let other=a===shot.cue?b:a;if(!shot.contacts.includes(other.id)){shot.contacts.push(other.id);if(shot.contacts.length===2)shot.railsAtSecond=shot.rails}if(shot.first===null)shot.first=other.id}}}
  if(balls.every(b=>!b.active||(!b.vx&&!b.vy)))resolveShot();
}
function loop(time){let dt=last?Math.min(time-last,50):0;last=time;if(shot){acc+=dt;while(acc>=1000/60&&shot){for(let step=0;step<4&&shot;step++)physics();acc-=1000/60}}else acc=0;draw();requestAnimationFrame(loop)}
document.querySelectorAll('[data-mode]').forEach(button=>button.addEventListener('click',()=>{mode=button.dataset.mode;document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('active',b===button));setup()}));document.querySelector('#reset').addEventListener('click',setup);document.querySelector('#again').addEventListener('click',setup);setup();requestAnimationFrame(loop);
