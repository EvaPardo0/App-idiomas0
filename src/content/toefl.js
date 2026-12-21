// Banco de tareas con el formato del TOEFL iBT (2026). Contenido original escrito para la app.
// Cada tarea lleva nivel CEFR para estimar la banda 1–6.

// Complete the Words: párrafo académico; la app borra la 2.ª mitad de cada 2.ª palabra (10 huecos) tras la 1.ª frase.
export const CTW = [
  ['B1', 'Many people drink coffee every morning. It helps them feel awake and ready to work. However, too much coffee can make it hard to sleep at night, so doctors suggest drinking it before lunch.'],
  ['B1', 'Bees are important for farming. They carry pollen from one flower to another, which allows plants to produce fruit. Without bees, many of the foods we eat every day would become rare and expensive.'],
  ['B2', 'The first public libraries appeared in the nineteenth century. Before that, books were expensive and mostly owned by wealthy families. Public libraries changed this by giving ordinary citizens free access to knowledge and education.'],
  ['B2', 'Deserts are not empty places. Although they receive very little rain, many plants and animals have adapted to survive there. Some store water in their tissues, while others are active only at night when temperatures are lower.'],
  ['C1', 'Urban heat islands are areas within cities that are significantly warmer than the surrounding countryside. This effect is largely caused by dark surfaces such as asphalt, which absorb solar radiation during the day and release it slowly at night.'],
  ['C1', 'Language acquisition in children follows remarkably similar stages across cultures. Infants begin by distinguishing sounds, then produce single words, and eventually combine them into sentences. Researchers argue that this pattern reflects an innate capacity rather than simple imitation.'],
  ['C1', 'Coral reefs occupy less than one percent of the ocean floor. Nevertheless, they support roughly a quarter of all marine species. Rising water temperatures cause corals to expel the algae living in their tissues, a process known as bleaching.'],
  ['C2', 'Historians have long debated the causes of the Industrial Revolution. Some emphasize technological innovation, whereas others point to abundant coal reserves and expanding colonial markets. Increasingly, scholars contend that these factors were mutually reinforcing rather than independent.'],
  ['C2', 'The placebo effect demonstrates how expectations can shape physiological outcomes. Patients who believe they are receiving treatment frequently report genuine improvements, even when the substance is inert. Such findings complicate the design of clinical trials considerably.'],
  ['B2', 'Volcanoes form where magma rises toward the surface of the Earth. Most of them are located along the edges of tectonic plates. When pressure builds up underground, the volcano may erupt and release lava, ash and gases.'],
];

// Read in Daily Life: textos cortos cotidianos con 2–3 preguntas. [nivel, tipo, texto, [[pregunta, opciones, correcta]]]
export const DAILY = [
  ['B1', 'Aviso', 'LIBRARY NOTICE\nThe second floor will be closed for cleaning on Saturday, March 4. Group study rooms on the first floor remain available, but must be booked online in advance. The café will open one hour later than usual.', [
    ['What will happen on Saturday?', ['The library will be closed all day', 'Part of the library will be closed', 'The café will close early', 'Study rooms will be free'], 1],
    ['What must students do to use a study room?', ['Arrive early', 'Ask at the café', 'Reserve it online', 'Go to the second floor'], 2],
  ]],
  ['B1', 'Mensaje', 'Hey Sam! Running 15 min late — the bus broke down. Can you grab us a table near the window? Order me a latte if they’re busy, I’ll pay you back. — Lena', [
    ['Why is Lena late?', ['She missed the bus', 'There was a problem with the bus', 'She overslept', 'She is at work'], 1],
    ['What does Lena ask Sam to do?', ['Pay for her coffee', 'Wait outside', 'Find a seat and possibly order for her', 'Call the café'], 2],
  ]],
  ['B2', 'Email', 'Subject: Change to your internship start date\n\nDear Ms. Ruiz,\nDue to delays in completing your security clearance, we need to move your start date from June 3 to June 17. Your contract terms remain unchanged. If this new date creates difficulties, please let us know by Friday so we can discuss alternatives.\nBest regards,\nHR Team', [
    ['Why has the start date changed?', ['The company is closing', 'A required check is not finished', 'Ms. Ruiz asked for it', 'The contract changed'], 1],
    ['What should Ms. Ruiz do if the new date is a problem?', ['Sign a new contract', 'Start on June 3 anyway', 'Contact the company by Friday', 'Wait for another email'], 2],
    ['What can be inferred about the contract?', ['It will be rewritten', 'Salary will be lower', 'Nothing in it changes', 'It has been cancelled'], 2],
  ]],
  ['B2', 'Menú', 'GREEN BOWL — Lunch specials (11:30–15:00)\nSoup of the day + bread ……… $7\nGrain bowl (add chicken +$3) ……… $11\nSmoothie ……… $5\nStudents: 10% off with valid ID. Combo: any bowl + smoothie = $14.', [
    ['How much is a grain bowl with chicken and a smoothie as a combo?', ['$14', '$16', '$17', '$19'], 2],
    ['Who can get a discount?', ['Everyone at lunch', 'Students with ID', 'People who buy a combo', 'Customers after 3 pm'], 1],
  ]],
  ['C1', 'Anuncio', 'Volunteers wanted: Campus Sustainability Week\nWe are looking for students to staff information booths, lead short tours of the rooftop garden, and help sort waste at the closing event. No experience necessary — a brief training session will be held on Monday. Volunteers who complete at least two shifts will receive a certificate that counts toward co-curricular credit.', [
    ['What is NOT mentioned as a volunteer task?', ['Giving tours', 'Running booths', 'Cooking food', 'Sorting waste'], 2],
    ['What do volunteers get for working two shifts?', ['Payment', 'A certificate', 'Free meals', 'Extra training'], 1],
  ]],
  ['C1', 'Email', 'Hi team,\nQuick heads-up: the client has pushed the review meeting to Thursday, which actually works in our favour — it gives us an extra day to fix the dashboard. That said, I’d rather we didn’t treat it as breathing room. Let’s aim to have everything ready by Wednesday noon so we can do a dry run.\nThanks, Priya', [
    ['How does Priya view the meeting change?', ['As a serious problem', 'As helpful, but not a reason to relax', 'As a chance to rest', 'As irrelevant'], 1],
    ['What does "dry run" most likely mean?', ['A practice session', 'A break', 'A final meeting', 'A cancelled event'], 0],
  ]],
  ['C2', 'Reseña', '★★★☆☆ Ambitious, but uneven.\nThe museum’s new wing is undeniably striking, and the interactive galleries will delight younger visitors. Yet the curators seem to have confused quantity with depth: wall texts are so sparse that the more obscure pieces are left largely unexplained. Worth a visit — just don’t expect to come away much the wiser.', [
    ['What is the reviewer’s main criticism?', ['The building is ugly', 'There is too little explanation', 'Tickets are expensive', 'It is boring for children'], 1],
    ['"Come away much the wiser" means…', ['leave having learned a lot', 'leave tired', 'leave early', 'leave confused about directions'], 0],
  ]],
  ['B1', 'Cartel', 'GYM RULES\n• Wipe machines after use\n• Max 30 min on cardio machines when others are waiting\n• Lockers must be emptied every night\n• No glass bottles', [
    ['What must people do at the end of each day?', ['Clean the machines', 'Empty their lockers', 'Leave the gym by 10', 'Return their bottles'], 1],
    ['When is cardio time limited?', ['Always', 'At night', 'When others are waiting', 'On weekends'], 2],
  ]],
];

// Read an Academic Passage: ~200 palabras, 5 preguntas
export const ACAD = [
  ['C1', 'The Domestication of Dogs', 'The domestication of dogs is generally considered the earliest instance of humans domesticating an animal. Genetic evidence suggests that dogs diverged from wolves somewhere between 15,000 and 40,000 years ago, although the precise timing and location remain contested. One prominent hypothesis holds that wolves were drawn to human campsites by discarded food. Individuals that were less fearful of humans would have had better access to these resources and therefore greater reproductive success. Over many generations, this process of self-selection may have produced animals that were increasingly tolerant of human presence. Only later, according to this view, did humans begin to breed dogs deliberately for specific tasks such as hunting, herding and guarding. Critics argue, however, that early hunter-gatherers would have regarded wolves as dangerous competitors rather than tolerated neighbours. They propose instead that humans actively captured wolf pups and raised them. Recent studies of ancient DNA indicate that dogs may have been domesticated more than once, in different regions, which could reconcile elements of both accounts.', [
    ['What is the passage mainly about?', ['Why wolves are dangerous', 'Competing explanations of dog domestication', 'How dogs are trained today', 'The diet of hunter-gatherers'], 1],
    ['According to the "self-selection" hypothesis, which wolves had an advantage?', ['The strongest', 'The best hunters', 'Those less afraid of humans', 'Those that avoided camps'], 2],
    ['The word "contested" is closest in meaning to…', ['disputed', 'known', 'ignored', 'recent'], 0],
    ['What do critics of the first hypothesis suggest?', ['Dogs descend from foxes', 'Humans raised captured wolf pups', 'Domestication never happened', 'Wolves were bred for food'], 1],
    ['Why does the author mention ancient DNA studies?', ['To prove the first hypothesis', 'To reject both hypotheses', 'To show that both views may be partly right', 'To date the first farms'], 2],
  ]],
  ['B2', 'Why Do We Yawn?', 'Yawning is a behaviour shared by most vertebrates, yet its purpose is still debated. A long-standing idea was that yawning increases oxygen in the blood. However, experiments in which people breathed air with extra oxygen showed no change in how often they yawned. A newer theory suggests that yawning helps to cool the brain. When we yawn, we take in a large amount of air, and the stretching of the jaw increases blood flow to the head. Supporting this view, studies have found that people yawn more in moderate temperatures than in very hot or very cold conditions. Yawning is also contagious: seeing or even reading about yawning can trigger it. This effect is stronger between friends and family members than between strangers, which has led some scientists to link contagious yawning with empathy.', [
    ['Which idea about yawning was NOT supported by experiments?', ['It cools the brain', 'It increases oxygen', 'It is contagious', 'It is linked to empathy'], 1],
    ['When do people yawn more, according to studies?', ['In very hot weather', 'In very cold weather', 'In moderate temperatures', 'At night only'], 2],
    ['The word "trigger" is closest in meaning to…', ['stop', 'cause', 'hide', 'reduce'], 1],
    ['Why might contagious yawning be linked to empathy?', ['It happens more among people who are close', 'It only happens to children', 'It happens when people are tired', 'It needs oxygen'], 0],
    ['What is the author’s attitude to the purpose of yawning?', ['It is fully understood', 'It is still an open question', 'It is unimportant', 'It is dangerous'], 1],
  ]],
  ['C2', 'The Paradox of Choice', 'Conventional economic theory assumes that additional options can only benefit consumers: a person who does not want a new alternative can simply ignore it. Psychological research, however, has complicated this assumption. In a widely cited field experiment, shoppers who encountered a display of twenty-four varieties of jam were more likely to stop and sample them than those who saw only six, yet they were markedly less likely to make a purchase. Researchers attributed this to decision paralysis: the cognitive cost of comparing numerous alternatives can outweigh the expected benefit of finding the optimal one. Moreover, people who choose from extensive sets often report lower satisfaction, presumably because they are more aware of the attractive options they forwent. Subsequent replications, it should be noted, have produced inconsistent results, and meta-analyses suggest that the effect depends heavily on context, such as whether consumers have clear prior preferences. The phenomenon, therefore, is better understood as conditional than universal.', [
    ['What assumption does the passage challenge?', ['People dislike jam', 'More options always benefit consumers', 'Shoppers prefer small stores', 'Psychology contradicts economics entirely'], 1],
    ['In the experiment, shoppers who saw 24 varieties…', ['bought more jam', 'sampled more but bought less', 'ignored the display', 'were happier with their purchase'], 1],
    ['The word "forwent" is closest in meaning to…', ['chose', 'gave up', 'forgot', 'preferred'], 1],
    ['Why does the author mention replications and meta-analyses?', ['To show the effect is universal', 'To qualify the original findings', 'To reject psychology', 'To describe a new experiment'], 1],
    ['Which factor may reduce the effect, according to the passage?', ['Having clear preferences beforehand', 'Shopping in groups', 'Lower prices', 'Seeing fewer brands'], 0],
  ]],
  ['B1', 'Sleep and Memory', 'Scientists have learned that sleep is very important for memory. During the day, the brain collects a lot of new information. At night, while we sleep, the brain organises this information and stores the most important parts. In one study, students who slept after learning new words remembered more of them the next day than students who stayed awake. Deep sleep seems to help with facts, while dream sleep may help with skills, like playing an instrument. For this reason, many teachers now tell students not to study all night before an exam.', [
    ['What does the brain do during sleep, according to the passage?', ['It stops working', 'It organises and stores information', 'It forgets everything', 'It learns new words'], 1],
    ['In the study, which students remembered more words?', ['Those who stayed awake', 'Those who slept', 'Those who studied longer', 'Those who dreamed'], 1],
    ['Which type of sleep may help with skills?', ['Deep sleep', 'Light sleep', 'Dream sleep', 'Short naps'], 2],
    ['The word "organises" is closest in meaning to…', ['arranges', 'deletes', 'creates', 'changes'], 0],
    ['What advice do teachers give?', ['Study all night', 'Sleep before an exam instead of studying all night', 'Sleep only after the exam', 'Never study at night'], 1],
  ]],
];

// Listen and Choose a Response: una frase oída, 4 respuestas posibles
export const CHOOSE = [
  ['B1', 'Do you know when the next train to the airport leaves?', ['Yes, I usually take the train.', 'In about ten minutes, from platform 3.', 'The airport is very big.', 'I left it at home.'], 1],
  ['B1', 'Would you mind closing the window?', ['Not at all.', 'Yes, it is a window.', 'I mind it a lot, thanks.', 'It was closed yesterday.'], 0],
  ['B2', 'I can’t believe the professor moved the deadline again.', ['I know, it’s getting hard to plan anything.', 'The professor is very tall.', 'Yes, I believe in deadlines.', 'It’s in room 204.'], 0],
  ['B2', 'Shouldn’t we have heard back from the client by now?', ['They heard us clearly.', 'You’re right, I’ll give them a call.', 'Yes, we should have bought it.', 'Now is not a good time.'], 1],
  ['B2', 'How did your presentation go?', ['It went to the library.', 'Better than I expected, actually.', 'I’ll present it next week.', 'It goes every Monday.'], 1],
  ['C1', 'I was wondering whether you’d be up for leading the workshop.', ['I’m up at seven every day.', 'I’d be happy to — when is it?', 'The workshop was wonderful.', 'I wonder too.'], 1],
  ['C1', 'You might want to double-check those figures before you send the report.', ['Good call, I’ll go through them again.', 'I want two of them.', 'The report was sent twice.', 'Figures are numbers.'], 0],
  ['C1', 'Isn’t it a bit early to be celebrating?', ['Fair point — the results aren’t final yet.', 'It’s eight o’clock.', 'We celebrate every year.', 'Yes, I’m early.'], 0],
  ['C2', 'I’d hardly call that a compromise.', ['Then what would you suggest instead?', 'I hardly called you.', 'It was a long call.', 'Yes, it’s very hard.'], 0],
  ['C2', 'Far be it from me to tell you how to run your lab, but…', ['Go on, I’m open to suggestions.', 'The lab is far from here.', 'I run every morning.', 'It’s not my lab.'], 0],
  ['C2', 'That’s neither here nor there at this point.', ['Agreed, let’s focus on what we can still change.', 'It’s over there.', 'I’m here now.', 'At which point?'], 0],
  ['B1', 'Can I borrow your notes from yesterday’s class?', ['Sure, I’ll send you a photo of them.', 'I borrowed them from the class.', 'Yesterday was Monday.', 'They are very loud.'], 0],
];

// Conversación (dos voces), anuncio y charla académica: [nivel, tipo, guion, preguntas]
// En conversaciones, cada línea empieza por "A:" o "B:".
export const LISTEN = [
  ['B1', 'conv', 'A: Hi, I’d like to change my appointment with Dr. Lee.\nB: Sure. You’re booked for Tuesday at ten. When would you prefer?\nA: Is there anything on Thursday afternoon?\nB: Let me see… yes, there’s a slot at three thirty.\nA: Perfect, I’ll take it.', [
    ['Why is the woman calling?', ['To cancel an appointment', 'To change an appointment', 'To ask for a doctor', 'To pay a bill'], 1],
    ['When is the new appointment?', ['Tuesday at 10', 'Thursday at 3:30', 'Thursday at 10', 'Tuesday at 3:30'], 1],
  ]],
  ['B2', 'conv', 'A: Did you manage to get a copy of the textbook?\nB: Not yet. The bookstore’s sold out, and the online price is ridiculous.\nA: The library has a few copies on two-hour loan, you know.\nB: Really? That might work, at least until the new ones arrive.\nA: Just go early — they disappear fast before exams.', [
    ['What is the man’s problem?', ['He lost his textbook', 'He can’t easily get the textbook', 'He doesn’t like the course', 'He is late for an exam'], 1],
    ['What does the woman suggest?', ['Buying it online', 'Borrowing it from the library', 'Sharing hers', 'Skipping the reading'], 1],
  ]],
  ['C1', 'conv', 'A: So, are you going to take the job in Toronto?\nB: I’m torn, honestly. The role is a step up, but I’d be leaving just as my project here is taking off.\nA: Couldn’t you negotiate a later start date?\nB: I floated that, and they seemed open to it, but they didn’t commit to anything.\nA: Then I’d push for it in writing before you decide.', [
    ['How does the man feel about the job offer?', ['Excited and certain', 'Undecided', 'Disappointed', 'Uninterested'], 1],
    ['What does the woman advise?', ['Reject the offer', 'Get a later start date confirmed in writing', 'Move immediately', 'Ask for a higher salary'], 1],
  ]],
  ['B1', 'ann', 'Attention, passengers. The 6:15 train to Boston will depart from platform 4 instead of platform 2. The train is running about ten minutes late. We apologise for the inconvenience. Please check the screens for updates.', [
    ['What has changed?', ['The destination', 'The platform', 'The price', 'The train company'], 1],
    ['How late is the train?', ['Five minutes', 'Ten minutes', 'Fifteen minutes', 'It is on time'], 1],
  ]],
  ['B2', 'ann', 'Good morning, everyone. A quick reminder that the career fair will take place this Friday in the main hall from ten to four. Over forty companies will attend, including several engineering firms. Bring printed copies of your résumé, and if you’d like feedback beforehand, the career office is offering drop-in sessions on Wednesday afternoon.', [
    ['What is the main purpose of the announcement?', ['To cancel an event', 'To remind students about a career fair', 'To advertise a company', 'To explain a new course'], 1],
    ['What does the speaker recommend?', ['Applying online', 'Bringing printed résumés', 'Arriving after four', 'Skipping Wednesday'], 1],
  ]],
  ['C1', 'ann', 'Due to scheduled maintenance on the campus network, Wi-Fi will be unavailable in all residence halls from midnight to six a.m. on Sunday. Wired connections in the library will remain active, as will the twenty-four-hour computer lab in the science building. Students with deadlines during that window are encouraged to submit early or contact their instructors in advance.', [
    ['Where will internet access still be available?', ['In residence halls', 'In the library and the science building lab', 'Nowhere on campus', 'Only in the cafeteria'], 1],
    ['What does the speaker suggest students with deadlines do?', ['Ignore the outage', 'Submit early or contact instructors', 'Use mobile data', 'Ask for a new computer'], 1],
  ]],
  ['B2', 'talk', 'Today I want to talk about why some bridges sway. In 2000, the Millennium Bridge in London had to close just two days after it opened, because it moved from side to side when people walked across it. Engineers discovered that as the bridge moved slightly, pedestrians adjusted their steps to keep their balance, and this made the movement stronger. In other words, the people and the bridge fell into the same rhythm. The solution was to add dampers, which absorb energy, and the bridge reopened in 2002.', [
    ['Why did the bridge close?', ['It was too narrow', 'It swayed when people walked on it', 'It was damaged by a storm', 'It was too expensive'], 1],
    ['What made the movement stronger?', ['Strong winds', 'People adjusting their steps', 'Heavy vehicles', 'Water below'], 1],
    ['How was the problem solved?', ['The bridge was rebuilt', 'Dampers were added', 'Walking was banned', 'The bridge was shortened'], 1],
    ['What is the main idea of the talk?', ['Bridges are dangerous', 'Human behaviour can amplify a structure’s movement', 'London has many bridges', 'Engineers made a simple mistake'], 1],
  ]],
  ['C1', 'talk', 'Let’s turn to the concept of opportunity cost, which is arguably the most important idea in economics. Every choice involves giving something up. If you spend an evening studying, the cost isn’t just the electricity you use; it’s the next best thing you could have done with that time, say, working a paid shift or seeing friends. Now, people tend to overlook opportunity costs because they’re invisible: nobody sends you a bill for the party you didn’t attend. Businesses make the same mistake when they keep an unprofitable project running simply because they’ve already invested in it.', [
    ['How does the speaker define opportunity cost?', ['The price of a product', 'The value of the best alternative given up', 'The cost of electricity', 'Money already spent'], 1],
    ['Why do people often ignore opportunity costs?', ['They are very small', 'They are not visible', 'They are illegal', 'They only affect businesses'], 1],
    ['What business mistake does the speaker mention?', ['Hiring too many people', 'Continuing a project because of past investment', 'Charging low prices', 'Ignoring customers'], 1],
    ['What is the speaker’s attitude toward the concept?', ['It is overrated', 'It is central to economics', 'It is too complex for students', 'It is outdated'], 1],
  ]],
  ['C2', 'talk', 'One of the more counterintuitive findings in ecology concerns so-called keystone species. Take the sea otter. On the Pacific coast, otters prey on sea urchins, which in turn graze on kelp. When otters were hunted almost to extinction, urchin populations exploded and stripped vast kelp forests bare, with knock-on effects for fish, birds, even the rate at which the coastline eroded. What’s striking is that otters were never especially numerous; their influence was out of all proportion to their biomass. And this, I’d argue, should make us wary of conservation strategies that prioritise species simply because they’re abundant or charismatic.', [
    ['What happened when sea otters were nearly wiped out?', ['Kelp forests grew larger', 'Sea urchins multiplied and destroyed kelp', 'Fish populations increased', 'Coastal erosion stopped'], 1],
    ['What does "out of all proportion to their biomass" imply?', ['Otters are very heavy', 'Their impact was far greater than their numbers suggest', 'They eat too much', 'They are hard to count'], 1],
    ['What does the speaker suggest about conservation?', ['Focus on the most abundant species', 'Do not judge importance by abundance or appeal', 'Protect only otters', 'Conservation is pointless'], 1],
    ['How would you describe the structure of the talk?', ['A list of unrelated facts', 'An example used to support a broader argument', 'A personal story', 'A comparison of two theories'], 1],
  ]],
];

// Build a Sentence: frase de A y la respuesta de B troceada. [nivel, frase A, respuesta correcta en trozos, respuestas alternativas válidas]
export const BUILD = [
  ['B1', 'What did you do last weekend?', ['I went', 'to the beach', 'with', 'my cousins'], []],
  ['B1', 'Where can I find the printer?', ['It is', 'next to', 'the main', 'entrance'], []],
  ['B2', 'Why weren’t you at the meeting?', ['I had', 'to take', 'my sister', 'to the airport'], []],
  ['B2', 'Have you finished the report?', ['Not yet, but', 'I will', 'have it done', 'by tomorrow'], []],
  ['B2', 'Can you tell me where the station is?', ['Sorry, I', 'have no idea', 'where', 'it is'], []],
  ['C1', 'Do you think the project will be delayed?', ['It depends on', 'whether', 'the supplier', 'delivers on time'], []],
  ['C1', 'What did the manager say about the budget?', ['She said', 'it would be', 'reviewed', 'next quarter'], []],
  ['C1', 'Why did you choose this university?', ['What attracted me', 'most', 'was', 'its research facilities'], []],
  ['C2', 'Did you expect the results to be so positive?', ['Never', 'did I', 'imagine they would', 'be this good'], []],
  ['C2', 'Why was the launch postponed?', ['Had we known', 'about the issue,', 'we would have', 'planned differently'], []],
  ['C2', 'Was the trip worth it?', ['Not only', 'was it', 'fun, but it was also', 'surprisingly cheap'], []],
  ['C1', 'Do you know when the lab opens?', ['I’m not sure', 'what time', 'it', 'opens on Sundays'], []],
];

// Write an Email (7 min) y Write for an Academic Discussion (10 min)
export const EMAIL = [
  ['B2', 'You bought a laptop online two weeks ago. It arrived with a damaged screen and the company has not replied to your first message.', ['Describe the problem', 'Explain what you have already done', 'Say what you want the company to do']],
  ['C1', 'Your study group meets every Thursday, but you have a new part-time job that makes Thursdays impossible for you.', ['Explain the situation', 'Suggest an alternative', 'Offer to help the group in another way']],
  ['C1', 'A professor has invited you to join a research project, but you are worried about your workload this semester.', ['Thank the professor', 'Explain your concern', 'Propose a way to participate']],
  ['C2', 'You organised a community event and a local business that sponsored it was not mentioned in the programme by mistake.', ['Apologise for the error', 'Explain how it happened', 'Propose how to make up for it']],
  ['B2', 'A friend from another country is visiting your city next month and has asked for advice.', ['Recommend places to visit', 'Give advice about transport', 'Suggest when to meet']],
];

export const DISCUSS = [
  ['C1', 'Your professor is teaching a class on public policy.', 'Many cities are considering making public transport completely free. Would this be a good use of public money? Why or why not?', [['Kelly', 'Free transport would reduce traffic and pollution. People would leave their cars at home, and that benefits everyone, not just passengers.'], ['Marcus', 'I’m not convinced. The money would be better spent improving service. If buses are slow and unreliable, making them free won’t change much.']]],
  ['C1', 'Your professor is teaching a class on education.', 'Some universities now allow students to submit video presentations instead of written essays. Do you think this is a good idea?', [['Ana', 'Yes. Presenting is a skill students actually need in their careers, and some people express their ideas better by speaking.'], ['Tom', 'I think written essays force you to structure your thinking carefully. Videos might reward confidence more than content.']]],
  ['C2', 'Your professor is teaching a class on technology and society.', 'Should social media platforms be legally responsible for false information that users post? Explain your view.', [['Lena', 'Platforms profit from engagement, including from misinformation, so they should bear some legal responsibility.'], ['Raj', 'Making them liable would push them to censor anything controversial, which could harm free expression.']]],
  ['B2', 'Your professor is teaching a class on psychology.', 'Is it better to work in a quiet room alone or in a busy shared space? Why?', [['Mia', 'I need silence to concentrate. Shared spaces are full of distractions.'], ['Leo', 'I like being around people. It motivates me and I can ask questions quickly.']]],
  ['C2', 'Your professor is teaching a class on economics.', 'Some argue that a four-day working week would increase productivity. Do you agree?', [['Sara', 'Studies show people focus better when they are rested, so output can stay the same with fewer hours.'], ['Ben', 'That might work in offices, but in sectors like healthcare or retail it would simply mean hiring more staff.']]],
];

// Listen and Repeat: 7 frases de dificultad creciente (contexto de campus)
export const REPEAT = [
  ['C1', 'Visita guiada por el campus', [
    'Welcome to the campus tour.',
    'The library is on your left.',
    'Students can borrow up to ten books at a time.',
    'The science building was renovated three years ago.',
    'If you need help, ask any staff member wearing a blue badge.',
    'The cafeteria offers vegetarian options at every meal, including breakfast.',
    'Before leaving, please make sure you have picked up your student ID from the front desk.',
  ]],
  ['C1', 'En el laboratorio', [
    'Please put on your safety glasses.',
    'Gloves are in the top drawer.',
    'Never leave an experiment unattended.',
    'Label every sample with the date and your initials.',
    'Report any spills to the technician immediately.',
    'Chemical waste must be disposed of in the containers by the door.',
    'Anyone who has not completed the safety training will not be allowed to use the equipment.',
  ]],
  ['C2', 'Oficina de admisiones', [
    'How can I help you today?',
    'The deadline is the first of March.',
    'You will need two letters of recommendation.',
    'International applicants must submit an English test score.',
    'Scholarships are awarded on the basis of academic merit and financial need.',
    'Applications that arrive after the deadline will only be considered if places remain.',
    'Had you applied for the early round, you would have received a decision by December.',
  ]],
];

// Take an Interview: 4 preguntas, 45 s cada una
export const INTERVIEW = [
  ['C1', 'Estudios y aprendizaje', [
    'Tell me about a subject you enjoyed studying and why.',
    'Do you prefer studying alone or with others? Explain your answer.',
    'Some people think online courses are as good as in-person classes. What is your opinion?',
    'If you could change one thing about the way universities teach, what would it be and why?',
  ]],
  ['C1', 'Tecnología', [
    'How do you use technology in your daily life?',
    'Describe an app or tool that has made your life easier.',
    'Do you think people spend too much time on their phones? Why or why not?',
    'Should young children be allowed to use smartphones? Explain your view.',
  ]],
  ['C2', 'Trabajo y carrera', [
    'What kind of work do you find most rewarding?',
    'Tell me about a challenge you faced in a team and how you handled it.',
    'Some people say it is better to change jobs often early in your career. Do you agree?',
    'How do you think artificial intelligence will change your profession in the next ten years?',
  ]],
  ['B2', 'Ciudad y vida diaria', [
    'Describe the area where you live.',
    'What do you usually do on weekends?',
    'Would you rather live in a big city or a small town? Why?',
    'What could your city do to improve the quality of life of its residents?',
  ]],
];
