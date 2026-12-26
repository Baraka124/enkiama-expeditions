/* Spanish for everything the scripts say. Loaded only on the pages in es/, before the other scripts.
   scripts/build_es.py --check fails when a T('…') in a script has no line here. */
(function(){
  'use strict';
  var W={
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
    full:full,day:day,
    write:function(c){
      var v=c.v,p=c.p,one=v.people===1,W=one?'una persona':N[v.people]+' personas',rest=c.rest,up=c.up,L=[],mon=MON[c.mm],r=c.rain;
      L.push((v.name?v.name+(one?' aterriza':' y compañía aterrizan'):one?'Nuestra lectora o lector aterriza':'El grupo aterriza')+' cerca del Kilimanjaro el '+long(c.start)+'. '+(v.climb?(one?'Se sube':'Quienes suben lo hacen')+' despacio, siete días de montaña, porque el aire es poco y la prisa no ayuda. '+(rest?(v.late?'Los demás llegan cuando ya ha pasado todo, y la cena los reúne.':'Los demás se quedan abajo, entre cafetales, cascadas y aguas termales.'):''):(p.low===1?'La primera noche es tranquila':'Las primeras '+nights(p.low)+' son tranquilas')+': café en las laderas, un manantial templado y una montaña que quizá se deje ver y quizá no.'+(v.late&&!one?' Parte del grupo llega algo más tarde, y se le perdona.':'')));
      L.push(p.wild>0?'Después, '+nights(p.wild)+' entre animales, con el sol en pie a las '+c.up_at+' y acostado a las '+c.down_at+'. '+(v.cake?'Una de esas noches hay un cumpleaños. La tarta es secreta, así que no leáis esto en voz alta. ':'')+(v.early&&!one?'Alguien tiene que volver antes a casa, y no irá solo al aeropuerto.':''):'No queda tiempo para los animales, y es una lástima.');
      L.push(v.sea?'Las últimas '+nights(p.sea)+' son en Zanzíbar: primero la ciudad vieja, luego una playa y ningún plan.':(one?'Vuelve':'Vuelven')+' a casa desde el continente, con polvo rojo en todos los bolsillos.');
      var parts=[];if(v.climb)parts.push('el Kilimanjaro');parts.push('los parques');if(v.sea)parts.push('el mar');
      return {
        one_copy:'Un ejemplar, para '+(v.name||'ti'),date:Cap(full(c.start)),nights:Cap(nights(v.nights)),
        early:c.days>1?'Impreso con '+c.days+' días de antelación':'Impreso justo a tiempo',
        head:one?(v.name?v.name+' sale hacia Tanzania.':'Alguien sale hacia Tanzania.'):Cap(N[v.people])+' salen hacia Tanzania.',
        deck:v.climb?(rest?(up===2?'Dos subirán':'Una persona subirá')+' el Kilimanjaro. '+(rest>1?'Los demás dicen que van a descansar.':'La otra dice que va a descansar.'):(one?'El plan incluye':'Ambos piensan subir')+' el Kilimanjaro. Se ha consultado a las rodillas.'):v.sea?'Primero los animales, después el mar. Zapatos opcionales al final.':'Ni playa ni cumbre. Solo animales, y gente que los sabe leer.',
        cols:L,
        moon:c.inTrip?['Sin luna el '+long(c.nm)+'.','Esa es la noche de las estrellas. Intentaríamos que os pillara lejos de cualquier farola.']:['Se espera luna.',(c.gap>0?'Irá menguando':'Irá creciendo')+' mientras estéis entre animales. La noche oscura más cercana es la del '+long(c.nm)+'. Moviendo el viaje unos días, la tendríais.'],
        sun:['El sol sale a las '+c.up_at+'.','Se pone a las '+c.down_at+', y veinte minutos después es de noche. El té llega a la tienda antes de las seis. No os importará. No mucho.'],
        herd:HERD[c.mm],
        rain:[r<2?'En '+mon+' no suele llover.':'En '+mon+' suelen caer '+r+' mm.',r<20?'Polvo, hierba dorada y todo el mundo en el río. Llevad un pañuelo.':r<120?'Chaparrones y luego sol. Todo está verde, incluidos los zapatos.':'Llueve a cántaros, casi siempre por la tarde. El país está vacío y precioso.'],
        fix:p.tight?(p.wild<1?'Esto no cabe en '+nights(v.nights)+'. ':(p.wild===1?'Una noche':Cap(nights(p.wild)))+' para los parques '+(p.wild===1?'es poco. ':'son pocas. '))+(v.climb?'Añadiríamos '+nights(4-Math.max(0,p.wild))+' o más, o dejaríamos la cumbre para otro año.':v.sea?'Quitaríamos el mar, o nos quedaríamos más.':'Nos quedaríamos más.'):'Esta es una primera edición. Baraka la corregirá, y suele mejorarla.',
        map:Cap(W)+(v.climb?', '+(up===1?'una':N[up])+' por el Kilimanjaro primero':'')+(v.late&&!one?', parte del grupo llega después':'')+(v.early&&!one?', alguien se va antes':'')+(v.sea?', y el mar al final':''),
        msg:Cap(W)+', '+nights(v.nights)+' desde el '+full(c.start)+': '+parts.join(', ')+'.'+(v.late&&!one?' Algunos llegamos después.':'')+(v.early&&!one?' Alguien tiene que irse antes.':'')+(v.cake?' Hay un cumpleaños por el camino.':'')+' ',
        said:'Tu portada se ha compuesto de nuevo. '
      };
    }
  };
})();
