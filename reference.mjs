// A station's calibrated yaw is expressed in YouTube's left-positive convention.
const stations=[
  [17,166,'Entrance · first post and near end of the counter'],
  [17,179,'Entrance · model moved closer to the rail'],
  [60,264,'Mid-room · taps and Whiskey sign'],
  [60,88,'Mid-room · model moved behind the taps'],
  [89,264,'Pool end · front door and bar return'],
  [60,3,'Mid-room · front door between blue signs'],
  [60,53,'Mid-room · booth recess'],
  [89,193,'Pool end · office threshold'],
  [17,84,'Entrance · restroom wall']
];
const $=id=>document.getElementById(id);
let player,ready=false,pending=false,station=0,timer;
function align(){
  const [seconds,yaw]=stations[station];
  if(!ready||!pending)return;
  const properties=player.getSphericalProperties?.();
  if(!properties||properties.yaw===undefined||Math.abs(player.getCurrentTime()-seconds)>3)return;
  player.setSphericalProperties({yaw,pitch:0,roll:0,fov:100,enableOrientationSensor:false});
  player.pauseVideo();pending=false;clearInterval(timer);
  $('cue').textContent=stations[station][2];
}
function play(){
  if(!ready)return;
  pending=true;player.mute();player.seekTo(stations[station][0],true);player.playVideo();
  clearInterval(timer);let attempts=0;
  timer=setInterval(()=>{
    if(++attempts>80){clearInterval(timer);$('cue').textContent='Use the FX link if playback is unavailable.';return}
    if(player.getPlayerState()===1)align();
  },150);
}
function init(){
  player=new window.YT.Player('tour',{
    width:'100%',height:'100%',videoId:'6MVH0X107d0',
    playerVars:{start:stations[station][0],playsinline:1,rel:0,origin:location.origin},
    events:{
      onReady:()=>{ready=true;if(document.body.classList.contains('compare'))play()},
      onError:()=>{$('cue').textContent='Open the FX link for the reference.'}
    }
  });
}
export function reference(i){
  station=i;
  const [seconds,,label]=stations[i];
  $('cue').textContent=label;
  $('source').textContent='FX tour · '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')+' ↗';
  $('source').href='https://www.youtube.com/watch?v=6MVH0X107d0&t='+seconds+'s';
  if(!document.body.classList.contains('compare')){
    pending=false;clearInterval(timer);if(ready)player.pauseVideo();return;
  }
  if(location.protocol==='file:'){
    $('cue').textContent='Run node serve.mjs for embedded playback, or open the FX link.';return;
  }
  if(ready){play();return}
  if(!window.onYouTubeIframeAPIReady){
    window.onYouTubeIframeAPIReady=init;
    const script=document.createElement('script');script.src='https://www.youtube.com/iframe_api';
    script.onerror=()=>{$('cue').textContent='Open the FX link to view the reference.'};
    document.head.appendChild(script);
  }
}


