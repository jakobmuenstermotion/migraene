// Jakob 28.11.: Weihnachtsgeschenke aus dem Adventskalender. Sie gibt es nur dort – keine Rezepte, keine Bezugsquelle im Spiel.
// Dieses Modul trägt die neuen Dinge in die bestehenden Verzeichnisse ein (Blob-Accessoires, Kleidung, Möbel, Namen).
// Es wird nach den Konfigurationsmodulen geladen, damit aus den Kleidungsstücken keine Nährezepte entstehen.
import {ACCESSORIES} from './forest-blobs.mjs';
import {CLOTHING} from './living-config.mjs';
import {FURNITURE} from './crafting-config.mjs';
import {PRODUCT_NAMES} from './material-press.mjs';
export const CHRISTMAS_BLOB_ACCESSORIES={
 antlers:{name:'Rentiergeweih',category:'head',shape:'antlers',color:'#9a6b3c'},
 candyscarf:{name:'Zuckerstangen-Schal',category:'collar',shape:'candyscarf',color:'#e04a4a'},
 snowcap:{name:'Schneeblob-Mütze',category:'head',shape:'snowcap',color:'#eef4ff'}
};
export const CHRISTMAS_CLOTHING={
 snowflakeclip:{name:'Schneeflocken-Spange',slot:'accessory',color:'#bfe3f5'},
 mistletoepin:{name:'Mistelzweig-Anstecker',slot:'accessory',color:'#5f8f4d'},
 xmassweater:{name:'Weihnachtspullover',slot:'jacket',color:'#c0392b'}
};
export const CHRISTMAS_FURNITURE={
 fairylights:{name:'Lichterkette',w:2.2,d:.16,height:2.4,shape:'fairylights',wall:true,color:'#f4d35e',light:true},
 candycane:{name:'Zuckerstange',w:.8,d:.8,height:2.2,shape:'candycane',color:'#e04a4a'},
 snowglobe:{name:'Schneekugel',w:1.1,d:1.1,height:1.5,shape:'snowglobe',color:'#cfe8f6'},
 giftpile:{name:'Geschenkestapel',w:1.5,d:1.3,height:1.4,shape:'giftpile',color:'#c0392b'},
 xmastree:{name:'Weihnachtsbaum',w:2.2,d:2.2,height:4.2,shape:'xmastree',color:'#2f7a46',light:true}
};
const NAMES={doorwreath:'Weihnachtskranz für die Haustür',lebkuchen:'Lebkuchen'};
for(const [id,a] of Object.entries(CHRISTMAS_BLOB_ACCESSORIES))ACCESSORIES[id]??=a;
for(const [id,a] of Object.entries(CHRISTMAS_CLOTHING))CLOTHING[id]??={...a,bonus:{},coins:0,cost:{},workshop:'sewingmachine',seconds:8,gift:true};
for(const [id,a] of Object.entries(CHRISTMAS_FURNITURE))FURNITURE[id]??=a;
for(const [id,n] of Object.entries(NAMES))PRODUCT_NAMES[id]??=n;
for(const [id,a] of Object.entries({...CHRISTMAS_BLOB_ACCESSORIES,...CHRISTMAS_CLOTHING,...CHRISTMAS_FURNITURE}))PRODUCT_NAMES[id]??=a.name;
