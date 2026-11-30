// Course text, English. Loaded only by course.html. Part of the strings table (STUDIO.md rule 8):
// it adds STRINGS.en.course. In every check and quiz question the first option is the correct one;
// course.html shuffles the order on screen.
STRINGS.en.course={
 ui:{
  pageTitle:"The course · Carved in Stone",
  eyebrow:"The course · From Canaan to today",
  h1:"Jewish history in the Land of Israel: the course",
  lead:"Ten units, from the Bronze Age to the present day. Each lesson takes a few minutes, shows the evidence, lists its sources and says where historians disagree. Each unit ends with a short quiz.",
  tour:"Tour",
  start:"Start the course",
  cont:"Continue: {t}",
  unit:"Unit {n}",
  lessons:"{n} lessons",
  min:"{n} min",
  soonU:"Coming soon",
  key:"Key ideas",
  ev:"See the evidence on the tour",
  evStop:"Stop {n}",
  check:"Check yourself",
  right:"Correct.",
  wrong:"Not quite.",
  quiz:"Unit quiz",
  quizLead:"{n} questions. Every answer comes with an explanation.",
  score:"You answered {s} of {n} correctly.",
  best:"Best: {s}/{n}",
  retry:"Try again",
  prev:"Previous",
  next:"Next",
  back:"All units",
  toUnit:"Back to the unit",
  doneL:"Read",
  markDone:"Mark as read",
  progC:"{n} of {t} lessons",
  reset:"Reset course progress",
  toQuiz:"Take the unit quiz"
 },
 units:[
  {t:"Beginnings: Canaan and the first Israel",yrs:"c. 3000–1000 BCE",
   intro:"The land between Egypt and Mesopotamia, the Canaanite city-states, and the first appearance of a people called Israel.",
   lessons:[
    {t:"A narrow land between empires",yrs:"Geography and names",min:5,
     key:["The land is a narrow bridge between Egypt and Mesopotamia, so great powers crossed it again and again.","Its regions, from the coast to the desert, shaped how people lived and where kingdoms grew.","It has had many names: Canaan, Israel and Judah, Judaea, Palaestina, the Land of Israel."],
     body:[
      "Between the Mediterranean Sea and the Arabian desert lies a strip of land only a few dozen kilometres wide from the sea to the Jordan Valley. To its south-west is Egypt; to its north-east are Syria and Mesopotamia. Armies, merchants and ideas moving between these centres of civilisation had to pass through it. That is the first fact of this land's history: it was rarely left alone.",
      "From west to east the land changes quickly: a coastal plain with dunes and harbours; the low hills of the Shephelah; a spine of hill country running north to south, from the Galilee through Samaria to Judah; the deep rift of the Jordan Valley and the Dead Sea, the lowest place on dry land on Earth; and in the south, the Negev desert. Rain, not a great river, waters most of the land, so every harvest depended on the winter rains. The Bible calls it a land that “drinks water from the rain of heaven” (Deuteronomy 11:11).",
      "Geography helps explain later history. The main international road ran along the coast and through passes such as the one at Megiddo, so the coast was usually held by whichever empire was strongest. The hill country was harder to reach and easier to defend. That is where the kingdoms of Israel and Judah later grew: Jerusalem, Hebron, Shechem and Samaria are all hill-country towns.",
      "The land has had many names. Egyptian and Mesopotamian texts of the second millennium BCE call it Canaan. In the first millennium BCE the kingdoms of Israel and Judah gave it their names, and under the Persians, Greeks and Romans the southern hills were called Yehud and then Judaea. After the Bar Kokhba revolt (132–136 CE) the Romans renamed the province Syria Palaestina, using a Greek name for the region that Herodotus had used six centuries earlier and that goes back to the Philistines. In Jewish tradition it is Eretz Yisrael, the Land of Israel."
     ],
     deb:"Why did Rome choose the name Palaestina? Many historians see it as a punishment after the Bar Kokhba revolt, meant to remove the name Judaea. Others point out that Greek writers had long used the name for the whole region and see the change as administrative. No ancient source states the reason.",
     src:[["Yohanan Aharoni, The Land of the Bible: A Historical Geography (1979)",""],["Palestine, Encyclopaedia Britannica","https://www.britannica.com/place/Palestine"]],
     check:{q:"Why did empires keep passing through this land?",o:["It lies on the route between Egypt and Mesopotamia","It had the largest rivers in the region","It was the only source of iron in the world","It was an island cut off from its neighbours"],why:"The land is a bridge between Egypt and Mesopotamia; armies and trade moving between them had to cross it."}},
    {t:"Canaan in the Bronze Age",yrs:"c. 3000–1150 BCE",min:6,
     key:["Canaan was a land of small city-states, not one kingdom.","From the 15th century BCE it was ruled by Egypt, and letters from its kings survive.","The alphabet, ancestor of Hebrew, Greek and Latin letters, began among speakers of Canaanite languages."],
     body:[
      "In the Bronze Age (about 3300–1200 BCE) the land was dotted with walled cities such as Hazor, Megiddo, Gezer, Shechem and Jerusalem. Each had its own king, and they often fought one another. Their people spoke Canaanite, a group of related Semitic languages; Hebrew, Phoenician and Moabite later grew out of the same family.",
      "In the 15th century BCE Pharaoh Thutmose III defeated a coalition of Canaanite kings at Megiddo. For the next three centuries Egypt ruled Canaan through local vassal kings, with garrisons and governors in towns such as Gaza and Beit She'an.",
      "We can read these kings in their own words. The Amarna letters, clay tablets from the archive of Pharaoh Akhenaten in the 14th century BCE, include letters from rulers in Canaan, among them Abdi-Heba, king of Jerusalem. They complain about their rivals and about bands called Habiru, uprooted people living outside the city system. Early scholars linked “Habiru” to “Hebrews”; most now think the word described a social class rather than one people.",
      "Canaan's most lasting gift was the alphabet. In the first half of the second millennium BCE, Canaanite-speaking workers in Egypt and Sinai began writing with a small set of signs, each standing for one sound. The idea passed to the Phoenicians and to Israel, whose Paleo-Hebrew script grew out of it, and from the Phoenicians to the Greeks and Romans. The letters you are reading now descend from it.",
      "Around 1200–1150 BCE the Late Bronze Age world collapsed. Great cities across the eastern Mediterranean were destroyed, Egypt lost its hold on Canaan, and new peoples appeared. Hazor, the largest city in Canaan, burned in the 13th century BCE. In the space left behind, new groups took shape, Israel among them."
     ],
     deb:"Who destroyed Hazor? Its excavators Yigael Yadin and Amnon Ben-Tor linked the fire to early Israelites, as in the book of Joshua; others suggest a local revolt or other enemies. The collapse of the whole region is usually explained by several causes together: drought, earthquakes, war, migration and the breakdown of trade.",
     src:[["William L. Moran, The Amarna Letters (Johns Hopkins University Press, 1992)",""],["Eric H. Cline, 1177 B.C.: The Year Civilization Collapsed (Princeton University Press, 2014)",""],["Ann E. Killebrew, Biblical Peoples and Ethnicity (2005)",""]],
     check:{q:"What are the Amarna letters?",o:["Letters from Canaanite and other kings to the Egyptian court","Royal records of the kingdom of Israel","The diary of a Greek traveller","Roman tax lists"],why:"The Amarna letters are 14th-century BCE tablets from Pharaoh Akhenaten's archive, including letters from kings in Canaan such as Abdi-Heba of Jerusalem."}},
    {t:"Israel appears",yrs:"c. 1208–1000 BCE",min:6,
     key:["In about 1208 BCE an Egyptian pharaoh names a people called Israel in Canaan.","In the 12th and 11th centuries BCE hundreds of small new villages appear in the hill country.","Most archaeologists see these villagers as the early Israelites."],
     body:[
      "The first time the name Israel appears in any surviving text is on a granite stele of Pharaoh Merneptah, from about 1208 BCE. After listing places he conquered in Canaan, it says: “Israel is laid waste, his seed is not.” The places carry the hieroglyphic sign for a land; Israel carries the sign for a people. So by the end of the 13th century BCE there was a group called Israel in Canaan, important enough for Pharaoh to boast of defeating it.",
      "Archaeology fills in the picture. In the 12th and 11th centuries BCE (Iron Age I) the central hill country, thinly settled before, filled with small farming villages: surveys counted about 250 of them, from the Galilee to the Judean hills. They had no walls and no palaces. Families lived in houses built around a courtyard, now called four-room houses, kept grain and oil in large collared-rim jars, cut terraces into the slopes and dug cisterns to store rainwater.",
      "These villages lead directly into the Israel of later centuries: the same areas, house plans and pottery continue into the kingdoms of Israel and Judah. That is why most archaeologists identify the villagers as early Israelites. One small detail stands out: pig bones, common at Canaanite and Philistine sites, are almost absent from these villages, which fits later Israelite food laws, although scholars debate what it shows.",
      "Where did these people come from? The Bible tells of patriarchs, slavery in Egypt and a conquest under Joshua. Archaeology suggests that many of the villagers were local: their pottery and building styles grew out of Canaanite traditions. The next lesson looks at how historians deal with the gap between the biblical story and the material evidence."
     ],
     deb:"Scholars still argue about where the hill-country villagers came from: Canaanite farmers leaving the collapsing cities, herders settling down, newcomers from outside, or a mix of all three. Most today favour a mainly local origin with some groups from elsewhere.",
     src:[["Stelae of Merneptah (COJS)","https://cojs.org/Stelae_and_Reliefs_of_Pharaoh_Merneptah-_c-_1207_BCE/"],["Israel Finkelstein and Nadav Na'aman (eds.), From Nomadism to Monarchy (1994)",""],["William G. Dever, Who Were the Early Israelites and Where Did They Come From? (2003)",""]],
     check:{q:"What does the sign next to the name Israel on the Merneptah Stele show?",o:["That Israel was a people, not a city or a land","That Israel was a walled city","That Israel was the name of a god","That Israel was a river"],why:"The places in the list carry the sign for a land, but Israel carries the sign for a people."}},
    {t:"The biblical story and the historians",yrs:"Bible and archaeology",min:6,
     key:["The Bible's account of the patriarchs, the Exodus and the conquest was written down centuries after the events it describes.","Archaeology does not confirm a mass Exodus or one swift conquest.","Historians differ on how much historical memory these stories keep."],
     body:[
      "The books from Genesis to Joshua tell a national story: the patriarchs Abraham, Isaac and Jacob wander in Canaan; their descendants are enslaved in Egypt; Moses leads them out; and under Joshua they conquer the land. For Jews this story is the foundation of identity, festivals and law. For historians it is also a source that has to be read critically, like any ancient text.",
      "Most biblical scholars think these books took their final form between the 8th and 5th centuries BCE, drawing on older traditions, some oral and some written. That makes it hard to use them as a direct record of events many centuries earlier.",
      "Archaeology has found no trace of hundreds of thousands of people crossing Sinai, and some cities the book of Joshua says were conquered, such as Jericho and Ai, were empty or very small at the likely time. On the other hand, some destructions, like Hazor's, did happen in this period, and Israel's memory of slavery in Egypt is unusual: peoples rarely invent a humble origin for themselves.",
      "Historians have proposed several models. Early archaeologists such as William F. Albright looked for a military conquest. Albrecht Alt suggested a slow, peaceful settlement of herders. George Mendenhall and Norman Gottwald proposed a revolt of Canaanite peasants. Today many scholars think Israel emerged mostly from within Canaan, and that a smaller group with memories of Egypt may have joined it and brought its story along. Some point to Egyptian names in priestly families, such as Moses, Phinehas and Hophni.",
      "What is not in doubt is the result: by about 1000 BCE a people called Israel lived in the hill country of Canaan, worshipped a god named YHWH, and told stories about its past that would shape Jewish identity for the next three thousand years."
     ],
     deb:"The range of views is wide. Scholars called maximalists give the biblical stories more weight as history; those called minimalists see them mainly as later literature. Most work somewhere in between and test each part of the story against the evidence.",
     src:[["Israel Finkelstein and Neil Asher Silberman, The Bible Unearthed (2001)",""],["Kenneth A. Kitchen, On the Reliability of the Old Testament (2003)",""],["Richard Elliott Friedman, The Exodus (2017)",""],["William G. Dever, Who Were the Early Israelites and Where Did They Come From? (2003)",""]],
     check:{q:"What do many historians conclude today about the origins of Israel?",o:["Israel emerged mostly from within Canaan, perhaps joined by a smaller group from Egypt","Israel arrived all at once in a single military conquest","Israel came from Greece","Archaeology has settled the question completely"],why:"Most scholars see a mainly local origin, and many allow that a smaller group with memories of Egypt joined and brought its story."}},
    {t:"Philistines, judges and the road to a king",yrs:"c. 1175–1000 BCE",min:6,
     key:["The Philistines settled on the southern coast in the 12th century BCE, newcomers from the Aegean world.","Israel lived as a loose union of tribes, without a king.","Pressure from the Philistines helped push Israel toward a monarchy."],
     body:[
      "While the hill-country villages spread, a different people settled on the southern coast. Egyptian reliefs of Ramesses III at Medinet Habu show battles, around 1175 BCE, against the “Sea Peoples”, among them the Peleset, the Philistines. They built up five main cities: Gaza, Ashkelon, Ashdod, Ekron and Gath.",
      "The early Philistines' pottery, cooking and loom weights follow Aegean styles, and they ate pork. A 2019 study of ancient DNA from Ashkelon found that people buried there in the 12th century BCE had ancestry from southern Europe, which faded within two centuries as they mixed with the local population.",
      "The Bible describes this period in the book of Judges: Israel as a loose union of tribes, each with its own land, led in times of danger by local heroes such as Deborah, Gideon and Samson. There was no capital and no king. The stories were shaped later, but the picture of a society of clans and villages without a central state fits the archaeology of the hill country.",
      "According to the book of Samuel, the threat from the Philistines, who were better organised and, the Bible says, controlled iron working, led the tribes to ask for a king. Saul became the first king, and after his death David founded a dynasty in Jerusalem. The House of David is the subject of the next unit, and of the earliest inscription to name it."
     ],
     deb:"When did Israel's first kingdom begin, and how large was it? A fortified town at Khirbet Qeiyafa, built around 1000 BCE above the Elah Valley, is seen by its excavator Yosef Garfinkel as evidence of an early kingdom of Judah. Others think it belonged to a local ruler or a different group. This debate continues in Unit 2.",
     src:[["Eric H. Cline, 1177 B.C.: The Year Civilization Collapsed (2014)",""],["Feldman et al., Ancient DNA sheds light on the genetic origins of early Iron Age Philistines, Science Advances (2019)","https://www.science.org/doi/10.1126/sciadv.aax0061"],["Yosef Garfinkel, Saar Ganor and Michael G. Hasel, In the Footsteps of King David (2018)",""]],
     check:{q:"Where did the Philistines settle?",o:["On the southern coast, in cities such as Gaza and Ashkelon","In the hills of the Galilee","On the shore of the Dead Sea","In Jerusalem"],why:"The Philistines' five main cities were on or near the southern coast: Gaza, Ashkelon, Ashdod, Ekron and Gath."}}
   ],
   quiz:[
    {q:"Which power ruled Canaan for much of the Late Bronze Age?",o:["Egypt","Assyria","Rome","Persia"],why:"After Thutmose III's victory at Megiddo in the 15th century BCE, Egypt ruled Canaan through vassal kings for about three centuries."},
    {q:"What is the earliest surviving mention of Israel outside the Bible?",o:["The Merneptah Stele, about 1208 BCE","The Dead Sea Scrolls","The Cyrus Cylinder","The Arch of Titus"],why:"Pharaoh Merneptah's stele names Israel as a people in Canaan around 1208 BCE."},
    {q:"What changed in the central hill country in the 12th and 11th centuries BCE?",o:["Hundreds of small new farming villages appeared","It was completely emptied","A great walled capital was built","Greek colonies were founded"],why:"Surveys counted about 250 new villages, which most archaeologists link to early Israel."},
    {q:"Which script grew out of the early Canaanite alphabet?",o:["Paleo-Hebrew","Egyptian hieroglyphs","Cuneiform","Chinese characters"],why:"The alphabet invented by Canaanite speakers passed to the Phoenicians and Israel, and Paleo-Hebrew grew out of it. Greek and Latin letters come from the same line."},
    {q:"What does the word Habiru in the Amarna letters most likely describe?",o:["A social class of uprooted people","The Hebrew nation as a whole","Egyptian priests","Philistine kings"],why:"Most scholars now read Habiru as a social term for people outside the city system, not as the name of one people."},
    {q:"Where does the name Palaestina come from?",o:["A Greek name for the region that goes back to the Philistines","A Roman general","An Arabic word for rain","A Canaanite god"],why:"Greek writers such as Herodotus used the name for the region; it goes back to the Philistines. Rome used it for the province after 135 CE."},
    {q:"What does archaeology show about the conquest described in the book of Joshua?",o:["It does not support a single swift conquest, though some cities were destroyed in this period","It confirms every battle in the book","It proves the land was empty","It shows the Israelites came by sea"],why:"Sites such as Jericho and Ai were empty or small at the likely time, while Hazor did burn in the 13th century BCE."},
    {q:"What did a 2019 DNA study from Ashkelon find about the early Philistines?",o:["They had southern European ancestry that faded within two centuries","They were Egyptians","They came from India","No DNA could be recovered"],why:"Individuals from the 12th century BCE had southern European ancestry, which was diluted as the Philistines mixed with the local population."}
   ]},
  {t:"The kingdoms of Israel and Judah",yrs:"c. 1000–586 BCE",
   intro:"David's dynasty, the northern kingdom, Assyria and Babylon, and the destruction of the First Temple.",
   lessons:[
    {t:"David and Solomon: what can we know?",yrs:"c. 1000–930 BCE",min:6,
     key:["The Bible describes a large united kingdom under David and Solomon, ruled from Jerusalem.","An inscription from about 840 BCE names the “House of David”, so David's dynasty was real.","How large and wealthy their kingdom was is one of the liveliest debates in archaeology."],
     body:[
      "According to the books of Samuel and Kings, David captured Jerusalem, made it his capital and united the tribes; his son Solomon built the Temple and ruled a rich kingdom from the Euphrates to Egypt. Later Jewish tradition remembers this as a golden age, and the hope for a king “from the House of David” became central to Judaism.",
      "For a long time there was no evidence for David outside the Bible. That changed in 1993–94, when fragments of a basalt stele were found at Tel Dan in the north. An Aramaean king, probably Hazael of Damascus, boasts there of killing a king of Israel and a king of the “House of David”. Written only about 150 years after David's time, it shows that Judah's kings traced their line to a founder named David.",
      "What the stele does not tell us is how big David's kingdom was. In Jerusalem, archaeologists have uncovered massive stone structures on the ridge of the City of David, which some date to the 10th century BCE and link to David's palace. At Khirbet Qeiyafa a fortified town from about 1000 BCE has been found. In the north, gates and palaces at Hazor, Megiddo and Gezer were once attributed to Solomon (1 Kings 9:15).",
      "The Bible also says that after Solomon's death, around 930 BCE, the kingdom split: the ten northern tribes formed the Kingdom of Israel, and Judah, with Jerusalem, stayed loyal to David's dynasty. From here on there are two Hebrew kingdoms, often rivals, sometimes allies, sharing a language, a god and many traditions."
     ],
     deb:"Two main schools disagree. Scholars such as Amihai Mazar and Yosef Garfinkel see a real, if modest, kingdom in the 10th century BCE and keep the traditional dates for its buildings. Israel Finkelstein's “low chronology” moves many of those buildings to the 9th century, to the northern kings of the Omride dynasty, and sees David and Solomon as rulers of a small hill-country chiefdom. New radiocarbon dates keep feeding the debate.",
     src:[["Tel Dan Stele (COJS)","https://cojs.org/Tel_Dan_Stele-_c-_840_BCE/"],["The Tel Dan inscription, Biblical Archaeology Society","https://www.biblicalarchaeology.org/daily/biblical-artifacts/the-tel-dan-inscription-the-first-historical-evidence-of-the-king-david-bible-story/"],["Amihai Mazar, Archaeology of the Land of the Bible (1990)",""],["Israel Finkelstein and Neil Asher Silberman, David and Solomon (2006)",""]],
     check:{q:"What does the Tel Dan Stele prove?",o:["That a dynasty called the House of David ruled Judah in the 9th century BCE","That Solomon's kingdom reached the Euphrates","That David wrote the Psalms","That Jerusalem was founded by David"],why:"The stele names a king of the “House of David”, which shows a real dynasty traced to David. It says nothing about the size of his kingdom."}},
    {t:"The kingdom of Israel in the north",yrs:"c. 930–722 BCE",min:6,
     key:["The northern kingdom, Israel, was larger, richer and stronger than Judah.","Under the Omride dynasty it built Samaria and fought the great powers.","Assyrian and Moabite inscriptions name its kings: Omri, Ahab and Jehu."],
     body:[
      "After the split, the northern Kingdom of Israel held the fertile valleys and the trade routes. It was larger and more populous than Judah, and for two centuries it was the main Hebrew kingdom in the eyes of its neighbours.",
      "Around 880 BCE Omri founded a dynasty and built a new capital, Samaria. Excavations there revealed a royal acropolis with fine masonry and carved ivories. The Mesha Stele, written around 840 BCE by the king of Moab east of the Dead Sea, says that “Omri was king of Israel and oppressed Moab many days”, before Mesha rebelled. For generations afterwards Assyrian scribes called Israel “the House of Omri”.",
      "Omri's son Ahab appears in an Assyrian inscription, the Kurkh Monolith. In 853 BCE, at the battle of Qarqar in Syria, “Ahab the Israelite” sent 2,000 chariots and 10,000 soldiers to a coalition against the Assyrian king Shalmaneser III. It is the largest chariot force listed for any member of the coalition.",
      "A few years later, in 841 BCE, the Black Obelisk of Shalmaneser III shows Jehu, king of Israel, or his envoy, bowing down and paying tribute. It is the only surviving ancient image of a king of Israel or Judah. The Bible, written from Judah's point of view, is often harsh on the northern kings, especially Ahab, for worshipping Baal; the outside sources show how powerful they were."
     ],
     deb:"Some scholars read a damaged line of the Mesha Stele as a second mention of the “House of David”; others dispute the reading. Historians also debate how far the Bible's negative portrait of the Omrides reflects their real policies rather than the views of later writers in Judah.",
     src:[["Mesha Stele, Louvre collections","https://collections.louvre.fr/en/ark:/53355/cl010120339"],["Kurkh Monolith and Black Obelisk of Shalmaneser III, British Museum",""],["Israel Finkelstein, The Forgotten Kingdom (2013)",""]],
     check:{q:"What is special about the Black Obelisk of Shalmaneser III?",o:["It holds the only surviving ancient image of a king of Israel or Judah","It is the oldest copy of the Torah","It records the founding of Jerusalem","It was carved by Israelite scribes"],why:"It shows Jehu, king of Israel, or his envoy, bowing before the Assyrian king in 841 BCE."}},
    {t:"Assyria and the fall of Samaria",yrs:"c. 745–700 BCE",min:5,
     key:["In the 8th century BCE the Assyrian empire expanded west and swallowed the kingdom of Israel.","Samaria fell in 722 BCE, and much of its population was deported.","Refugees from the north poured into Judah, and Jerusalem grew several times over."],
     body:[
      "From about 745 BCE the Assyrian king Tiglath-pileser III turned Assyria into a true empire, with a standing army and a policy of moving conquered peoples from one end of the empire to the other to break their resistance. The small kingdoms of the Levant had to choose between paying tribute and rebelling.",
      "Israel rebelled. After a three-year siege, Samaria fell in 722 BCE. The Assyrian king Sargon II boasts that he deported 27,290 people from it and settled people from other lands in their place. The northern kingdom became an Assyrian province and never returned.",
      "This is the origin of the story of the “ten lost tribes”. In fact, not everyone was deported. Many Israelites stayed on the land, and many fled south to Judah. Archaeology shows that in the late 8th century BCE Jerusalem spread from its narrow ridge to the western hill, protected by a new wall about seven metres thick, the “Broad Wall” that can still be seen in the Jewish Quarter today. Its population may have grown several times over.",
      "So the fall of Israel shaped Judah: northern traditions, refugees and scribes joined the southern kingdom, and many scholars think this is when Judah began to see itself as the heir of all Israel."
     ],
     deb:"What happened to the people who remained in the north? The Samaritans, who still live near Nablus and in Holon today, see themselves as descendants of the northern Israelites. The book of Kings (2 Kings 17) instead describes them as foreigners settled by Assyria. Genetic studies and historians suggest a mixed story with a strong Israelite element.",
     src:[["K. Lawson Younger, The Deportations of the Israelites, Journal of Biblical Literature 117 (1998)",""],["Nahman Avigad, Discovering Jerusalem (1983)",""],["Israel Finkelstein, The Forgotten Kingdom (2013)",""]],
     check:{q:"What happened to Jerusalem after the fall of Samaria?",o:["It grew much larger, partly with refugees from the north","It was abandoned","It became the capital of Assyria","It was destroyed in the same year"],why:"In the late 8th century BCE Jerusalem expanded to the western hill and was protected by the Broad Wall."}},
    {t:"Hezekiah stands against Assyria",yrs:"c. 715–686 BCE",min:6,
     key:["King Hezekiah of Judah rebelled against Assyria and prepared Jerusalem for a siege.","In 701 BCE Sennacherib destroyed Lachish and many other towns but did not take Jerusalem.","The same events are told by the Bible, by Assyrian records and by archaeology."],
     body:[
      "Hezekiah ruled Judah in a dangerous time. Around 705 BCE, after the death of Sargon II, he joined a revolt against Assyria. He prepared for war: storage jars stamped “lmlk”, “belonging to the king”, have been found across Judah, and a clay seal impression with his name, “Belonging to Hezekiah, son of Ahaz, king of Judah”, was found in 2015 near the Temple Mount.",
      "To secure Jerusalem's water, Hezekiah's workers cut a tunnel more than 500 metres long through the rock, from the Gihon spring to a pool inside the city (2 Kings 20:20). An inscription found in the tunnel in 1880 describes the moment the two teams digging from opposite ends met: “the hewers struck each man towards his fellow, axe against axe”. It is one of the longest Hebrew inscriptions from the First Temple period.",
      "In 701 BCE the Assyrian king Sennacherib marched on Judah. His own annals, on clay prisms, claim he took 46 walled cities and shut Hezekiah up in Jerusalem “like a bird in a cage”. The siege of Lachish, Judah's second city, was carved in stone reliefs in Sennacherib's palace at Nineveh, now in the British Museum. At Lachish itself archaeologists found the Assyrian siege ramp, arrowheads and the burnt city.",
      "But Jerusalem did not fall. Sennacherib's annals list heavy tribute paid by Hezekiah and say nothing about taking the city. The Bible tells that an angel struck the Assyrian camp (2 Kings 19:35). Judah survived as a small kingdom for more than a century."
     ],
     deb:"Why did Sennacherib leave Jerusalem? Historians suggest Hezekiah's surrender and tribute, disease in the Assyrian army, or problems elsewhere in the empire. The Assyrian and biblical accounts agree on the tribute and on Jerusalem's survival, but each tells the story to glorify its own side.",
     src:[["Hezekiah's seal, Israel MFA, 2015","https://embassies.gov.il/MFA/IsraelExperience/history/Pages/Impression-of-King-Hezekiah-royal-seal-discovered-2-Dec-2015.aspx"],["Sennacherib's Taylor Prism (CDLI, Oxford)","https://cdli.ox.ac.uk/wiki/taylor_prism"],["David Ussishkin, The Conquest of Lachish by Sennacherib (1982)",""]],
     check:{q:"What do Sennacherib's own annals say about Jerusalem in 701 BCE?",o:["He shut Hezekiah up “like a bird in a cage” and received tribute, but does not claim to have taken it","He destroyed the city and the Temple","He made Jerusalem his new capital","He never mentions Judah at all"],why:"The annals boast of 46 captured cities and of tribute, but not of capturing Jerusalem."}},
    {t:"Josiah, Babylon and the destruction",yrs:"c. 640–586 BCE",min:7,
     key:["King Josiah centralised worship in Jerusalem, a reform linked to the book of Deuteronomy.","Babylon replaced Assyria, took Jerusalem in 597 BCE and exiled King Jehoiachin.","In 586 BCE the Babylonians destroyed Jerusalem and the First Temple."],
     body:[
      "As Assyria weakened in the late 7th century BCE, King Josiah of Judah carried out a religious reform. According to 2 Kings 22–23, a “book of the Torah” was found in the Temple, and Josiah removed other shrines and centred worship on Jerusalem alone. Most scholars link this book to an early form of Deuteronomy. Two tiny silver scrolls from this period, found at Ketef Hinnom in Jerusalem, carry the Priestly Blessing, the oldest known text that also appears in the Bible.",
      "In 609 BCE Josiah was killed at Megiddo confronting the Egyptian army. Soon after, Babylon defeated Egypt at Carchemish (605 BCE) and became master of the region. Judah's kings wavered between the two powers.",
      "The Babylonian Chronicle records that Nebuchadnezzar captured “the city of Judah” in the month of Adar, 597 BCE, and appointed a new king. The exiled king, Jehoiachin, appears in clay ration lists from Babylon as “Ya'ukin, king of the land of Judah”, receiving oil for himself and his sons. Thousands of Judeans, including the elite and craftsmen, were taken to Babylonia.",
      "When King Zedekiah rebelled, the Babylonians returned. Letters written on pottery at the fort of Lachish capture the last days: an officer writes that they are watching for the fire signals of Lachish, “for we cannot see Azekah”. In 586 BCE Jerusalem fell, and the Temple and the city were burned (2 Kings 25). Archaeologists have found the destruction layer: burnt houses, arrowheads and clay seals baked hard by the fire. The First Temple period was over, but, as the next unit shows, the story was not."
     ],
     deb:"Was Deuteronomy written in Josiah's time, or did it grow over a longer period? And did the reform happen as the Bible describes? Archaeology offers mixed signs: some shrines, such as the one at Arad, went out of use around this period, but scholars disagree whether under Hezekiah or Josiah.",
     src:[["Ketef Hinnom amulets (COJS)","https://cojs.org/silver_scroll_amulets_from_ketef_hinnom-_c-_600_bce/"],["A. K. Grayson, Assyrian and Babylonian Chronicles (1975)",""],["Lachish letters, in: Shmuel Ahituv, Echoes from the Past: Hebrew and Cognate Inscriptions (2008)",""],["Oded Lipschits, The Fall and Rise of Jerusalem (2005)",""]],
     check:{q:"How do we know that King Jehoiachin really lived in exile in Babylon?",o:["Babylonian ration lists name him as king of Judah","His tomb was found in Jerusalem","A Roman historian describes his palace","He wrote a book that survives"],why:"Clay tablets from Babylon list oil rations for “Ya'ukin, king of the land of Judah” and his sons."}}
   ],
   quiz:[
    {q:"Which inscription first named the House of David outside the Bible?",o:["The Tel Dan Stele","The Merneptah Stele","The Siloam inscription","The Cyrus Cylinder"],why:"The Tel Dan Stele, from about 840 BCE, mentions a king of the “House of David”."},
    {q:"What is the “low chronology” debate about?",o:["Whether major buildings once dated to Solomon belong to the 9th century BCE instead","Whether the Exodus happened","When the Second Temple was built","How old the Dead Sea is"],why:"Israel Finkelstein proposed moving many 10th-century buildings to the Omride period, shrinking the picture of David and Solomon's kingdom."},
    {q:"Which kingdom was larger and stronger in the 9th century BCE?",o:["Israel, in the north","Judah, in the south","Philistia","Edom"],why:"The northern kingdom held the fertile valleys and trade routes; Assyrian records list a large army for Ahab."},
    {q:"When did Samaria fall to Assyria?",o:["722 BCE","586 BCE","70 CE","1208 BCE"],why:"After a three-year siege, Samaria fell in 722 BCE and Israel became an Assyrian province."},
    {q:"What did Hezekiah's tunnel do?",o:["Brought water from the Gihon spring into Jerusalem","Connected Jerusalem to the sea","Served as a royal tomb","Linked the Temple to the palace"],why:"The tunnel carried water from the Gihon spring to a pool inside the walls, to prepare for a siege."},
    {q:"Which city's siege did Sennacherib carve on his palace walls?",o:["Lachish","Jerusalem","Samaria","Babylon"],why:"The Lachish reliefs from Nineveh, now in the British Museum, show the siege and capture of Lachish in 701 BCE."},
    {q:"What do the Ketef Hinnom silver scrolls contain?",o:["The Priestly Blessing, the oldest known text that also appears in the Bible","A list of Judah's kings","A letter to the king of Egypt","The Ten Commandments in Aramaic"],why:"The two tiny scrolls from around 600 BCE carry a version of the Priestly Blessing (Numbers 6:24–26)."},
    {q:"What happened in 586 BCE?",o:["Babylon destroyed Jerusalem and the First Temple","Assyria destroyed Samaria","Cyrus allowed the Jews to return","The Maccabees rededicated the Temple"],why:"Nebuchadnezzar's army burned Jerusalem and the Temple; archaeologists have found the destruction layer."}
   ]},
  {t:"Exile and return",yrs:"586–332 BCE",intro:"Exile in Babylon, the return under Persian rule, the Second Temple and the province of Yehud.",lessons:[]},
  {t:"Greeks and Hasmoneans",yrs:"332–63 BCE",intro:"Hellenism, the Maccabean revolt, an independent Jewish state and the Dead Sea Scrolls.",lessons:[]},
  {t:"Rome, Herod and the revolts",yrs:"63 BCE–136 CE",intro:"Herod's kingdom, Judaism in the Second Temple period, the destruction of Jerusalem, Yavne and Bar Kokhba.",lessons:[]},
  {t:"The Galilee and the Mishnah",yrs:"136–638",intro:"The centre of Jewish life moves north: the Mishnah, the Jerusalem Talmud and the synagogues of Byzantine Palestine.",lessons:[]},
  {t:"Caliphs and Crusaders",yrs:"638–1291",intro:"The Islamic conquest, the scholars of Tiberias, the Crusades and the Jews who kept coming back.",lessons:[]},
  {t:"Mamluks and Ottomans",yrs:"1291–1881",intro:"Safed and its sages, centuries of Ottoman rule, and the communities of the Old Yishuv.",lessons:[]},
  {t:"Zionism and the Mandate",yrs:"1881–1947",intro:"Jewish nationalism, the waves of immigration, the British Mandate, the Arab national movement, the Holocaust and the partition plan.",lessons:[]},
  {t:"The State of Israel",yrs:"1948–today",intro:"Independence and war, mass immigration, the wars and peace agreements, and Israel today, with the main perspectives on each.",lessons:[]}
 ]
};
