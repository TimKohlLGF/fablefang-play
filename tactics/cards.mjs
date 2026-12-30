// Fablefang Tactics v4 — original card catalogue. IDs are permanent.
const T=(id,names,cost,hp,dmg,range,speed,target='G',extra={})=>({id,names:names.split('|'),cost,hp,dmg,range,speed,target,type:'troop',...extra})
const B=(id,names,cost,hp,dmg,range,target='G',life=4,extra={})=>({...T(id,names,cost,hp,dmg,range,0,target,extra),type:'building',life})
const S=(id,names,cost,shape,effect,value,extra={})=>({id,names:names.split('|'),cost,type:'spell',shape,effect,value,...extra})
export const roster=[null,
T(1,'Aldric the Lion|Aldric der Löwe|Aldric le Lion|雄狮奥德里克',5,16,4,1,2,'G',{hero:'rally'}),
T(2,'Voss|Voss|Voss|沃斯',2,5,2,1,3),
T(3,'Quill|Quill|Quill|奎尔',3,6,2,3,2,'A'),
T(4,'Granite|Granit|Granite|格兰尼特',4,15,2,1,1),
T(5,'Kael Shadowblade|Kael Schattenklinge|Kael Lame-d’ombre|影刃凯尔',3,7,4,1,3,'G',{hero:'blink'}),
T(6,'Luma|Luma|Luma|露玛',4,7,3,3,1,'A',{splash:true}),
T(7,'Thorgar the Giant|Thorgar der Riese|Thorgar le Géant|巨人索加尔',7,28,5,1,1,'T',{hero:'repel'}),
T(8,'Raja|Raja|Raja|拉贾',4,8,5,1,3,'T'),
T(9,'Boreas|Boreas|Borée|波雷亚斯',4,12,3,1,1,'G'),
T(10,'Cinder|Glut|Braise|辛德',5,10,3,2,2,'A',{air:true,splash:true}),
T(11,'Fern|Farn|Fougère|芬恩',2,5,1,2,2,'A'),
T(12,'Volt|Volt|Volt|伏特',3,5,3,2,2,'A'),
T(13,'Nyx|Nyx|Nyx|尼克斯',3,6,4,1,3),
T(14,'Atlas|Atlas|Atlas|阿特拉斯',6,23,4,1,1,'T'),
T(15,'Kitsu|Kitsu|Kitsu|奇苏',2,4,2,1,3),
T(16,'Mossling|Moosling|Mousselin|苔灵',1,3,1,1,2),
T(17,'Night moth|Nachtfalter|Papillon nocturne|夜蛾',2,4,2,1,3,'A',{air:true}),
T(18,'Fablefang|Fablefang|Fablefang|寓言之牙',5,17,4,1,2,'G'),
T(19,'Bracken guard|Farnwächter|Garde des fougères|蕨林守卫',3,10,2,1,2),
T(20,'Moon archer|Mondbogen|Archer lunaire|月弓手',3,5,2,4,1,'A'),
T(21,'Amber ram|Bernsteinramme|Bélier d’ambre|琥珀战锤',4,13,4,1,2,'T'),
T(22,'Silver hare|Silberhase|Lièvre d’argent|银兔',1,2,1,1,3),
T(23,'Mist falcon|Nebelfalke|Faucon de brume|雾隼',3,5,3,1,3,'A',{air:true}),
T(24,'Dawn knight|Morgenritter|Chevalier de l’aube|晨曦骑士',5,17,4,1,2),
T(25,'Rift wyvern|Risswyvern|Vouivre des failles|裂谷飞龙',6,14,4,2,2,'A',{air:true,splash:true}),
T(26,'Ash monk|Aschemönch|Moine des cendres|灰烬武僧',3,8,3,1,2),
T(27,'Crystal slinger|Kristallschleuderer|Frondeur de cristal|晶石投手',4,7,4,3,1,'G'),
T(28,'Harbor pike|Hafenpikenière|Piquier du port|港湾枪兵',2,6,2,2,1),
T(29,'Iron tusk|Eisenhauer|Défense de fer|铁牙',5,19,3,1,1,'T'),
T(30,'Gale sprite|Windgeist|Esprit du vent|风灵',2,3,1,3,3,'A',{air:true}),
T(31,'Frost lynx|Frostluchs|Lynx de givre|霜猞猁',4,11,3,2,2,'G'),
T(32,'Ember scout|Glutspäher|Éclaireur ardent|余烬斥候',2,4,2,2,2,'G'),
T(33,'Stonebreaker|Steinbrecher|Brise-pierre|碎石者',6,20,6,1,1,'T'),
T(34,'Star owl|Sterneule|Hibou stellaire|星鸮',4,8,3,3,2,'A',{air:true}),
T(35,'Reed dancer|Schilftänzer|Danseur des roseaux|芦苇舞者',3,7,3,1,3),
T(36,'Hollow armor|Hohlrüstung|Armure creuse|空心战甲',4,14,3,1,1),
T(37,'Ruby hound|Rubinhund|Molosse rubis|红宝石猎犬',3,7,3,1,2),
T(38,'Storm herald|Sturmbote|Héraut de l’orage|风暴使者',5,9,4,3,1,'A',{splash:true}),
T(39,'Briar boar|Dornkeiler|Sanglier des ronces|荆棘野猪',4,12,3,1,2,'T'),
T(40,'Cloud roc|Wolkenroc|Roc des nuages|云鹏',7,18,5,2,2,'T',{air:true}),
B(41,'Palisade|Palisade|Palissade|木栅栏',2,9,0,0,'G',4),
B(42,'Thornwall|Dornwall|Mur d’épines|荆棘墙',3,13,0,0,'G',4),
B(43,'Hawkeye post|Falkenwacht|Poste du faucon|鹰眼岗哨',3,8,2,3,'A',4),
B(44,'Mist trap|Nebelfalle|Piège de brume|迷雾陷阱',2,5,2,4,'L',3),
B(45,'Star engine|Sternwerk|Machine stellaire|星辰弩炮',6,10,4,5,'G',3),
B(46,'Root bastion|Wurzelbastion|Bastion racinaire|根须堡垒',4,17,1,1,'G',4),
B(47,'Sun beacon|Sonnenfeuer|Balise solaire|日耀灯塔',4,9,3,3,'A',4),
B(48,'Ember kiln|Glutofen|Four ardent|余烬窑炉',4,8,3,2,'G',4,{splash:true}),
B(49,'Glass tower|Glasturm|Tour de verre|琉璃塔',3,5,3,4,'A',3),
B(50,'Siege crane|Belagerungskran|Grue de siège|攻城吊机',5,8,4,4,'T',3),
B(51,'Reed shelter|Schilfhütte|Abri des roseaux|芦苇营棚',1,4,0,0,'G',3),
B(52,'Frost lantern|Frostlaterne|Lanterne de givre|冰霜灯笼',3,7,2,3,'A',5),
S(53,'Spark|Funke|Étincelle|火花',2,'square2','damage',2),
S(54,'Arrowcloud|Pfeilwolke|Nuage de flèches|箭云',3,'square3','damage',3),
S(55,'Firereign|Feuerregen|Pluie de feu|火雨',4,'plus','damage',5),
S(56,'Lightning beam|Blitzstrahl|Éclair|雷光',6,'single','damage',10),
S(57,'Meteor|Meteor|Météore|陨星',7,'square3','damage',7),
S(58,'Rolling boulder|Rollender Fels|Rocher roulant|滚石',2,'line4','damage',3,{ground:true}),
S(59,'Frostbreath|Frosthauch|Souffle givré|冰息',3,'square3','freeze',1),
S(60,'Windblast|Windstoß|Rafale|风冲',2,'square3','push',2),
S(61,'Battlecry|Schlachtruf|Cri de guerre|战吼',2,'square3','buff',2),
S(62,'Sacred rain|Heiliger Regen|Pluie sacrée|圣雨',3,'square3','heal',5),
S(63,'Rootgrasp|Wurzelgriff|Prise des racines|根缚',2,'square2','root',2),
S(64,'Mirror image|Spiegelbild|Image miroir|镜像',4,'single','copy',1),
T(65,'Tim Timster|Tim Timster|Tim Timster|蒂姆·廷斯特',5,15,3,1,2,'G',{hero:'palisade'}),
T(66,'Antoine Dustmite|Antoine Staubmilbe|Antoine Acarien|安托万·尘螨',3,7,2,1,3,'A',{hero:'silence'}),
T(67,'Sander the Wanderer|Sander der Wanderer|Sander le Vagabond|流浪者桑德',4,12,4,2,2,'A',{hero:'wander',cross:true})
]
export const decks=[
 [1,2,3,16,41,53,54,8],[7,11,20,21,43,59,62,16],
 [5,13,17,23,44,53,55,61],[65,4,27,45,41,60,54,16],
 [66,10,18,34,47,63,54,56],[67,8,25,30,48,58,62,53]
]
export const regions=[
 ['Sunwood','Sonnenwald','Bois du soleil','日光林'],
 ['Frostbank','Frostufer','Rive glacée','霜岸'],
 ['Emberreach','Glutmark','Marche des braises','余烬疆域'],
 ['Mistmere','Nebelsee','Lac des brumes','雾湖'],
 ['Goldfen','Goldmoor','Marais doré','金沼'],
 ['Starfall','Sternfall','Chute d’étoiles','星陨之地']
]
// Campaign opponents are individually authored by region, with a different formation per chapter.
// Competitive online presets stay unchanged.
const realmPools=[
 [2,3,4,11,15,16,19,21,22,28,35,39,41,42,46,53,54,62,63,64],
 [3,9,14,16,20,23,27,31,34,36,43,44,49,52,53,54,59,61,62,63],
 [4,8,10,12,16,21,24,25,26,29,32,33,37,43,48,50,53,55,57,58],
 [2,6,13,15,17,20,23,30,34,35,36,38,44,49,51,54,59,60,63,64],
 [3,8,11,16,19,21,22,28,29,30,35,37,39,41,46,47,51,54,58,62],
 [4,6,10,12,14,18,24,25,27,30,33,34,38,40,43,45,47,53,56,61]
]
const leaders=[1,7,65,5,67,66]
export function chapterDeck(n){
 if(!Number.isInteger(n)||n<0||n>=48)throw Error('chapter')
 const r=n<36?Math.floor(n/6):Math.floor((n-36)/2),slot=n<36?n%6:6+(n-36)%2,p=realmPools[r]
 // A distinct troop, defensive structure and spell mix at every stage; vaults remix the same region.
 const a=[leaders[r]],chosen=new Set(a);
 const take=(id)=>{if(!chosen.has(id)){a.push(id);chosen.add(id)}};
 for(const type of ['troop','building','spell']){const pool=p.filter(id=>roster[id].type===type);take(pool[slot%pool.length])}
 for(let i=0;a.length<8&&i<p.length;i++)take(p[(slot*3+i*7)%p.length])
 return a
}
