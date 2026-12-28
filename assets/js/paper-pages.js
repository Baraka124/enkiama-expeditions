/* Gazeti, inside: what each day of a journey is about. One picture, one headline and three sentences for each kind of day.
   Which one is printed follows from the plan (paper-plan.js); paper.js sets the page. */
(function(){
  'use strict';
  var T=window.EnkT||function(s){return s;};
  /* file, small copy, words under it, where to look */
  var PIC={
    road:['enkiama-guests-road.webp','album/enkiama-guests-road-s.webp',T('Five of our travellers, and a road with nothing on it.'),'50% 70%'],
    air:['living/kili-from-the-air.webp','living/kili-from-the-air.webp',T('Ask for a window seat.'),'50% 12%'],
    coffee:['living/materuni.webp','living/materuni-1000.webp',T('The waterfall at Materuni.'),'50% 45%'],
    springs:['living/kikuletwa.webp','living/kikuletwa-1000.webp',T('Kikuletwa, before anyone jumps.'),'50% 60%'],
    chala:['living/chala.webp','living/chala-1000.webp',T('Lake Chala, at the bottom of its crater.'),'50% 70%'],
    duluti:['living/duluti.webp','living/duluti-1000.webp',T('Lake Duluti, waiting for somebody to row.'),'50% 60%'],
    giraffes:['living/arusha-giraffe.webp','living/arusha-giraffe-1000.webp',T('You were noticed first.'),'50% 30%'],
    city:['album/kilombero-market.webp','album/kilombero-market-s.webp',T('The vegetable side of Kilombero market.'),'50% 60%'],
    meru:['places/arusha.webp','places/arusha-1100.webp',T('Mount Meru, above Arusha.'),'50% 40%'],
    forest:['album/kili-forest.webp','album/kili-forest-s.webp',T('The first day on Kilimanjaro.'),'50% 60%'],
    heath:['living/kili-heather-path.webp','living/kili-heather-path-1000.webp',T('A path through the heather.'),'50% 55%'],
    groundsels:['album/kili-groundsels.webp','album/kili-groundsels-s.webp',T('Giant groundsels, in the Barranco valley.'),'50% 60%'],
    porters:['album/porters-kibo.webp','album/porters-kibo-s.webp',T('Porters under Kibo. They left after you and will arrive before you.'),'50% 80%'],
    stars:['album/kili-stars.webp','album/kili-stars-s.webp',T('One lamp inside.'),'50% 62%'],
    summit:['living/kili-summit-dawn.webp','living/kili-summit-dawn-1000.webp',T('Just below Uhuru Peak, a little after sunrise.'),'70% 70%'],
    bag:['album/kili-forest-porter.webp','album/kili-forest-porter-s.webp',T('Look for the blue bag.'),'56% 75%'],
    kibo:['places/kilimanjaro.webp','places/kilimanjaro-1100.webp',T('The mountain, from below.'),'50% 45%'],
    baobab:['album/baobab-elephants.webp','album/baobab-elephants-s.webp',T('Elephants under baobabs.'),'50% 72%'],
    crater:['album/crater-wildebeest.webp','album/crater-wildebeest-s.webp',T('Wildebeest on the floor of the crater.'),'50% 60%'],
    rim:['album/crater-rim.webp','album/crater-rim-s.webp',T('The crater from the rim, before anyone has said a word.'),'50% 60%'],
    lioness:['album/lioness-plain.webp','album/lioness-plain-s.webp',T('She heard the car long before you saw her.'),'50% 50%'],
    lions:['album/two-lions.webp','album/two-lions-s.webp',T('Two lions, one road.'),'60% 45%'],
    tree:['album/lions-in-tree.webp','album/lions-in-tree-s.webp',T('They look comfortable.'),'50% 45%'],
    zebra:['album/zebra-line.webp','album/zebra-line-s.webp',T('Zebras stand close together. It makes it hard to say where one ends.'),'50% 50%'],
    mara:['album/mara-crossing.webp','album/mara-crossing-s.webp',T('Out of the Mara river, on the Tanzanian side.'),'60% 50%'],
    sunset:['album/acacia-sunset.webp','album/acacia-sunset-s.webp',T('And the other end of the same day.'),'50% 60%'],
    lengai:['album/lengai-arms.webp','album/lengai-arms-s.webp',T('Ol Doinyo Lengai, and no words for it.'),'50% 42%'],
    fire:['album/fire-meat.webp','album/fire-meat-s.webp',T('How the Maasai roast meat. Our group of July stayed for dinner.'),'50% 40%'],
    manyara:['places/manyara.webp','places/manyara-1100.webp',T('Lake Manyara.'),'50% 50%'],
    lane:['album/stonetown-lane.webp','album/stonetown-lane-s.webp',T('The hour when the sun reaches the bottom.'),'50% 45%'],
    cannons:['album/forodhani-guide.webp','album/forodhani-guide-s.webp',T('The old cannons at Forodhani. Everybody is listening except the cat.'),'60% 62%'],
    beach:['living/kendwa.webp','living/kendwa-1000.webp',T('Kendwa, on the north coast.'),'50% 60%'],
    jetty:['album/zanzibar-jetty.webp','album/zanzibar-jetty-s.webp',T('Zanzibar, the last five minutes of the day.'),'50% 66%'],
    boats:['album/zanzibar-gold.webp','album/zanzibar-gold-s.webp',T('The boats stay where they are, and so do you.'),'50% 72%'],
    cheetahs:['album/cheetahs.webp','album/cheetahs-s.webp',T('Two cheetahs, seen by our travellers.'),'50% 55%'],
    leopard:['album/leopard-tree.webp','album/leopard-tree-s.webp',T('A leopard, seen by our travellers.'),'50% 45%'],
    kopje:['album/kopje-lion.webp','album/kopje-lion-s.webp',T('The rock keeps the heat of the day.'),'50% 60%'],
    hippos:['album/hippo-pool.webp','album/hippo-pool-s.webp',T('A yawn, or a warning.'),'50% 55%'],
    rhinos:['album/crater-rhinos.webp','album/crater-rhinos-s.webp',T('Two black rhinos, on the floor of the crater.'),'60% 78%'],
    cafe:['album/cafe-books.webp','album/cafe-books-s.webp',T('More books than anyone could read.'),'45% 55%'],
    door:['places/stonetown.webp','places/stonetown-1100.webp',T('Brass, polished by hands.'),'50% 45%'],
    dhow:['living/nungwi-boatyard.webp','living/nungwi-boatyard-700.webp',T('The boatyard at Nungwi.'),'50% 55%'],
    car:['enkiama-car.webp','album/enkiama-car-s.webp',T('Our car.'),'50% 62%']
  };
  /* picture, headline, first sentence, the rest */
  var DAY={
    am:['air',T('You have landed.'),T('Early enough for breakfast. Nobody is asked to do anything clever before lunch.'),T('Somebody from Enkiama is waiting at Kilimanjaro airport. On a clear morning the mountain is there too, much higher up than you are looking.')],
    pm:['air',T('You have landed, in the dark.'),T('Dinner was kept warm. Nobody mentions the plan until morning.'),T('The mountain is out there somewhere. Until sunrise you will have to take our word for it.')],
    prep:['kibo',T('Boots, bags, guides.'),T('Everything is checked twice. The second time by somebody who knows what gets forgotten.'),T('Moshi lies at 900 metres. Tomorrow night you sleep three times as high.')],
    coffee:['coffee',T('Coffee, from the tree to the cup.'),T('A family grows it, roasts it and pounds it, and you drink it there.'),T('Then a path between banana plants to the waterfall at Materuni. The water is as cold as it looks.')],
    springs:['springs',T('Warm water, under fig trees.'),T('Kikuletwa is clear and blue, and there is a rope.'),T('You say that you will only watch. Nobody has ever only watched.')],
    chala:['chala',T('A lake inside a crater.'),T('You see it from above first, and then you decide whether to walk down.'),T('Lake Chala lies on the border with Kenya. The far bank is another country.')],
    duluti:['duluti',T('A small lake, and a forest around it.'),T('An easy walk close to Arusha, or a canoe, or first one and then the other.'),T('It is a good place to find out that you had been in a hurry.')],
    giraffes:['giraffes',T('First giraffes.'),T('Arusha National Park, an hour from your bed.'),T('They look at you for exactly as long as you look at them.')],
    city:['city',T('Arusha, by way of its market.'),T('Somebody goes with you who knows the sellers by name.'),T('You did not come to Tanzania for avocados. You will talk about the avocados.')],
    free1:['kibo',T('The mountain came out.'),T('Usually before seven. Then the cloud closes, and there is more coffee.'),T('Somewhere up there, woollen hats and a great deal of patience.')],
    free2:['duluti',T('Nothing planned, on purpose.'),T('A book, some shade, and a lunch that does not end.'),T('Days like this one are why the others work.')],
    free3:['meru',T('A message from above.'),T('Some evenings there is signal on the mountain, and a photograph comes down.'),T('They are walking slowly. That is good news.')],
    arusha:['meru',T('The last early night.'),T('Arusha tonight. Tomorrow the road goes west.'),T('Bags are made smaller here. Whatever you do not need waits for you.')],
    k0:['forest',T('Into the forest.'),T('The first day on Kilimanjaro is trees, and water you can hear all the way.'),T('You walk more slowly than you ever have. The guide would like it slower.')],
    k1:['heath',T('Above the trees.'),T('Heather first, then open moor. By evening the cloud is below you.'),T('For the first time you can see where you are going.')],
    k2:['groundsels',T('Up for lunch, down to sleep.'),T('You climb to 4,630 metres, eat, and come down again to Barranco.'),T('It looks like a mistake. It is how the body learns the height.')],
    k3:['porters',T('Hands on the rock.'),T('The Barranco wall, before the sun reaches it.'),T('From below it looks impossible. The porters pass you with a table.')],
    k4:['stars',T('Dinner at five, bed at six.'),T('Barafu means ice. Boots by the door, and hardly anybody sleeps.'),T('You leave before midnight, with a light on your forehead and somebody’s boots to follow.')],
    k5:['summit',T('The top of Africa, at sunrise.'),T('5,895 metres. Nobody says anything for a while.'),T('Then down, all day, until there are trees again and more air than you know what to do with.')],
    meet:['bag',T('Boots off.'),T('Down through the last of the forest and out at the gate, where the crew sings.'),T('Tonight there is a hot shower, a chair with a back, and everyone at the same table.')],
    tarangire:['baobab',T('Elephants, under old trees.'),T('Tarangire is one river and everything that needs it.'),T('The baobabs keep water inside them. The elephants have always known.')],
    crater:['crater',T('Down into the crater.'),T('Six hundred metres down, at first light, with a blanket.'),T('The animals live there all year, so it is always a good morning.')],
    slow:['rim',T('A slow day, high up.'),T('Red earth, small farms, and a walk before lunch.'),T('Karatu is cool in the evening. Somebody lights a fire.')],
    slow2:['rhinos',T('Down again, for what you missed.'),T('The same crater, another morning, and a different one.'),T('Some people come down three times for a rhinoceros. It is usually a grey dot. Not always.')],
    slow3:['manyara',T('The lake under the wall.'),T('Lake Manyara, for half a day. Half a day is enough.'),T('Forest first, then water, then the wall of the Rift above you both.')],
    dawn:['crater',T('The crater at dawn, the plains by evening.'),T('Down into Ngorongoro at first light, then west, until the land goes flat.'),T('It is a long day. It is also two of the best places on earth before dinner.')],
    plains:['lioness',T('The land goes flat, and stays flat.'),T('Serengeti comes from a Maasai word for a wide open place.'),T('You see the first cat within the hour, or tomorrow. Nobody can promise which.')],
    mara:['mara',T('The Mara river.'),T('The herds cross when they decide to.'),T('You may wait four hours and see them turn round. You may arrive as the first one jumps.')],
    west:['zebra',T('The river that comes first.'),T('The Grumeti, in the west, where the herds stop to think.'),T('Fewer cars come this way. The crocodiles do not mind waiting.')],
    cat1:['lions',T('Two lions had the right of way.'),T('You turn off the engine, and nobody whispers.'),T('Out before sunrise, back when it gets hot, and out again at four.')],
    cat2:['tree',T('Lions, in a tree.'),T('Nobody is quite sure why they do it.'),T('You would have driven past. Your guide did not.')],
    cat3:['sunset',T('Nothing happened, beautifully.'),T('A morning of grass, birds and one warthog with somewhere to be.'),T('In the evening the sun went down behind a tree, as in the photographs.')],
    cat4:['cheetahs',T('Cheetahs. Yes, two.'),T('They sat down in the open and looked at everything except you.'),T('Our travellers saw these. We cannot arrange it, and we would not if we could.')],
    cat5:['leopard',T('Look up.'),T('A leopard in a tree takes most people a minute to find.'),T('Then you cannot see anything else.')],
    cat6:['kopje',T('Somebody was already on the rock.'),T('The kopjes are old stone islands in the grass.'),T('They stay warm after dark, and the lions know.')],
    cat7:['hippos',T('A yawn, or a warning.'),T('We do not go closer to find out.'),T('You smell the pool before you see it. You will tell people about that, too.')],
    natron:['lengai',T('The hottest bed of the journey.'),T('Out through Loliondo and down to a lake of soda.'),T('Ol Doinyo Lengai stands at the end of it. The Maasai call it the mountain of God, and it is still a working volcano.')],
    valley:['fire',T('One evening, one fire.'),T('In the Maasai valley, among people who live here.'),T('You arrive by introduction, and nothing is staged for you.')],
    escarp:['manyara',T('The lake, from above.'),T('A light day, on purpose.'),T('Lake Manyara lies below the wall of the Rift. Nobody has to be anywhere.')],
    town0:['lane',T('From dust to salt.'),T('A small plane over the water, and then lanes too narrow for a car.'),T('You get lost in Stone Town before dinner. That is the way to see it.')],
    town1:['cannons',T('Somebody explains the cannons.'),T('A morning in the old town, in the shade where there is any.'),T('Then the market by the sea wall, where dinner is cooked under lamps.')],
    town2:['cafe',T('A coffee that lasted all morning.'),T('Out of the sun, under more books than anyone could read.'),T('Nobody looked at the time. Somebody drew the door across the street.')],
    town3:['door',T('One door, and then another door.'),T('Carved, studded, and each one says who lived behind it.'),T('After the tenth you begin to have favourites.')],
    sea0:['beach',T('The sea, and no plan.'),T('Sand, warm water, and shoes left at the door.'),T('Somebody asks what day it is. Nobody is sure.')],
    sea1:['jetty',T('The last five minutes of the day.'),T('Everyone stops talking at about the same time.'),T('The tide goes out a long way here. So does the afternoon.')],
    sea2:['boats',T('Still no plan.'),T('It is going very well.'),T('The boats have not moved, and neither have you.')],
    sea3:['dhow',T('Somebody is building a boat.'),T('At Nungwi they still do it by hand, on the sand.'),T('It takes months. You watch for ten minutes and feel that you helped.')],
    last:['sunset',T('Red dust in the suitcase.'),T('Arusha again. A long shower and a last dinner.'),T('It does not come out in the first wash. We are told that people stop trying.')],
    home:['car',T('You fly home.'),T('The paper stops here. The rest is told at other people’s tables.'),'']
  };
  var OUTING=window.EnkiamaPlan.TRIP;
  /* the days of one stop, in order: outings first, then what the place is for */
  function kind(s,k,v,p){
    if(s.id==='mountain')return 'k'+Math.min(k,5);
    if(s.id==='moshi'||(s.id==='arusha'&&!s.meet)){
      var t=s.trips||[],land=s.land&&k===0;
      if(s.who==='up'||(s.id==='moshi'&&!t.length&&!p.rest))return land?v.arr:'prep';
      if(land)return v.arr;
      var free=s.n-(s.land?1:0),i=k-(s.land?1:0),same=s.land&&v.arr==='am'&&t.length>free&&OUTING[t[0]][1]?1:0;t=t.slice(same);
      /* a long wait below: spread the outings, with quiet days between them */
      var gap=t.length?Math.max(1,Math.floor(free/t.length)):1;
      if(i%gap===0&&t[i/gap])return t[i/gap];
      return s.id==='arusha'&&free<=1?'arusha':p.up?['free1','free2','free3'][Math.max(0,i-Math.min(t.length,Math.floor(i/gap)+1))%3]:s.id==='arusha'?'arusha':'free2';
    }
    if(s.meet)return 'meet';
    if(s.id==='karatu')return ['tarangire','crater'][k]||['slow','slow2','slow3'][(k-2)%3];
    if(s.id==='mto')return 'tarangire';
    var CAT=['cat1','cat2','cat3','cat4','cat5','cat6','cat7'],Z=CAT.length;
    if(s.id==='central')return k===0?(s.dawn?'dawn':'plains'):CAT[(k-1)%Z];
    if(s.id==='south')return k===0?'dawn':k===1?'plains':CAT[(k-2)%Z];
    if(s.id==='north')return k===0?'mara':CAT[(k-1)%Z];
    if(s.id==='west')return k===0?'west':CAT[(k-1)%Z];
    if(s.id==='natron')return 'natron';if(s.id==='selela')return 'valley';if(s.id==='escarp')return 'escarp';
    if(s.id==='town')return ['town0','town1','town2','town3'][k%4];if(s.id==='coast')return ['sea0','sea1','sea2','sea3'][k%4];
    return 'last';
  }
  function story(s,d,v,p){
    var key=kind(s,d-s.at,v,p),c=DAY[key],more=[];
    /* the outing that fits the day you land */
    if((key==='am')&&s.trips&&s.trips.length>s.n-1&&s.who!=='up'&&OUTING[s.trips[0]][1])return {s:s,k:d-s.at,key:key,pic:DAY[s.trips[0]][0],head:c[1],deck:c[2],text:DAY[s.trips[0]][2]+' '+DAY[s.trips[0]][3],more:more};
    if(key==='am'&&(s.who==='up'||(p.up&&!p.rest&&s.id==='moshi')))more.push(T('Then boots, bags and guides, checked twice.'));
    if(s.late&&d===s.at)more.push(T('The others land today.'));
    if(s.cake&&d===s.at+s.n-1)more.push(T('There is a cake. Say nothing.'));
    if(s.early&&d===s.at+s.n-1)more.push(T('One of you goes home from here, with company to the airport.'));
    return {s:s,k:d-s.at,key:key,pic:c[0],head:c[1],deck:c[2],text:c[3],more:more};
  }
  /* day d of the journey: the first story, and the second one when the party is in two places */
  function page(v,p,d){
    if(d>=p.total)return {home:1,pic:DAY.home[0],head:DAY.home[1],deck:DAY.home[2],text:'',more:[]};
    function on(up){return p.stops.filter(function(s){return (!s.who||(s.who==='up')===up)&&d>=s.at&&d<s.at+s.n;})[0];}
    var a=p.up?on(true):null,b=p.rest?on(false):null;
    if(b&&p.up&&p.late&&d<p.stops.filter(function(s){return s.late;})[0].at)b=null;
    var one=story(a||b,d,v,p);
    if(a&&b&&a!==b){var two=story(b,d,v,p);if(two.key!==one.key)one.other=two;}
    return one;
  }
  window.EnkiamaPages={PIC:PIC,page:page};
})();
