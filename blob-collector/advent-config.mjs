// Jakob 28.11.: Adventskalender. Das Bild ist 1024 × 1536; jedes Türchen sitzt auf seiner Zahl (Mittelpunkt und Größe in Bildpunkten).
// Im Bild steht die „9“ zweimal – beide Türchen gehören zum 9. Dezember und öffnen sich gemeinsam.
/** Wo der Kalender im Haus hängt (Nordwand, Weltkoordinaten) und wie nah man stehen muss. */
export const ADVENT_WALL={x:-150.2,z:-124.9,reach:3.4};
/** Haustür außen: dort hängt der Weihnachtskranz (Tag 1). */
export const ADVENT_DOOR={x:-10,z:-10.45};
export const ADVENT_IMAGE={src:'assets/advent-kalender.jpg',width:1024,height:1536};
const D=(day,x,y,w=118,h=112)=>({day,x,y,w,h});
export const ADVENT_DOORS=[
 D(1,132,98),D(2,656,92,148,112),D(3,900,125),D(4,100,307),D(5,309,313),D(6,494,228),D(7,877,303),D(8,148,546),D(9,397,487,100,106),D(9,455,617),
 D(10,925,478),D(11,224,680),D(12,710,663),D(13,958,714),D(14,146,845),D(15,944,876),D(16,116,1046),D(17,407,996),D(18,880,1115),D(19,106,1203),
 D(20,452,1302),D(21,651,1396),D(22,946,1219),D(23,153,1424),D(24,917,1417)
];
// Zeitraum: 1.–24. Dezember; danach bleiben alle Türchen bis zum 6. Januar offen, damit verpasste nachgeholt werden können.
export const ADVENT_WINDOW={startMonth:11,startDay:1,lastDoor:24,catchUpMonth:0,catchUpDay:6};
// Die 24 Geschenke. type: item (Material/Snack/Köder ins Lager), coins, blobAccessory, clothing, furniture, wreath, blob (Wunsch-Blob).
export const ADVENT_REWARDS=[
 {day:1,type:'wreath',id:'doorwreath',name:'Weihnachtskranz für die Haustür',text:'Er hängt ab jetzt an deiner Haustür.'},
 {day:2,type:'item',id:'blobcookie',n:5,name:'5 Blobkekse',text:'Blob-Snacks, liegen im Lager.'},
 {day:3,type:'clothing',id:'snowflakeclip',name:'Schneeflocken-Spange',text:'Für dich – im Kleiderschrank.'},
 {day:4,type:'item',id:'blobbait',n:2,name:'2 Blob-Köder',text:'Locken einen wilden Blob an. Liegen im Lager.'},
 {day:5,type:'blobAccessory',id:'antlers',name:'Rentiergeweih',text:'Für einen Blob deiner Wahl.'},
 {day:6,type:'furniture',id:'fairylights',name:'Lichterkette',text:'Fürs Haus – aufhängen an der Wand.'},
 {day:7,type:'item',id:'lebkuchen',n:3,name:'3 Lebkuchen',text:'Der beliebteste Blob-Snack. Gibt es nur im Kalender.'},
 {day:8,type:'blobAccessory',id:'candyscarf',name:'Zuckerstangen-Schal',text:'Für einen Blob deiner Wahl.'},
 {day:9,type:'item',id:'fishbite',n:5,name:'5 Fischhäppchen',text:'Blob-Snacks, liegen im Lager.'},
 {day:10,type:'blobAccessory',id:'bell',name:'Glöckchen-Halsband',text:'Für einen Blob deiner Wahl.'},
 {day:11,type:'clothing',id:'xmassweater',name:'Weihnachtspullover',text:'Für dich – im Kleiderschrank.'},
 {day:12,type:'blob',name:'Ein Blob deiner Wahl',text:'Such dir eine Art aus. Er zieht in die Station ein.'},
 {day:13,type:'furniture',id:'candycane',name:'Zuckerstange',text:'Zum Aufstellen im Haus oder draußen.'},
 {day:14,type:'item',id:'starshard',n:1,name:'1 Sternensplitter',text:'Ein seltenes Material, liegt im Lager.'},
 {day:15,type:'item',id:'glowjam',n:1,name:'Leuchtfrucht-Marmelade',text:'Liegt im Lager und lässt sich teuer verkaufen.'},
 {day:16,type:'item',id:'glitterbait',n:3,name:'3 Glitzer-Köder',text:'Zum Angeln – locken Glitzerfische an.'},
 {day:17,type:'item',id:'blobbait',n:2,name:'2 Blob-Köder',text:'Locken einen wilden Blob an. Liegen im Lager.'},
 {day:18,type:'furniture',id:'snowglobe',name:'Schneekugel',text:'Zum Aufstellen im Haus oder draußen.'},
 {day:19,type:'furniture',id:'giftpile',name:'Geschenkestapel',text:'Zum Aufstellen im Haus oder draußen.'},
 {day:20,type:'item',id:'blobcookie',n:10,name:'10 Blobkekse',text:'Blob-Snacks, liegen im Lager.'},
 {day:21,type:'clothing',id:'mistletoepin',name:'Mistelzweig-Anstecker',text:'Für dich – im Kleiderschrank.'},
 {day:22,type:'coins',n:1000,name:'1000 Münzen',text:'Fürs Münzkonto.'},
 {day:23,type:'blobAccessory',id:'snowcap',name:'Schneeblob-Mütze',text:'Für einen Blob deiner Wahl.'},
 {day:24,type:'furniture',id:'xmastree',name:'Weihnachtsbaum',text:'Frohe Weihnachten! Er leuchtet in deinem Garten oder im Haus.'}
];
