// The order here is also the route through the 3D scenes.
export const work = [
  {
    id: 'bmw',
    title: 'BMW Group',
    type: 'Live chat',
    accent: '#549bff',
    gesture: 'expand',
    sculpture: 'A floating blue and silver turbine with counter-rotating blades',
    intro:
      'I built the live chat that BMW customers use around the world, along with the tool BMW teams use to manage it.',
    headline: 'Two sides of a chat window',
    story: [
      'You’re looking at a BMW X1 and a question comes up. You can start a conversation right there, with the car still on screen. A small window opens over the page with a greeting, a privacy checkbox and a button to start the chat.',
      'I built that widget in React and TypeScript. Messages travel over a WebSocket connection, so replies appear as they arrive. I also built the internal tool for managing the widget and worked on making the chat accessible across devices.',
    ],
    tools: 'React · TypeScript · Node.js · WebSockets',
    href: 'https://www.bmw.co.uk',
    action: 'BMW UK',
    image: '/static/images/bmw-website-live-chat.jpg',
    alt: 'The BMW live chat welcome screen open over the Dutch X1 model page',
  },
  {
    id: 'ai-is-a-joke',
    title: 'aiisajoke.com',
    type: 'AI film & image studio',
    accent: '#ffcd37',
    gesture: 'slice',
    sculpture: 'A spinning banana drawn with golden ASCII characters',
    intro:
      'A family photo, an inside joke and a very short film. We built a studio where you can make images and videos, including your own Christmas movie.',
    headline: 'Your family in the credits',
    lead: 'In 2022, my friends and I built a website that told jokes. Since then we’ve turned it into a studio where you can make images and videos from a few words or a template.',
    story: [
      'My favourite part is the Christmas movie. In Nothing Special, a kid asks Grandma what she got up to over the weekend. “Oh, not much,” she says. The film tells a different story.',
      'To make your own, start with an inside joke and photos of up to six people. We turn them into a poster and a storyboard. You can edit all five scenes before we make your 45-second film with music and narration in one of 50 languages.',
    ],
    tools: 'Nothing Special · 00:45 · English audio',
    href: 'https://aiisajoke.com/',
    action: 'Open studio',
    movie: 'https://aiisajoke.com/christmas-movie',
    image: '/static/images/aiisajoke.jpg',
    alt: 'aiisajoke.com studio with the Christmas movie preview and a brief for generating images and videos',
  },
  {
    id: 'centraal-beheer',
    title: 'Centraal Beheer',
    type: 'Interactive experience',
    accent: '#70dbe6',
    gesture: 'snow',
    sculpture: 'A lit cabin and pine trees inside a miniature snow globe',
    intro:
      'Centraal Beheer wanted to send a Christmas greeting to over a million customers. We made one they could play.',
    headline: 'A Christmas card you can play',
    story: [
      'Snow falls in a clearing. A light is on in a tiny house. That’s the opening of Het Kersthuisje, a Christmas greeting that invites you to step into the scene and play along.',
      'I worked with the creative team at Emotion to bring the illustrations to life in PixiJS. Centraal Beheer planned to send the greeting to over a million customers, so we built the interactions to work across browsers, directly on the page.',
    ],
    tools: 'PixiJS · Animation · Interaction design',
    href: 'https://www.youtube.com/watch?v=0_qohgK7e6A',
    action: 'Watch the film',
    image: '/static/images/kersthuis-centraalbeheer.jpg',
    alt: 'The opening of Het Kersthuisje, with a snowman outside a warmly lit cottage',
  },
  {
    id: 'bouwmij-janssen',
    title: 'Bouwmij Janssen',
    type: 'Web development',
    accent: '#ff7640',
    gesture: 'lift',
    sculpture: 'An architectural model that opens floor by floor',
    intro:
      'Who uses a building once the builders leave? I worked with a designer on a Drupal site that puts those people in the picture.',
    headline: 'Building for Lotte',
    story: [
      'One project on the homepage is a theatre renovation in Venray. The photograph shows a girl in front of the theatre. The headline reads “Bouwt voor Lotte”, or “Building for Lotte”.',
      'In 2017, I turned an independent designer’s layouts into a Drupal site. I used Twig to bring the project photos, angular navigation and lettering together, adapting the layout for phone screens and making the project pages easy to find in search.',
    ],
    tools: 'Drupal · Twig · Responsive design · SEO',
    href: 'https://www.bouwmij-janssen.nl/',
    action: 'Visit site',
    image: '/static/images/corporate-website-bouwmijjanssen.jpg',
    alt: 'Bouwmij Janssen’s homepage showing Lotte in front of the theatre in Venray',
  },
  {
    id: 'vivafloors',
    title: 'Vivafloors',
    type: 'E-commerce',
    accent: '#e4a66c',
    gesture: 'ripple',
    sculpture: 'A wave of interlocking wood slats',
    intro:
      'I built and maintained an international flooring shop where you can browse by style and order samples to try at home.',
    headline: 'From a room photo to a floor sample',
    story: [
      'A floor can look completely different in your own light. On Vivafloors, you can start with a room you like, explore the materials and order free samples to put side by side at home.',
      'I built the international storefront with WordPress and WooCommerce. Over the next two years I supported the site, maintained its templates and worked on the marketing automation around the shop.',
    ],
    tools: 'WordPress · WooCommerce · Twig · Bootstrap',
    href: 'https://www.vivafloors.nl',
    action: 'Visit shop',
    image: '/static/images/woocommerce-vivafloors.jpg',
    alt: 'Vivafloors’ homepage with a furnished kitchen and links to materials, styles and samples',
  },
]

const dutch = {
  bmw: {
    type: 'Livechat',
    gesture: 'uit te vouwen',
    sculpture: 'Een blauwzilveren turbine met schoepen die tegen elkaar in draaien',
    intro:
      'Ik bouwde de livechat die BMW-klanten wereldwijd gebruiken en de beheertool voor de BMW-teams.',
    headline: 'Twee kanten van een chatvenster',
    story: [
      'Je bekijkt de BMW X1 en hebt een vraag. Terwijl de auto in beeld blijft, open je een klein venster met een begroeting, de privacyverklaring en een knop om de chat te starten.',
      'Ik bouwde de widget in React en TypeScript. Via WebSockets verschijnen berichten zodra iemand antwoordt. Daarnaast ontwikkelde ik de interne beheertool en werkte ik aan de toegankelijkheid van de chat op verschillende apparaten.',
    ],
    href: 'https://www.bmw.nl/',
    action: 'BMW Nederland',
    alt: 'Het welkomstscherm van de livechat op de Nederlandse BMW X1-pagina',
  },
  'ai-is-a-joke': {
    type: 'AI-studio voor beeld en film',
    gesture: 'te snijden',
    sculpture: 'Een draaiende banaan van goudgele ASCII-tekens',
    intro:
      'Een familiefoto, een grap die alleen jullie snappen en een korte film. In onze AI-studio maak je beelden en video’s, zelfs je eigen kerstfilm.',
    headline: 'Je familie op de aftiteling',
    lead: 'In 2022 bouwden we een site die grappen vertelde. Inmiddels is het een studio waar je met een paar woorden of een sjabloon je eigen beelden en video’s maakt.',
    story: [
      'Mijn favoriet is de kerstfilm. In Nothing Special vraagt een kind aan oma wat ze dit weekend heeft gedaan. ‘Niks bijzonders, hoor.’ De film laat zien wat ze voor zich houdt.',
      'Voor je eigen film begin je met een familiegrap en foto’s van maximaal zes mensen. Wij maken er een poster en een storyboard van. Je kunt alle vijf de scènes aanpassen voordat we je film van 45 seconden maken, met muziek en een vertelstem in een van de vijftig talen.',
    ],
    tools: 'Nothing Special · 00:45 · Engels gesproken',
    movie: 'https://aiisajoke.com/christmas-movie?lang=nl',
    action: 'Open de studio',
    alt: 'De vernieuwde aiisajoke.com-studio met de kerstfilm en het invoerveld voor beeld en video',
  },
  'centraal-beheer': {
    type: 'Interactieve ervaring',
    gesture: 'te laten sneeuwen',
    sculpture: 'Een verlicht huisje tussen dennenbomen in een sneeuwbol',
    intro:
      'Centraal Beheer wilde ruim een miljoen klanten een kerstgroet sturen. Wij maakten er een spel van.',
    headline: 'Een kerstkaart die je kunt spelen',
    story: [
      'Het sneeuwt op een open plek in het bos. In een klein huisje brandt licht. Zo begint Het Kersthuisje, een kerstgroet die je uitnodigt om de winterwereld in te stappen.',
      'Met het creatieve team van Emotion bracht ik de illustraties tot leven in PixiJS. We bouwden de animaties en interacties zo dat klanten in verschillende browsers meteen konden spelen.',
    ],
    tools: 'PixiJS · Animatie · Interactieontwerp',
    action: 'Bekijk de film',
    alt: 'De openingsscène van Het Kersthuisje met een sneeuwpop voor het verlichte huis',
  },
  'bouwmij-janssen': {
    type: 'Webontwikkeling',
    gesture: 'op te tillen',
    sculpture: 'Een architectuurmodel dat per verdieping opengaat',
    intro:
      'Wie gebruikt een gebouw als de bouwers weg zijn? Met een ontwerper maakte ik een Drupal-site die deze mensen in beeld brengt.',
    headline: 'Bouwen voor Lotte',
    story: [
      'Op de homepage staat een project over de verbouwing van de schouwburg in Venray. Op de foto zie je een meisje voor de schouwburg. De kop erboven luidt “Bouwt voor Lotte”.',
      'In 2017 vertaalde ik de ontwerpen van een zelfstandig ontwerper naar Drupal. Ik bracht de fotografie, hoekige navigatie en typografie samen in Twig-templates en werkte aan de mobiele weergave en vindbaarheid van de projectpagina’s.',
    ],
    tools: 'Drupal · Twig · Responsief ontwerp · SEO',
    action: 'Bekijk de site',
    alt: 'De homepage van Bouwmij Janssen met Lotte voor de schouwburg van Venray',
  },
  vivafloors: {
    type: 'Webwinkel',
    gesture: 'te laten golven',
    sculpture: 'Een golf van in elkaar grijpende houten vloerdelen',
    intro:
      'Ik bouwde en onderhield een internationale vloerenwinkel. Je zoekt op stijl, bestelt proefstalen en vergelijkt die thuis.',
    headline: 'Van sfeerfoto naar proefstaal',
    story: [
      'Een vloer kan in je eigen licht heel anders ogen. Op Vivafloors begin je bij een kamer die je mooi vindt. Je verkent de materialen en bestelt gratis proefstalen om thuis naast elkaar te leggen.',
      'Ik bouwde de internationale winkel met WordPress en WooCommerce. De twee jaar daarna verzorgde ik de ondersteuning, onderhield ik de templates en werkte ik aan de marketingautomatisering rond de winkel.',
    ],
    action: 'Bekijk de winkel',
    alt: 'De homepage van Vivafloors met een keuken en links naar materialen, stijlen en proefstalen',
  },
}

const werk = work.map((project) => ({ ...project, ...dutch[project.id] }))
export const projectsFor = (locale) => (locale === 'nl' ? werk : work)
