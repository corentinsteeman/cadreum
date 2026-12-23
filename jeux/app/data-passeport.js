/* Passeport : nationalité des cinéastes.
   Pays : code ISO | nom | région (pour les mauvaises réponses proches)
   Cinéastes : nom | pays acceptés | niveau 1-3 | trois films (année) | précision | pays à ne pas proposer comme leurre */
window.PAYS=`FR|France|weu
BE|Belgique|weu
CH|Suisse|weu
NL|Pays-Bas|weu
LU|Luxembourg|weu
GB|Royaume-Uni|bri
IE|Irlande|bri
SE|Suède|nor
DK|Danemark|nor
NO|Norvège|nor
FI|Finlande|nor
IS|Islande|nor
DE|Allemagne|ceu
AT|Autriche|ceu
PL|Pologne|ceu
CZ|Tchéquie|ceu
SK|Slovaquie|ceu
HU|Hongrie|ceu
IT|Italie|seu
ES|Espagne|seu
PT|Portugal|seu
GR|Grèce|seu
RS|Serbie|bal
BA|Bosnie-Herzégovine|bal
HR|Croatie|bal
RO|Roumanie|bal
BG|Bulgarie|bal
SI|Slovénie|bal
MK|Macédoine du Nord|bal
RU|Russie|eeu
UA|Ukraine|eeu
GE|Géorgie|eeu
AM|Arménie|eeu
BY|Biélorussie|eeu
LT|Lituanie|eeu
LV|Lettonie|eeu
US|États-Unis|nam
CA|Canada|nam
MX|Mexique|nam
AR|Argentine|sam
BR|Brésil|sam
CL|Chili|sam
CO|Colombie|sam
UY|Uruguay|sam
PE|Pérou|sam
VE|Venezuela|sam
JP|Japon|eas
KR|Corée du Sud|eas
CN|Chine|eas
HK|Hong Kong|eas
TW|Taïwan|eas
TH|Thaïlande|sea
PH|Philippines|sea
VN|Viêt Nam|sea
KH|Cambodge|sea
ID|Indonésie|sea
SG|Singapour|sea
MY|Malaisie|sea
IN|Inde|sas
PK|Pakistan|sas
BD|Bangladesh|sas
LK|Sri Lanka|sas
NP|Népal|sas
IR|Iran|mea
TR|Turquie|mea
IL|Israël|mea
PS|Palestine|mea
LB|Liban|mea
EG|Égypte|mea
SA|Arabie saoudite|mea
SY|Syrie|mea
IQ|Irak|mea
SN|Sénégal|afw
ML|Mali|afw
MR|Mauritanie|afw
BF|Burkina Faso|afw
TD|Tchad|afw
NE|Niger|afw
CI|Côte d’Ivoire|afw
MA|Maroc|mag
TN|Tunisie|mag
DZ|Algérie|mag
ZA|Afrique du Sud|afs
NG|Nigeria|afs
ET|Éthiopie|afs
KE|Kenya|afs
AU|Australie|oce
NZ|Nouvelle-Zélande|oce`;
window.CINEASTES=`Jean-Luc Godard|FR,CH|1|À bout de souffle (1960);Le Mépris (1963);Pierrot le Fou (1965)|Né à Paris, franco-suisse, il a grandi et fini sa vie en Suisse.|
François Truffaut|FR|1|Les Quatre Cents Coups (1959);Jules et Jim (1962);La Nuit américaine (1973)||
Agnès Varda|FR,BE|1|Cléo de 5 à 7 (1962);Sans toit ni loi (1985);Les Glaneurs et la Glaneuse (2000)|Née à Ixelles, en Belgique, elle avait les nationalités française et belge.|
Jacques Demy|FR|1|Les Parapluies de Cherbourg (1964);Les Demoiselles de Rochefort (1967);Peau d’âne (1970)||
Claude Chabrol|FR|2|Le Beau Serge (1958);Le Boucher (1970);La Cérémonie (1995)||
Éric Rohmer|FR|2|Ma nuit chez Maud (1969);Le Genou de Claire (1970);Pauline à la plage (1983)||
Jacques Tati|FR|1|Les Vacances de M. Hulot (1953);Mon oncle (1958);Playtime (1967)||
Robert Bresson|FR|2|Pickpocket (1959);Au hasard Balthazar (1966);L’Argent (1983)||
Jean Renoir|FR|2|La Grande Illusion (1937);La Bête humaine (1938);La Règle du jeu (1939)||
Luc Besson|FR|1|Le Grand Bleu (1988);Léon (1994);Le Cinquième Élément (1997)||
Jacques Audiard|FR|2|Un prophète (2009);De rouille et d’os (2012);Dheepan (2015)||
Céline Sciamma|FR|2|Tomboy (2011);Bande de filles (2014);Portrait de la jeune fille en feu (2019)||
Julia Ducournau|FR|2|Grave (2016);Titane (2021);Alpha (2025)||
Justine Triet|FR|2|La Bataille de Solférino (2013);Sibyl (2019);Anatomie d’une chute (2023)||
Leos Carax|FR|2|Mauvais Sang (1986);Les Amants du Pont-Neuf (1991);Holy Motors (2012)||
Claire Denis|FR|2|Chocolat (1988);Beau travail (1999);High Life (2018)||
Bruno Dumont|FR|3|La Vie de Jésus (1997);L’Humanité (1999);Ma Loute (2016)||
Jean-Pierre Jeunet|FR|1|Delicatessen (1991);Le Fabuleux Destin d’Amélie Poulain (2001);Un long dimanche de fiançailles (2004)||
Mathieu Kassovitz|FR|1|La Haine (1995);Les Rivières pourpres (2000);L’Ordre et la Morale (2011)||
Gaspar Noé|AR,FR,IT|2|Seul contre tous (1998);Irréversible (2002);Climax (2018)|Né à Buenos Aires, installé en France depuis l’enfance ; il a aussi un passeport italien.|
Alain Resnais|FR|2|Hiroshima mon amour (1959);L’Année dernière à Marienbad (1961);On connaît la chanson (1997)||
Louis Malle|FR|2|Ascenseur pour l’échafaud (1958);Lacombe Lucien (1974);Au revoir les enfants (1987)||
Henri-Georges Clouzot|FR|2|Le Corbeau (1943);Le Salaire de la peur (1953);Les Diaboliques (1955)||
Jean-Pierre Melville|FR|2|Le Samouraï (1967);L’Armée des ombres (1969);Le Cercle rouge (1970)||
Maurice Pialat|FR|3|À nos amours (1983);Sous le soleil de Satan (1987);Van Gogh (1991)||
Abdellatif Kechiche|FR,TN|2|L’Esquive (2003);La Graine et le Mulet (2007);La Vie d’Adèle (2013)|Né à Tunis, arrivé à Nice à six ans.|
François Ozon|FR|2|Sitcom (1998);8 femmes (2002);Grâce à Dieu (2019)||
Olivier Assayas|FR|3|Irma Vep (1996);Carlos (2010);Personal Shopper (2016)||
Arnaud Desplechin|FR|3|Comment je me suis disputé… (1996);Un conte de Noël (2008);Roubaix, une lumière (2019)||
Jean-Pierre et Luc Dardenne|BE|1|La Promesse (1996);Rosetta (1999);L’Enfant (2005)||
Chantal Akerman|BE,FR|2|Jeanne Dielman, 23 quai du Commerce, 1080 Bruxelles (1975);News from Home (1977);Les Rendez-vous d’Anna (1978)|Bruxelloise, elle avait aussi la nationalité française.|
Jaco Van Dormael|BE|2|Toto le héros (1991);Le Huitième Jour (1996);Mr. Nobody (2009)||
Joachim Lafosse|BE|3|Nue propriété (2006);À perdre la raison (2012);Les Intranquilles (2021)||
Lukas Dhont|BE|2|Girl (2018);Close (2022)||
Bouli Lanners|BE|3|Eldorado (2008);Les Géants (2011);Les Premiers, les Derniers (2016)||
Michaël R. Roskam|BE|3|Bullhead (2011);Quand vient la nuit (2014);Le Fidèle (2017)||
Fabrice Du Welz|BE|3|Calvaire (2004);Alleluia (2014);Adoration (2019)||
André Delvaux|BE|3|L’Homme au crâne rasé (1965);Un soir, un train (1968);Rendez-vous à Bray (1971)||
Felix van Groeningen|BE|3|La Merditude des choses (2009);Alabama Monroe (2012);Les Huit Montagnes (2022)||
Adil El Arbi et Bilall Fallah|BE,MA|3|Black (2015);Bad Boys for Life (2020);Rebel (2022)|Bruxellois tous les deux, d’origine marocaine.|
Alain Tanner|CH|3|Charles mort ou vif (1969);La Salamandre (1971);Jonas qui aura 25 ans en l’an 2000 (1976)||
Ursula Meier|FR,CH|3|Home (2008);L’Enfant d’en haut (2012);La Ligne (2022)|Née à Besançon, elle est franco-suisse.|
Paul Verhoeven|NL|1|Turkish Délices (1973);RoboCop (1987);Elle (2016)|Néerlandais, même quand il tourne à Hollywood ou en France.|
Alex van Warmerdam|NL|3|Abel (1986);Borgman (2013);Schneider vs. Bax (2015)||
Alfred Hitchcock|GB,US|1|Les 39 Marches (1935);Fenêtre sur cour (1954);Psychose (1960)|Londonien, naturalisé américain en 1955.|
Stanley Kubrick|US|1|Docteur Folamour (1964);2001 : l’Odyssée de l’espace (1968);Shining (1980)|Né à New York, il a passé ses quarante dernières années en Angleterre.|GB
Ken Loach|GB|1|Kes (1969);Le vent se lève (2006);Moi, Daniel Blake (2016)||
Mike Leigh|GB|2|Naked (1993);Secrets et Mensonges (1996);Mr. Turner (2014)||
Christopher Nolan|GB,US|1|Memento (2000);Inception (2010);Oppenheimer (2023)|Londonien de père anglais et de mère américaine, il a les deux nationalités.|
Ridley Scott|GB|1|Alien (1979);Blade Runner (1982);Gladiator (2000)||
David Lean|GB|2|Brève Rencontre (1945);Le Pont de la rivière Kwaï (1957);Lawrence d’Arabie (1962)||
Danny Boyle|GB|1|Trainspotting (1996);Slumdog Millionaire (2008);127 heures (2010)||
Steve McQueen|GB|2|Hunger (2008);Shame (2011);Twelve Years a Slave (2013)||
Andrea Arnold|GB|3|Red Road (2006);Fish Tank (2009);American Honey (2016)||
Jonathan Glazer|GB|2|Sexy Beast (2000);Under the Skin (2013);La Zone d’intérêt (2023)||
Charles Chaplin|GB|1|Le Kid (1921);Les Temps modernes (1936);Le Dictateur (1940)|Né à Londres, resté britannique toute sa vie malgré sa carrière américaine.|US
Edgar Wright|GB|2|Shaun of the Dead (2004);Hot Fuzz (2007);Baby Driver (2017)||
Guy Ritchie|GB|2|Arnaques, crimes et botanique (1998);Snatch (2000);The Gentlemen (2019)||
Terence Davies|GB|3|Distant Voices, Still Lives (1988);The Long Day Closes (1992);Sunset Song (2015)||
Jim Sheridan|IE|2|My Left Foot (1989);Au nom du père (1993);The Boxer (1997)||
Martin McDonagh|GB,IE|2|Bons baisers de Bruges (2008);3 Billboards (2017);Les Banshees d’Inisherin (2022)|Né à Londres de parents irlandais, il a les deux passeports.|
Lenny Abrahamson|IE|3|Garage (2007);Frank (2014);Room (2015)||
Steven Spielberg|US|1|Les Dents de la mer (1975);E.T. l’extra-terrestre (1982);La Liste de Schindler (1993)||
Martin Scorsese|US,IT|1|Taxi Driver (1976);Raging Bull (1980);Les Affranchis (1990)|Petit-fils d’immigrés siciliens, il a aussi la nationalité italienne.|
Francis Ford Coppola|US|1|Le Parrain (1972);Conversation secrète (1974);Apocalypse Now (1979)||
Quentin Tarantino|US|1|Reservoir Dogs (1992);Pulp Fiction (1994);Once Upon a Time… in Hollywood (2019)||
David Lynch|US|1|Elephant Man (1980);Blue Velvet (1986);Mulholland Drive (2001)||
Woody Allen|US|1|Annie Hall (1977);Manhattan (1979);Match Point (2005)||
Orson Welles|US|1|Citizen Kane (1941);La Soif du mal (1958);Le Procès (1962)||
John Ford|US|2|La Chevauchée fantastique (1939);Les Raisins de la colère (1940);La Prisonnière du désert (1956)||
Billy Wilder|US,AT|2|Assurance sur la mort (1944);Boulevard du crépuscule (1950);Certains l’aiment chaud (1959)|Né en Galicie autrichienne (aujourd’hui en Pologne), naturalisé américain en 1934.|PL
Kathryn Bigelow|US|2|Point Break (1991);Démineurs (2008);Zero Dark Thirty (2012)||
Sofia Coppola|US|2|Virgin Suicides (1999);Lost in Translation (2003);Marie-Antoinette (2006)||
Paul Thomas Anderson|US|2|Boogie Nights (1997);Magnolia (1999);There Will Be Blood (2007)||
Joel et Ethan Coen|US|1|Fargo (1996);The Big Lebowski (1998);No Country for Old Men (2007)||
Wes Anderson|US|1|La Famille Tenenbaum (2001);Fantastic Mr. Fox (2009);The Grand Budapest Hotel (2014)||
Spike Lee|US|2|Do the Right Thing (1989);Malcolm X (1992);BlacKkKlansman (2018)||
Jim Jarmusch|US|2|Stranger Than Paradise (1984);Dead Man (1995);Paterson (2016)||
David Fincher|US|1|Seven (1995);Fight Club (1999);The Social Network (2010)||
Clint Eastwood|US|1|Impitoyable (1992);Million Dollar Baby (2004);Gran Torino (2008)||
Greta Gerwig|US|2|Lady Bird (2017);Les Filles du docteur March (2019);Barbie (2023)||
Terrence Malick|US|2|La Balade sauvage (1973);Les Moissons du ciel (1978);The Tree of Life (2011)||
John Carpenter|US|2|Halloween (1978);The Thing (1982);Invasion Los Angeles (1988)||
Jordan Peele|US|2|Get Out (2017);Us (2019);Nope (2022)||
Gus Van Sant|US|2|Drugstore Cowboy (1989);Will Hunting (1997);Elephant (2003)||
Kelly Reichardt|US|3|Old Joy (2006);Wendy et Lucy (2008);First Cow (2019)||
Barry Jenkins|US|3|Medicine for Melancholy (2008);Moonlight (2016);Si Beale Street pouvait parler (2018)||
Damien Chazelle|US,FR|2|Whiplash (2014);La La Land (2016);Babylon (2022)|Né à Providence, d’un père français : il est franco-américain.|
Tim Burton|US|1|Edward aux mains d’argent (1990);Ed Wood (1994);Sleepy Hollow (1999)||
Brian De Palma|US|2|Carrie (1976);Scarface (1983);Les Incorruptibles (1987)||
Elia Kazan|US,GR|2|Un tramway nommé Désir (1951);Sur les quais (1954);À l’est d’Éden (1955)|Né à Constantinople dans une famille grecque, émigré enfant à New York.|TR
Frank Capra|US,IT|2|New York-Miami (1934);Monsieur Smith au Sénat (1939);La vie est belle (1946)|Né en Sicile, arrivé en Californie à six ans.|
Howard Hawks|US|2|Le Grand Sommeil (1946);Les hommes préfèrent les blondes (1953);Rio Bravo (1959)||
Ari Aster|US|2|Hérédité (2018);Midsommar (2019);Beau Is Afraid (2023)||
Sean Baker|US|3|Tangerine (2015);The Florida Project (2017);Anora (2024)||
Robert Eggers|US|3|The Witch (2015);The Lighthouse (2019);Nosferatu (2024)||
Denis Villeneuve|CA|1|Incendies (2010);Premier Contact (2016);Dune (2021)||
Xavier Dolan|CA|2|J’ai tué ma mère (2009);Laurence Anyways (2012);Mommy (2014)||
David Cronenberg|CA|1|Vidéodrome (1983);La Mouche (1986);A History of Violence (2005)||
Denys Arcand|CA|2|Le Déclin de l’empire américain (1986);Jésus de Montréal (1989);Les Invasions barbares (2003)||
Atom Egoyan|CA|3|Exotica (1994);De beaux lendemains (1997);Ararat (2002)|Né au Caire de parents arméniens, il a grandi en Colombie-Britannique.|EG,AM
Sarah Polley|CA|3|Loin d’elle (2006);Take This Waltz (2011);Women Talking (2022)||
Philippe Falardeau|CA|3|Congorama (2006);Monsieur Lazhar (2011);Guibord s’en va-t-en guerre (2015)||
James Cameron|CA,NZ|1|Terminator (1984);Titanic (1997);Avatar (2009)|Canadien, il a aussi pris la nationalité néo-zélandaise. Jamais américain, malgré Hollywood.|US
Alfonso Cuarón|MX|1|Y tu mamá también (2001);Gravity (2013);Roma (2018)||
Alejandro González Iñárritu|MX,ES|1|Amours chiennes (2000);Birdman (2014);The Revenant (2015)|Mexicain, il a aussi la nationalité espagnole.|
Guillermo del Toro|MX|1|L’Échine du Diable (2001);Le Labyrinthe de Pan (2006);La Forme de l’eau (2017)||
Luis Buñuel|ES,MX|1|Un chien andalou (1929);Los Olvidados (1950);Belle de jour (1967)|Espagnol, naturalisé mexicain en 1949.|
Carlos Reygadas|MX|3|Japón (2002);Lumière silencieuse (2007);Post Tenebras Lux (2012)||
Michel Franco|MX|3|Después de Lucía (2012);Chronic (2015);Les Filles d’Avril (2017)||
Lucrecia Martel|AR|3|La Ciénaga (2001);La Niña santa (2004);Zama (2017)||
Juan José Campanella|AR,ES|2|Le Fils de la mariée (2001);Luna de Avellaneda (2004);Dans ses yeux (2009)|Argentin, il a aussi la nationalité espagnole.|
Damián Szifron|AR|2|Tiempo de valientes (2005);Les Nouveaux Sauvages (2014);Misanthrope (2023)||
Santiago Mitre|AR|3|Paulina (2015);El Presidente (2017);Argentina, 1985 (2022)||
Kleber Mendonça Filho|BR|3|Les Bruits de Recife (2012);Aquarius (2016);Bacurau (2019)||
Walter Salles|BR|2|Central do Brasil (1998);Carnets de voyage (2004);Je suis toujours là (2024)||
Fernando Meirelles|BR|2|La Cité de Dieu (2002);The Constant Gardener (2005);Les Deux Papes (2019)||
Glauber Rocha|BR|3|Le Dieu noir et le Diable blond (1964);Terre en transe (1967);Antonio das Mortes (1969)||
Pablo Larraín|CL|2|Tony Manero (2008);No (2012);Jackie (2016)||
Sebastián Lelio|CL|3|Gloria (2013);Une femme fantastique (2017);Désobéissance (2017)||
Alejandro Jodorowsky|CL,FR|2|El Topo (1970);La Montagne sacrée (1973);Santa Sangre (1989)|Né au Chili, installé à Paris depuis les années 1950.|
Raúl Ruiz|CL,FR|3|Les Trois Couronnes du matelot (1983);Le Temps retrouvé (1999);Mystères de Lisbonne (2010)|Chilien exilé en France après le coup d’État de 1973.|
Ciro Guerra|CO|3|Les Voyages du vent (2009);L’Étreinte du serpent (2015);Les Oiseaux de passage (2018)||
Federico Fellini|IT|1|La Strada (1954);La dolce vita (1960);Huit et demi (1963)||
Michelangelo Antonioni|IT|2|L’avventura (1960);Blow-Up (1966);Profession : reporter (1975)||
Pier Paolo Pasolini|IT|2|Accattone (1961);L’Évangile selon saint Matthieu (1964);Théorème (1968)||
Luchino Visconti|IT|2|Rocco et ses frères (1960);Le Guépard (1963);Mort à Venise (1971)||
Sergio Leone|IT|1|Le Bon, la Brute et le Truand (1966);Il était une fois dans l’Ouest (1968);Il était une fois en Amérique (1984)||
Vittorio De Sica|IT,FR|2|Le Voleur de bicyclette (1948);Miracle à Milan (1951);Umberto D. (1952)|Italien, naturalisé français en 1968 pour pouvoir divorcer.|
Roberto Rossellini|IT|2|Rome, ville ouverte (1945);Païsa (1946);Stromboli (1950)||
Bernardo Bertolucci|IT|1|Le Conformiste (1970);Le Dernier Tango à Paris (1972);Le Dernier Empereur (1987)||
Nanni Moretti|IT|2|Journal intime (1993);La Chambre du fils (2001);Habemus papam (2011)||
Paolo Sorrentino|IT|2|Il divo (2008);La grande bellezza (2013);Youth (2015)||
Matteo Garrone|IT|2|Gomorra (2008);Dogman (2018);Moi capitaine (2023)||
Alice Rohrwacher|IT|3|Corpo celeste (2011);Les Merveilles (2014);Heureux comme Lazzaro (2018)||
Dario Argento|IT|2|L’Oiseau au plumage de cristal (1970);Les Frissons de l’angoisse (1975);Suspiria (1977)||
Luca Guadagnino|IT|2|Amore (2009);Call Me by Your Name (2017);Challengers (2024)||
Marco Bellocchio|IT|3|Les Poings dans les poches (1965);Vincere (2009);L’Enlèvement (2023)||
Ettore Scola|IT|3|Nous nous sommes tant aimés (1974);Affreux, sales et méchants (1976);Une journée particulière (1977)||
Pedro Almodóvar|ES|1|Femmes au bord de la crise de nerfs (1988);Tout sur ma mère (1999);Parle avec elle (2002)||
Carlos Saura|ES|3|Cría cuervos (1976);Carmen (1983);Tango (1998)||
Víctor Erice|ES|3|L’Esprit de la ruche (1973);Le Sud (1983);Fermer les yeux (2023)||
Alejandro Amenábar|ES,CL|2|Tesis (1996);Ouvre les yeux (1997);Les Autres (2001)|Né à Santiago du Chili d’une mère espagnole, arrivé à Madrid à un an.|
Juan Antonio Bayona|ES|2|L’Orphelinat (2007);The Impossible (2012);Quelques minutes après minuit (2016)||
Rodrigo Sorogoyen|ES|3|Que Dios nos perdone (2016);El reino (2018);As bestas (2022)||
Carla Simón|ES|3|Été 93 (2017);Nos soleils (2022);Romería (2025)||
Albert Serra|ES|3|Honor de cavallería (2006);La Mort de Louis XIV (2016);Pacifiction (2022)||
Isabel Coixet|ES|3|Ma vie sans moi (2003);The Secret Life of Words (2005);The Bookshop (2017)||
Manoel de Oliveira|PT|2|Aniki-Bóbó (1942);Le Val Abraham (1993);L’Étrange Affaire Angélica (2010)||
Miguel Gomes|PT|3|Tabou (2012);Les Mille et Une Nuits (2015);Grand Tour (2024)||
Pedro Costa|PT|3|Ossos (1997);Dans la chambre de Vanda (2000);Vitalina Varela (2019)||
João Pedro Rodrigues|PT|3|O Fantasma (2000);L’Ornithologue (2016);Feu follet (2022)||
Theo Angelopoulos|GR|2|Le Voyage des comédiens (1975);Le Regard d’Ulysse (1995);L’Éternité et un jour (1998)||
Yórgos Lánthimos|GR|1|Canine (2009);The Lobster (2015);Pauvres Créatures (2023)||
Costa-Gavras|GR,FR|2|Z (1969);L’Aveu (1970);Missing (1982)|Né en Grèce, naturalisé français en 1956.|
Athina Rachel Tsangari|GR|3|Attenberg (2010);Chevalier (2015);Harvest (2024)||
Rainer Werner Fassbinder|DE|2|Tous les autres s’appellent Ali (1974);Le Mariage de Maria Braun (1979);Querelle (1982)||
Werner Herzog|DE|1|Aguirre, la colère de Dieu (1972);Nosferatu, fantôme de la nuit (1979);Fitzcarraldo (1982)||
Wim Wenders|DE|1|Alice dans les villes (1974);Paris, Texas (1984);Les Ailes du désir (1987)||
Fritz Lang|AT,DE,US|1|Metropolis (1927);M le maudit (1931);Règlement de comptes (1953)|Né à Vienne, star du cinéma allemand, exilé à Hollywood et naturalisé américain.|
F. W. Murnau|DE|2|Nosferatu le vampire (1922);Le Dernier des hommes (1924);L’Aurore (1927)||
Christian Petzold|DE|3|Barbara (2012);Phoenix (2014);Transit (2018)||
Maren Ade|DE|3|Der Wald vor lauter Bäumen (2003);Everyone Else (2009);Toni Erdmann (2016)||
Fatih Akin|DE|2|Head-On (2004);De l’autre côté (2007);In the Fade (2017)|Né à Hambourg de parents turcs.|TR
Wolfgang Petersen|DE|2|Das Boot (1981);L’Histoire sans fin (1984);Dans la ligne de mire (1993)||
Tom Tykwer|DE|2|Cours, Lola, cours (1998);Le Parfum (2006);Cloud Atlas (2012)||
Michael Haneke|AT,DE|1|Funny Games (1997);Le Ruban blanc (2009);Amour (2012)|Né à Munich, il a grandi en Autriche et a les deux nationalités.|
Ulrich Seidl|AT|3|Dog Days (2001);Import/Export (2007);Paradis : Amour (2012)||
Jessica Hausner|AT|3|Lourdes (2009);Little Joe (2019);Club Zero (2023)||
Ingmar Bergman|SE|1|Le Septième Sceau (1957);Persona (1966);Fanny et Alexandre (1982)||
Ruben Östlund|SE|2|Snow Therapy (2014);The Square (2017);Sans filtre (2022)||
Roy Andersson|SE|3|Chansons du deuxième étage (2000);Un pigeon perché sur une branche philosophait sur l’existence (2014);Pour l’éternité (2019)||
Lukas Moodysson|SE|3|Show Me Love (1998);Together (2000);Lilya 4-ever (2002)||
Lars von Trier|DK|1|Breaking the Waves (1996);Dancer in the Dark (2000);Melancholia (2011)||
Thomas Vinterberg|DK|2|Festen (1998);La Chasse (2012);Drunk (2020)||
Nicolas Winding Refn|DK|2|Pusher (1996);Drive (2011);The Neon Demon (2016)||
Carl Theodor Dreyer|DK|2|La Passion de Jeanne d’Arc (1928);Vampyr (1932);Ordet (1955)||
Susanne Bier|DK|3|Brothers (2004);After the Wedding (2006);Revenge (2010)||
Joachim Trier|NO|2|Oslo, 31 août (2011);Julie (en 12 chapitres) (2021);Valeur sentimentale (2025)||
Aki Kaurismäki|FI|2|Ariel (1988);L’Homme sans passé (2002);Le Havre (2011)||
Krzysztof Kieślowski|PL|1|La Double Vie de Véronique (1991);Trois couleurs : Bleu (1993);Trois couleurs : Rouge (1994)||
Andrzej Wajda|PL|2|Cendres et Diamant (1958);L’Homme de marbre (1977);Danton (1983)||
Roman Polanski|FR,PL|1|Le Couteau dans l’eau (1962);Rosemary’s Baby (1968);Le Pianiste (2002)|Né à Paris de parents polonais, élevé en Pologne, il a les deux nationalités.|
Paweł Pawlikowski|PL,GB|2|My Summer of Love (2004);Ida (2013);Cold War (2018)|Polonais, il a vécu et travaillé longtemps en Angleterre.|
Agnieszka Holland|PL,FR|3|Europa Europa (1990);Spoor (2017);Green Border (2023)|Polonaise installée en France, dont elle a pris la nationalité.|
Miloš Forman|CZ,US|1|Les Amours d’une blonde (1965);Vol au-dessus d’un nid de coucou (1975);Amadeus (1984)|Tchèque, naturalisé américain en 1977.|
Jan Švankmajer|CZ|3|Alice (1988);Faust (1994);Les Conspirateurs du plaisir (1996)||
Věra Chytilová|CZ|3|Les Petites Marguerites (1966);Les Fruits du paradis (1970)||
Béla Tarr|HU|2|Damnation (1988);Le Tango de Satan (1994);Le Cheval de Turin (2011)||
László Nemes|HU|3|Le Fils de Saul (2015);Sunset (2018);Orphan (2025)||
Ildikó Enyedi|HU|3|Mon XXe siècle (1989);Corps et Âme (2017);L’Histoire de ma femme (2021)||
Miklós Jancsó|HU|3|Les Sans-Espoir (1966);Rouges et Blancs (1967);Psaume rouge (1972)||
Cristian Mungiu|RO|2|4 mois, 3 semaines, 2 jours (2007);Au-delà des collines (2012);Baccalauréat (2016)||
Cristi Puiu|RO|3|La Mort de Dante Lazarescu (2005);Sieranevada (2016);Malmkrog (2020)||
Radu Jude|RO|3|Aferim! (2015);Bad Luck Banging or Loony Porn (2021);N’attendez pas trop de la fin du monde (2023)||
Corneliu Porumboiu|RO|3|12h08 à l’est de Bucarest (2006);Policier, adjectif (2009);Les Siffleurs (2019)||
Emir Kusturica|RS,BA,FR|2|Papa est en voyage d’affaires (1985);Le Temps des Gitans (1988);Underground (1995)|Né à Sarajevo, il vit en Serbie et a aussi la nationalité française.|
Danis Tanović|BA|3|No Man’s Land (2001);L’Enfer (2005);La Femme du ferrailleur (2013)||
Jasmila Žbanić|BA|3|Sarajevo, mon amour (2006);Le Choix de Luna (2010);La Voix d’Aïda (2020)||
Andreï Tarkovski|RU|1|L’Enfance d’Ivan (1962);Andreï Roublev (1966);Stalker (1979)|Soviétique, né en Russie, mort en exil à Paris.|
Sergueï Eisenstein|RU|2|La Grève (1925);Le Cuirassé Potemkine (1925);Alexandre Nevski (1938)|Né à Riga, aujourd’hui en Lettonie, figure du cinéma soviétique.|LV
Andreï Zviaguintsev|RU|2|Le Retour (2003);Léviathan (2014);Faute d’amour (2017)||
Kirill Serebrennikov|RU|3|Le Disciple (2016);Leto (2018);La Femme de Tchaïkovski (2022)||
Alexandre Sokourov|RU|3|Moloch (1999);L’Arche russe (2002);Faust (2011)||
Nikita Mikhalkov|RU|3|Partition inachevée pour piano mécanique (1977);Les Yeux noirs (1987);Soleil trompeur (1994)||
Sergueï Paradjanov|GE,AM|3|Les Chevaux de feu (1965);Sayat Nova (1969);La Légende de la forteresse de Souram (1984)|Arménien né à Tbilissi, en Géorgie.|
Sergei Loznitsa|UA|3|My Joy (2010);Dans la brume (2012);Donbass (2018)||
Otar Iosseliani|GE,FR|3|La Chute des feuilles (1966);Il était une fois un merle chanteur (1970);Les Favoris de la lune (1984)|Géorgien installé en France à partir de 1982.|
Abbas Kiarostami|IR|1|Où est la maison de mon ami ? (1987);Le Goût de la cerise (1997);Copie conforme (2010)||
Asghar Farhadi|IR|1|À propos d’Elly (2009);Une séparation (2011);Le Client (2016)||
Jafar Panahi|IR|2|Le Ballon blanc (1995);Le Cercle (2000);Taxi Téhéran (2015)||
Mohsen Makhmalbaf|IR,FR|3|Salaam Cinéma (1995);Gabbeh (1996);Kandahar (2001)|Iranien exilé, il a aussi la nationalité française.|
Mohammad Rasoulof|IR|3|Au revoir (2011);Le diable n’existe pas (2020);Les Graines du figuier sauvage (2024)||
Marjane Satrapi|FR,IR|2|Persepolis (2007);Poulet aux prunes (2011);The Voices (2014)|Née en Iran, installée en France.|
Nuri Bilge Ceylan|TR|2|Uzak (2002);Il était une fois en Anatolie (2011);Winter Sleep (2014)||
Yılmaz Güney|TR|3|Le Troupeau (1979);Yol, la permission (1982);Le Mur (1983)||
Deniz Gamze Ergüven|TR,FR|3|Mustang (2015);Kings (2017)|Née à Ankara, elle est franco-turque.|
Amos Gitaï|IL|3|Kadosh (1999);Kippour (2000);Free Zone (2005)||
Nadav Lapid|IL|3|Le Policeman (2011);Synonymes (2019);Le Genou d’Ahed (2021)||
Ari Folman|IL|2|Valse avec Bachir (2008);Le Congrès (2013);Où est Anne Frank ! (2021)||
Elia Suleiman|PS,IL|3|Intervention divine (2002);Le Temps qu’il reste (2009);It Must Be Heaven (2019)|Palestinien né à Nazareth, citoyen israélien.|
Nadine Labaki|LB|2|Caramel (2007);Et maintenant on va où ? (2011);Capharnaüm (2018)||
Ziad Doueiri|LB|3|West Beyrouth (1998);L’Attentat (2012);L’Insulte (2017)||
Youssef Chahine|EG|2|Gare centrale (1958);Alexandrie pourquoi ? (1979);Le Destin (1997)||
Haifaa al-Mansour|SA|3|Wadjda (2012);Mary Shelley (2017);The Perfect Candidate (2019)||
Ousmane Sembène|SN|2|La Noire de… (1966);Xala (1975);Moolaadé (2004)||
Djibril Diop Mambéty|SN|3|Touki Bouki (1973);Hyènes (1992)||
Mati Diop|FR|3|Atlantique (2019);Dahomey (2024)|Née à Paris, fille du musicien sénégalais Wasis Diop.|SN
Abderrahmane Sissako|MR,ML,FR|2|Bamako (2006);Timbuktu (2014);Black Tea (2024)|Né en Mauritanie, il a grandi au Mali et a aussi la nationalité française.|
Souleymane Cissé|ML|3|Baara (1978);Finyé (1982);Yeelen (1987)||
Idrissa Ouédraogo|BF|3|Yaaba (1989);Tilaï (1990);Samba Traoré (1992)||
Mahamat-Saleh Haroun|TD,FR|3|Daratt (2006);Un homme qui crie (2010);Lingui (2021)|Tchadien installé en France, dont il a aussi la nationalité.|
Nabil Ayouch|MA,FR|3|Ali Zaoua (2000);Much Loved (2015);Haut et Fort (2021)|Né à Paris d’un père marocain, il vit au Maroc.|
Kaouther Ben Hania|TN|3|Le Challat de Tunis (2014);La Belle et la Meute (2017);Les Filles d’Olfa (2023)||
Merzak Allouache|DZ,FR|3|Omar Gatlato (1976);Bab El-Oued City (1994);Chouchou (2003)|Algérien, il a aussi la nationalité française.|
Mohammed Lakhdar-Hamina|DZ|3|Le Vent des Aurès (1966);Chronique des années de braise (1975)||
Rachid Bouchareb|FR,DZ|3|Little Senegal (2001);Indigènes (2006);Hors-la-loi (2010)|Né à Paris de parents algériens.|
Neill Blomkamp|ZA,CA|2|District 9 (2009);Elysium (2013);Chappie (2015)|Né à Johannesburg, installé à Vancouver.|
Gavin Hood|ZA|3|Mon nom est Tsotsi (2005);X-Men Origins: Wolverine (2009);Official Secrets (2019)||
Akira Kurosawa|JP|1|Rashōmon (1950);Les Sept Samouraïs (1954);Ran (1985)||
Yasujirō Ozu|JP|2|Printemps tardif (1949);Voyage à Tokyo (1953);Le Goût du saké (1962)||
Kenji Mizoguchi|JP|2|La Vie d’O’Haru, femme galante (1952);Les Contes de la lune vague après la pluie (1953);L’Intendant Sansho (1954)||
Hayao Miyazaki|JP|1|Mon voisin Totoro (1988);Princesse Mononoké (1997);Le Voyage de Chihiro (2001)||
Hirokazu Kore-eda|JP|1|Nobody Knows (2004);Tel père, tel fils (2013);Une affaire de famille (2018)||
Ryūsuke Hamaguchi|JP|2|Asako I & II (2018);Drive My Car (2021);Le mal n’existe pas (2023)||
Takeshi Kitano|JP|2|Sonatine (1993);Hana-bi (1997);L’Été de Kikujiro (1999)||
Nagisa Ōshima|JP|2|L’Empire des sens (1976);Furyo (1983);Tabou (1999)||
Shōhei Imamura|JP|3|La Ballade de Narayama (1983);Pluie noire (1989);L’Anguille (1997)||
Satoshi Kon|JP|2|Perfect Blue (1997);Millennium Actress (2001);Paprika (2006)||
Isao Takahata|JP|2|Le Tombeau des lucioles (1988);Pompoko (1994);Le Conte de la princesse Kaguya (2013)||
Kiyoshi Kurosawa|JP|3|Cure (1997);Kaïro (2001);Tokyo Sonata (2008)||
Naomi Kawase|JP|3|Suzaku (1997);La Forêt de Mogari (2007);Les Délices de Tokyo (2015)||
Bong Joon-ho|KR|1|Memories of Murder (2003);The Host (2006);Parasite (2019)||
Park Chan-wook|KR|1|Old Boy (2003);Mademoiselle (2016);Decision to Leave (2022)||
Lee Chang-dong|KR|2|Peppermint Candy (1999);Poetry (2010);Burning (2018)||
Hong Sang-soo|KR|3|Conte de cinéma (2005);Un jour avec, un jour sans (2015);La Romancière, le film et le heureux hasard (2022)||
Kim Ki-duk|KR|2|Printemps, été, automne, hiver… et printemps (2003);Locataires (2004);Pietà (2012)||
Na Hong-jin|KR|3|The Chaser (2008);The Murderer (2010);The Strangers (2016)||
Yeon Sang-ho|KR|2|The King of Pigs (2011);Dernier train pour Busan (2016);Peninsula (2020)||
Zhang Yimou|CN|1|Le Sorgho rouge (1987);Épouses et Concubines (1991);Hero (2002)||
Chen Kaige|CN|2|Terre jaune (1984);Adieu ma concubine (1993);L’Empereur et l’Assassin (1998)||
Jia Zhangke|CN|2|Platform (2000);Still Life (2006);A Touch of Sin (2013)||
Bi Gan|CN|3|Kaili Blues (2015);Un grand voyage vers la nuit (2018);Résurrection (2025)||
Wang Bing|CN|3|À l’ouest des rails (2002);Le Fossé (2010);Jeunesse (Le Printemps) (2023)||
Lou Ye|CN|3|Suzhou River (2000);Une jeunesse chinoise (2006);Nuits d’ivresse printanière (2009)||
Wong Kar-wai|HK,CN|1|Chungking Express (1994);In the Mood for Love (2000);2046 (2004)|Né à Shanghai, il a grandi à Hong Kong.|
John Woo|HK,CN|2|Le Syndicat du crime (1986);The Killer (1989);À toute épreuve (1992)|Né à Canton, il a grandi à Hong Kong.|
Johnnie To|HK,CN|3|The Mission (1999);Election (2005);Exilé (2006)|Le maître du polar hongkongais.|
Ann Hui|HK,CN|3|Boat People (1982);Une vie simple (2011);The Golden Era (2014)|Née en Chine continentale, elle a grandi à Hong Kong.|
Hou Hsiao-hsien|TW|2|La Cité des douleurs (1989);Le Maître de marionnettes (1993);The Assassin (2015)||
Edward Yang|TW|2|Taipei Story (1985);A Brighter Summer Day (1991);Yi Yi (2000)||
Tsai Ming-liang|TW,MY|3|Vive l’amour (1994);The Hole (1998);Les Chiens errants (2013)|Né en Malaisie, il vit et tourne à Taïwan.|
Ang Lee|TW|1|Garçon d’honneur (1993);Tigre et Dragon (2000);Le Secret de Brokeback Mountain (2005)|Taïwanais, installé aux États-Unis.|US
Apichatpong Weerasethakul|TH|2|Tropical Malady (2004);Oncle Boonmee (2010);Memoria (2021)||
Lav Diaz|PH|3|Évolution d’une famille philippine (2004);Norte, la fin de l’histoire (2013);La Femme qui est partie (2016)||
Brillante Mendoza|PH|3|Serbis (2008);Kinatay (2009);Ma’ Rosa (2016)||
Trần Anh Hùng|FR,VN|2|L’Odeur de la papaye verte (1993);Cyclo (1995);La Passion de Dodin Bouffant (2023)|Né au Viêt Nam, arrivé en France à douze ans.|
Rithy Panh|KH,FR|3|Les Gens de la rizière (1994);S21, la machine de mort khmère rouge (2003);L’Image manquante (2013)|Né à Phnom Penh, réfugié en France après les Khmers rouges.|
Joko Anwar|ID|3|Modus Anomali (2012);Satan’s Slaves (2017);Impetigore (2019)||
Eric Khoo|SG|3|Be With Me (2005);My Magic (2008);La Saveur des ramen (2018)||
Satyajit Ray|IN|1|Pather Panchali (1955);Le Salon de musique (1958);Charulata (1964)||
Ritwik Ghatak|IN|3|Meghe Dhaka Tara (1960);Subarnarekha (1965);Une rivière nommée Titas (1973)|Né à Dacca, aujourd’hui au Bangladesh.|BD
Mira Nair|IN|2|Salaam Bombay ! (1988);Le Mariage des moussons (2001);Un nom pour un autre (2006)|Indienne, installée à New York.|US
S. S. Rajamouli|IN|2|Eega (2012);La Légende de Baahubali (2015);RRR (2022)||
Payal Kapadia|IN|3|Toute une nuit sans savoir (2021);All We Imagine as Light (2024)||
Guru Dutt|IN|3|Pyaasa (1957);Kaagaz Ke Phool (1959)||
Deepa Mehta|CA,IN|3|Fire (1996);Earth (1998);Water (2005)|Née à Amritsar, installée à Toronto.|
Mani Ratnam|IN|3|Nayakan (1987);Roja (1992);Bombay (1995)||
Jane Campion|NZ|1|La Leçon de piano (1993);Bright Star (2009);The Power of the Dog (2021)||
Peter Jackson|NZ|1|Braindead (1992);Créatures célestes (1994);Le Seigneur des anneaux : La Communauté de l’anneau (2001)||
Taika Waititi|NZ|2|Boy (2010);Vampires en toute intimité (2014);Jojo Rabbit (2019)||
George Miller|AU|1|Mad Max (1979);Babe 2, le cochon dans la ville (1998);Mad Max: Fury Road (2015)||
Peter Weir|AU|1|Pique-nique à Hanging Rock (1975);Le Cercle des poètes disparus (1989);The Truman Show (1998)||
Baz Luhrmann|AU|2|Roméo + Juliette (1996);Moulin Rouge (2001);Elvis (2022)||
Jennifer Kent|AU|3|Mister Babadook (2014);The Nightingale (2018)||
Justin Kurzel|AU|3|Les Crimes de Snowtown (2011);Macbeth (2015);Nitram (2021)||
Warwick Thornton|AU|3|Samson and Delilah (2009);Sweet Country (2017)||`;
