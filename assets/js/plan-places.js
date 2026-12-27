/* Places a plan can stop at: where they are, their photographs, and first words for a draft, in both languages.
   [title, words] for the day you arrive, then for a day you stay. The desk edits every word before anything is sent. */
/* The days a plan spends on Kilimanjaro: the first run of days there that carries a route. */
window.EnkiamaClimb=function(days){
  days=Array.isArray(days)?days:[];
  for(var i=0;i<days.length;i++)if(days[i].place==='kilimanjaro'&&!days[i].home){for(var j=i;j<days.length&&days[j].place==='kilimanjaro'&&!days[j].home;)j++;var r='';for(var k=i;k<j&&!r;k++)r=days[k].route||'';return {from:i,n:j-i,route:r};}
  return null;
};
/* the last bed before the summit */
window.EnkiamaHighBed=function(route){var h=0;route.nights.forEach(function(n,i){if(n[1]>=route.nights[h][1]&&n[1]>4400)h=i;});return h;};
window.EnkiamaPlaces={
  arusha:{en:'Arusha',es:'Arusha',lon:36.683,lat:-3.387,img:['kilombero-market','duluti-canoe','arusha-fruit'],
    d:{en:[['You land.','Someone is waiting with your name. Dinner, and sleep. The rest can wait until tomorrow.'],['A day in Arusha.','The market in the morning, and an easy afternoon. A good day to be a little late for everything.']],
       es:[['Aterrizáis.','Alguien os espera con vuestro nombre. Cena, y a dormir. Lo demás puede esperar a mañana.'],['Un día en Arusha.','El mercado por la mañana y una tarde tranquila. Buen día para llegar un poco tarde a todo.']]}},
  moshi:{en:'Moshi',es:'Moshi',lon:37.34,lat:-3.34,img:['kibo-cloud','kili-forest'],
    d:{en:[['Under the mountain.','Coffee country, below Kilimanjaro. If the clouds move, you see all of it.'],['Coffee and a waterfall.','You pick, roast, pound and drink coffee with the family who grows it, and walk to the waterfall at Materuni.']],
       es:[['Al pie de la montaña.','Tierra de café, bajo el Kilimanjaro. Si se apartan las nubes, se ve entero.'],['Café y una cascada.','Recogéis, tostáis, moléis y bebéis café con la familia que lo cultiva, y camináis hasta la cascada de Materuni.']]}},
  kilimanjaro:{en:'Kilimanjaro',es:'Kilimanjaro',lon:37.355,lat:-3.07,img:['kili-groundsels','porters-kibo','kili-camp-tent','kili-stars'],
    d:{en:[['The gate, and the forest.','Papers at the gate, then you walk. Slowly. You will hear that word many times.'],['Higher, and slower.','You walk in the morning and rest in the afternoon. The body does the real work while you drink tea.']],
       es:[['La puerta y el bosque.','Papeles en la puerta, y a caminar. Despacio. Vais a oír esa palabra muchas veces.'],['Más arriba, más despacio.','Camináis por la mañana y descansáis por la tarde. El cuerpo hace el trabajo de verdad mientras tomáis té.']]}},
  tarangire:{en:'Tarangire',es:'Tarangire',lon:36,lat:-3.95,img:['baobab-elephants','elephant-cloud','river-elephants'],
    d:{en:[['Elephants and baobabs.','You reach the park with time for a first drive. The trees are very old and the elephants are very calm.'],['A whole day on the river.','Out early, back when you are hungry. In the dry months everything comes to the water.']],
       es:[['Elefantes y baobabs.','Llegáis con tiempo para una primera salida. Los árboles son muy viejos y los elefantes, muy tranquilos.'],['Un día entero en el río.','Salís temprano y volvéis cuando haya hambre. En los meses secos todo viene al agua.']]}},
  manyara:{en:'Lake Manyara',es:'Lago Manyara',lon:35.83,lat:-3.6,img:['hippo-pool','lions-in-tree'],
    d:{en:[['A forest and a lake.','A short, green stop under the wall of the Rift. Baboons, hippos and a great many birds.'],['Slowly around the lake.','Another morning by the water, and a free afternoon.']],
       es:[['Un bosque y un lago.','Una parada corta y verde bajo la pared del Rift. Babuinos, hipopótamos y muchísimas aves.'],['Despacio alrededor del lago.','Otra mañana junto al agua, y la tarde libre.']]}},
  'mto-wa-mbu':{en:'Mto wa Mbu',es:'Mto wa Mbu',lon:35.86,lat:-3.37,img:['crater-red-road','hill-shadow'],
    d:{en:[['A town of many peoples.','You walk through the town and its gardens with someone who lives there. Lunch is where he says.'],['A day without a car.','On foot or by bicycle, between rice fields and banana trees.']],
       es:[['Un pueblo de muchos pueblos.','Paseáis por el pueblo y sus huertos con alguien que vive allí. Se come donde él diga.'],['Un día sin coche.','A pie o en bicicleta, entre arrozales y plataneras.']]}},
  selela:{en:'Selela',es:'Selela',lon:35.944,lat:-3.205,img:['hill-shadow','dusk-road'],
    d:{en:[['An evening in Selela.','We leave the tarmac for a village under the wall of the Rift, as guests.'],['A morning in Selela.','You walk with the people who live here, and eat with them.']],
       es:[['Una tarde en Selela.','Dejamos el asfalto y llegamos, como invitados, a un pueblo bajo la pared del Rift.'],['Una mañana en Selela.','Paseáis con la gente que vive aquí, y coméis con ellos.']]}},
  ngorongoro:{en:'Ngorongoro',es:'Ngorongoro',lon:35.58,lat:-3.2,img:['crater-rim','crater-wildebeest','crater-mist'],
    d:{en:[['The edge of the crater.','You arrive at the rim in the afternoon and look down. It is cold up here. That is what the jacket is for.'],['Down into the crater.','You go down at first light. Lions, buffalo, zebra, and lunch by the water.']],
       es:[['El borde del cráter.','Llegáis al borde por la tarde y miráis abajo. Aquí arriba hace frío. Para eso era la chaqueta.'],['Abajo, en el cráter.','Bajáis con la primera luz. Leones, búfalos, cebras, y comida junto al agua.']]}},
  'great-rift':{en:'Lake Natron',es:'Lago Natron',lon:36,lat:-2.42,img:['lengai-lake','flamingo-shore','natron-morning'],
    d:{en:[['The road to Natron.','A long, dry and beautiful road, with a volcano at the end of it.'],['The lake and the waterfall.','To the flamingos early, before the heat. Then up a gorge, through the river, to a waterfall.']],
       es:[['La carretera a Natron.','Un camino largo, seco y precioso, con un volcán al final.'],['El lago y la cascada.','A ver los flamencos temprano, antes del calor. Luego, garganta arriba por el río, hasta una cascada.']]}},
  serengeti:{en:'Serengeti',es:'Serengeti',lon:34.83,lat:-2.33,img:['kopje-green','two-lions','zebra-line','leopard-tree'],
    d:{en:[['The plain.','You drive in with the windows down. From here the days have no timetable.'],['Out before the sun.','You leave in the dark with coffee, and come back when the light gets hard. Then again in the afternoon.']],
       es:[['La llanura.','Entráis con las ventanillas bajadas. A partir de aquí los días no tienen horario.'],['Antes que el sol.','Salís de noche con café y volvéis cuando la luz se pone dura. Y otra vez por la tarde.']]}},
  'serengeti-north':{en:'The northern Serengeti',es:'Norte del Serengeti',lon:34.95,lat:-1.62,img:['mara-crossing','wildebeest-climb','kopje-lion'],
    d:{en:[['North, to the river.','A long day across the plains, stopping whenever something is worth it, until the Mara River.'],['A day by the river.','We wait near the water. If the herds cross, you will see it. If they do not, there is plenty else.']],
       es:[['Al norte, hasta el río.','Un día largo por la llanura, parando siempre que merezca la pena, hasta el río Mara.'],['Un día junto al río.','Esperamos cerca del agua. Si las manadas cruzan, lo veréis. Si no, hay mucho más que ver.']]}},
  ruaha:{en:'Ruaha',es:'Ruaha',lon:34.9,lat:-7.7,img:['lion-family','river-evening'],
    d:{en:[['The south.','A small plane, a red airstrip, and hardly another car.'],['A day on the Great Ruaha.','Along the river in the morning. On foot in the afternoon, if you would like that.']],
       es:[['El sur.','Una avioneta, una pista roja y apenas otro coche.'],['Un día en el Gran Ruaha.','Por la mañana, a lo largo del río. Por la tarde, a pie, si os apetece.']]}},
  nyerere:{en:'Nyerere',es:'Nyerere',lon:38.1,lat:-7.75,img:['rufiji-elephants','river-hippos','hippo-palms'],
    d:{en:[['To the river.','You arrive, leave your bags and go straight out on the water.'],['By boat, and on foot.','The river in the morning, hippos included. A walk with a ranger, or a drive, when it cools.']],
       es:[['Hacia el río.','Llegáis, dejáis las maletas y salís directamente al agua.'],['En barca y a pie.','El río por la mañana, con sus hipopótamos. Un paseo con guarda, o una salida en coche, cuando refresca.']]}},
  mahale:{en:'Mahale',es:'Mahale',lon:29.85,lat:-6.2,img:['mahale-shore','chimpanzee-green','tanganyika-boat'],
    d:{en:[['A plane, then a boat.','No road comes here. The last part is on Lake Tanganyika.'],['Up to the chimpanzees.','You walk up through the forest until you find them. It can take twenty minutes or most of the morning.']],
       es:[['Un avión y luego una barca.','Aquí no llega ninguna carretera. El último tramo es por el lago Tanganica.'],['Arriba, con los chimpancés.','Subís por el bosque hasta encontrarlos. Pueden ser veinte minutos o casi toda la mañana.']]}},
  stonetown:{en:'Stone Town',es:'Stone Town',lon:39.19,lat:-6.17,img:['stonetown-lane','stonetown-door','forodhani-cook'],
    d:{en:[['An old town by the sea.','You walk with no particular aim. At dusk, dinner at the stalls in Forodhani.'],['Doors, spices and stories.','The market early, and the old town with someone who can tell you what a door means.']],
       es:[['Una ciudad vieja junto al mar.','Paseáis sin rumbo. Al anochecer, cena en los puestos de Forodhani.'],['Puertas, especias e historias.','El mercado temprano, y la ciudad vieja con alguien que sabe lo que cuenta una puerta.']]}},
  zanzibar:{en:'Zanzibar',es:'Zanzíbar',lon:39.33,lat:-5.95,img:['zanzibar-gold','sandbank','low-tide'],
    d:{en:[['The sea.','Shoes off. Nothing else is planned.'],['Nothing at all.','A swim, a book, a boat at sunset if you feel like it.']],
       es:[['El mar.','Fuera los zapatos. No hay nada más previsto.'],['Nada de nada.','Un baño, un libro, una barca al atardecer si os apetece.']]}},
  nungwi:{en:'Nungwi',es:'Nungwi',lon:39.296,lat:-5.727,img:['low-tide','zanzibar-gold','sandbank'],
    d:{en:[['North, to the beach.','A fishing village at the top of the island, and a very long beach.'],['The men who build boats.','They still build dhows by hand here. Then lunch, the sea, and a dhow at sunset.']],
       es:[['Al norte, a la playa.','Un pueblo de pescadores en la punta de la isla, y una playa muy larga.'],['Los que construyen barcos.','Aquí todavía se hacen los dhows a mano. Luego comida, mar, y un dhow al atardecer.']]}},
  home:{en:'Home',es:'A casa',lon:37.07,lat:-3.42,img:[],
    d:{en:[['You fly home.','We take you to the airport. You will be finding dust in your bag for months.']],es:[['Volvéis a casa.','Os llevamos al aeropuerto. Encontraréis polvo en la maleta durante meses.']]}}
};
