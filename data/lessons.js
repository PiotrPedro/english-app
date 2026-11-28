// Lekcje wbudowane. Kolejne lekcje dodajesz w aplikacji: Lekcje → Dodaj.
// Słowo: en, pl, def, examples [[en, pl]], coll (kolokacje), family (rodzina wyrazów),
//        mistake (typowy błąd Polaków), extra (true = rozszerzenie spoza lekcji)
export const BUILTIN_LESSONS = [
  {
    id: "adulting-more-than-a-number",
    title: "Adulting: More Than a Number",
    level: "B1–B2",
    date: "2026-11-28",
    summary: "Kiedy człowiek staje się naprawdę dorosły? Codzienne „dorosłe” obowiązki, prawo głosu od 16 lat, dojrzałość w spokoju i pod presją oraz rozwój mózgu.",
    words: [
      {
        en: "adulting", pl: "ogarnianie dorosłego życia (slang)", def: "doing the boring, responsible things adults have to do",
        examples: [
          ["I spent my whole Saturday adulting – laundry, bills and a trip to the post office.", "Cała sobota zeszła mi na dorosłych sprawach – pranie, rachunki i poczta."],
          ["I'm not good at adulting. I forgot to pay my phone bill again.", "Słabo mi idzie bycie dorosłym. Znowu zapomniałem zapłacić za telefon."],
          ["Booking a dentist appointment by myself? Look at me adulting!", "Sam umówiłem się do dentysty? Patrzcie, jaki dorosły!"],
        ],
        coll: ["adulting is hard", "a day of adulting", "fail at adulting"],
        family: "adult (n/adj) · adulthood (n) · adulting (slang)",
        mistake: "To slang – w mailu do szefa czy w wypracowaniu napisz raczej „adult responsibilities”.",
      },
      {
        en: "adulthood", pl: "dorosłość", def: "the period of your life when you are an adult",
        examples: [
          ["The transition to adulthood can be stressful.", "Przejście w dorosłość bywa stresujące."],
          ["Legally, adulthood starts at 18 in Poland.", "Prawnie dorosłość zaczyna się w Polsce w wieku 18 lat."],
          ["Many people say they reached real adulthood when they had their first child.", "Wiele osób mówi, że prawdziwą dorosłość osiągnęło, gdy urodziło im się pierwsze dziecko."],
        ],
        coll: ["reach adulthood", "early adulthood", "the transition to adulthood"],
        family: "adult · adulthood · childhood (dzieciństwo) · teenage years (lata nastoletnie)",
      },
      {
        en: "maturity", pl: "dojrzałość", def: "behaving in a sensible, responsible way",
        examples: [
          ["She handled the problem with great maturity.", "Poradziła sobie z problemem bardzo dojrzale."],
          ["Maturity isn't about age – I know 40-year-olds who act like kids.", "Dojrzałość to nie kwestia wieku – znam 40-latków, którzy zachowują się jak dzieci."],
          ["Admitting your mistakes is a sign of maturity.", "Przyznanie się do błędu to oznaka dojrzałości."],
        ],
        coll: ["a sign of maturity", "emotional maturity", "show maturity"],
        family: "mature (adj) · immature (niedojrzały) · maturity (n) · mature (v) – dojrzewać",
        mistake: "„Matura” po angielsku to NIE maturity, tylko „final exams” / „secondary school exams”.",
      },
      {
        en: "mature", pl: "dojrzały", def: "behaving in a sensible way, like an adult",
        examples: [
          ["He's very mature for his age.", "Jest bardzo dojrzały jak na swój wiek."],
          ["Stop shouting and let's talk about it like mature adults.", "Przestań krzyczeć i porozmawiajmy o tym jak dojrzali ludzie."],
          ["Is a 16-year-old mature enough to vote?", "Czy 16-latek jest wystarczająco dojrzały, żeby głosować?"],
        ],
        coll: ["mature for your age", "mature enough to", "a mature decision"],
        family: "mature ↔ immature · maturity",
      },
      {
        en: "cast a vote", pl: "oddać głos", def: "to formally vote in an election",
        examples: [
          ["I cast my first vote when I was 18.", "Pierwszy raz oddałem głos, gdy miałem 18 lat."],
          ["Over 60% of young people cast a vote in the last election.", "Ponad 60% młodych oddało głos w ostatnich wyborach."],
          ["You can cast your vote by post if you're abroad.", "Jeśli jesteś za granicą, możesz zagłosować korespondencyjnie."],
        ],
        coll: ["cast your vote for sb", "cast a vote by post", "cast a vote in an election"],
        family: "cast – cast – cast (nieregularny, wszystkie formy takie same!)",
        mistake: "Czas przeszły to też „cast”: She cast her vote (nie: casted).",
      },
      {
        en: "voting age", pl: "wiek uprawniający do głosowania", def: "the age at which you can vote",
        examples: [
          ["Austria lowered the voting age to 16 in 2007.", "Austria obniżyła wiek wyborczy do 16 lat w 2007 roku."],
          ["Should the voting age be the same as the driving age?", "Czy wiek wyborczy powinien być taki sam jak wiek, od którego można prowadzić?"],
        ],
        coll: ["lower the voting age", "raise the voting age", "the minimum voting age"],
      },
      {
        en: "lower", pl: "obniżyć", def: "to make something smaller or less",
        examples: [
          ["The UK plans to lower the voting age to 16.", "Wielka Brytania planuje obniżyć wiek wyborczy do 16 lat."],
          ["Could you lower the price a bit? It's my budget limit.", "Mógłby pan trochę obniżyć cenę? To mój limit budżetu."],
          ["Please lower your voice – the baby is sleeping.", "Mów ciszej, proszę – dziecko śpi."],
        ],
        coll: ["lower the price", "lower your voice", "lower the risk"],
        family: "low (adj) · lower (v) ↔ raise (podnieść)",
      },
      {
        en: "election", pl: "wybory", def: "the time when people vote to choose a government or leader",
        examples: [
          ["Who are you going to vote for in the next election?", "Na kogo zagłosujesz w następnych wyborach?"],
          ["Turnout in local elections is usually low.", "Frekwencja w wyborach samorządowych jest zwykle niska."],
        ],
        coll: ["hold an election", "win / lose an election", "a general / local election"],
        family: "elect (v) – wybierać · election (n) · elected (adj)",
        mistake: "Jedne wybory = an election (liczba pojedyncza!), nie „elections” w znaczeniu jednych wyborów.",
      },
      {
        en: "compulsory", pl: "obowiązkowy", def: "something you must do because of a rule or law",
        examples: [
          ["Voting is compulsory in Brazil from 18.", "W Brazylii głosowanie jest obowiązkowe od 18 roku życia."],
          ["English is a compulsory subject at school.", "Angielski to przedmiot obowiązkowy w szkole."],
          ["Is the training compulsory or can I skip it?", "Czy to szkolenie jest obowiązkowe, czy mogę je opuścić?"],
        ],
        coll: ["compulsory voting", "a compulsory subject", "compulsory for everyone"],
        family: "compulsory = mandatory ↔ optional / voluntary",
      },
      {
        en: "optional", pl: "nieobowiązkowy, dobrowolny", def: "something you can choose to do or not",
        examples: [
          ["In Argentina voting is optional for 16- and 17-year-olds.", "W Argentynie głosowanie jest dobrowolne dla 16- i 17-latków."],
          ["The tip is optional, but most people leave 10%.", "Napiwek jest dobrowolny, ale większość zostawia 10%."],
        ],
        coll: ["completely optional", "an optional extra"],
        family: "option (n) · optional (adj) ↔ compulsory",
      },
      {
        en: "consent", pl: "zgoda", def: "permission to do something",
        examples: [
          ["You need your parents' consent to go on the school trip.", "Potrzebujesz zgody rodziców na wycieczkę szkolną."],
          ["The app can't use your location without your consent.", "Aplikacja nie może używać twojej lokalizacji bez twojej zgody."],
        ],
        coll: ["give consent", "without sb's consent", "written consent"],
        family: "consent (n/v) – zgoda / zgadzać się (formalnie)",
      },
      {
        en: "cognitive skills", pl: "umiejętności poznawcze", def: "mental abilities used to think, learn, remember and decide",
        examples: [
          ["Chess is great for developing cognitive skills.", "Szachy świetnie rozwijają umiejętności poznawcze."],
          ["Lack of sleep affects your cognitive skills more than you think.", "Brak snu wpływa na umiejętności poznawcze bardziej, niż myślisz."],
        ],
        coll: ["develop cognitive skills", "basic cognitive skills"],
        family: "cognition (n) – poznanie · cognitive (adj)",
      },
      {
        en: "peer pressure", pl: "presja rówieśników", def: "pressure from people of your age to do what they do",
        examples: [
          ["I started smoking at 15 because of peer pressure.", "Zacząłem palić w wieku 15 lat przez presję rówieśników."],
          ["It's hard to say no when everyone else is drinking – that's peer pressure.", "Trudno odmówić, kiedy wszyscy piją – to właśnie presja rówieśników."],
        ],
        coll: ["give in to peer pressure", "resist peer pressure", "under peer pressure"],
        family: "peer (n) – rówieśnik, osoba na tym samym poziomie",
      },
      {
        en: "dare", pl: "wyzwanie (zakład „nie odważysz się”); odważyć się", def: "a challenge to do something risky",
        examples: [
          ["He jumped into the freezing lake on a dare.", "Wskoczył do lodowatego jeziora, bo ktoś go wyzwał."],
          ["I dare you to ask her out!", "Założę się, że nie odważysz się zaprosić jej na randkę!"],
          ["Don't you dare tell Mum!", "Nawet nie waż się mówić mamie!"],
        ],
        coll: ["on a dare", "I dare you to…", "truth or dare"],
      },
      {
        en: "impulse control", pl: "kontrola impulsów", def: "the ability to stop yourself from acting without thinking",
        examples: [
          ["Teenagers often have weaker impulse control than adults.", "Nastolatki często mają słabszą kontrolę impulsów niż dorośli."],
          ["Online shopping at 2 a.m. is a test of impulse control.", "Zakupy w internecie o 2 w nocy to test kontroli impulsów."],
        ],
        coll: ["poor impulse control", "improve impulse control"],
        family: "impulse (n) · impulsive (adj) – impulsywny",
      },
      {
        en: "prefrontal cortex", pl: "kora przedczołowa", def: "the front part of the brain used for planning and self-control",
        examples: [["The prefrontal cortex keeps developing until our mid-twenties.", "Kora przedczołowa rozwija się aż do około 25. roku życia."]],
      },
      {
        en: "handle", pl: "radzić sobie z", def: "to deal with a situation or problem",
        examples: [
          ["How do you handle stress at work?", "Jak radzisz sobie ze stresem w pracy?"],
          ["Don't worry, I can handle it.", "Spokojnie, ogarnę to."],
          ["She handled the angry customer really well.", "Świetnie poradziła sobie z wkurzonym klientem."],
        ],
        coll: ["handle stress", "handle a situation", "I can handle it"],
        family: "handle (v) · handle (n) – klamka, uchwyt",
        mistake: "Nie mów „I can handle with it” – po handle nie ma przyimka: I can handle it. (Za to: deal WITH it.)",
      },
      {
        en: "responsibility", pl: "odpowiedzialność", def: "a duty to take care of something",
        examples: [
          ["Having a dog is a big responsibility.", "Posiadanie psa to duża odpowiedzialność."],
          ["Paying the rent on time is my responsibility now.", "Płacenie czynszu na czas to teraz moja odpowiedzialność."],
        ],
        coll: ["take responsibility for", "a big responsibility", "share responsibilities"],
        family: "responsible (adj) · responsibility (n) · irresponsible (nieodpowiedzialny)",
        mistake: "Odpowiedzialny ZA = responsible FOR (nie: responsible of).",
      },
      {
        en: "rough", pl: "przybliżony, ogólny", def: "not exact",
        examples: [
          ["\"25\" is a rough trend, not a magic deadline.", "„25” to ogólna tendencja, a nie magiczna granica."],
          ["Can you give me a rough idea of the price?", "Możesz mi podać mniej więcej cenę?"],
        ],
        coll: ["a rough idea", "a rough estimate", "roughly (adv) – mniej więcej"],
      },
      {
        en: "be shaped by", pl: "być kształtowanym przez", def: "to be influenced and formed by something",
        examples: [
          ["Our personality is shaped by our childhood.", "Nasza osobowość jest kształtowana przez dzieciństwo."],
          ["My taste in music was shaped by my older brother.", "Mój gust muzyczny ukształtował starszy brat."],
        ],
        coll: ["shaped by experience", "shaped by the environment"],
      },
      // ——— Rozszerzenie: słowa potrzebne, żeby rozmawiać o dorosłości ———
      {
        en: "grow up", pl: "dorastać", extra: true,
        examples: [
          ["I grew up in a small town near Kraków.", "Dorastałem w małym miasteczku pod Krakowem."],
          ["Oh, grow up! You're acting like a child.", "Dorośnij wreszcie! Zachowujesz się jak dziecko."],
          ["What did you want to be when you grew up?", "Kim chciałeś zostać, jak dorośniesz?"],
        ],
        coll: ["grow up fast", "where did you grow up?"],
        family: "grow – grew – grown · grown-up (dorosły, potocznie)",
      },
      {
        en: "move out", pl: "wyprowadzić się", extra: true,
        examples: [
          ["I moved out of my parents' place when I was 24.", "Wyprowadziłem się od rodziców, gdy miałem 24 lata."],
          ["Rent is so expensive that many young people can't afford to move out.", "Czynsze są tak drogie, że wielu młodych nie stać na wyprowadzkę."],
        ],
        coll: ["move out of your parents' house", "move in (wprowadzić się)", "move in with sb (zamieszkać z kimś)"],
        mistake: "„Wyprowadzić się z domu” = move out (OF the house) – nie „move from home”.",
      },
      {
        en: "make ends meet", pl: "wiązać koniec z końcem", extra: true,
        examples: [
          ["With rent and bills, it's hard to make ends meet on one salary.", "Przy czynszu i rachunkach trudno związać koniec z końcem z jednej pensji."],
          ["I took a second job just to make ends meet.", "Wziąłem drugą pracę, żeby jakoś wiązać koniec z końcem."],
        ],
        coll: ["struggle to make ends meet", "barely make ends meet"],
      },
      {
        en: "pay the bills", pl: "płacić rachunki", extra: true,
        examples: [
          ["I pay the bills online on the 10th of every month.", "Płacę rachunki przez internet dziesiątego każdego miesiąca."],
          ["Music doesn't pay the bills, so I work in an office.", "Z muzyki nie da się utrzymać, więc pracuję w biurze."],
        ],
        coll: ["pay the bills on time", "utility bills (rachunki za media)", "the electricity bill"],
      },
      {
        en: "make an appointment", pl: "umówić się na wizytę", extra: true,
        examples: [
          ["I need to make an appointment with the dentist.", "Muszę umówić się do dentysty."],
          ["Can I make an appointment for Tuesday morning?", "Czy mogę umówić się na wtorek rano?"],
        ],
        coll: ["make / book an appointment", "cancel an appointment", "a doctor's appointment"],
        mistake: "Wizyta u lekarza to appointment, nie „visit” ani „meeting”. Meeting = spotkanie (np. w pracy).",
      },
      {
        en: "make a decision", pl: "podjąć decyzję", extra: true,
        examples: [
          ["Never make a decision when you're angry.", "Nigdy nie podejmuj decyzji, kiedy jesteś zły."],
          ["I have to make a decision by Friday.", "Muszę podjąć decyzję do piątku."],
        ],
        coll: ["make a quick decision", "a tough decision", "decide to do sth"],
        mistake: "Po angielsku decyzję się ROBI (make), nie „take” – make a decision. (Take a decision też istnieje, ale rzadziej.)",
      },
      {
        en: "take responsibility for", pl: "wziąć odpowiedzialność za", extra: true,
        examples: [
          ["Adults take responsibility for their mistakes.", "Dorośli biorą odpowiedzialność za swoje błędy."],
          ["Nobody wants to take responsibility for the delay.", "Nikt nie chce wziąć odpowiedzialności za opóźnienie."],
        ],
      },
      {
        en: "independent", pl: "niezależny, samodzielny", extra: true,
        examples: [
          ["She became financially independent at 22.", "Stała się finansowo niezależna w wieku 22 lat."],
          ["My son is very independent – he cooks for himself.", "Mój syn jest bardzo samodzielny – sam sobie gotuje."],
        ],
        coll: ["financially independent", "independent of sb"],
        family: "independence (n) · independent (adj) ↔ dependent (zależny)",
        mistake: "Niezależny OD = independent OF (nie: from).",
      },
      {
        en: "be underage", pl: "być niepełnoletnim", extra: true,
        examples: [
          ["They didn't let him into the club because he was underage.", "Nie wpuścili go do klubu, bo był niepełnoletni."],
          ["Selling alcohol to underage customers is illegal.", "Sprzedawanie alkoholu nieletnim jest nielegalne."],
        ],
        coll: ["underage drinking", "underage customers"],
      },
      {
        en: "come of age", pl: "osiągnąć pełnoletność", extra: true,
        examples: [["In most countries you come of age at 18.", "W większości krajów pełnoletność osiąga się w wieku 18 lat."]],
      },
      {
        en: "reckless", pl: "lekkomyślny, brawurowy", extra: true,
        examples: [
          ["Young drivers are more likely to be reckless.", "Młodzi kierowcy częściej jeżdżą brawurowo."],
          ["Quitting your job without a plan was a bit reckless.", "Rzucenie pracy bez planu było trochę lekkomyślne."],
        ],
        coll: ["reckless driving", "reckless behaviour"],
        family: "reckless ↔ careful · recklessly (adv)",
      },
      {
        en: "sensible", pl: "rozsądny", extra: true,
        examples: [
          ["That's a sensible idea – let's save some money first.", "To rozsądny pomysł – najpierw zaoszczędźmy trochę pieniędzy."],
          ["Wear sensible shoes, we'll walk a lot.", "Załóż wygodne buty, będziemy dużo chodzić."],
        ],
        mistake: "PUŁAPKA: sensible = rozsądny, a sensitive = wrażliwy!",
      },
      {
        en: "turnout", pl: "frekwencja", extra: true,
        examples: [["Voter turnout among young people is often low.", "Frekwencja wśród młodych wyborców jest często niska."]],
        coll: ["high / low turnout", "voter turnout"],
      },
      {
        en: "be entitled to", pl: "mieć prawo do", extra: true,
        examples: [
          ["Every citizen over 18 is entitled to vote.", "Każdy obywatel powyżej 18 lat ma prawo głosować."],
          ["You're entitled to a refund if the product is broken.", "Masz prawo do zwrotu pieniędzy, jeśli produkt jest uszkodzony."],
        ],
        coll: ["be entitled to a refund", "be entitled to do sth"],
      },
      {
        en: "take risks", pl: "ryzykować, podejmować ryzyko", extra: true,
        examples: [
          ["Teenagers take more risks when their friends are watching.", "Nastolatki bardziej ryzykują, kiedy patrzą na nich znajomi."],
          ["I don't like taking risks with money.", "Nie lubię ryzykować pieniędzmi."],
        ],
        coll: ["take a risk", "a risky decision", "it's not worth the risk"],
      },
      {
        en: "settle down", pl: "ustatkować się", extra: true,
        examples: [
          ["My parents keep asking when I'm going to settle down.", "Rodzice ciągle pytają, kiedy się ustatkuję."],
          ["He travelled for years before he settled down in Gdańsk.", "Podróżował latami, zanim osiadł w Gdańsku."],
        ],
      },
    ],
    phrases: [
      { en: "It's not about age, it's about how you handle responsibility.", pl: "Nie chodzi o wiek, tylko o to, jak radzisz sobie z odpowiedzialnością." },
      { en: "By law, you're an adult at 18, but in real life it takes longer.", pl: "W świetle prawa jesteś dorosły w wieku 18 lat, ale w życiu trwa to dłużej." },
      { en: "Research shows that people who vote early keep voting later.", pl: "Badania pokazują, że ci, którzy głosują wcześnie, głosują też później." },
      { en: "I'd argue that 16-year-olds are mature enough to vote.", pl: "Powiedziałbym, że 16-latkowie są wystarczająco dojrzali, żeby głosować." },
      { en: "It depends on the situation.", pl: "To zależy od sytuacji." },
      { en: "When I was your age, I…", pl: "Kiedy byłem w twoim wieku, ja…" },
      { en: "I didn't feel like an adult until…", pl: "Nie czułem się dorosły, dopóki nie…" },
      { en: "That's easier said than done.", pl: "Łatwiej powiedzieć, niż zrobić." },
    ],
    dialogues: [
      {
        title: "Wyprowadzka od rodziców", setting: "Dwoje znajomych przy kawie",
        lines: [
          ["Tom", "So, how's life in your new flat?", "No i jak życie w nowym mieszkaniu?"],
          ["Ola", "Honestly? Adulting is harder than I thought.", "Szczerze? Bycie dorosłym jest trudniejsze, niż myślałam."],
          ["Tom", "Why? What's the problem?", "Dlaczego? Jaki jest problem?"],
          ["Ola", "Rent, bills, cooking… I barely make ends meet.", "Czynsz, rachunki, gotowanie… ledwo wiążę koniec z końcem."],
          ["Tom", "I know the feeling. I moved out at 23 and it was a shock.", "Znam to uczucie. Wyprowadziłem się w wieku 23 lat i to był szok."],
          ["Ola", "Yesterday I forgot to pay the electricity bill.", "Wczoraj zapomniałam zapłacić za prąd."],
          ["Tom", "Set up a direct debit. Then you don't have to remember.", "Ustaw polecenie zapłaty. Wtedy nie musisz pamiętać."],
          ["Ola", "That's a sensible idea. I'll do it tonight.", "To rozsądny pomysł. Zrobię to dziś wieczorem."],
          ["Tom", "See? You're handling it better than you think.", "Widzisz? Radzisz sobie lepiej, niż myślisz."],
        ],
      },
      {
        title: "Czy 16-latkowie powinni głosować?", setting: "Dyskusja na zajęciach",
        lines: [
          ["Anna", "Do you think the voting age should be lowered to 16?", "Myślisz, że wiek wyborczy powinien zostać obniżony do 16 lat?"],
          ["Mark", "I'm not sure. Most 16-year-olds aren't interested in politics.", "Nie jestem pewien. Większość 16-latków nie interesuje się polityką."],
          ["Anna", "But many adults aren't interested either, and they can vote.", "Ale wielu dorosłych też się nie interesuje, a mogą głosować."],
          ["Mark", "Fair point. But are teenagers mature enough to decide?", "Słuszna uwaga. Ale czy nastolatki są wystarczająco dojrzałe, żeby decydować?"],
          ["Anna", "Research shows that in calm situations they think like adults.", "Badania pokazują, że w spokojnych sytuacjach myślą jak dorośli."],
          ["Mark", "So the problem is only with emotions and peer pressure?", "Czyli problem jest tylko z emocjami i presją rówieśników?"],
          ["Anna", "Exactly. And voting isn't a decision you make in a rush.", "Dokładnie. A głosowanie to nie decyzja, którą podejmuje się w pośpiechu."],
          ["Mark", "OK, you've convinced me. Maybe it's not such a bad idea.", "OK, przekonałaś mnie. Może to nie taki zły pomysł."],
        ],
      },
    ],
    sentences: [
      { pl: "Oddałem głos po raz pierwszy, kiedy miałem 18 lat.", en: "I cast my vote for the first time when I was 18.||I cast my first vote when I was 18.||I voted for the first time when I was 18." },
      { pl: "Myślę, że 16-latkowie są wystarczająco dojrzali, żeby głosować.", en: "I think 16-year-olds are mature enough to vote.||I think that 16-year-olds are mature enough to vote." },
      { pl: "Dojrzałość nie zależy od wieku.", en: "Maturity doesn't depend on age.||Maturity does not depend on age." },
      { pl: "Wyprowadziłem się od rodziców, kiedy miałem 20 lat.", en: "I moved out of my parents' house when I was 20.||I moved out of my parents' place when I was 20.||I moved out when I was 20." },
      { pl: "Ledwo wiążę koniec z końcem.", en: "I barely make ends meet.||I can barely make ends meet." },
      { pl: "Zapomniałem zapłacić rachunek za prąd.", en: "I forgot to pay the electricity bill." },
      { pl: "Muszę umówić się do dentysty.", en: "I need to make an appointment with the dentist.||I have to make an appointment with the dentist.||I need to book an appointment with the dentist." },
      { pl: "Trudno podejmować dobre decyzje pod presją rówieśników.", en: "It's hard to make good decisions under peer pressure.||It is hard to make good decisions under peer pressure.||It's difficult to make good decisions under peer pressure." },
      { pl: "Czy uważasz, że wiek wyborczy powinien zostać obniżony?", en: "Do you think the voting age should be lowered?" },
      { pl: "W Brazylii głosowanie jest obowiązkowe od 18 roku życia.", en: "In Brazil voting is compulsory from 18.||Voting is compulsory from 18 in Brazil.||In Brazil, voting is compulsory from the age of 18." },
      { pl: "Nie martw się, poradzę sobie z tym.", en: "Don't worry, I can handle it.||Don't worry, I'll handle it." },
      { pl: "On jest bardzo dojrzały jak na swój wiek.", en: "He is very mature for his age." },
      { pl: "Kiedy byłem nastolatkiem, często ryzykowałem.", en: "When I was a teenager, I often took risks.||I often took risks when I was a teenager." },
      { pl: "Dorastałem w małym mieście.", en: "I grew up in a small town." },
      { pl: "Nie czułem się dorosły, dopóki nie zacząłem płacić rachunków.", en: "I didn't feel like an adult until I started paying the bills.||I didn't feel like an adult until I started paying bills." },
      { pl: "Kiedy się ustatkujesz?", en: "When are you going to settle down?||When will you settle down?" },
    ],
    grammar: [
      {
        title: "enough – wystarczająco",
        explain: "Przymiotnik <b>PRZED</b> enough: <b>old enough</b>, <b>mature enough to vote</b>. Rzeczownik <b>PO</b> enough: <b>enough money</b>, <b>enough time</b>. Najczęstszy błąd Polaków: „enough old” ✗.",
        examples: [["She's old enough to drive.", "Jest wystarczająco dorosła, żeby prowadzić."], ["I don't earn enough money to move out.", "Nie zarabiam wystarczająco dużo, żeby się wyprowadzić."], ["Are you sure you're strong enough?", "Na pewno jesteś wystarczająco silny?"]],
      },
      {
        title: "keep + -ing – ciągle / nadal coś robić",
        explain: "<b>keep + czasownik z -ing</b> = robić coś dalej albo w kółko. Często z irytacją: <b>He keeps calling me!</b>",
        examples: [["The brain keeps developing until our mid-20s.", "Mózg rozwija się aż do około 25 roku życia."], ["My parents keep asking when I'll get married.", "Rodzice ciągle pytają, kiedy wezmę ślub."], ["Keep going, you're almost there!", "Nie przestawaj, już prawie!"]],
      },
      {
        title: "be more likely to – częściej, z większym prawdopodobieństwem",
        explain: "<b>be (more / less) likely to + podstawa</b>. Bardzo naturalny sposób mówienia o tendencjach – zamiast „often”.",
        examples: [["Young drivers are more likely to have accidents.", "Młodzi kierowcy częściej mają wypadki."], ["People who vote at 16 are more likely to keep voting.", "Osoby głosujące w wieku 16 lat częściej głosują dalej."], ["It's likely to rain later.", "Później prawdopodobnie będzie padać."]],
      },
      {
        title: "should be + 3. forma – „powinien zostać …”",
        explain: "Strona bierna z modalnym: <b>should / can / must + be + 3. forma</b>. <b>The voting age should be lowered.</b> = Wiek wyborczy powinien zostać obniżony.",
        examples: [["The voting age should be lowered.", "Wiek wyborczy powinien zostać obniżony."], ["This form must be signed by a parent.", "Ten formularz musi zostać podpisany przez rodzica."]],
      },
    ],
    speaking: [
      {
        q: "When did you first feel like an adult?", qPl: "Kiedy pierwszy raz poczułeś się dorosły?",
        model: "Honestly, I didn't feel like an adult at 18. I think it happened when I moved out and started paying my own bills. The first month was a shock – I realised how expensive everything is. That's when I understood what adulting really means.",
      },
      {
        q: "Should 16-year-olds be allowed to vote? Why / why not?", qPl: "Czy 16-latkowie powinni móc głosować? Dlaczego?",
        model: "I'd argue that they should. Voting is a calm decision – you have time to think and ask for advice, and research shows teenagers are mature enough for that. On the other hand, many of them aren't interested in politics. But if they start early, they're more likely to keep voting.",
      },
      {
        q: "What \"adulting\" tasks do you hate the most?", qPl: "Których „dorosłych” obowiązków najbardziej nie znosisz?",
        model: "I really hate dealing with official letters and making phone calls to make appointments. Paying the bills is OK because I do it online, but cleaning the bathroom is definitely the worst part of adulting.",
      },
      {
        q: "Have you ever done something stupid because of peer pressure?", qPl: "Czy zrobiłeś kiedyś coś głupiego pod presją rówieśników?",
        model: "Yes, when I was about fifteen my friends dared me to jump off a bridge into a river. It was really reckless – the water was shallow. Luckily nothing happened, but now I know it was peer pressure, not courage.",
      },
    ],
    notes: [
      "Większość krajów: wiek wyborczy 18. Od 16 lat we wszystkich wyborach: Austria (pierwszy kraj UE, 2007), Brazylia (1988), Ekwador (2008), Argentyna (2012), Malta (2018), Kuba, Nikaragua.",
      "Szkocja: 16-latkowie głosowali w referendum niepodległościowym 2014; Szkocja i Walia – w niektórych wyborach.",
      "Niemcy i Belgia: od 16 lat w wyborach do Parlamentu Europejskiego (Belgia 2022, Niemcy 2023).",
      "Brazylia i Argentyna: głosowanie dobrowolne w wieku 16–17, obowiązkowe od 18.",
      "Wielka Brytania zapowiedziała obniżenie wieku wyborczego do 16 lat.",
      "Badania (Austria, Szkocja, Niemcy): kto pierwszy raz głosował w wieku 16–17 lat, częściej głosuje też po dwudziestce.",
      "Cold cognition – decyzje na spokojnie (głosowanie, wybór kursu, zgoda): dojrzałość ok. 16 lat. Hot cognition – emocje, pośpiech, presja (kłótnia, ryzykowne wyzwanie, impreza): dojrzałość po 18, aż do ok. 20–25 lat.",
      "Kora przedczołowa (planowanie, kontrola impulsów) rozwija się do ok. 25 r.ż. – ale to ogólna tendencja, a nie magiczna granica.",
    ],
  },
];
