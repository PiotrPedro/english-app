// Baza słówek: "## temat" a potem linie "english|polski".
// Kolejność ≈ przydatność: najpierw słowa potrzebne do budowania zdań.
// Alternatywy po angielsku oddzielone " / " (każda jest akceptowana).
export const WORDS_RAW = `
## Słowa-klucze (zaimki, pytania, łączniki)
I|ja
you|ty / wy
he|on
she|ona
it|ono / to
we|my
they|oni / one
me|mnie / mi
him|jego / jemu
her|ją / jej
us|nas / nam
them|ich / im
my|mój / moja / moje
your|twój / wasz
his|jego (należący do niego)
our|nasz
their|ich (należący do nich)
this|ten / ta / to (blisko)
that|tamten / tamto; że
these|ci / te (blisko)
those|tamci / tamte
what|co / jaki
who|kto
where|gdzie
when|kiedy
why|dlaczego
how|jak
which|który (z kilku)
how much|ile (niepoliczalne)
how many|ile (policzalne)
how long|jak długo
how often|jak często
and|i
but|ale
or|lub / albo
because|ponieważ / bo
so|więc / tak
if|jeśli / jeżeli
then|wtedy / potem
also|też / również
too|też (na końcu zdania); zbyt
either|też nie (w przeczeniu); którykolwiek
although|chociaż
however|jednak
until|aż do / dopóki
while|podczas gdy
before|przed / zanim
after|po / po tym jak
during|podczas
since|od (jakiegoś czasu); ponieważ
for|dla; przez (czas)
with|z (kimś / czymś)
without|bez
about|o (temacie); około
from|z / od (skąd)
to|do / żeby
in|w
on|na
at|przy / w (punkt, godzina)
into|do (środka)
out of|z (wnętrza)
under|pod
over|nad / ponad
between|między (dwoma)
among|wśród
behind|za (z tyłu)
in front of|przed (miejsce)
next to|obok
near|blisko
across|przez (na drugą stronę)
through|przez (na wskroś)
against|przeciwko
like|jak / podobnie do (np. like me)
than|niż
as|jako; tak jak
there is|jest (istnieje, l. poj.)
there are|są (istnieją, l. mn.)
some|trochę / jakieś
any|jakikolwiek / żaden (w przeczeniu)
no|nie / żaden
every|każdy
each|każdy (z osobna)
all|wszyscy / wszystko
both|obaj / oba
many|wiele (policzalne)
much|dużo (niepoliczalne)
a lot of|dużo / wiele
few|niewiele (policzalne)
little|mało (niepoliczalne); mały
more|więcej / bardziej
most|najwięcej / większość
less|mniej
enough|wystarczająco / dość
only|tylko
just|właśnie / tylko
already|już
yet|jeszcze (nie) / już (w pytaniu)
still|wciąż / nadal
again|znowu
always|zawsze
usually|zwykle
often|często
sometimes|czasami
rarely|rzadko
never|nigdy
ever|kiedykolwiek
very|bardzo
really|naprawdę
quite|całkiem / dość
almost|prawie
maybe / perhaps|może / być może
probably|prawdopodobnie
actually|właściwie / w rzeczywistości
especially|szczególnie
together|razem
alone|sam / samotnie
here|tutaj
there|tam
everywhere|wszędzie
somewhere|gdzieś
nowhere|nigdzie
someone / somebody|ktoś
everyone / everybody|wszyscy / każdy
no one / nobody|nikt
something|coś
everything|wszystko
nothing|nic
anything|cokolwiek / nic (w przeczeniu)

## Czasowniki podstawowe
be|być
have|mieć
do|robić
make|robić / tworzyć
go|iść / jechać
come|przychodzić
get|dostać / stać się / dotrzeć
take|brać / zabierać
give|dawać
say|mówić / powiedzieć
tell|powiedzieć (komuś) / opowiadać
speak|mówić (językiem)
talk|rozmawiać
ask|pytać / prosić
answer|odpowiadać
know|wiedzieć / znać
think|myśleć / sądzić
believe|wierzyć
understand|rozumieć
remember|pamiętać
forget|zapomnieć
learn|uczyć się
study|studiować / uczyć się
teach|uczyć (kogoś)
see|widzieć
look|patrzeć / wyglądać
watch|oglądać
hear|słyszeć
listen|słuchać
feel|czuć (się)
want|chcieć
need|potrzebować
to like|lubić
love|kochać / uwielbiać
hate|nienawidzić
prefer|woleć
to hope|mieć nadzieję
try|próbować / starać się
use|używać
to work|pracować
play|grać / bawić się
live|mieszkać / żyć
stay|zostać / przebywać
leave|wyjść / opuścić / zostawić
arrive|przybyć
return|wrócić / zwrócić
start / begin|zaczynać
finish|kończyć
stop|zatrzymać / przestać
continue|kontynuować
wait|czekać
to open|otwierać
close|zamykać
put|kłaść / położyć
find|znaleźć
lose|zgubić / przegrać
keep|trzymać / zachować
bring|przynieść
buy|kupować
sell|sprzedawać
pay|płacić
spend|wydawać / spędzać
cost|kosztować
pay attention|zwracać uwagę
eat|jeść
drink|pić
cook|gotować
to sleep|spać
wake up|budzić się
get up|wstawać
sit|siedzieć
stand|stać
walk|chodzić / spacerować
run|biegać / prowadzić (firmę)
drive|prowadzić (auto)
ride|jeździć (rowerem, konno)
fly|latać
travel|podróżować
move|ruszać się / przeprowadzać się
carry|nieść / nosić
send|wysyłać
receive|otrzymywać
call|dzwonić / nazywać
write|pisać
read|czytać
show|pokazywać
explain|wyjaśniać
decide|decydować
choose|wybierać
to change|zmieniać
help|pomagać
meet|spotykać / poznawać
visit|odwiedzać
invite|zapraszać
agree|zgadzać się
disagree|nie zgadzać się
allow|pozwalać
let|pozwolić
seem|wydawać się
become|stawać się
happen|zdarzać się
include|zawierać / obejmować
build|budować
grow|rosnąć / hodować
fall|spadać / upadać
break|łamać / psuć
fix / repair|naprawiać
win|wygrywać
fail|ponieść porażkę / nie zdać
pass|zdać / mijać / podać
plan|planować
expect|oczekiwać / spodziewać się
worry|martwić się
mean|znaczyć / mieć na myśli
afford|pozwolić sobie (finansowo)
borrow|pożyczać (od kogoś)
lend|pożyczać (komuś)
to book|rezerwować (np. stolik, hotel)
cancel|odwoływać
check|sprawdzać
follow|podążać / śledzić
improve|poprawiać / ulepszać
manage|zarządzać / dać radę
offer|oferować
prepare|przygotowywać
protect|chronić
provide|zapewniać / dostarczać
reach|osiągać / sięgać
realise / realize|uświadomić sobie
recommend|polecać
reduce|zmniejszać
refuse|odmawiać
suggest|sugerować / proponować
support|wspierać
avoid|unikać
complain|narzekać / reklamować
deal with|radzić sobie z
depend on|zależeć od
look for|szukać
look after|opiekować się
look forward to|nie móc się doczekać
find out|dowiedzieć się
give up|poddać się / rzucić (nałóg)
turn on|włączać
turn off|wyłączać
pick up|podnieść / odebrać
set up|założyć / skonfigurować
run out of|wyczerpać (zapas)
get on with|dogadywać się z
put off|odkładać (na później)
come up with|wymyślić

## Przymiotniki
good|dobry
bad|zły
better|lepszy
best|najlepszy
worse|gorszy
worst|najgorszy
big / large|duży
small|mały
long|długi
short|krótki / niski
tall|wysoki (osoba)
high|wysoki
low|niski
new|nowy
old|stary
young|młody
easy|łatwy
difficult / hard|trudny
important|ważny
interesting|interesujący
boring|nudny
bored|znudzony
interested|zainteresowany
tired|zmęczony
happy|szczęśliwy
sad|smutny
angry|zły (rozgniewany)
afraid / scared|przestraszony
worried|zmartwiony
excited|podekscytowany
nervous|zdenerwowany / spięty
calm|spokojny
busy|zajęty
free|wolny / darmowy
cheap|tani
expensive|drogi
rich|bogaty
poor|biedny
fast / quick|szybki
slow|wolny (powolny)
hot|gorący
warm|ciepły
cold|zimny
early|wczesny / wcześnie
late|późny / spóźniony
right|prawy / właściwy / słuszny
wrong|zły (błędny)
true|prawdziwy
false|fałszywy
possible|możliwy
impossible|niemożliwy
ready|gotowy
sure|pewny
clear|jasny / wyraźny
different|różny / inny
similar|podobny
same|ten sam
full|pełny
empty|pusty
clean|czysty
dirty|brudny
safe|bezpieczny
dangerous|niebezpieczny
healthy|zdrowy
ill / sick|chory
strong|silny
weak|słaby
beautiful|piękny
ugly|brzydki
nice|miły / ładny
kind|życzliwy
friendly|przyjazny
rude|niegrzeczny
polite|uprzejmy
funny|zabawny
serious|poważny
quiet|cichy
loud|głośny
open|otwarty
closed|zamknięty
hungry|głodny
thirsty|spragniony
available|dostępny
comfortable|wygodny
convenient|dogodny / wygodny
necessary|konieczny
useful|przydatny
popular|popularny
famous|sławny
common|powszechny
local|lokalny
main|główny
whole|cały
own|własny
certain|pewien / pewny
responsible|odpowiedzialny
independent|niezależny
mature|dojrzały
reliable|niezawodny / rzetelny
confident|pewny siebie
honest|szczery / uczciwy
lazy|leniwy
patient|cierpliwy
proud|dumny
surprised|zaskoczony
disappointed|rozczarowany
embarrassed|zawstydzony
annoyed|zirytowany
annoying|irytujący

## Czas i kalendarz
time|czas / raz
day|dzień
week|tydzień
month|miesiąc
year|rok
hour|godzina
minute|minuta
second|sekunda
morning|rano / poranek
afternoon|popołudnie
evening|wieczór
night|noc
today|dzisiaj
tomorrow|jutro
yesterday|wczoraj
the day after tomorrow|pojutrze
now|teraz
soon|wkrótce
later|później
recently|ostatnio
lately|ostatnio (w ostatnim czasie)
ago|temu
weekend|weekend
Monday|poniedziałek
Tuesday|wtorek
Wednesday|środa
Thursday|czwartek
Friday|piątek
Saturday|sobota
Sunday|niedziela
holiday|wakacje / święto / urlop
birthday|urodziny
on time|punktualnie
in time|na czas (zdążyć)
deadline|termin (ostateczny)
schedule|harmonogram
appointment|wizyta (umówiona)
past|przeszłość
future|przyszłość
century|wiek (stulecie)

## Ludzie i rodzina
person|osoba
people|ludzie
man|mężczyzna
woman|kobieta
child|dziecko
children|dzieci
family|rodzina
parents|rodzice
mother|matka
father|ojciec
brother|brat
sister|siostra
son|syn
daughter|córka
husband|mąż
wife|żona
grandparents|dziadkowie
friend|przyjaciel / znajomy
boyfriend|chłopak
girlfriend|dziewczyna
partner|partner
neighbour / neighbor|sąsiad
colleague|współpracownik
boss|szef
guest|gość
stranger|nieznajomy
teenager|nastolatek
adult|dorosły
age|wiek
relationship|związek / relacja
marriage|małżeństwo
married|żonaty / zamężna
single|singiel / pojedynczy
divorced|rozwiedziony

## Dom i codzienność
house|dom (budynek)
home|dom (miejsce zamieszkania)
flat / apartment|mieszkanie
room|pokój
kitchen|kuchnia
bathroom|łazienka
bedroom|sypialnia
living room|salon
door|drzwi
window|okno
floor|podłoga / piętro
wall|ściana
table|stół
chair|krzesło
bed|łóżko
key|klucz
rent|czynsz / wynajmować
bill|rachunek
chores|obowiązki domowe
do the dishes|zmywać naczynia
do the laundry|robić pranie
tidy up|sprzątać
clothes|ubrania
shoes|buty
bag|torba
phone|telefon
thing|rzecz
stuff|rzeczy / graty

## Jedzenie
food|jedzenie
breakfast|śniadanie
lunch|lunch / obiad
dinner|obiad / kolacja
meal|posiłek
water|woda
coffee|kawa
tea|herbata
milk|mleko
juice|sok
bread|chleb
butter|masło
cheese|ser
egg|jajko
meat|mięso
chicken|kurczak
fish|ryba
vegetables|warzywa
fruit|owoce
apple|jabłko
potato|ziemniak
rice|ryż
soup|zupa
salad|sałatka
sugar|cukier
salt|sól
dessert|deser
menu|karta dań
waiter|kelner
order|zamawiać / zamówienie
tip|napiwek / wskazówka
delicious|pyszny
spicy|ostry (pikantny)
vegetarian|wegetariański

## Praca i nauka
job|praca (posada)
work|praca (to, co się robi)
office|biuro
company|firma
meeting|spotkanie / zebranie
project|projekt
task|zadanie
experience|doświadczenie
skill|umiejętność
salary|pensja
career|kariera
interview|rozmowa (kwalifikacyjna) / wywiad
employee|pracownik
employer|pracodawca
customer|klient
manager|kierownik
team|zespół
goal|cel
result|wynik
problem|problem
solution|rozwiązanie
idea|pomysł
decision|decyzja
opportunity|okazja / szansa
advice|rada
knowledge|wiedza
school|szkoła
university|uniwersytet
course|kurs
lesson|lekcja
exam|egzamin
homework|praca domowa
mistake|błąd
question|pytanie
example|przykład
language|język
word|słowo
sentence|zdanie
meaning|znaczenie
grade|ocena
degree|stopień (naukowy) / dyplom
apply for|ubiegać się o
quit|rzucić (pracę)
hire|zatrudniać
fire|zwalniać / ogień
retire|przejść na emeryturę

## Miasto, podróże, transport
city|miasto
town|miasteczko
village|wieś
country|kraj / wieś (tereny)
street|ulica
road|droga
shop / store|sklep
market|rynek / targ
bank|bank
hospital|szpital
station|stacja / dworzec
airport|lotnisko
hotel|hotel
restaurant|restauracja
church|kościół
park|park
bridge|most
building|budynek
car|samochód
bus|autobus
train|pociąg
plane|samolot
bike / bicycle|rower
ticket|bilet
passport|paszport
luggage|bagaż
trip|wycieczka / podróż
journey|podróż
flight|lot
map|mapa
left|lewy / w lewo
straight on|prosto
corner|róg
traffic|ruch uliczny
traffic jam|korek
far|daleko
abroad|za granicą
sightseeing|zwiedzanie
reservation|rezerwacja
get lost|zgubić się

## Zakupy i pieniądze
money|pieniądze
price|cena
cash|gotówka
card|karta
change|reszta (pieniądze) / zmiana
receipt|paragon
discount|zniżka
sale|wyprzedaż / sprzedaż
size|rozmiar
try on|przymierzać
refund|zwrot pieniędzy
budget|budżet
savings|oszczędności
debt|dług
loan|pożyczka / kredyt
tax|podatek
account|konto
income|dochód

## Zdrowie i ciało
health|zdrowie
body|ciało
head|głowa
face|twarz
eye|oko
ear|ucho
mouth|usta
tooth / teeth|ząb / zęby
hand|ręka (dłoń)
arm|ręka (ramię)
leg|noga
foot / feet|stopa / stopy
back|plecy / z powrotem
heart|serce
doctor|lekarz
nurse|pielęgniarka
medicine|lekarstwo / medycyna
pain|ból
headache|ból głowy
a cold|przeziębienie
fever|gorączka
injury|uraz
hurt|boleć / zranić
stress|stres
exercise|ćwiczenie / ćwiczyć
diet|dieta
sleep|sen
brain|mózg
mind|umysł

## Uczucia i opinie
feeling|uczucie
emotion|emocja
opinion|opinia
reason|powód
fun|zabawa
fear|strach
joy|radość
hope|nadzieja
trust|zaufanie / ufać
respect|szacunek / szanować
mood|nastrój
pressure|presja
peer pressure|presja rówieśników
in my opinion|moim zdaniem
I think|myślę, że
it depends|to zależy
on the one hand|z jednej strony
on the other hand|z drugiej strony
to be honest|szczerze mówiąc
as far as I know|o ile wiem

## Natura i pogoda
weather|pogoda
sun|słońce
rain|deszcz / padać
snow|śnieg
wind|wiatr
cloud|chmura
sunny|słoneczny
rainy|deszczowy
cloudy|pochmurny
windy|wietrzny
temperature|temperatura
season|pora roku
spring|wiosna
summer|lato
autumn / fall|jesień
winter|zima
nature|natura / przyroda
sea|morze
mountain|góra
river|rzeka
lake|jezioro
forest|las
tree|drzewo
animal|zwierzę
dog|pies
cat|kot
environment|środowisko
climate change|zmiana klimatu
pollution|zanieczyszczenie

## Technologia i media
computer|komputer
laptop|laptop
internet|internet
website|strona internetowa
app|aplikacja
email|e-mail
message|wiadomość
password|hasło
screen|ekran
download|pobierać
upload|wgrywać
search|szukać / wyszukiwanie
social media|media społecznościowe
news|wiadomości (informacje)
article|artykuł
video|film (wideo)
film / movie|film
series|serial
music|muzyka
song|piosenka
book|książka
game|gra
photo|zdjęcie
charge|ładować (baterię) / opłata
battery|bateria

## Społeczeństwo
society|społeczeństwo
government|rząd
law|prawo
a right|prawo (uprawnienie, np. prawo głosu)
rule|zasada
election|wybory
vote|głosować / głos
citizen|obywatel
politics|polityka
policy|polityka (zasady działania)
freedom|wolność
responsibility|odpowiedzialność
community|społeczność
culture|kultura
tradition|tradycja
history|historia
research|badania
survey|ankieta
generation|pokolenie
development|rozwój
behaviour / behavior|zachowanie
influence|wpływ / wpływać
`;
