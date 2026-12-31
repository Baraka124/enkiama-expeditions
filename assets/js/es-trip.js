/* The Spanish of "Draw your own": loaded only on es/compose.html and es/your-journey.html, after es.js.
   tests/trip-engine.spec.cjs asks for every possible letter and fails if one word of English is left. */
(function(){
  'use strict';
  var W={
    /* can it be done */
    'the Serengeti':'el Serengeti',
    'no':'ninguna',
    'one':'una',
    '{a} to {b}, a full day, or a short flight':'De {a} a {b}, un día entero, o un vuelo corto',
    '{a} to {b}, about {h}':'De {a} a {b}, unas {h}',
    'Mahale':'Mahale',
    'Nyerere':'Nyerere',
    '{p} is another journey. It is far to the west, by small plane and boat, and it needs {n} nights to be worth it. We would build a journey around it, not add it to this one.':'{p} es otro viaje. Está muy al oeste, se llega en avioneta y en barco, y pide {n} noches para que merezca la pena. Haríamos un viaje alrededor de él, no lo añadiríamos a este.',
    '{p} is another journey. It belongs to the south, and this one is in the north: the flights and at least {n} nights would come out of the days you have. We would choose one or the other.':'{p} es otro viaje. Está en el sur, y este va por el norte: los vuelos y al menos {n} noches saldrían de los días que tenéis. Elegiríamos uno u otro.',
    'Not in {M}. The road to Lake Natron can close in the long rains, so we would leave it for a drier month.':'En {M}, no. La carretera al lago Natron puede cerrarse con las lluvias largas, así que lo dejaríamos para un mes más seco.',
    'Only by hurrying. It would need one more night, or one place fewer.':'Solo con prisas. Haría falta una noche más, o un lugar menos.',
    'Only by hurrying. It would need {n} more nights, or one place fewer.':'Solo con prisas. Harían falta {n} noches más, o un lugar menos.',
    'There are nights for it, but you would pack almost every morning. We would take another place out.':'Hay noches para ello, pero haríais la maleta casi cada mañana. Quitaríamos otro lugar.',
    'We would take one night from {p}.':'Le quitaríamos una noche a {p}.',
    'We would take {n} nights from {p}.':'Le quitaríamos {n} noches a {p}.',
    'We would take a night here and there from the longer stays.':'Quitaríamos alguna noche a las estancias más largas.',
    'It fits, at the end, after a flight.':'Cabe, al final, después de un vuelo.',
    'It fits, at the beginning.':'Cabe, al principio.',
    'It fits, and it is on the way.':'Cabe, y queda de camino.',
    'By road to an airstrip in the morning, and then by light aircraft.':'Por carretera hasta una pista por la mañana, y después en avioneta.',
    'Yes. It stays in the north, and ends with one flight to the sea.':'Sí. Se queda en el norte y acaba con un vuelo al mar.',
    'Yes. It stays in the north, so the days go to the places and not to the driving.':'Sí. Se queda en el norte, así que los días son para los lugares y no para la carretera.',
    'Beds':'Camas',
    '{b} in {n} nights':'{b} en {n} noches',
    'Longest day on the road':'El día más largo de carretera',
    'None. You fly.':'Ninguno. Voláis.',
    'Flights inside Tanzania':'Vuelos dentro de Tanzania',
    'We will talk about it: it is in your letter now.':'Lo hablaremos: ya está en vuestra carta.',
    'Touch a place and we tell you whether it fits.':'Tocad un lugar y os decimos si cabe.',
    'Five travellers did something very close to this in July 2026.':'Cinco viajeros hicieron algo muy parecido en julio de 2026.',
    'Two travellers did something very close to this in October 2025.':'Dos viajeros hicieron algo muy parecido en octubre de 2025.',
    'Three travellers did something very close to this, in October.':'Tres viajeros hicieron algo muy parecido, en octubre.',
    'Read their journey':'Leed su viaje',
    'And':'Y',
    'You also asked about {p}':'También habéis preguntado por {p}',
    'January':'enero','February':'febrero','March':'marzo','April':'abril','May':'mayo','June':'junio','July':'julio','August':'agosto','September':'septiembre','October':'octubre','November':'noviembre','December':'diciembre',
    'Kilimanjaro':'Kilimanjaro','Arusha':'Arusha','Tarangire':'Tarangire','Ngorongoro':'Ngorongoro','Serengeti':'Serengeti','Ruaha':'Ruaha','Stone Town':'Stone Town',
    'Kilimanjaro foothills':'Las faldas del Kilimanjaro','Lake Manyara':'Lago Manyara','Lake Natron':'Lago Natron','Zanzibar':'Zanzíbar',
    'Your Tanzania':'Vuestra Tanzania','{t} in {m}':'{t} en {m}','a week':'una semana','ten days':'diez días','two weeks':'dos semanas',
    'southern plains':'las llanuras del sur','central Serengeti':'el centro del Serengeti','western corridor':'el corredor del oeste','northern Serengeti':'el norte del Serengeti',
    /* the road */
    'A full day by road, or a short flight, because the herds are usually far from the crater now.':'Un día entero de carretera, o un vuelo corto, porque ahora las manadas suelen estar lejos del cráter.',
    'About {h} by road, some of it rough. We make a day of it.':'Por carretera, unas {h}, y parte es mala. Le dedicamos el día.',
    'About {h} by road.':'Por carretera, más o menos {h}.','{n} hour':'{n} hora','{n} hours':'{n} horas','By light aircraft.':'En avioneta.',
    /* why here */
    'Your journey opens at a family table in coffee country, before any animal. Everything after it makes more sense.':'Vuestro viaje empieza en la mesa de una familia, en tierra de café, antes de ver ningún animal. Todo lo que viene después se entiende mejor.',
    'Cool air, coffee country and a gentle first day under the mountain. No summit required.':'Aire fresco, tierra de café y un primer día tranquilo al pie de la montaña. No hace falta subirla.',
    'You land, you sleep, you meet the people who will be with you. The road west starts in the morning.':'Aterrizáis, dormís, conocéis a quienes irán con vosotros. La carretera hacia el oeste empieza por la mañana.',
    'Baobabs, elephants and long silences. The right place to let the noise of home go.':'Baobabs, elefantes y silencios largos. Buen sitio para soltar el ruido de casa.',
    'Elephants among baobabs. The first full day in the wild, while everything is still new.':'Elefantes entre baobabs. El primer día entero entre animales, cuando todo es nuevo todavía.',
    'Forest, lake and the wall of the Rift behind them. A short, green stop that keeps the driving kind.':'Bosque, lago y la pared del Rift detrás. Una parada corta y verde que hace más llevadera la carretera.',
    'A whole wildlife country inside one crater. One early descent does what elsewhere takes days.':'Un país entero de animales dentro de un cráter. Una bajada temprano hace lo que en otros sitios lleva días.',
    'You sleep high on the rim and go down at first light, into a landscape unlike any other on your route.':'Dormís arriba, en el borde, y bajáis con la primera luz a un paisaje que no se parece a ningún otro de vuestra ruta.',
    'Maasai country at the foot of a volcano. You walk here, with people who know every path.':'Tierra masái al pie de un volcán. Aquí se camina, con gente que conoce todos los senderos.',
    'The emptiest place on your route: a soda lake, a volcano and almost nobody else.':'El lugar más vacío de vuestra ruta: un lago de sosa, un volcán y casi nadie más.',
    'The land drops into volcanic country. It breaks the rhythm of the parks completely.':'La tierra cae hacia un país de volcanes. Rompe del todo el ritmo de los parques.',
    'You came for wildlife, so this is where the time goes. The plains reward those who stay.':'Venís por los animales, así que el tiempo va aquí. La llanura se porta bien con quien se queda.',
    'Enough nights to stop chasing. You sit with one place until it starts to show you things.':'Noches suficientes para dejar de perseguir. Os quedáis en un sitio hasta que empieza a enseñaros cosas.',
    'The open plain needs time more than distance, so the route stops moving here.':'La llanura abierta pide tiempo más que kilómetros, así que aquí la ruta se para.',
    'Far south, far from the crowds. Some days you may not meet another vehicle.':'Muy al sur, lejos de la gente. Hay días en que podéis no cruzaros con otro coche.',
    'A second, wilder Tanzania. Two weeks makes it possible, and few people ever see it.':'Una segunda Tanzania, más salvaje. Con dos semanas es posible, y poca gente llega a verla.',
    'One night of carved doors, spice and rooftops, so the coast begins with people and not only a beach.':'Una noche de puertas talladas, especias y azoteas, para que la costa empiece con gente y no solo con playa.',
    'Warm, shallow water and nothing to pack for the morning. Everyone gets to stop.':'Agua templada y poco profunda, y ninguna maleta que hacer para mañana. Aquí para todo el mundo.',
    'Warm water, slow mornings, nothing planned. The journey needs somewhere to settle.':'Agua templada, mañanas lentas, nada previsto. El viaje necesita un sitio donde posarse.',
    /* what you could see */
    'Coffee picked, roasted, pounded and drunk with the family who grows it':'Café recogido, tostado, molido y bebido con la familia que lo cultiva','The waterfall at Materuni, cold and loud':'La cascada de Materuni, fría y ruidosa','A swim in the clear springs at Kikuletwa':'Un baño en el agua clara de Kikuletwa','The mountain itself, at dawn, if it feels like it':'La montaña misma, al amanecer, si le apetece',
    'Mount Meru standing over the city':'El monte Meru, encima de la ciudad','The central market, before the heat':'El mercado central, antes del calor','Giraffes and colobus monkeys in Arusha National Park, if there is time':'Jirafas y colobos en el parque nacional de Arusha, si da tiempo',
    'Elephants by the hundred, digging for water in the river bed':'Elefantes a centenares, cavando en el lecho del río para buscar agua','Elephant families moving through long green grass':'Familias de elefantes entre la hierba alta y verde','Baobabs older than any building you have slept in':'Baobabs más viejos que cualquier edificio en el que hayáis dormido','Zebra, wildebeest, giraffe, and lions that follow all three':'Cebras, ñus, jirafas, y leones que siguen a los tres',
    'Hundreds of baboons, all with something to discuss':'Cientos de babuinos, todos con algo que discutir','Lions that now and then climb trees':'Leones que de vez en cuando se suben a los árboles','Hippos, and flamingos when the water suits them':'Hipopótamos, y flamencos cuando el agua les conviene',
    'Lions, buffalo, zebra and wildebeest on one crater floor':'Leones, búfalos, cebras y ñus en el suelo de un mismo cráter','Old bull elephants with very long tusks':'Elefantes viejos con colmillos muy largos','A black rhino, far away, with luck and binoculars':'Un rinoceronte negro, muy lejos, con suerte y prismáticos','No giraffes. The walls are too steep for them':'Ninguna jirafa. Las paredes son demasiado empinadas para ellas',
    'Flamingos on water that would burn your skin':'Flamencos en un agua que os quemaría la piel','Ol Doinyo Lengai, the volcano the Maasai call the Mountain of God':'Ol Doinyo Lengai, el volcán que los masáis llaman la montaña de Dios','Human footprints thousands of years old':'Huellas humanas de hace miles de años','A walk up a gorge to a waterfall':'Un paseo garganta arriba hasta una cascada',
    'The great herds, wherever the rain has sent them':'Las grandes manadas, allí donde las haya mandado la lluvia','Calves in the south, and everybody who would like to eat them':'Crías en el sur, y todos los que querrían comérselas','Long columns of wildebeest on the move':'Largas filas de ñus en marcha','The herds near the Grumeti river, thinking about it':'Las manadas junto al río Grumeti, pensándoselo','The herds around the Mara river, and perhaps a crossing':'Las manadas cerca del río Mara y, quizá, un cruce','Lions on the granite hills, leopards in the trees above the rivers':'Leones en las colinas de granito, leopardos en los árboles junto a los ríos','Cheetahs, where the grass is short':'Guepardos, donde la hierba es corta','More sky than you are used to':'Más cielo del que tenéis por costumbre',
    'Big prides of lions, and few people looking at them':'Grandes manadas de leones, y poca gente mirándolas','Greater and lesser kudu, side by side':'Kudú mayor y menor, uno al lado del otro','Elephants among the baobabs, and hippos in what is left of the river':'Elefantes entre los baobabs, e hipopótamos en lo que queda del río',
    'Carved doors, and lanes that do not go where you thought':'Puertas talladas, y callejuelas que no van adonde pensabais','Darajani market in the morning: fish, spices, noise':'El mercado de Darajani por la mañana: pescado, especias, ruido','The old slave market and its cathedral, with someone who can explain them':'El antiguo mercado de esclavos y su catedral, con alguien que sepa explicarlos','The house where Freddie Mercury’s family lived':'La casa donde vivió la familia de Freddie Mercury','Dinner from the grills at Forodhani, by the sea':'Cena de las parrillas de Forodhani, junto al mar',
    'Nungwi, where wooden dhows are still built on the beach':'Nungwi, donde aún se construyen dhows de madera en la playa','Kendwa, for a swim at almost any tide, and music at Kendwa Rocks around the full moon':'Kendwa, para bañarse casi con cualquier marea, y música en Kendwa Rocks cerca de la luna llena','A dhow at sunset':'Un dhow al atardecer','Lunch at The Rock, a restaurant on a rock in the sea':'Comer en The Rock, un restaurante sobre una roca en el mar','Snorkelling at the reef by Mnemba, or red colobus monkeys in Jozani forest':'Nadar con gafas y tubo en el arrecife de Mnemba, o los colobos rojos del bosque de Jozani',
    /* the season */
    'February is the heart of calving on the southern plains.':'Febrero es el corazón de los partos en las llanuras del sur.','In {M} the herds are usually on the southern plains.':'En {M} las manadas suelen estar en las llanuras del sur.',
    '{M} brings the long rains: green plains, softer roads, few vehicles.':'En {M} llegan las lluvias largas: llanuras verdes, pistas blandas, pocos coches.','In June the herds usually push west, toward the Grumeti river.':'En junio las manadas suelen ir hacia el oeste, hacia el río Grumeti.',
    'In {M} the herds are usually in the north, around the Mara river. Crossings keep no timetable.':'En {M} las manadas suelen estar en el norte, cerca del río Mara. Los cruces no tienen horario.','In {M} the short rains usually draw the herds back south.':'En {M} las lluvias cortas suelen llevar a las manadas de vuelta al sur.',
    'In {M} the river holds the water, and the elephants stay close to it.':'En {M} el agua está en el río, y los elefantes no se alejan.','In {M} it is green, quiet, and some tracks are soft.':'En {M} está verde y tranquilo, y algunas pistas están blandas.','In {M} it is greener and calmer, and the birdlife is at its best.':'En {M} está más verde y más en calma, y es el mejor momento para las aves.',
    'In {M} mornings on the rim are cold. Bring a proper jacket.':'En {M} las mañanas en el borde son frías. Traed una chaqueta de verdad.','In {M} expect mist on the rim and a green crater floor.':'En {M} cuenta con niebla en el borde y el suelo del cráter verde.','In {M} days are mild and nights on the rim are cool.':'En {M} los días son suaves y las noches en el borde, frescas.',
    'Hot and dry in {M}. We walk early and rest at midday.':'Calor y sequía en {M}. Caminamos temprano y descansamos a mediodía.','In {M} the skies are dramatic. We check the road before we promise it.':'En {M} los cielos son tremendos. Miramos la carretera antes de prometerla.',
    'In {M} coffee is usually being picked on these slopes.':'En {M} suele recogerse el café en estas laderas.','Clear mornings in {M} often show the whole mountain.':'En {M}, las mañanas despejadas suelen enseñar la montaña entera.','In {M} the slopes are very green and the mountain often hides.':'En {M} las laderas están muy verdes y la montaña se esconde a menudo.','June is cool, and the skies begin to clear.':'Junio es fresco, y los cielos empiezan a despejarse.',
    'In {M} the game gathers along the Great Ruaha river.':'En {M} los animales se juntan a lo largo del Gran Ruaha.','In {M} Ruaha is green, warm and very quiet.':'En {M} Ruaha está verde, cálido y muy tranquilo.',
    'In {M} it is dry, with a steady breeze off the sea.':'En {M} no llueve, y corre una brisa constante del mar.','In {M} it is hot and the sea is usually calm.':'En {M} hace calor y el mar suele estar en calma.','The long rains reach the coast in {M}. We choose the hotel with that in mind.':'Las lluvias largas llegan a la costa en {M}. Elegimos el hotel pensando en eso.','In November short showers come and go between the sun.':'En noviembre van y vienen chaparrones cortos entre ratos de sol.',
    /* the letter, by hand */
    'Change: {w}':'Cambiar: {w}','Sign it':'Firmadla','Sign it, all of you':'Firmadla todos','See my journey':'Ver mi viaje','See our journey':'Ver nuestro viaje','Ana & Luis':'Ana y Luis','The Okello family':'La familia Okello','Marta, Joel & Inés':'Marta, Joel e Inés','Your name':'Vuestro nombre',
    'What draws you':'Qué os atrae','How long':'Cuánto tiempo','Which month':'Qué mes','Pace':'Ritmo','Ocean or mainland':'Mar o continente','Who is coming':'Quién viene',
    'the wildlife':'los animales','space and quiet':'espacio y calma','people':'gente','a bit of everything':'un poco de todo','no month yet':'todavía sin mes','slowly':'despacio','an easy pace':'un ritmo tranquilo','full days':'días llenos','at the ocean':'en el mar','on the mainland':'en el continente','might end at the ocean':'quizá acabemos en el mar','two of us':'dos','a family':'una familia','a group of friends':'un grupo de amigos','travelling alone':'por mi cuenta',
    /* the journey, day by day */
    'Day {n}':'Día {n}','Days {a} to {b}':'Días {a} a {b}','one night':'una noche','{n} nights':'{n} noches','two':'dos','three':'tres','four':'cuatro','five':'cinco','six':'seis',
    'In the air, on the way to {p}':'En el aire, camino de {p}','On the road to {p}':'En la carretera, camino de {p}','On the road to {p}, about {n} hours':'En la carretera, camino de {p}, unas {n} horas',
    'What you could do':'Lo que podríais hacer','What you could expect to see':'Lo que podéis esperar ver','Getting here: {t}':'Cómo se llega: {t}','Sea level':'A nivel del mar',
    'Tell us the month and we will show you its moon.':'Decidnos el mes y os enseñamos su luna.','The darkest nights are the ones when the Milky Way comes out. Choose a month in your letter above and they appear here.':'En las noches más oscuras sale la Vía Láctea. Elegid un mes en vuestra carta, más arriba, y aparecen aquí.',
    'Your moon, {m} {y}.':'Vuestra luna, {m} de {y}.','{d} {m}':'{d} de {m}',' and ':' y ',
    'The darkest nights fall around {d}. That is when the Milky Way is strongest over the {p}, if the sky is clear.':'Las noches más oscuras caen alrededor del {d}. Es cuando mejor se ve la Vía Láctea sobre el {p}, si el cielo está despejado.','The darkest nights fall around {d}. That is when the Milky Way is strongest over {p}, if the sky is clear.':'Las noches más oscuras caen alrededor del {d}. Es cuando mejor se ve la Vía Láctea en {p}, si el cielo está despejado.','The darkest nights fall around {d}. That is when the Milky Way is strongest, if the sky is clear.':'Las noches más oscuras caen alrededor del {d}. Es cuando mejor se ve la Vía Láctea, si el cielo está despejado.',
    'There is no new moon this month, so moonlight never fully leaves the sky.':'Este mes no hay luna nueva, así que el cielo nunca se queda del todo sin luna.','On {d} the moon is full, and the bush is bright enough to see by.':'El {d} hay luna llena, y se ve sin linterna.','In Tanzania the crescent lies on its back, like a boat.':'En Tanzania la luna creciente está tumbada, como una barca.',
    'Poster':'Póster','Share it with someone':'Compartidlo con alguien','Share it with who is coming':'Compartidlo con quien viene','This is our journey.':'Este es nuestro viaje.','Link copied. Paste it to whoever is coming.':'Enlace copiado. Pegádselo a quien venga.','Copy this link: {l}':'Copia este enlace: {l}','Poster saved.':'Póster guardado.'
  },before=window.EnkT;
  function fill(s,v){return v?s.replace(/\{(\w+)\}/g,function(_,k){return v[k];}):s;}
  window.EnkT=function(s,v){return Object.prototype.hasOwnProperty.call(W,s)?fill(W[s],v).replace(/ a el /g,' al ').replace(/ de el /g,' del '):before?before(s,v):fill(s,v);};
  /* [before, answer, after]: a letter written in Spanish, not an English one with its words changed */
  window.EnkLetter=function(a,tr){
    var I=a.who==='solo';function w(we,me){return I?me:we;}
    return {
      pull:{stillness:[w('Buscamos ','Busco '),'espacio y calma','.'],spectacle:[w('Vamos por ','Voy por '),'los animales','.'],people:[w('Queremos conocer ','Quiero conocer '),'gente',', no solo lugares.'],all:[w('Queremos ver ','Quiero ver '),'un poco de todo','.']}[a.pull],
      time:[w('Tenemos ','Tengo '),tr({short:'a week',mid:'ten days',long:'two weeks'}[a.time]),''],
      month:a.month?[' en ',tr(window.EnkiamaTrip.MONTHS[a.month-1]),'.']:[', y ','todavía sin mes','.'],
      pace:{slow:[w('Nos gusta ir ','Me gusta ir '),'despacio','.'],balanced:[w('Nos gusta ','Me gusta '),'un ritmo tranquilo','.'],full:[w('Nos gustan ','Me gustan '),'los días llenos','.']}[a.pace],
      coast:{yes:[w('Queremos acabar ','Quiero acabar '),'en el mar','.'],no:[w('Queremos quedarnos ','Quiero quedarme '),'en el continente','.'],maybe:['',w('Quizá acabemos en el mar','Quizá acabe en el mar'),'.']}[a.coast],
      who:{couple:['Somos ','dos','.'],family:['Somos ','una familia','.'],friends:['Somos ','un grupo de amigos','.'],solo:['Viajo ','por mi cuenta','.']}[a.who]
    };
  };
})();
