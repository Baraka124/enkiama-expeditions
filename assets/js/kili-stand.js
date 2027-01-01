/* What stands around you at a camp: which plants grow at that height, the stones, the tents. The ground and the horizon are measured. The rest is ours: modelled at its real size
   (scripts/kilimanjaro/plants.py) and lit here by the sun, the moon and the lamp of that hour. */
(function(){
  /* the order in the picture, and how many metres each square of it shows */
  var TREE=0,TALL=1,HEATHER=2,GROUNDSEL=3,ROSETTE=4,ROCK=5,TENT=6,GRASS=7,STONES=8,BOULDER=9,SILVER=10,POLE=11,OLD=12,FERN=13,MESS=14,LOBELIA=15,SHADOW=16,SIGN=17;
  var SIZE=[21,17.5,2.5,5.2,1.75,2.4,3.5,.95,2.9,2.3,1.35,4.3,11.5,2,5.2,2.05],FOOT=[2.2,2.4,2.1,1.1,1.1,2.0,3.0,.55,2.5,1.8,1.2,.8,2.6,1.3,4.0,.8];
  function rnd(s){return function(){s=s*16807%2147483647;return s/2147483647;};}
  var got=null;
  function load(base){return got||(got=Promise.all(['camp','camp-n'].map(function(n){return new Promise(function(ok,no){var i=new Image();i.onload=function(){ok(i);};i.onerror=function(){got=null;no(new Error(n));};i.decoding='async';i.src=base+'assets/kilimanjaro/'+n+'.webp';});})));}
  /* m: metres above the sea; look: the bearing kept open, in radians; foot(x,z) gives the ground */
  function around(o){
    var id=0,big=[],r=rnd(Math.round(Math.abs(o.x*7919+o.z*104729))%99991+7),L=[],m=o.m,E=o.E,few=o.few?.45:1,ph=[r()*6,r()*6,r()*6];
    /* things grow in company: thick here, bare there */
    function thick(x,z){return .5+.5*Math.sin(x*310+ph[0]+1.7*Math.sin(z*190+ph[1]))*Math.sin(z*270+ph[2]+1.3*Math.sin(x*150));}
    function one(k,x,z,s,tone,d,sink){id++;var f=SIZE[k]*s/1000,y=o.foot(x,z);L.push([x,y-f*(sink==null?.02:sink)*E,z,f,f,k,tone,r()>.5&&k!==MESS,d,id]);
      if(d<46){var e=.0008,cl=function(v){return Math.max(-.9,Math.min(.9,v));},w=FOOT[k]*s/1000;L.push([x,y+.00001*E*(1+d*.25),z,w,w*.8,SHADOW,cl((o.foot(x+e,z)-o.foot(x-e,z))/(2*e)),cl((o.foot(x,z+e)-o.foot(x,z-e))/(2*e)),d,id]);}}
    function put(k,n,a,b,s0,s1,open,herd){n=Math.round(n*few);for(var i=0,g=0;i<n&&g<n*5;g++){var d=a+(b-a)*Math.pow(r(),1.55),t=r()*6.2832,off=Math.abs(((t-o.look+9.4248)%6.2832)-3.1416);if(open&&off<open*(d<b*.6?1:.5))continue;var x=o.x+Math.sin(t)*d/1000,z=o.z-Math.cos(t)*d/1000;if(herd&&r()>thick(x,z)*1.5-.15)continue;var s=s0+(s1-s0)*r(),stone=k===ROCK||k===STONES||k===BOULDER;if(stone&&s>.28){if(d<26&&off<.44)continue;/* a big stone keeps its distance, from you and from the next one */var w=FOOT[k]*s/1000;if(big.some(function(q){return Math.hypot(q[0]-x,q[1]-z)<(q[2]+w)*.62;}))continue;big.push([x,z,w]);}i++;one(k,x,z,s,.82+r()*.36,d,stone?(s>.28?.06+.08*r():.04+.06*r()):null);}}
    if(m<3000){put(TREE,120,15,240,.75,1.15,.26);put(TALL,120,13,220,.8,1.2,.26);put(OLD,110,10,150,.75,1.15,.26);put(FERN,190,3.2,60,.5,1.05,0,true);put(HEATHER,60,6,70,.7,1.2,.18,true);put(GRASS,190,2.6,45,.7,1.2,0,true);put(STONES,26,5,60,.2,.45);}
    else if(m<3750){put(HEATHER,520,6,230,.45,1.25,.20,true);put(SILVER,220,3.4,120,.5,1.15,0,true);put(GRASS,420,2.4,90,.6,1.15,0,true);put(ROCK,90,2.2,26,.03,.16);put(ROCK,90,5,170,.18,.75);put(STONES,110,3.6,140,.2,.8);if(m>3450)put(ROSETTE,46,5,110,.5,1);if(m>3650)put(POLE,16,20,200,.7,1.1,.16);}
    else if(m<4350){var low=m<4120;put(GROUNDSEL,low?70:12,12,230,.72,1.15,.20,true);put(POLE,low?54:14,9,210,.55,1.1,.20,true);put(ROSETTE,low?70:26,4.5,130,.5,1.05,0,true);put(LOBELIA,low?34:10,7,130,.6,1.1,0,true);put(SILVER,low?300:120,3.2,170,.5,1.25,0,true);put(GRASS,210,2.6,80,.5,1,0,true);put(HEATHER,low?90:20,9,170,.3,.7,.16,true);put(ROCK,200,2.1,30,.03,.18);put(STONES,150,2.1,30,.04,.22);put(ROCK,170,5,230,.22,1.3,.10);put(BOULDER,60,9,230,.4,1.7,.16);put(STONES,260,3.2,190,.2,1.0);}
    else if(m<5200){put(ROCK,420,2.0,34,.03,.17);put(STONES,300,2.0,32,.04,.20);put(BOULDER,40,4,30,.06,.22);put(ROCK,260,4.4,300,.18,1.15,.08);put(BOULDER,90,8,300,.3,1.5,.14);put(STONES,420,3,240,.18,.95);put(GRASS,18,5,60,.35,.6);put(SILVER,16,6,70,.3,.6);}
    else{put(ROCK,60,3,240,.05,.6,.06);put(STONES,90,3,200,.05,.5);}
    /* the camp: small tents, and the big one where everybody eats */
    if(o.camp){[[.40,11.5],[-.46,13],[.68,16.5],[-.74,18],[.98,22],[-1.06,15],[-.30,31,1]].forEach(function(q,i){
      var t=o.look+q[0]+(r()-.5)*.08,d=q[1]+r()*1.5,x=o.x+Math.sin(t)*d/1000,z=o.z-Math.cos(t)*d/1000,clear=q[2]?.0052:.0037;
      var gone={};L.forEach(function(p){if(p[5]===SHADOW)return;var a=Math.hypot(p[0]-x,p[2]-z)<clear&&p[5]!==TENT&&p[5]!==MESS;var dx=p[0]-o.x,dz=p[2]-o.z,b=p[5]!==TENT&&p[5]!==MESS&&p[8]<d+(p[4]>.0014?9:0)&&Math.abs((((Math.atan2(dx,-dz)-t)+9.4248)%6.2832)-3.1416)<(q[2]?.10:.15)&&p[4]>.0006;if(a||b)gone[p[9]]=1;});L=L.filter(function(p){return !gone[p[9]];});
      one(q[2]?MESS:TENT,x,z,q[2]?1:.95+r()*.1,i===2||i===5?-1:.95+r()*.1,d,.004);});}
    if(o.sign){/* it stands on the most level spot beside the view */var here=o.foot(o.x,o.z)/E*1000,off=0,low=9;for(var a=o.sign[0];a<=o.sign[1];a+=.03)(o.sign[3]?[a]:[-a,a]).forEach(function(v){var h=Math.abs(o.foot(o.x+Math.sin(o.look+v)*o.sign[2]/1000,o.z-Math.cos(o.look+v)*o.sign[2]/1000)/E*1000-here-.12);if(h<low){low=h;off=v;}});var t=o.look+off,d=o.sign[2],x=o.x+Math.sin(t)*d/1000,z=o.z-Math.cos(t)*d/1000,gone={};L.forEach(function(p){if(p[5]!==SHADOW&&(Math.hypot(p[0]-x,p[2]-z)<.0021||(p[8]<d&&Math.abs((((Math.atan2(p[0]-o.x,-(p[2]-o.z))-t)+9.4248)%6.2832)-3.1416)<.26)))gone[p[9]]=1;});L=L.filter(function(p){return !gone[p[9]];});
      id++;L.push([x,o.foot(x,z)-.00006*E,z,.00275,.00275,SIGN,1,false,d,id],[x,o.foot(x,z)+.00002*E,z,.0017,.0012,SHADOW,(o.foot(x+.0008,z)-o.foot(x-.0008,z))/.0016,(o.foot(x,z+.0008)-o.foot(x,z-.0008))/.0016,d,id]);}
    return L.sort(function(a,b){return (b[5]===SHADOW)-(a[5]===SHADOW)||b[8]-a[8];});
  }
  /* the sign at Uhuru: our own planks, and three lines painted on them */
  function sign(base,lines){return new Promise(function(ok,no){var i=new Image();i.onerror=function(){no(new Error('sign'));};i.onload=function(){(document.fonts&&document.fonts.load?document.fonts.load('600 60px "Instrument Sans"').catch(function(){}):Promise.resolve()).then(function(){
    var c=document.createElement('canvas');c.width=c.height=1024;var g=c.getContext('2d');g.drawImage(i,0,0,1024,1024);g.globalCompositeOperation='source-atop';g.textAlign='center';g.textBaseline='middle';
    [[357,-.004],[493,.005],[632,-.003]].forEach(function(b,k){var s=String(lines[k]||''),z=k===1?88:82;do{z-=2;g.font='600 '+z+'px "Instrument Sans",sans-serif';}while(g.measureText(s).width>650&&z>26);g.save();g.translate(512,b[0]+3);g.rotate(b[1]);g.fillStyle='rgba(20,11,5,.75)';g.fillText(s,-2.5,-3);g.fillStyle='rgba(255,232,158,.97)';g.fillText(s,0,0);g.restore();});
    ok(c);});};i.src=base+'assets/kilimanjaro/sign.webp';});}
  window.EnkStand={load:load,around:around,sign:sign};
})();
