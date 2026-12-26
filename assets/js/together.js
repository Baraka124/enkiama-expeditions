/* The table: one plate for Baraka, one for each of you */
(function(){
  'use strict';
  var T=window.EnkT||function(s,v){return v?s.replace(/\{(\w+)\}/g,function(_,k){return v[k];}):s;};
  var root=document.querySelector('.tb');if(!root)return;
  var range=root.querySelector('input'),say=root.querySelector('.tb-say'),box=root.querySelector('.tb-facts'),pic=root.querySelector('.tb-pic');
  var SAY=[T('Only you, and Baraka. You choose everything. You also have to do half of the talking.'),
    T('Two people, one car, one opinion. Sometimes two opinions.'),
    T('Three is easy. Somebody always sides with somebody.'),
    T('Four fit at any table and in any car, and there is still room for the bags.'),
    T('Five is the size we like best. One car, one table, one conversation.'),
    T('Six fill the car, and everyone still has a window. Choose people who share their snacks.'),
    T('With seven we take two cars. You can change seats every morning, and you will.'),
    T('Eight in two cars. One car stops for birds and the other one does not.'),
    T('Nine. Somebody is always missing before breakfast. We count twice.'),
    T('Ten, and a long table. If there are more of you, we plan it as a group of your own.')];
  var S=118,x0=150,H=430,ns='http://www.w3.org/2000/svg';
  function plate(x,y,top,i){                                                 /* chair, plate, cup, fork and knife */
    var d=top?-1:1,cy=y,ch=y+d*92,c=['#a8482a','#2f5a4a','#b98a3a','#6a3d2c','#40626f'][i%5];
    return '<g class="seat" style="--from:'+d*46+'px" data-i="'+i+'"><rect x="'+(x-34)+'" y="'+(ch-(top?20:14))+'" width="68" height="34" rx="9" fill="'+c+'"/><path d="M'+(x-24)+' '+(ch-(top?20:14)+17)+'H'+(x+24)+'" stroke="rgba(251,243,226,.28)" stroke-width="2"/>'+
      '<ellipse cx="'+(x+3)+'" cy="'+(cy+5)+'" rx="37" ry="37" fill="rgba(30,16,6,.34)"/><circle cx="'+x+'" cy="'+cy+'" r="36" fill="url(#tbP)"/><circle cx="'+x+'" cy="'+cy+'" r="35" fill="none" stroke="#2c4f7a" stroke-width="2.4"/><circle cx="'+x+'" cy="'+cy+'" r="24" fill="none" stroke="rgba(60,60,50,.18)" stroke-width="1.5"/>'+
      '<path d="M'+(x-47)+' '+(cy-17)+'v34m-3.5-34v10m7-10v10M'+(x+47)+' '+(cy-17)+'v34" stroke="#e9e4d6" stroke-width="2.6" stroke-linecap="round" fill="none"/>'+
      '<circle cx="'+(x+36)+'" cy="'+(cy-d*46)+'" r="11.5" fill="#f6f1e4" stroke="#2c4f7a" stroke-width="2"/><circle cx="'+(x+36)+'" cy="'+(cy-d*46)+'" r="8.6" fill="#8a4a1e"/></g>';
  }
  function draw(){
    var g='',i,pl='';
    for(i=0;i<10;i++){var col=Math.floor(i/2),top=i%2===0;g+=plate(x0+S*.75+col*S,top?158:H-158,top,i);}
    for(i=0;i<5;i++)pl+='<path d="M0 '+(74+i*56.4)+'H900" stroke="rgba(40,20,8,.42)" stroke-width="2"/>';
    for(i=0;i<46;i++){var y=78+((i*61)%270),x=(i*197)%820;pl+='<path d="M'+x+' '+y+'q'+(40+(i*13)%60)+' '+(i%3-1)*3+' '+(90+(i*29)%120)+' 0" stroke="rgba(52,26,10,.2)" stroke-width="1.4" fill="none"/>';}
    pic.innerHTML='<svg viewBox="0 0 900 '+H+'"><defs><linearGradient id="tbW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9c6b3e"/><stop offset=".5" stop-color="#8a5a32"/><stop offset="1" stop-color="#734626"/></linearGradient><radialGradient id="tbP" cx=".42" cy=".36" r=".75"><stop offset="0" stop-color="#fffdf6"/><stop offset=".72" stop-color="#ece6d6"/><stop offset="1" stop-color="#cfc7b4"/></radialGradient><clipPath id="tbC"><rect class="wood" x="'+(x0-54)+'" y="74" width="700" height="282" rx="10"/></clipPath></defs>'+
      '<g class="all"><rect class="wood" x="'+(x0-48)+'" y="86" width="700" height="282" rx="12" fill="rgba(0,0,0,.34)"/><g clip-path="url(#tbC)"><rect x="0" y="74" width="900" height="282" fill="url(#tbW)"/>'+pl+'<rect x="0" y="196" width="900" height="38" fill="#a8482a"/><path d="M0 203H900M0 227H900" stroke="#e6cf9f" stroke-width="2.4" stroke-dasharray="14 8"/><path d="M0 215H900" stroke="#17150f" stroke-width="5" stroke-dasharray="4 18"/></g>'+
      '<g transform="rotate(-90 '+(x0-6)+' 215)">'+plate(x0-6,215,true,2).replace('class="seat"','class="seat host"').replace(/cy="169"|cy="261"/g,'cy="261"')+'</g>'+g+'</g></svg>';
  }
  function set(){
    var n=+range.value,cols=Math.ceil(n/2),w=S*.75+cols*S+34;say.textContent=SAY[n-1];
    [].forEach.call(pic.querySelectorAll('.seat:not(.host)'),function(e){e.classList.toggle('off',+e.dataset.i>=n);});
    [].forEach.call(pic.querySelectorAll('.wood'),function(r){r.style.width=w+'px';r.setAttribute('width',w);});
    pic.querySelector('.all').style.transform='translateX('+(450-(x0-54-46+w/2+23))+'px)';
    box.textContent='';[[T('Cars'),n>6?'2':'1'],[T('Plates, with his'),String(n+1)]].forEach(function(f){var d=document.createElement('div'),a=document.createElement('dt'),b=document.createElement('dd');a.textContent=f[0];b.textContent=f[1];d.append(a,b);box.append(d);});
    range.style.setProperty('--p',(n-1)/9*100+'%');range.setAttribute('aria-valuetext',n+'. '+SAY[n-1]);
  }
  draw();pic.querySelector('.all').style.transition=matchMedia('(prefers-reduced-motion:reduce)').matches?'none':'transform .6s cubic-bezier(.2,.9,.3,1)';range.addEventListener('input',set);set();
})();
