/* Narration for a respectful retelling. Wording is paraphrase, not a quotation of the scriptural text. */
(function (global) {
  "use strict";
  var BoM = global.BoM || (global.BoM = {});

  function talk(who, paras, extra) {
    var beat = { type: "talk", who: who || "Narrator", paras: paras };
    if (extra) {
      if (extra.sacred) beat.sacred = true;
      if (extra.somber) beat.somber = true;
      if (extra.art) beat.art = extra.art;
    }
    return beat;
  }

  function play(mode, level) {
    return { type: "play", mode: mode, level: level };
  }

  BoM.CHAPTERS = [
    {
      id: "jerusalem",
      book: "1 Nephi",
      title: "Leaving Jerusalem",
      blurb: "Lehi is warned. His sons return for the plates of brass.",
      beats: [
        talk("Lehi", [
          "In the first year of the reign of Zedekiah, king of Judah, prophets warned Jerusalem. The city must repent, or it would fall.",
          "Among the people lived Lehi. He prayed for them, and the Lord showed him that Jerusalem would be destroyed. Lehi preached repentance. Many mocked him, and some sought his life.",
          "The Lord warned Lehi in a dream to take his family and depart into the wilderness. Lehi obeyed. He left his house, his gold, and his silver. With his wife Sariah, and his sons Laman, Lemuel, Sam, and Nephi, he pitched his tent in the wilderness near the Red Sea.",
          "Laman and Lemuel murmured. Nephi sought the Lord, and his heart was softened until he believed the words of his father.",
          "The Lord then commanded that the sons return to Jerusalem for the plates of brass, the record of the Jews and the genealogy of their fathers, kept by Laban.",
          "Nephi said he would go and do the things the Lord commanded. Laman, Lemuel, and Sam went with him."
        ], { art: "jerusalem" }),
        talk("Narrator", [
          "They cast lots, and Laman went in to Laban. Laban would not give up the plates. He thrust Laman out and sent servants to slay him. Laban accused Laman of being a robber.",
          "The brothers fled outside the walls, then returned with the gold, silver, and precious things of their inheritance, hoping to trade them for the record. Laban took the treasure and again sent his servants to kill them.",
          "Guide the brothers through the streets. This is a flight, not a fight. Reach the gate."
        ], { art: "jerusalem" }),
        play("platform", "laban"),
        talk("Narrator", [
          "Nephi went back into the city by night, led by the Spirit, and obtained the plates of brass. He would not leave the sacred record to be destroyed. The servant Zoram went with him, and they made an oath of peace together.",
          "The brothers returned to the tent of their father. Sariah had mourned, fearing they were lost in the wilderness. When she saw them again, she and Lehi rejoiced, and they offered sacrifice and thanks.",
          "Once they had obtained the plates, the Lord led them through the desert and across the wilderness. They gathered seed of every kind. The family of Ishmael joined them. In the valley of Lemuel they gave thanks, and they looked toward a land of promise."
        ], { art: "desert" })
      ]
    },
    {
      id: "waters",
      book: "1 Nephi",
      title: "The Great Waters",
      blurb: "A ship is built. A storm rises. The promised land waits.",
      beats: [
        talk("Narrator", [
          "Lehi dreamed a dream. He beheld a tree, and fruit sweet above all that is sweet, and a rod of iron leading through mist to the tree. The fruit was a figure of the love of God. The rod was the word of God, leading toward the Messiah who would come.",
          "That vision is told with reverence, and not as a game.",
          "The company journeyed on through the wilderness. At times Laman and Lemuel hardened their hearts. Nephi, who was shown the same dream, taught them with patience and with sorrow.",
          "By the sea, the voice of the Lord called Nephi to build a ship. Nephi asked where he might find ore to make tools. The Lord showed him. His brothers mocked the work. Even so, the ship was finished, and the families went aboard with their seeds and provisions."
        ], { art: "sea" }),
        talk("Nephi", [
          "On the great waters, hard hearts rose again. Nephi was bound with cords. A terrible storm drove the ship back, and the people feared they would be swallowed up in the deep.",
          "When he was loosed, he took the helm and prayed, and the winds were stilled. Cross the deck through the storm and reach the helm."
        ], { art: "sea" }),
        play("platform", "voyage"),
        talk("Narrator", [
          "After many days upon the water, they arrived in the promised land. They planted seed, and it grew. They found beasts, and ore, and timber. They began to prosper.",
          "In time the families divided. Nephi, warned of the Lord, led those who would follow him away from Laman and Lemuel. The people of Nephi sought to keep the commandments. The people of Laman, cut off for a season from the presence of the Lord, became a scourge when the Nephites forgot their God.",
          "Jacob, brother of Nephi, taught in the land. Enos prayed through a day and a night until his guilt was swept away, and he prayed for his brethren and for his enemies. Generations kept the small plates: Jarom, Omni, Amaron, Chemish, Abinadom, Amaleki. At last the record came into the hands of King Benjamin."
        ], { art: "land" })
      ]
    },
    {
      id: "kings",
      book: "Mosiah",
      title: "Words of a King",
      blurb: "Benjamin teaches. Noah falls. Abinadi seals his words.",
      beats: [
        talk("Narrator", [
          "King Benjamin gathered his people by the temple and taught them from a tower. He told them that when they were in the service of one another, they were in the service of their God. He testified of the coming of Jesus Christ, of his sufferings and of his name.",
          "The people fell to the earth and asked for mercy. They entered a covenant to do the will of God, and Benjamin gave them the name of Christ. His son Mosiah became king after him.",
          "Mosiah sent a small company to find the people who had gone back, years before, to the land of Lehi-Nephi. The company was led by a man named Ammon, a descendant of Zarahemla. He is not the same Ammon who would later preach among the Lamanites."
        ], { art: "temple" }),
        talk("Narrator", [
          "They found King Limhi and his people in bondage to the Lamanites. Limhi's grandfather Zeniff had returned to possess that land. Zeniff's son Noah ruled in pride, taxing the people to uphold his own luxury and the luxury of his priests.",
          "A prophet named Abinadi came among them. He called Noah to repentance and taught the commandments. He testified of the Messiah, who would come and redeem his people. Noah commanded that Abinadi be put to death.",
          "Abinadi sealed his testimony with his life. That martyrdom is remembered with honor. It is not shown here, and it is not a level to be played."
        ], { art: "night", somber: true }),
        talk("Narrator", [
          "One of Noah's priests, Alma, believed the words of Abinadi. He pleaded for the prophet, then fled. He wrote the words he had heard and taught them in secret beside the waters of Mormon. Many believed, and he baptized them as a covenant people.",
          "Noah's people were scattered. Limhi, Noah's son, reigned in bondage and sought deliverance. Alma's little church, meanwhile, was not yet done with wandering."
        ], { art: "desert" })
      ]
    },
    {
      id: "limhi",
      book: "Mosiah",
      title: "Limhi's Escape",
      blurb: "A tribute of wine. A night departure. The way to Zarahemla.",
      beats: [
        talk("Narrator", [
          "Limhi's people paid a heavy tribute to the Lamanites and were guarded so they could not escape. Gideon, a man of Limhi's court, formed a plan.",
          "They prepared a tribute of wine and sent it to the guards. The guards drank until they were drunken and slept. By a back way, by night, Limhi's people departed with their flocks and their families, and they bent their course toward Zarahemla.",
          "Lead them past the sleeping watch. Do not linger."
        ], { art: "night" }),
        play("platform", "limhi"),
        talk("Narrator", [
          "In the wilderness they met Ammon, the man Mosiah had sent, who had been held for a time as a suspected spy. Ammon rejoiced when he learned they were a remnant of the people who had left Zarahemla. He guided them home.",
          "King Mosiah received them with joy. Limhi and many of his people entered the covenant and were baptized by Alma."
        ], { art: "land" })
      ]
    },
    {
      id: "alma",
      book: "Mosiah",
      title: "Alma's People",
      blurb: "Bondage under Amulon, a deep sleep, and a warning in Ammonihah.",
      beats: [
        talk("Alma", [
          "Alma the Elder and his people had fled Noah's army into the wilderness. They established a city in a land called Helam, and Alma refused to be their king. He served them as high priest.",
          "An army of Lamanites, led in part by Amulon, one of Noah's former priests, discovered them. Amulon remembered Alma and laid burdens upon the people. They were forbidden, on pain of death, to pray aloud.",
          "They poured out their hearts in silence, and the Lord heard them. He promised deliverance and eased their burdens so they could not feel them upon their backs. Then he opened a way."
        ], { art: "canyon" }),
        play("platform", "almaflight"),
        talk("Narrator", [
          "The Lord brought a deep sleep upon the camp of their guards. Alma's people departed into the wilderness by day, and after many days they arrived in Zarahemla. King Mosiah granted Alma authority to organize the churches throughout the land.",
          "Mosiah's sons, and Alma's own son, Alma the Younger, went about secretly undermining the church. Alma the Younger was a gifted speaker and a bitter opponent of his father.",
          "An angel of the Lord appeared to Alma the Younger and the sons of Mosiah and called them to account. Alma fell as if dead and was carried to his father. After two days he rose, changed. From that hour he and the sons of Mosiah labored to repair the harm they had done. The visit of the angel is sacred, and it is told only in words.",
          "Years later Alma and his companion Amulek preached in the city of Ammonihah, which had rejected the prophets. Some who believed were cast out, and others were killed by fire. That cruelty is remembered with grief. It is not played, and it is not pictured.",
          "Alma and Amulek were imprisoned and mocked. By the power of God the prison walls fell, and they were delivered. The city, which would not repent, later came to ruin. Alma continued to teach, judge, and call the people back from pride."
        ], { art: "night", somber: true })
      ]
    },
    {
      id: "sebus",
      book: "Alma",
      title: "The Waters of Sebus",
      blurb: "Ammon serves a king and defends the flocks.",
      beats: [
        talk("Narrator", [
          "The sons of Mosiah declined the kingdom. Their names were Ammon, Aaron, Omner, and Himni. They went up to the land of Nephi to preach to the Lamanites, a people the Nephites had long feared.",
          "Ammon entered the land of Ishmael and was bound and taken before King Lamoni. He asked to be a servant. The king, astonished, set him to watch the flocks with the other servants.",
          "At the waters of Sebus a band of raiders habitually scattered the king's flocks, and the servants were punished for the loss. Ammon told the servants to keep the flocks together. He went forward to contend with the men.",
          "The record says he struck them until they fled. That violence is not shown as a spectacle. Here he drives them off the ground and into the water. Z swings. X throws the sling. Up jumps."
        ], { art: "oasis" }),
        play("brawl", "sebus"),
        talk("Narrator", [
          "When the raiders had fled, the flocks were scattered. The servants went out and gathered them again, and they brought them back to the pasture of the king.",
          "The sheep step away from you. Stand on the far side of a sheep to send it toward a pen. Brown tiles are pens. Blue water blocks the way, except on a bridge. A gray rock can be pushed if the next space is empty."
        ], { art: "oasis" }),
        play("puzzle", "flocks"),
        talk("Narrator", [
          "The flocks were restored. King Lamoni was astonished and wanted to understand by what power this had been done.",
          "Ammon taught him of God, of the creation, and of the plan of redemption. The king believed, and he fell as if overcome. The queen sent for Ammon. A woman named Abish, who had been converted years before because of a remarkable vision of her father, gathered the people to see.",
          "Many in that household and land believed. The queen and the king stood and ministered to them. A people began to turn.",
          "Other Lamanites, taught by Aaron and his brothers, also laid down the weapons of their rebellion and took a covenant of peace. They were called the people of Anti-Nephi-Lehi, and later the people of Ammon. They buried their weapons and would not take them up again, even to save their own lives.",
          "When enemies fell upon them, they would not break the covenant. Many died in that witness. The Nephites gave the survivors the land of Jershon and a promise of protection. Their faith would yet raise a generation of sons."
        ], { art: "oasis" })
      ]
    },
    {
      id: "sidon",
      book: "Alma",
      title: "The River Sidon",
      blurb: "Moroni meets Zerahemnah, and Lehi comes in on the flank.",
      beats: [
        talk("Narrator", [
          "The people of Ammon were given the land of Jershon and the protection of the Nephite armies. A Lamanite army came against them, led by a man named Zerahemnah.",
          "Captain Moroni prepared his men with thick clothing and shields. He placed spies. He hid Lehi with an army on the east of the river Sidon, and he met Zerahemnah with the rest of his men on the west.",
          "When the fight was fixed, Lehi came out of hiding and fell upon the Lamanite rear. Zerahemnah saw that he was surrounded."
        ], { art: "field" }),
        talk("Narrator", [
          "This is that battle. Moroni begins on the near bank. On the next turn Lehi arrives on the far side. Defeat Zerahemnah. The gold is not a city to capture. The river can be crossed at the ford."
        ], { art: "field" }),
        play("tactics", "sidon"),
        talk("Narrator", [
          "Many of Zerahemnah's soldiers laid down their weapons and covenanted not to come to war again. Zerahemnah himself would not. The battle ended with his army scattered, and Moroni's people returned to their homes.",
          "It was not the last war. Pride and the love of power kept raising new dissensions."
        ], { art: "field" })
      ]
    },
    {
      id: "liberty",
      book: "Alma",
      title: "The Title of Liberty",
      blurb: "Captain Moroni raises a standard and fortifies the land.",
      beats: [
        talk("Moroni", [
          "Dissension grew among the Nephites. A man named Amalickiah wanted to be king and to destroy the church of God. Many, flattered and seeking power, followed him.",
          "Captain Moroni, chief commander of the armies, was angry with Amalickiah. He rent his coat and wrote upon a piece of it a title of liberty, in memory of God, of faith, of peace, and of their families. He fastened it to a pole.",
          "He bowed himself to the earth and prayed, then went among the people waving the title and calling them to enter a covenant. He planted the standard upon every tower. Amalickiah saw that the people would not have him, and he fled with a few followers toward the Lamanites.",
          "Moroni prepared the cities. He raised banks of earth, built timber walls, and set towers and places of security. He did not delight in bloodshed. He sought the welfare and liberty of his people."
        ], { art: "fort" }),
        talk("Narrator", [
          "Amalickiah stirred the Lamanites up to anger and sent them against the city of Noah, which Moroni had caused to be fortified with banks of earth, a ditch, and a high wall. The attackers had expected fear. They found a preparation they did not understand.",
          "Hold those forts. Forests and ditches are marked on the map. Defeat the captain of the attacking army. Fort tiles add to defense."
        ], { art: "fort" }),
        play("tactics", "moroni"),
        talk("Narrator", [
          "The attackers could not break the works at the city of Noah. Their chief captains were slain, and the army retreated. Moroni's title of liberty remained a covenant: they would not forget God, nor their families, nor the freedom of the land.",
          "Amalickiah did not come home with that army. He had made himself king of the Lamanites by treachery, and he led another campaign along the seashore."
        ], { art: "fort" })
      ]
    },
    {
      id: "teancum",
      book: "Alma",
      title: "Teancum's Night",
      blurb: "Amalickiah sleeps in his tent. Teancum goes in alone.",
      beats: [
        talk("Narrator", [
          "Amalickiah came down the coast with a great army and took several cities. Teancum, one of Moroni's captains, went out with his men and stopped that march. By night Amalickiah's army slept, overcome with weariness.",
          "Teancum and a servant stole into the camp. What he did in the king's tent is told in a single line of the record. It is not acted out here. Reach the tent. Then leave the camp before the watch understands."
        ], { art: "night" }),
        talk("Narrator", [
          "Red ground is where a guard is looking. Bushes hide you. The tent is marked in gold. After you have stood in it, the gate on the far side can be your way out."
        ], { art: "night" }),
        play("stealth", "amalickiah"),
        talk("Narrator", [
          "In the morning the Lamanites found their king dead and their invasion without a head. They returned to their own land. Amalickiah's brother Ammoron became king in his place and swore to continue the war."
        ], { art: "night" })
      ]
    },
    {
      id: "mulek",
      book: "Alma",
      title: "The City of Mulek",
      blurb: "Teancum draws the garrison out. Moroni comes in behind.",
      beats: [
        talk("Narrator", [
          "Ammoron would not return the Nephite cities. Moroni and Teancum and Lehi set themselves to take back the city of Mulek, which was strongly held.",
          "Teancum took a small band and marched past the city, as if fleeing. The garrison came out after him. Moroni had hidden the main army. When the city was emptied, he entered it, and the pursuers were met by Lehi and caught between two forces."
        ], { art: "fort" }),
        talk("Narrator", [
          "The gold square is Mulek. Teancum's decoy stands on the far side and holds. On the next turn Moroni arrives behind the city. Put a soldier on the gold square. You do not have to strike down every man."
        ], { art: "fort" }),
        play("tactics", "mulek"),
        talk("Narrator", [
          "Mulek was taken without a long siege. The Lamanite army that had come out was surrounded, and many were captured. Moroni set men to guard the prisoners and turned to the city of Gid, where Nephite prisoners were held."
        ], { art: "fort" })
      ]
    },
    {
      id: "gid",
      book: "Alma",
      title: "The City of Gid",
      blurb: "Wine for the guards. Weapons for the prisoners. A quiet gate.",
      beats: [
        talk("Narrator", [
          "Ammoron held many Nephite prisoners in the city of Gid. Moroni found a man among his people who was a descendant of Laman, and sent him with a small company carrying wine to the guards.",
          "The guards drank. They slept. Weapons were passed in to the prisoners. This is not shown as a slaughter. Carry the wine to the watch, stand beside a guard and press Z, then reach the prison mark, and lead the way to the gate."
        ], { art: "night" }),
        play("stealth", "gid"),
        talk("Narrator", [
          "The prisoners armed themselves and took the part of the city that overlooked the sleeping camp. By morning Gid was in Nephite hands, and Moroni let his own prisoners go on an oath of peace."
        ], { art: "night" })
      ]
    },
    {
      id: "striplings",
      book: "Alma",
      title: "Two Thousand Sons",
      blurb: "The children of the people of Ammon march with Helaman.",
      beats: [
        talk("Helaman", [
          "The people of Ammon kept their covenant and would not fight, though the Nephites protected them and though the wars grew heavy. Their sons, who had been too young to take the oath, had not buried a weapon.",
          "Two thousand of those sons, and later sixty more, entered a covenant that they would protect the land and the liberty of their fathers. They asked Helaman, son of Alma, to lead them. He called them his sons.",
          "They had been taught by their mothers that if they did not doubt, God would deliver them. They did not doubt."
        ], { art: "field" }),
        talk("Narrator", [
          "They marched to the aid of the Nephite captain Antipus, whose army was worn down near the western cities. The young men were fearless, and they obeyed every word of Helaman.",
          "In this battle the stripling warriors are preserved: their wounds are real, but they will not fall. Helaman can fall. Keep him with the army, and defeat the Lamanite captain."
        ], { art: "field" }),
        play("tactics", "striplings"),
        talk("Narrator", [
          "They fought with exceeding courage. Antipus's army was in desperate need, and the young men met an enemy that seemed ready to overwhelm them. Helaman feared, when the battle closed, that many of his sons had been slain.",
          "They were numbered, and not one of them had fallen. Every one had received wounds, and every one was preserved by the goodness of God. Helaman wrote of them to Moroni with astonishment and with love.",
          "He said they had stood fast in that liberty with which God had made them free, and that they had remembered the words of their mothers.",
          "Later they helped take the city of Cumeni. The Lamanites laid siege to it. Helaman's band held the works while hunger, more than the sword, pressed the attackers. Hold through the turns named on the panel. The striplings are preserved. Helaman must live."
        ], { art: "fort" }),
        play("tactics", "cumeni"),
        talk("Narrator", [
          "The siege broke. Again not one of Helaman's young men had been slain, though many had fainted from loss of blood. He wrote of their courage to Moroni, and of the faith of their mothers."
        ], { art: "field" })
      ]
    },
    {
      id: "zarahemla",
      book: "Alma",
      title: "Zarahemla Regained",
      blurb: "The king-men seize the capital. Moroni and Pahoran take it back.",
      beats: [
        talk("Narrator", [
          "While Moroni was in the field, king-men drove the chief judge Pahoran out of Zarahemla and sought a king. Pahoran fled to Gideon. Moroni, angry when he thought the government had forgotten the armies, marched toward the capital and learned the truth. He and Pahoran joined their forces.",
          "They entered Zarahemla against the men who had taken it. The gold square is the judgment seat. Place one of your units on it."
        ], { art: "fort" }),
        play("tactics", "zarahemla"),
        talk("Narrator", [
          "The king-men were overcome and the rightful government restored. Pahoran was established again in the judgment seat. Moroni and Pahoran then went on to the city of Nephihah.",
          "At the close of that campaign Teancum once more entered an enemy camp by night, where Ammoron slept. He did not come back. Ammoron was slain, and so was Teancum. The record names both deaths and does not linger. What follows is only the walk to the tent and the walk away. The blows are not shown."
        ], { art: "night" }),
        play("stealth", "ammoron"),
        talk("Narrator", [
          "The long war of Moroni's day closed. He yielded command to his son Moronihah and returned to his own house, that he might live the rest of his days in peace."
        ], { art: "land" })
      ]
    },
    {
      id: "bountiful",
      book: "Helaman",
      title: "The March to Bountiful",
      blurb: "Coriantumr the dissenter cuts through the center of the land.",
      beats: [
        talk("Narrator", [
          "After Moroni's death, in a year of contention, a dissenter named Coriantumr led a Lamanite army into the heart of the land. He took Zarahemla by a forced march, then pressed on toward the city of Bountiful, meaning to cut the Nephites off from the north.",
          "Moronihah, Moroni's son, sent word. Lehi met Coriantumr with an army from Bountiful. This Coriantumr is not the last Jaredite king. Stop him before he reaches the gold square."
        ], { art: "field" }),
        play("tactics", "bountiful"),
        talk("Narrator", [
          "Coriantumr was surrounded in the center of the land and fell in the battle. Moronihah regained the cities. The people had a stretch of peace, and then the old cycle of pride began again. Secret combinations, in the pattern of Gadianton and Kishkumen, took root."
        ], { art: "field" })
      ]
    },
    {
      id: "samuel",
      book: "Helaman",
      title: "Samuel the Lamanite",
      blurb: "A prophet on the wall, and words the city cannot silence.",
      beats: [
        talk("Samuel", [
          "Many years later the Nephites had grown proud in riches. Prophets, including Nephi the son of Helaman, called them to repentance with little lasting fruit. Secret combinations, in the pattern of Gadianton, murdered and conspired for gain.",
          "A Lamanite named Samuel came into Zarahemla and preached repentance. The people cast him out. As he was returning toward his own land, the voice of the Lord came to him and sent him back to prophesy whatever was put into his heart.",
          "They would not let him into the city. He climbed upon the wall and stretched forth his hand and cried aloud."
        ], { art: "wall" }),
        talk("Narrator", [
          "He spoke of Jesus Christ, who would be born into the world in five years. He told them of a night without darkness, and of a new star, and of signs that would attend the Lord's death. He warned them that their treasures would slip away if they did not remember the poor, and that secret combinations would be their ruin.",
          "Many believed and went to find Nephi to be baptized. Others were angry and cast stones and shot arrows at Samuel as he stood on the wall.",
          "They could not hit him. Stand in the clear stretch of the wall until he has finished. Move up or down when a lane is marked. The arrows travel only in the marked lanes."
        ], { art: "wall" }),
        play("platform", "samuel"),
        talk("Narrator", [
          "When Samuel had spoken all that the Lord sent him to speak, and when the stones and arrows had failed, he came down from the wall and fled out of the land. The people searched and could not find him.",
          "Some believed. Some hardened their hearts and said the time he had named would pass, and then they would know. The words remained on the wall of the city, in the memory of those who had heard."
        ], { art: "wall" })
      ]
    },
    {
      id: "day",
      book: "3 Nephi",
      title: "From the Sign to the Ministry",
      blurb: "A day without night, a robber war, and a sacred ministry told only in words.",
      beats: [
        talk("Narrator", [
          "The signs began to be fulfilled. There was a day and a night and a day, as if they were one day, and there was no darkness. A new star appeared. The people knew that the Son of God was born into the world.",
          "Many were converted. Nephi, and also his son Nephi, baptized and taught. Some soon forgot the wonder and returned to contention. The Gadianton robbers grew strong in the mountains and the secret places."
        ], { art: "star" }),
        talk("Narrator", [
          "In time their leader Giddianhi wrote to Lachoneus, the chief judge, demanding the lands of the Nephites and threatening destruction. Lachoneus would not be frightened into surrender. He called the people to repentance and gathered them, with their flocks and provisions, into one body.",
          "He appointed Gidgiddoni to be chief captain. Gidgiddoni would not let the people march into the mountains, where the robbers held every advantage. He fortified the gathered land and waited.",
          "When the robbers came down to battle, they left their strongholds and their supplies behind. Meet them on the open ground. Defeat Giddianhi."
        ], { art: "fort" }),
        play("tactics", "gidgiddoni"),
        talk("Narrator", [
          "Giddianhi fell in the battle, and the siege was broken. The robbers who remained were cut off from food. In a later fight their chief Zemnarihah was taken, and the band was scattered. Those who would covenant to live in peace were spared. The people praised God for the deliverance, and for a time they remembered the poor.",
          "Peace did not last. Pride returned, and the people began again to be ranked by riches."
        ], { art: "field" }),
        talk("Narrator", [
          "In the thirty and fourth year, at the time of the crucifixion in the old world, a great storm broke over the land. Tempests, earthquakes, and whirlwinds changed the face of the country. Some cities burned. Some sank into the sea. Some were buried under earth and mountains. Highways were broken. The damage lasted about three hours, and then thick darkness came, and it stayed for three days.",
          "In that darkness a voice was heard through the land. The voice of Jesus Christ declared the destruction of the wicked, invited the survivors to return to him, and spoke of mercy. Many wept. The darkness lifted, and the mourning of the people was great.",
          "These sorrows are told only in words. They are not a level, and they are not a spectacle."
        ], { art: "dark", somber: true }),
        talk("Narrator", [
          "A great multitude gathered afterward at the temple in the land Bountiful. They spoke of the changes in the land, and of Jesus Christ, whose death had been signed by the storm and the dark.",
          "They heard a voice from heaven. It was small, and it pierced them. The voice spoke again, and a third time, bearing record of the Beloved Son.",
          "The resurrected Savior ministered among the Nephites. He taught them the words he had given his disciples in the old world. He healed their sick. He blessed their little children one by one, and angels attended those children. He instituted the sacrament of bread and wine in remembrance of his body and blood. He called twelve disciples to minister and to judge.",
          "A peace settled on the land deeper than any the people had known. This ministry is too sacred to be made into a game. No image of the Savior is drawn here. Remember it quietly."
        ], { art: "light", sacred: true })
      ]
    },
    {
      id: "mormon",
      book: "Mormon",
      title: "Mormon's Retreat",
      blurb: "A long peace, a return of pride, and a commander who will not pretend the war can be won.",
      beats: [
        talk("Narrator", [
          "After the Savior's visit, the people were one for many years. They had their goods in common, and there was no contention. Then pride returned, and ranks, and at last the old divisions. Secret combinations spread as they had in the days of Gadianton.",
          "Mormon, a sober youth, was called to lead the Nephite armies when he was still young. He loved his people and pleaded with them to repent. For a time they would not. He withdrew his love from their wickedness, though not his sorrow."
        ], { art: "ruins", somber: true }),
        talk("Narrator", [
          "The war became a retreat. Mormon gathered those who would follow and fell back, keeping the records with him. This level is that withdrawal, not a triumph. Lead Mormon to the gold square. If he falls, the retreat fails."
        ], { art: "ruins" }),
        play("tactics", "retreat"),
        talk("Narrator", [
          "They made a stand, and another, and the people would not repent. At last the armies gathered at the hill Cumorah. Mormon hid the records in the hill, except a few plates he gave to his son Moroni. The Nephite nation was destroyed.",
          "Those last battles are not offered here as a contest to be won. They are a warning against pride, hatred, and secret works. Mormon was wounded and later slain. Moroni remained."
        ], { art: "ruins", somber: true })
      ]
    },
    {
      id: "ether",
      book: "Ether",
      title: "The Record of the Jaredites",
      blurb: "An older crossing, a sacred vision told only in words, and a fallen nation.",
      beats: [
        talk("Narrator", [
          "Moroni, finishing his father's book, abridged an older record. Centuries before Lehi, at the time of the tower of Babel, the Lord led Jared, his brother, and their families and friends away from the confusion of tongues.",
          "They were taught to build barges, tight like a dish, to cross the great deep. The brother of Jared prepared sixteen small stones, white and clear, and asked the Lord to touch them so the vessels would not travel in darkness."
        ], { art: "sea" }),
        talk("Narrator", [
          "The Lord stretched forth his hand and touched the stones, and they gave light. The brother of Jared saw the finger of the Lord and was struck with fear. Because of his exceeding faith, the Lord showed himself to him and commanded that these things be written and sealed.",
          "That vision is sacred. It is not played. It is not pictured. The brother of Jared is not given a sprite, and the Lord is not given one.",
          "The barges crossed the ocean. The Jaredites became a great nation in the promised land, with kings, prophets, and long seasons of peace and of war."
        ], { art: "light", sacred: true }),
        talk("Narrator", [
          "Prophets warned them, and for many generations they would not stay repentant. Ether prophesied from morning until evening and cried from the cavity of a rock. The people cast him out. He watched the end of his nation.",
          "Civil war destroyed the Jaredites. Coriantumr, their last king, survived that final battle and was later found by the people of Zarahemla. The record of Ether was discovered in the days of King Limhi and, much later, abridged by Moroni as a warning: secret combinations and hardened hearts can bring a people to the dust."
        ], { art: "ruins", somber: true })
      ]
    },
    {
      id: "moroni",
      book: "Mormon and Moroni",
      title: "Moroni's Charge",
      blurb: "The Nephite fall, told with grief, and one last keeper of the plates.",
      beats: [
        talk("Moroni", [
          "Moroni was left alone. He had seen his people fall. He would not give the plates up to be destroyed.",
          "Moroni wandered for the safety of his own life, and for the safety of the record, so that it would not be destroyed. He had no people left to command. He had the plates, and a charge to seal them up unto the Lord.",
          "Searchers move in the valley. Slip past them and reach the hill."
        ], { art: "ruins" }),
        play("platform", "hill"),
        talk("Moroni", [
          "Moroni finished the record of his father. He abridged the book of Ether. He wrote the book that bears his own name, including words on faith, hope, and charity, and on the ordinances that had been among his people.",
          "He sealed the plates and hid them in the earth, to come forth in the due time of the Lord, by the hand of a chosen servant, for the convincing of many peoples that Jesus is the Christ."
        ], { art: "plates" }),
        talk("Moroni", [
          "He left a promise for the one who would one day read the record.",
          "Ponder these things in your heart. Ask God, the Eternal Father, in the name of Christ, whether they are true. If you ask with a sincere heart, with real intent, and with faith in Christ, he will make the truth of them known to you by the power of the Holy Ghost.",
          "And by the power of the Holy Ghost you may know the truth of all things.",
          "Moroni bade his readers farewell, until all stand before the judgment bar of God. He wrote as one who had seen, and who hoped his words would be of worth to those who came after."
        ], { art: "light", sacred: true }),
        { type: "end" }
      ]
    }
  ];
})(typeof globalThis !== "undefined" ? globalThis : this);
