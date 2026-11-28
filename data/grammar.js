// Schematy budowania zdań. Każdy schemat: wyjaśnienie po polsku, wzór,
// i zdania do tłumaczenia PL → EN (alternatywy po angielsku oddzielone "||").
export const PATTERNS = [
  {
    id: "tobe", title: "Być: am / is / are",
    formula: "I am · he/she/it is · you/we/they are",
    explain: "Czasownik „być” zmienia formę zależnie od osoby. Przeczenie: dodaj <b>not</b> (isn't, aren't). Pytanie: przestaw kolejność – <b>Are you…?</b> <b>Is she…?</b> Po angielsku zdanie ZAWSZE ma podmiot: „Jest zimno” = <b>It is cold</b>.",
    examples: [["I'm tired.", "Jestem zmęczony."], ["Is she at home?", "Czy ona jest w domu?"], ["It's late.", "Jest późno."]],
    sentences: [
      ["Jestem zmęczony.", "I am tired."],
      ["Ona jest moją siostrą.", "She is my sister."],
      ["Jesteśmy w domu.", "We are at home."],
      ["Czy jesteś głodny?", "Are you hungry?"],
      ["On nie jest zajęty.", "He is not busy."],
      ["Jest zimno.", "It is cold."],
      ["Gdzie są moje klucze?", "Where are my keys?"],
      ["Czy to jest drogie?", "Is it expensive?||Is this expensive?"],
      ["Oni nie są gotowi.", "They are not ready."],
      ["Jest już późno.", "It is already late.||It is late already."],
    ],
  },
  {
    id: "thereis", title: "Jest / są (istnieje): there is / there are",
    formula: "There is + l. poj. · There are + l. mn.",
    explain: "Gdy mówisz, że coś <b>gdzieś jest/istnieje</b>, zaczynasz od <b>there is / there are</b>. „W pokoju jest stół” = <b>There is a table in the room</b> (nie: In the room is a table). Pytanie: <b>Is there…? Are there…?</b>",
    examples: [["There is a bank near here.", "Niedaleko jest bank."], ["Are there any questions?", "Czy są jakieś pytania?"]],
    sentences: [
      ["W lodówce jest mleko.", "There is milk in the fridge.||There is some milk in the fridge."],
      ["W pokoju są dwa krzesła.", "There are two chairs in the room."],
      ["Czy jest tu bank?", "Is there a bank here?"],
      ["Nie ma problemu.", "There is no problem."],
      ["Czy są jakieś pytania?", "Are there any questions?"],
      ["W moim mieście jest dużo parków.", "There are a lot of parks in my city.||There are many parks in my city."],
      ["Nie ma czasu.", "There is no time."],
      ["Było dużo ludzi.", "There were a lot of people.||There were many people."],
    ],
  },
  {
    id: "presimple", title: "Present Simple – rutyna i fakty",
    formula: "I/you/we/they work · he/she/it works · do/does + not · Do you…? Does she…?",
    explain: "Używasz do <b>nawyków, faktów, stałych sytuacji</b> (zawsze, zwykle, co tydzień). W 3. osobie (he/she/it) dodajesz <b>-s</b>: she works. W pytaniu i przeczeniu potrzebujesz pomocnika <b>do/does</b>, a czasownik wraca do podstawy: <b>Does she work?</b> (nie: Does she works).",
    examples: [["I work in an office.", "Pracuję w biurze."], ["She doesn't eat meat.", "Ona nie je mięsa."], ["Do you like coffee?", "Lubisz kawę?"]],
    sentences: [
      ["Pracuję w biurze.", "I work in an office."],
      ["Ona mieszka w Krakowie.", "She lives in Krakow.||She lives in Kraków."],
      ["Nie lubię kawy.", "I don't like coffee."],
      ["Czy on pracuje w weekendy?", "Does he work at weekends?||Does he work on weekends?"],
      ["Zwykle wstaję o siódmej.", "I usually get up at seven."],
      ["Mój brat nie je mięsa.", "My brother doesn't eat meat."],
      ["Gdzie mieszkasz?", "Where do you live?"],
      ["Co robisz w wolnym czasie?", "What do you do in your free time?"],
      ["Ona zawsze pije herbatę rano.", "She always drinks tea in the morning."],
      ["Ile to kosztuje?", "How much does it cost?||How much is it?"],
      ["Czy rozumiesz?", "Do you understand?"],
      ["On nigdy się nie spóźnia.", "He is never late."],
    ],
  },
  {
    id: "prescont", title: "Present Continuous – teraz, w tym okresie",
    formula: "am/is/are + czasownik-ing",
    explain: "Coś dzieje się <b>właśnie teraz</b> albo <b>w tym okresie</b> (now, at the moment, these days). Też dla <b>ustalonych planów</b>: I'm meeting him tomorrow. Uwaga: czasowniki stanu (know, like, want, need, understand) zwykle NIE mają -ing.",
    examples: [["I'm reading a book.", "Czytam (teraz) książkę."], ["What are you doing?", "Co robisz?"], ["I'm meeting Tom tomorrow.", "Jutro spotykam się z Tomem."]],
    sentences: [
      ["Teraz pracuję.", "I am working now."],
      ["Co robisz?", "What are you doing?"],
      ["Ona rozmawia przez telefon.", "She is talking on the phone."],
      ["Pada deszcz.", "It is raining."],
      ["Nie oglądam telewizji, czytam.", "I am not watching TV, I am reading."],
      ["Czy on śpi?", "Is he sleeping?"],
      ["W tym miesiącu uczę się dużo.", "I am studying a lot this month.||I am learning a lot this month."],
      ["Jutro spotykam się z przyjacielem.", "I am meeting a friend tomorrow.||I am meeting my friend tomorrow."],
      ["Dokąd idziesz?", "Where are you going?"],
    ],
  },
  {
    id: "pastsimple", title: "Past Simple – zakończona przeszłość",
    formula: "worked / went (2. forma) · didn't + podstawa · Did you…?",
    explain: "Zakończone wydarzenie w przeszłości, często z określeniem czasu (yesterday, last week, in 2020, ago). Regularne: <b>-ed</b>. Nieregularne trzeba znać (go → went). W pytaniu i przeczeniu: <b>did</b> + podstawa: <b>Did you go?</b> <b>I didn't go</b> (nie: didn't went).",
    examples: [["I went to London last year.", "W zeszłym roku pojechałem do Londynu."], ["Did you see it?", "Widziałeś to?"], ["She didn't call.", "Nie zadzwoniła."]],
    sentences: [
      ["Wczoraj pracowałem do późna.", "I worked late yesterday.||Yesterday I worked late."],
      ["Pojechaliśmy do Londynu w zeszłym roku.", "We went to London last year."],
      ["Ona nie zadzwoniła.", "She didn't call."],
      ["Czy widziałeś ten film?", "Did you see this film?||Did you see the film?||Did you see this movie?||Did you see the movie?"],
      ["Kupiłem nowy telefon.", "I bought a new phone."],
      ["Co robiłeś w weekend?", "What did you do at the weekend?||What did you do on the weekend?||What did you do last weekend?"],
      ["Nie spałem dobrze.", "I didn't sleep well."],
      ["Gdzie się poznaliście?", "Where did you meet?"],
      ["Spotkałem go dwa dni temu.", "I met him two days ago."],
      ["Byłem bardzo zmęczony.", "I was very tired."],
      ["Czy byli w domu?", "Were they at home?"],
    ],
  },
  {
    id: "presperfect", title: "Present Perfect – doświadczenie i skutek teraz",
    formula: "have/has + 3. forma (worked, been, seen)",
    explain: "Łączy przeszłość z teraźniejszością: <b>doświadczenie życiowe</b> (Have you ever…?), <b>skutek widoczny teraz</b> (I've lost my keys), oraz z <b>for/since</b> – jak długo coś trwa do teraz. Nie łączy się z konkretnym czasem w przeszłości (yesterday → Past Simple). „Mieszkam tu od 5 lat” = <b>I have lived here for five years</b> (nie: I live here since…).",
    examples: [["I've never been to Spain.", "Nigdy nie byłem w Hiszpanii."], ["She has just left.", "Właśnie wyszła."], ["I've known him for years.", "Znam go od lat."]],
    sentences: [
      ["Nigdy nie byłem w Hiszpanii.", "I have never been to Spain."],
      ["Czy kiedykolwiek jadłeś sushi?", "Have you ever eaten sushi?"],
      ["Zgubiłem klucze.", "I have lost my keys."],
      ["Ona właśnie wyszła.", "She has just left."],
      ["Mieszkam tutaj od pięciu lat.", "I have lived here for five years."],
      ["Znam go od 2015 roku.", "I have known him since 2015."],
      ["Jeszcze nie skończyłem.", "I haven't finished yet."],
      ["Czy już jadłeś?", "Have you eaten yet?||Have you already eaten?"],
      ["Jak długo się znacie?", "How long have you known each other?"],
      ["Widziałem ten film dwa razy.", "I have seen this film twice.||I have seen this movie twice."],
    ],
  },
  {
    id: "future", title: "Przyszłość: will / going to",
    formula: "will + podstawa (decyzja teraz, przewidywanie) · am/is/are going to + podstawa (plan)",
    explain: "<b>will</b> – decyzja podjęta w chwili mówienia, obietnica, przewidywanie (I'll help you). <b>going to</b> – zamiar, plan już wcześniej (I'm going to buy a car). Przeczenie will: <b>won't</b>.",
    examples: [["I'll call you later.", "Zadzwonię do ciebie później."], ["I'm going to learn Spanish.", "Zamierzam uczyć się hiszpańskiego."], ["It won't take long.", "To nie zajmie długo."]],
    sentences: [
      ["Zadzwonię do ciebie później.", "I will call you later."],
      ["Pomogę ci.", "I will help you."],
      ["Zamierzam kupić samochód.", "I am going to buy a car."],
      ["Co będziesz robić jutro?", "What are you going to do tomorrow?||What will you do tomorrow?"],
      ["To nie zajmie długo.", "It won't take long."],
      ["Myślę, że będzie padać.", "I think it will rain."],
      ["Ona zamierza zmienić pracę.", "She is going to change her job.||She is going to change jobs."],
      ["Czy przyjdziesz na imprezę?", "Will you come to the party?||Are you coming to the party?"],
      ["Nie zapomnę.", "I won't forget."],
    ],
  },
  {
    id: "questions", title: "Pytania – szyk i słówka pytające",
    formula: "Słówko pytające + pomocnik (do/does/did/is/are/have/can) + podmiot + czasownik",
    explain: "Po angielsku pytanie wymaga <b>pomocnika przed podmiotem</b>. Wzór: <b>Where + do + you + live?</b> Wyjątek: gdy pytasz o podmiot (who/what robi) – bez do: <b>Who called?</b> <b>What happened?</b>",
    examples: [["Where do you work?", "Gdzie pracujesz?"], ["Why did she leave?", "Dlaczego wyszła?"], ["Who told you?", "Kto ci powiedział?"]],
    sentences: [
      ["Gdzie pracujesz?", "Where do you work?"],
      ["Dlaczego ona wyszła?", "Why did she leave?"],
      ["Kto ci powiedział?", "Who told you?"],
      ["Co się stało?", "What happened?"],
      ["Jak długo się uczysz angielskiego?", "How long have you been learning English?||How long have you learned English?"],
      ["Jak często chodzisz na siłownię?", "How often do you go to the gym?"],
      ["Ile masz lat?", "How old are you?"],
      ["Który wolisz?", "Which one do you prefer?||Which do you prefer?"],
      ["O czym myślisz?", "What are you thinking about?"],
      ["Z kim mieszkasz?", "Who do you live with?"],
      ["Kiedy zaczyna się film?", "When does the film start?||When does the movie start?"],
      ["Czy możesz mi pomóc?", "Can you help me?"],
    ],
  },
  {
    id: "modals", title: "Can / could / should / must / have to",
    formula: "modalny + podstawa (bez to): I can swim · You should go",
    explain: "<b>can</b> – umiem/mogę · <b>could</b> – mogłem / mógłbym (uprzejmie) · <b>should</b> – powinienem (rada) · <b>must</b> – muszę (wewnętrzny przymus) · <b>have to</b> – muszę (zasady, okoliczności) · <b>don't have to</b> – nie muszę · <b>mustn't</b> – nie wolno. Po modalnym nie ma <b>to</b> ani <b>-s</b>: she can (nie: she cans / can to).",
    examples: [["You should see a doctor.", "Powinieneś iść do lekarza."], ["I have to work tomorrow.", "Jutro muszę pracować."], ["You don't have to come.", "Nie musisz przychodzić."]],
    sentences: [
      ["Umiem pływać.", "I can swim."],
      ["Czy mógłbyś mi pomóc?", "Could you help me?"],
      ["Powinieneś iść do lekarza.", "You should see a doctor.||You should go to the doctor."],
      ["Jutro muszę pracować.", "I have to work tomorrow."],
      ["Nie musisz przychodzić.", "You don't have to come."],
      ["Nie wolno tu palić.", "You mustn't smoke here.||You can't smoke here."],
      ["Nie mogłem spać.", "I couldn't sleep."],
      ["Co powinienem zrobić?", "What should I do?"],
      ["Ona nie umie prowadzić.", "She can't drive."],
      ["Czy mogę zapłacić kartą?", "Can I pay by card?"],
    ],
  },
  {
    id: "wouldlike", title: "Chciałbym: I'd like / I want / I'd rather",
    formula: "I'd like + rzeczownik / to + czasownik · I'd rather + podstawa",
    explain: "<b>I'd like</b> (I would like) to uprzejme „chciałbym”. Po nim: rzeczownik (I'd like a coffee) albo <b>to</b> + czasownik (I'd like to go). <b>I'd rather</b> = wolałbym, bez „to”: I'd rather stay home.",
    examples: [["I'd like a table for two.", "Poproszę stolik dla dwojga."], ["Would you like to come?", "Chciałbyś przyjść?"], ["I'd rather stay at home.", "Wolałbym zostać w domu."]],
    sentences: [
      ["Chciałbym kawę.", "I would like a coffee.||I would like coffee."],
      ["Chciałbym zamówić.", "I would like to order."],
      ["Czy chciałbyś przyjść?", "Would you like to come?"],
      ["Wolałbym zostać w domu.", "I would rather stay at home.||I would rather stay home."],
      ["Co chciałbyś zjeść?", "What would you like to eat?"],
      ["Chcę odpocząć.", "I want to rest.||I want to relax."],
      ["Ona chce, żebym jej pomógł.", "She wants me to help her."],
    ],
  },
  {
    id: "ing_to", title: "Czasownik + -ing czy + to?",
    formula: "enjoy/like/avoid/finish + -ing · want/decide/plan/need/hope + to",
    explain: "Po niektórych czasownikach stoi <b>-ing</b>: enjoy, mind, avoid, finish, keep, stop, suggest, look forward to. Po innych <b>to + podstawa</b>: want, need, decide, plan, hope, try, learn, forget, promise, afford. Po przyimku (about, of, at, before, after) zawsze <b>-ing</b>: I'm good at cooking.",
    examples: [["I enjoy cooking.", "Lubię gotować."], ["I decided to quit.", "Zdecydowałem się odejść."], ["I'm thinking about moving.", "Myślę o przeprowadzce."]],
    sentences: [
      ["Lubię gotować.", "I enjoy cooking.||I like cooking.||I like to cook."],
      ["Zdecydowałem się zmienić pracę.", "I decided to change my job.||I decided to change jobs."],
      ["Muszę się więcej uczyć.", "I need to study more.||I need to learn more."],
      ["Skończyłem pracować o piątej.", "I finished working at five."],
      ["Myślę o przeprowadzce.", "I am thinking about moving."],
      ["Nie mogę się doczekać spotkania z tobą.", "I am looking forward to meeting you.||I am looking forward to seeing you."],
      ["Staram się mniej pracować.", "I am trying to work less."],
      ["Unikam jedzenia słodyczy.", "I avoid eating sweets."],
      ["Nie stać mnie na kupno domu.", "I can't afford to buy a house."],
    ],
  },
  {
    id: "compare", title: "Porównania: -er / more / the most / as … as",
    formula: "krótkie: cheaper, the cheapest · długie: more expensive, the most expensive · as … as",
    explain: "Krótkie przymiotniki: <b>-er / the -est</b> (big → bigger → the biggest). Długie: <b>more / the most</b> (more interesting). Nieregularne: good – better – the best, bad – worse – the worst. „Niż” = <b>than</b>. „Tak … jak” = <b>as … as</b>. „Coraz bardziej” = <b>more and more</b>.",
    examples: [["London is bigger than Warsaw.", "Londyn jest większy niż Warszawa."], ["It's the best day of my life.", "To najlepszy dzień mojego życia."], ["She's as tall as me.", "Ona jest tak wysoka jak ja."]],
    sentences: [
      ["Mój brat jest starszy ode mnie.", "My brother is older than me.||My brother is older than I am."],
      ["To jest najlepsza restauracja w mieście.", "This is the best restaurant in the city.||This is the best restaurant in town."],
      ["Angielski jest łatwiejszy niż polski.", "English is easier than Polish."],
      ["Ten telefon jest droższy.", "This phone is more expensive."],
      ["Dzisiaj jest gorzej niż wczoraj.", "Today is worse than yesterday.||It is worse today than yesterday."],
      ["Ona jest tak wysoka jak ja.", "She is as tall as me.||She is as tall as I am."],
      ["To nie jest tak trudne, jak myślałem.", "It is not as difficult as I thought.||It isn't as hard as I thought."],
      ["To była najgorsza decyzja w moim życiu.", "It was the worst decision of my life."],
    ],
  },
  {
    id: "conditionals", title: "Jeśli…: zdania warunkowe (0, 1, 2)",
    formula: "If + present, will… · If + past, would…",
    explain: "<b>Typ 1</b> (realne): If + Present Simple, will + podstawa – <b>If it rains, I'll stay home</b>. Uwaga: po <b>if</b> nie ma will! <b>Typ 2</b> (nierealne, hipotetyczne): If + Past Simple, would + podstawa – <b>If I had more time, I would travel</b>. „Gdybym był tobą” = <b>If I were you</b>.",
    examples: [["If it rains, I'll stay at home.", "Jeśli będzie padać, zostanę w domu."], ["If I were you, I'd say yes.", "Na twoim miejscu zgodziłbym się."]],
    sentences: [
      ["Jeśli będzie padać, zostanę w domu.", "If it rains, I will stay at home.||If it rains, I will stay home.||I will stay at home if it rains."],
      ["Jeśli będziesz miał czas, zadzwoń do mnie.", "If you have time, call me.||Call me if you have time."],
      ["Gdybym miał więcej pieniędzy, kupiłbym dom.", "If I had more money, I would buy a house.||I would buy a house if I had more money."],
      ["Na twoim miejscu poszedłbym do lekarza.", "If I were you, I would see a doctor.||If I were you, I would go to the doctor."],
      ["Co byś zrobił, gdybyś wygrał na loterii?", "What would you do if you won the lottery?"],
      ["Jeśli się nie pospieszysz, spóźnisz się.", "If you don't hurry, you will be late."],
      ["Gdybym mógł, pomógłbym ci.", "If I could, I would help you.||I would help you if I could."],
    ],
  },
  {
    id: "articles", title: "A / an / the / brak przedimka",
    formula: "a/an – jeden z wielu, pierwszy raz · the – konkretny, wiadomo który · Ø – ogólnie, l. mn./niepoliczalne",
    explain: "<b>a</b> przed spółgłoską, <b>an</b> przed samogłoską w wymowie (an hour, a university). Zawód: <b>I'm a teacher</b> (z a!). <b>the</b> – gdy wiadomo, o który chodzi, lub jest jedyny (the sun). Mówiąc ogólnie bez przedimka: <b>I like dogs</b>, <b>Life is short</b>.",
    examples: [["I'm a nurse.", "Jestem pielęgniarką."], ["Close the door, please.", "Zamknij drzwi, proszę."], ["I love music.", "Kocham muzykę."]],
    sentences: [
      ["Jestem nauczycielem.", "I am a teacher."],
      ["Zamknij drzwi, proszę.", "Close the door, please.||Please close the door."],
      ["Kocham muzykę.", "I love music."],
      ["Mam psa i kota.", "I have a dog and a cat.||I've got a dog and a cat."],
      ["Ona jest inżynierem.", "She is an engineer."],
      ["Gdzie jest najbliższy bank?", "Where is the nearest bank?"],
      ["Zjadłem jabłko.", "I ate an apple."],
      ["Życie jest krótkie.", "Life is short."],
    ],
  },
  {
    id: "prepositions", title: "Przyimki czasu i miejsca: in / on / at",
    formula: "at 5 o'clock · on Monday · in July / in 2024 · at home · in London · on the table",
    explain: "<b>Czas:</b> at + godzina (at 7), weekend (at the weekend – UK); on + dzień/data (on Friday, on 5 May); in + miesiąc, rok, pora dnia (in June, in the morning). Ale: <b>at night</b>. <b>Miejsce:</b> at – punkt (at the station, at work, at home); in – w środku (in the car, in Poland); on – na powierzchni (on the wall, on the bus).",
    examples: [["See you on Monday.", "Do zobaczenia w poniedziałek."], ["I was born in 1995.", "Urodziłem się w 1995."], ["She's at work.", "Ona jest w pracy."]],
    sentences: [
      ["Spotkajmy się o szóstej.", "Let's meet at six."],
      ["Do zobaczenia w poniedziałek.", "See you on Monday."],
      ["Urodziłem się w 1995 roku.", "I was born in 1995."],
      ["Ona jest w pracy.", "She is at work."],
      ["Pracuję rano.", "I work in the morning."],
      ["Mieszkam w Polsce.", "I live in Poland."],
      ["Telefon jest na stole.", "The phone is on the table."],
      ["Jesteśmy w autobusie.", "We are on the bus."],
      ["Nie mogę spać w nocy.", "I can't sleep at night."],
      ["Mam urodziny w maju.", "My birthday is in May."],
    ],
  },
  {
    id: "usedto", title: "Kiedyś: used to / be used to",
    formula: "used to + podstawa (kiedyś tak było) · be/get used to + -ing (być przyzwyczajonym)",
    explain: "<b>used to</b> – coś było regularne w przeszłości, ale już nie jest: <b>I used to smoke</b> (kiedyś paliłem). <b>be used to + -ing</b> – być przyzwyczajonym: <b>I'm used to getting up early</b>. <b>get used to</b> – przyzwyczajać się.",
    examples: [["I used to live in Gdańsk.", "Kiedyś mieszkałem w Gdańsku."], ["I'm not used to working at night.", "Nie jestem przyzwyczajony do pracy w nocy."]],
    sentences: [
      ["Kiedyś mieszkałem w Gdańsku.", "I used to live in Gdansk.||I used to live in Gdańsk."],
      ["Kiedyś paliłem.", "I used to smoke."],
      ["Czy kiedyś grałeś w piłkę?", "Did you use to play football?"],
      ["Jestem przyzwyczajony do wczesnego wstawania.", "I am used to getting up early."],
      ["Przyzwyczaiłem się do nowej pracy.", "I got used to my new job.||I have got used to my new job."],
      ["Nie lubiłem kiedyś warzyw.", "I didn't use to like vegetables."],
    ],
  },
  {
    id: "passive", title: "Strona bierna: is made / was built",
    formula: "be + 3. forma (+ by…)",
    explain: "Gdy ważniejsze jest <b>co się dzieje</b> niż kto to robi. Present: <b>is/are + 3. forma</b> (English is spoken here). Past: <b>was/were + 3. forma</b> (It was built in 1900). Polskie „mówi się”, „zbudowano” często tłumaczymy stroną bierną.",
    examples: [["English is spoken here.", "Tu mówi się po angielsku."], ["The house was built in 1920.", "Dom zbudowano w 1920."]],
    sentences: [
      ["Ten dom został zbudowany w 1920 roku.", "This house was built in 1920.||The house was built in 1920."],
      ["Tu mówi się po angielsku.", "English is spoken here."],
      ["Mój samochód został skradziony.", "My car was stolen.||My car has been stolen."],
      ["Spotkanie zostało odwołane.", "The meeting was cancelled.||The meeting was canceled.||The meeting has been cancelled."],
      ["Gdzie to zostało zrobione?", "Where was it made?||Where was this made?"],
      ["Zostałem zaproszony na wesele.", "I was invited to a wedding.||I have been invited to a wedding."],
    ],
  },
  {
    id: "reported", title: "Mowa zależna i „że”: He said that…",
    formula: "say (that) … · tell someone (that) … · ask if/whether …",
    explain: "<b>say</b> – bez osoby: She said (that) she was tired. <b>tell</b> – z osobą: She told <b>me</b> (that)… Pytanie zależne ma szyk zdania twierdzącego: <b>Do you know where the station is?</b> (nie: where is the station). „Czy” = <b>if / whether</b>.",
    examples: [["She told me she was busy.", "Powiedziała mi, że jest zajęta."], ["Do you know where he lives?", "Wiesz, gdzie on mieszka?"]],
    sentences: [
      ["Powiedziała, że jest zmęczona.", "She said she was tired.||She said that she was tired."],
      ["Powiedział mi, że przyjdzie.", "He told me he would come.||He told me that he would come."],
      ["Wiesz, gdzie on mieszka?", "Do you know where he lives?"],
      ["Nie wiem, co robić.", "I don't know what to do."],
      ["Zapytała, czy jestem głodny.", "She asked if I was hungry.||She asked whether I was hungry."],
      ["Czy możesz mi powiedzieć, gdzie jest dworzec?", "Can you tell me where the station is?||Could you tell me where the station is?"],
    ],
  },
];

// Czasowniki nieregularne: podstawa | 2. forma | 3. forma | polski
export const IRREGULAR_RAW = `
be|was/were|been|być
become|became|become|stawać się
begin|began|begun|zaczynać
break|broke|broken|łamać
bring|brought|brought|przynosić
build|built|built|budować
buy|bought|bought|kupować
catch|caught|caught|łapać
choose|chose|chosen|wybierać
come|came|come|przychodzić
cost|cost|cost|kosztować
cut|cut|cut|ciąć
do|did|done|robić
draw|drew|drawn|rysować
drink|drank|drunk|pić
drive|drove|driven|prowadzić (auto)
eat|ate|eaten|jeść
fall|fell|fallen|upadać
feel|felt|felt|czuć
fight|fought|fought|walczyć
find|found|found|znajdować
fly|flew|flown|latać
forget|forgot|forgotten|zapominać
forgive|forgave|forgiven|wybaczać
get|got|got/gotten|dostawać
give|gave|given|dawać
go|went|gone/been|iść
grow|grew|grown|rosnąć
have|had|had|mieć
hear|heard|heard|słyszeć
hide|hid|hidden|chować
hit|hit|hit|uderzać
hold|held|held|trzymać
hurt|hurt|hurt|ranić / boleć
keep|kept|kept|trzymać / zachowywać
know|knew|known|wiedzieć / znać
learn|learnt/learned|learnt/learned|uczyć się
leave|left|left|wyjeżdżać / zostawiać
lend|lent|lent|pożyczać (komuś)
let|let|let|pozwalać
lose|lost|lost|gubić / przegrywać
make|made|made|robić / tworzyć
mean|meant|meant|znaczyć
meet|met|met|spotykać
pay|paid|paid|płacić
put|put|put|kłaść
read|read|read|czytać
ride|rode|ridden|jeździć
ring|rang|rung|dzwonić
rise|rose|risen|wznosić się
run|ran|run|biegać
say|said|said|mówić
see|saw|seen|widzieć
sell|sold|sold|sprzedawać
send|sent|sent|wysyłać
set|set|set|ustawiać
shake|shook|shaken|potrząsać
shine|shone|shone|świecić
shoot|shot|shot|strzelać
show|showed|shown|pokazywać
shut|shut|shut|zamykać
sing|sang|sung|śpiewać
sit|sat|sat|siedzieć
sleep|slept|slept|spać
speak|spoke|spoken|mówić
spend|spent|spent|wydawać / spędzać
stand|stood|stood|stać
steal|stole|stolen|kraść
swim|swam|swum|pływać
take|took|taken|brać
teach|taught|taught|uczyć (kogoś)
tell|told|told|powiedzieć (komuś)
think|thought|thought|myśleć
throw|threw|thrown|rzucać
understand|understood|understood|rozumieć
wake|woke|woken|budzić (się)
wear|wore|worn|nosić (ubranie)
win|won|won|wygrywać
write|wrote|written|pisać
`;
