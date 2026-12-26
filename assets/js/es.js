/* Spanish for everything the scripts say. Loaded only on the pages in es/, before the other scripts.
   scripts/build_es.py --check fails when a T('…') in a script has no line here. */
(function(){
  'use strict';
  var W={
    /* the map of the country, and one real journey */
    'Lake Victoria':'Lago Victoria','Lake Tanganyika':'Lago Tanganica','Lake Nyasa':'Lago Nyasa','Indian Ocean':'Océano Índico',
    'Not this one.':'Este no.',
    'We read \u201c{t}\u201d. We would keep':'Hemos leído \u201c{t}\u201d. Nos quedaríamos con',
    /* travelling together */
    'Only you, and Baraka. You choose everything. You also have to do half of the talking.':'Solo tú, y Baraka. Lo eliges todo. También te toca la mitad de la conversación.',
    'Two people, one car, one opinion. Sometimes two opinions.':'Dos personas, un coche, una opinión. A veces, dos opiniones.',
    'Three is easy. Somebody always sides with somebody.':'Tres es fácil. Siempre hay alguien que da la razón a alguien.',
    'Four fit at any table and in any car, and there is still room for the bags.':'Cuatro caben en cualquier mesa y en cualquier coche, y aún queda sitio para las bolsas.',
    'Five is the size we like best. One car, one table, one conversation.':'Cinco es el número que más nos gusta. Un coche, una mesa, una conversación.',
    'Six fill the car, and everyone still has a window. Choose people who share their snacks.':'Seis llenan el coche, y todos siguen teniendo ventana. Elige a gente que comparta la merienda.',
    'With seven we take two cars. You can change seats every morning, and you will.':'Con siete vamos en dos coches. Podéis cambiar de sitio cada mañana, y lo haréis.',
    'Eight in two cars. One car stops for birds and the other one does not.':'Ocho en dos coches. Uno se para a ver pájaros y el otro no.',
    'Nine. Somebody is always missing before breakfast. We count twice.':'Nueve. Antes del desayuno siempre falta alguien. Contamos dos veces.',
    'Ten, and a long table. If there are more of you, we plan it as a group of your own.':'Diez, y una mesa larga. Si sois más, lo preparamos como un grupo propio.',
    'Cars':'Coches',
    'Plates, with his':'Platos, con el suyo',
    'in July or August {y}':'en julio o agosto de {y}',
    'in September or October {y}':'en septiembre u octubre de {y}',
    'in December {y}':'en diciembre de {y}',
    'in January or February {y}':'en enero o febrero de {y}',
    'in {y}, whenever we can agree':'en {y}, cuando nos pongamos de acuerdo',
    'About a week':'Una semana, más o menos',
    'About ten days':'Unos diez días',
    'About two weeks':'Unas dos semanas',
    'About three weeks':'Unas tres semanas',
    'the animals':'los animales',
    'the top of Kilimanjaro':'la cumbre del Kilimanjaro',
    'Kilimanjaro from below':'el Kilimanjaro desde abajo',
    'A line of elephants crossing dry grassland':'Una fila de elefantes cruza la hierba seca',
    'Kilimanjaro above the clouds':'El Kilimanjaro sobre las nubes',
    'Enkiama guests walking down a dirt road':'Invitados de Enkiama caminan por una pista de tierra',
    'Boats off Zanzibar at sunset':'Barcos frente a Zanzíbar al atardecer',
    'Come to Tanzania with {g}.':'Ven a Tanzania con {g}.',
    '{l}, {w}. For {k}.':'{l}, {w}. Para ver {k}.',
    'One person is going.':'Va una persona.',
    '{n} people are going.':'Van {n} personas.',
    'There is room for one more.':'Queda sitio para una más.',
    'There is room for {m} more.':'Queda sitio para {m} más.',
    'Written by the organiser. Enkiama Expeditions plans the journey and speaks to each person before anything is agreed.':'Escrita por quien organiza el viaje. Enkiama Expeditions lo prepara y habla con cada persona antes de acordar nada.',
    'I might come':'Quizá vaya',
    'I have an invitation to travel with {g}{b}. I might come. ':'Tengo una invitación para viajar con {g}{b}. Quizá vaya. ',
    'Give the group a name first. It goes in the headline.':'Ponle antes un nombre al grupo. Va en el titular.',
    'Copied. Paste it wherever they will read it.':'Copiado. Pégalo donde lo vayan a leer.',
    'Copy this link':'Copia este enlace',
    /* the letter */
    'Write to Enkiama Expeditions':'Escribe a Enkiama Expeditions','Close':'Cerrar','Dear Enkiama,':'Querida Enkiama:',
    'Baraka, who founded Enkiama, reads every letter himself.':'Baraka, que fundó Enkiama, lee cada carta en persona.',
    'Who is coming, roughly when, and what you hope to see.':'Quién viene, más o menos cuándo y qué os gustaría ver.',
    'Start it for me, from what I have been reading':'Empiézala tú, con lo que he estado leyendo',
    'Leave it out':'No incluirlo','How should we answer you?':'¿Cómo te contestamos?','Email':'Correo','Phone call':'Llamada',
    'Your name':'Tu nombre','Send the letter':'Enviar la carta','We use this only to answer you.':'Lo usamos solo para contestarte.','Privacy':'Privacidad',
    'Back to the page':'Volver a la página','Already travelling with us?':'¿Ya estás de viaje con nosotros?','Open WhatsApp':'Abrir WhatsApp',
    'Hello, I am travelling with Enkiama now and I need you.':'Hola, estoy de viaje con Enkiama y os necesito.',
    'WhatsApp number, with country code':'Número de WhatsApp, con prefijo del país','Email address':'Correo electrónico','Phone number, with country code':'Teléfono, con prefijo del país','you@example.com':'nombre@ejemplo.com',
    'The journey you drew goes with it: {a} to {b}, {n} places.':'La acompaña el viaje que dibujaste: de {a} a {b}, {n} lugares.',
    'Write a line or two first, so we know how to answer.':'Escribe antes una línea o dos, para que sepamos qué contestar.',
    'Check the email address. It should look like you@example.com.':'Revisa el correo. Debería parecerse a nombre@ejemplo.com.',
    'Start with your country code, for example +34, then the full number.':'Empieza por el prefijo de tu país, por ejemplo +34, y luego el número entero.',
    'Sending\u2026':'Enviando\u2026',
    'Your letter did not reach us, and it is still here. Try again, or ':'Tu carta no nos ha llegado, y sigue aquí. Inténtalo otra vez o ',
    'send it on WhatsApp':'envíala por WhatsApp','Hello Enkiama.':'Hola, Enkiama.',
    'Asante{n}. Your letter has arrived.':'Asante{n}. Tu carta ha llegado.',
    'We will answer on WhatsApp, at {to}.':'Te contestaremos por WhatsApp, al {to}.','We will answer by email, at {to}.':'Te contestaremos por correo, a {to}.','We will call you on {to}.':'Te llamaremos al {to}.',
    ' and ':' y ','We have been reading about {p}{m}. We are ':'Hemos estado leyendo sobre {p}{m}. Somos ',', and thinking of {m}':', y pensando en {m}',
    'Write to us':'Escríbenos',
    'Kilimanjaro':'el Kilimanjaro','the Great Rift':'el Gran Rift','the Serengeti':'el Serengeti','Ngorongoro':'el Ngorongoro','Tarangire':'Tarangire','Lake Manyara':'el lago Manyara','Ruaha':'Ruaha','Nyerere':'Nyerere','Mahale':'Mahale','Zanzibar':'Zanzíbar','Stone Town':'Stone Town',
    /* begin */
    'Ready when you are.':'Cuando quieras.','That address does not look quite right. Would you check it?':'Ese dato no parece del todo correcto. ¿Lo revisas?',
    'We will need a way to reach you.':'Necesitaremos una manera de contactarte.','Tell us a little more.':'Cuéntanos un poco más.','Try again':'Inténtalo otra vez',
    'Go on':'Sigue','We like where this is going.':'Nos gusta por dónde va esto.','We have the journey you drew. Add whatever is missing.':'Tenemos el viaje que dibujaste. Añade lo que falte.','The journey you drew':'El viaje que dibujaste',
    'The route you drew goes with this letter.':'La ruta que dibujaste acompaña a esta carta.',
    'What should we know next? Dates, questions, or anything that changed':'¿Qué más deberíamos saber? Fechas, preguntas o cualquier cambio',
    'Your route is attached. Add a line and a way to reach you.':'Tu ruta va incluida. Añade una línea y una manera de contactarte.',
    /* films, days, worlds, months */
    'Pause':'Pausa','Play':'Ver','Play the films':'Ver los vídeos','Move the sun':'Mueve el sol','The five worlds':'Los cinco mundos',
    'Savannas':'Sabanas','Craters':'Cráteres','Rift Valley':'Valle del Rift','Culture':'Cultura','Coast':'Costa',
/* the paper */
    'Kilimanjaro, 5,895 m':'Kilimanjaro, 5.895 m',
    'Moshi and Arusha':'Moshi y Arusha',
    'The parks':'Los parques',
    'The Rift':'El Rift',
    'The sea':'El mar',
    'Moshi':'Moshi',
    'Arusha':'Arusha',
    'Karatu, by the crater':'Karatu, junto al cráter',
    'Mto wa Mbu':'Mto wa Mbu',
    'Central Serengeti':'Serengeti central',
    'Southern Serengeti':'Sur del Serengeti',
    'Western Serengeti':'Oeste del Serengeti',
    'Northern Serengeti':'Norte del Serengeti',
    'Lake Natron':'Lago Natron',
    'Selela':'Selela',
    'Above Lake Manyara':'Sobre el lago Manyara',
    'The north coast of Zanzibar':'Costa norte de Zanzíbar',
    'Arusha again':'Arusha, otra vez',
    'coffee and the waterfall at Materuni':'el café y la cascada de Materuni',
    'the warm springs at Kikuletwa':'las aguas termales de Kikuletwa',
    'Lake Chala, inside its crater':'el lago Chala, dentro de su cráter',
    'the forest around Lake Duluti':'el bosque del lago Duluti',
    'giraffes in Arusha National Park':'jirafas en el Parque Nacional de Arusha',
    'Arusha and its market':'Arusha y su mercado',
    'You land in the morning. A shower, a sleep, and only then the town.':'Aterrizáis por la mañana. Una ducha, una siesta y solo entonces la ciudad.',
    'You land in the evening. Dinner and bed. Tanzania starts tomorrow.':'Aterrizáis de noche. Cena y cama. Tanzania empieza mañana.',
    'Then boots, bags and guides, checked twice.':'Después, botas, mochilas y guías, revisados dos veces.',
    'From here: {l}.':'Desde aquí: {l}.',
    'Seven days by the Machame route, slowly. The summit comes at dawn on the sixth.':'Siete días por la ruta Machame, despacio. La cumbre llega al amanecer del sexto.',
    'Boots off. Everyone at the same table.':'Botas fuera. Todos a la misma mesa.',
    'The last good road, and the first early night.':'La última carretera buena y la primera noche de acostarse pronto.',
    'The others land today.':'Hoy aterrizan los demás.',
    'Tarangire one day, the crater the next, and the same bed to come back to.':'Un día Tarangire, al siguiente el cráter, y la misma cama al volver.',
    'Tarangire first, then the crater at dawn. The same bed both nights.':'Primero Tarangire, después el cráter al amanecer. La misma cama las dos noches.',
    'Elephants in Tarangire on the way, and a bed under the wall of the Rift.':'Elefantes en Tarangire de camino, y una cama al pie de la pared del Rift.',
    'Down into the crater at first light, and out on the plains by evening.':'Al fondo del cráter con la primera luz, y en las llanuras al atardecer.',
    'Big plains, big cats, and nothing planned for the middle of the day.':'Grandes llanuras, grandes felinos y ningún plan para el mediodía.',
    'The Mara river. The herds decide the rest.':'El río Mara. Lo demás lo deciden las manadas.',
    'The Grumeti river, where the herds stop to think.':'El río Grumeti, donde las manadas se paran a pensar.',
    'The crater at first light, then the short grass where the calves are born.':'El cráter con la primera luz, y luego la hierba corta donde nacen las crías.',
    'Out by Klein’s Gate and down through Loliondo. The lowest bed on the mainland, and the hottest.':'Salida por Klein’s Gate y bajada por Loliondo. La cama más baja del continente, y la más calurosa.',
    'Past Ol Doinyo Lengai to a Maasai village. One evening, one fire, nothing staged.':'Por delante del Ol Doinyo Lengai hasta un pueblo masái. Una noche, un fuego, nada preparado para la foto.',
    'A Maasai village in the valley. One evening, one fire, nothing staged.':'Un pueblo masái en el valle. Una noche, un fuego, nada preparado para la foto.',
    'The lake below, and a light day on purpose.':'El lago abajo, y un día ligero a propósito.',
    'A small plane over the water. The old town first, so that the beach is not a shock.':'Una avioneta sobre el agua. Primero la ciudad vieja, para que la playa no llegue de golpe.',
    'Sand, warm water, and no plan.':'Arena, agua templada y ningún plan.',
    'A long shower, red dust in the suitcase, and a flight tomorrow.':'Una ducha larga, polvo rojo en la maleta y un vuelo mañana.',
    'There is a cake. Say nothing.':'Hay una tarta. No digáis nada.',
    'One of you goes home from here, with company to the airport.':'Desde aquí vuelve a casa uno del grupo, acompañado hasta el aeropuerto.',
    'who climbs':'quien sube',
    'those who climb':'quienes suben',
    'who does not':'quien no sube',
    'those who do not':'quienes no suben',
    'the Maasai valley':'el valle masái',
    'some of the first outings':'alguna de las primeras salidas',
    'the beach':'la playa',
    'the summit':'la cumbre',
    'Three outings are enough. We took one out.':'Con tres salidas basta. Hemos quitado una.',
    'Lake Natron is reached from the northern Serengeti, so we left it out.':'Al lago Natron se llega desde el norte del Serengeti, así que lo hemos quitado.',
    'That makes it {n}.':'Con eso son {n}.',
    'To fit, we left out {l}.':'Para que quepa, hemos quitado: {l}.',
    'Not this time':'Esta vez no',
    'Nobody':'Nadie',
    'I do':'Yo',
    'Both of us':'Los dos',
    'All of us':'Todos',
    'The mountain has these days. The others land when it is over.':'Estos días son de la montaña. Los demás aterrizan cuando termina.',
    'The mountain has these days.':'Estos días son de la montaña.',
    'For whoever stays low. Up to three.':'Para quien se queda abajo. Hasta tres.',
    'Up to three. You land early, so a short one fits the same day.':'Hasta tres. Llegáis temprano, así que una corta cabe el mismo día.',
    'Up to three, from the morning after you land.':'Hasta tres, desde la mañana siguiente a vuestra llegada.',
    'Draw a journey in {m}':'Dibujar un viaje en {m}'
  };
  window.EnkT=function(s,v){s=W[s]||s;return v?s.replace(/\{(\w+)\}/g,function(_,k){return v[k];}):s;};

  /* the year, month by month */
  window.EnkSeasons=[
    ['Las llanuras del sur están verdes y han empezado los partos.','Cientos de miles de ñus nacen en unas pocas semanas sobre la hierba corta, y todos los depredadores del Serengeti se han enterado. Hay menos coches que en los meses de los cruces del río.'],
    ['La época de los partos, en su mejor momento.','El sur del Serengeti está lleno de crías que aprendieron a correr antes que a otra cosa. También es buen mes para la costa, y para la montaña antes de las lluvias.'],
    ['El verde se hace más hondo y las manadas empiezan a irse.','Los últimos partos, la llanura todavía fresca y la primera señal de las lluvias largas. Tranquilo y muy bonito.'],
    ['Las lluvias largas. El país, casi vacío.','Algunas carreteras se ponen difíciles y cierran unos cuantos campamentos. A cambio, todo está verde, el cielo hace lo que quiere y apenas os cruzáis con nadie. Os diremos si os compensa.'],
    ['La lluvia afloja y no hay casi nadie.','Campo verde, muchísimas aves y las manadas de camino al oeste. El mes que nadie recomienda, y no sabemos muy bien por qué.'],
    ['Empieza la estación seca y las manadas van hacia el norte.','La hierba se seca, los animales se juntan donde queda agua y el aire se limpia. El Kilimanjaro se quita la nube más a menudo. De los mejores meses para la montaña.'],
    ['Las manadas se acercan a los ríos del norte.','Todo está seco y los animales son fáciles de encontrar. En Tarangire los elefantes viven junto al río. Es el mes con más gente, y con motivo.'],
    ['Los cruces del río, cuando ocurren.','Las manadas y el río Mara están en el norte del Serengeti. Podemos poneros en buen sitio. El día no os lo puede prometer nadie, y si alguien lo hace, desconfiad.'],
    ['El norte está en su mejor momento, y Tarangire también.','Seco, limpio y lleno de animales. Tarangire en septiembre merece días propios, y al cráter conviene bajar con la primera luz.'],
    ['El final de la estación seca, con una luz que parece mentira.','Polvo, oro y sombras largas. Las manadas empiezan a volver al sur y el país se vacía un poco antes de las lluvias cortas.'],
    ['Llegan las lluvias cortas y la llanura reverdece.','Tormentas breves por la tarde, todo verde otra vez y las manadas camino del sur. Poca gente viene en noviembre. Peor para ellos.'],
    ['Las manadas vuelven al sur y el año se da la vuelta.','Campo verde, los partos todavía por llegar y la costa en su punto más cálido. Fuera de las fiestas hay mucho sitio.']
  ];

  /* the Gazeti, written in Spanish rather than translated */
  var MON='enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' '),DAY='domingo lunes martes miércoles jueves viernes sábado'.split(' ');
  var N='cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro'.split(' ');
  function Cap(s){return s.charAt(0).toUpperCase()+s.slice(1);}
  function nights(n){return n===1?'una noche':(n===21?'veintiuna':N[n]||n)+' noches';}
  function day(d){return d.getUTCDate()+' de '+MON[d.getUTCMonth()];}
  function long(d){return DAY[d.getUTCDay()]+' '+day(d);}
  function full(d){return long(d)+' de '+d.getUTCFullYear();}
  var HERD=[['Las manadas siguen en el sur.','Hierba corta, hierba nueva y casi todos los ñus en el mismo sitio.'],['Se espera medio millón de nacimientos.','Las crías llegan en el sur con pocas semanas de diferencia. Los leones están avisados.'],['Las manadas se reparten por el sur.','Este mes viene poca gente. Ellos se lo pierden.'],['Manadas en marcha, si la carretera lo permite.','Las lluvias largas. Cierran algunos campamentos, y os diremos cuáles.'],['Se informa de largas columnas en el centro.','Nadie puede decir qué día pasan. Quien lo dice, adivina.'],['Primer río a la vista.','Las manadas suelen estar en el oeste, mirando el Grumeti y pensándoselo.'],['La cabeza de la manada se acerca al norte.','El resto llega tarde. Siempre llega tarde.'],['Media manada puede estar en Kenia.','La otra media sigue a este lado del río, sopesando sus opciones.'],['Cruces posibles en el norte.','Antes del desayuno, o nunca. El río no admite reservas.'],['Las manadas emprenden la vuelta.','El norte se vacía antes de gente que de animales.'],['Llueve en el sur, y ya lo huelen.','El mes que nadie anuncia.'],['Las manadas vuelven a casa.','Las llanuras del sur se ponen verdes antes de llenarse.']];
  window.EnkPaper={
    full:full,day:day,nights:nights,
    span:function(a,b){return a.getUTCMonth()===b.getUTCMonth()?a.getUTCDate()+'–'+b.getUTCDate()+' de '+MON[b.getUTCMonth()]:day(a)+' – '+day(b);},
    write:function(c){
      var v=c.v,p=c.p,one=v.people===1,W=one?'una persona':N[v.people]+' personas',rest=p.rest,up=p.up,L=[],mon=MON[c.mm],r=c.rain,sea=v.end!=='home',ends=p.total-p.endAt;
      var a=(v.name?v.name+(one?' aterriza':' y compañía aterrizan'):one?'Nuestro viajero, o viajera, aterriza':'El grupo aterriza')+' cerca del Kilimanjaro el '+long(c.start)+(v.arr==='am'?', a tiempo de desayunar. A nadie se le pide nada inteligente antes de comer.':', ya de noche. La cena está caliente, y nadie habla del plan hasta la mañana.');
      if(up)a+=' '+(rest?(up===1?'Quien sube lo hace':'Quienes suben lo hacen'):one?'Sube':'Suben todos')+' despacio, porque el aire es poco y la prisa no ayuda.'+(rest?(p.late?' Los demás llegan cuando ya ha pasado todo.':rest>1?' Los demás se quedan abajo e insisten en que cansa lo mismo.':' La otra persona se queda abajo e insiste en que cansa lo mismo.'):'');
      L.push(a);
      L.push('Después, '+nights(p.wild)+' entre animales, con el sol en pie a las '+c.up_at+' y acostado a las '+c.down_at+'. '+(v.parks==='short'?'Es una visita corta, así que se queda en dos sitios y los hace bien. ':v.parks==='herds'?'La ruta va adonde suelen estar las manadas en '+mon+'. Las manadas no han firmado nada. ':'')+(v.back==='fly'?'':'La vuelta baja por el valle del Rift, porque repetir carretera es una pena.'));
      L.push(sea?'Las últimas '+nights(ends)+' son '+(v.end==='sea'?'de Zanzíbar: primero la ciudad vieja, luego una playa y ningún plan.':'en Stone Town, cuyas calles no se hicieron para entenderlas.'):(one?'Vuelve':'Vuelven')+' a casa desde el continente, con polvo rojo en todos los bolsillos.');
      return {
        one_copy:'Un ejemplar, para '+(v.name||'ti'),date:Cap(full(c.start)),nights:Cap(nights(v.nights)),land:long(c.start),
        early:c.days>1?'Impreso con '+c.days+' días de antelación':'Impreso justo a tiempo',
        head:one?(v.name?v.name+' sale hacia Tanzania.':'Alguien sale hacia Tanzania.'):Cap(N[v.people])+' salen hacia Tanzania.',
        deck:up?(rest?(up===1?'Una persona subirá':Cap(N[up])+' subirán')+' el Kilimanjaro. '+(rest>1?'Los demás dicen que van a descansar.':'La otra dice que va a descansar.'):(one?'El plan incluye':up===2?'Ambos piensan subir':'Todos piensan subir')+' el Kilimanjaro. Se ha consultado a las rodillas.'):sea?'Primero los animales, después el mar. Zapatos opcionales al final.':'Ni playa ni cumbre. Solo animales, y gente que los sabe leer.',
        cols:L,
        moon:c.inTrip?['Sin luna el '+long(c.nm)+'.','Esa es la noche de las estrellas. Intentaríamos que os pillara lejos de cualquier farola.']:['Se espera luna.',(c.gap>0?'Irá menguando':'Irá creciendo')+' mientras estéis entre animales. La noche oscura más cercana es la del '+long(c.nm)+'. Moviendo el viaje unos días, la tendríais.'],
        sun:['El sol sale a las '+c.up_at+'.','Se pone a las '+c.down_at+', y veinte minutos después es de noche. El té llega a la tienda antes de las seis. No os importará. No mucho.'],
        herd:HERD[c.mm],
        rain:[r<2?'En '+mon+' no suele llover.':'En '+mon+' suelen caer '+r+' mm.',r<20?'Polvo, hierba dorada y todo el mundo en el río. Llevad un pañuelo.':r<120?'Chaparrones y luego sol. Todo está verde, incluidos los zapatos.':'Llueve a cántaros, casi siempre por la tarde. El país está vacío y precioso.'],
        fix:'Esta es una primera edición. Baraka la corregirá, y suele mejorarla.',
        map:Cap(W)+(up?', '+(up===1?'una':N[up])+' por el Kilimanjaro primero':'')+(p.late?', parte del grupo llega después':'')+(p.early?', alguien se va antes':'')+(sea?', y el mar al final':''),
        msg:Cap(W)+', '+nights(v.nights)+' desde el '+full(c.start)+', con llegada por la '+(v.arr==='am'?'mañana':'noche')+'. '+(up?(up===v.people?(one?'Subo':'Subimos todos'):up===1?'Una persona sube':Cap(N[up])+' suben')+' el Kilimanjaro. ':'')+'La ruta: '+c.route+'.'+(p.late?' Algunos llegamos después.':'')+(p.early?' Alguien tiene que irse antes.':'')+(v.cake?' Hay un cumpleaños por el camino.':'')+' ',
        said:'Tu portada se ha compuesto de nuevo. '
      };
    }
  };
})();
