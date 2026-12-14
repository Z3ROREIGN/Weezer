// Catálogo inicial (nomes usados no jogo, levantados em guias públicos em 13/12/2026).
// Preço e estoque começam em 0: ajuste no Painel Admin > Preços e estoque.

const raridades = {
  Divino: ['Soul King'],
  Secreto: ['Crimson Lioness','Number One Hero','Final Moon Fang','Absolute Despair'],
  'Mítico': ['Ashen Knight Commander',"Devil's Footprints",'Tempest Slime','Wind Spirit Mage','White Hawk','Phantom Knight','Pure-White Devil','Sorcerer King','Shadow Hunter','Anti-Magic Swordsman'],
  'Lendário': ['Stone World Scientist','Golden Gangstar','Silver Princess','Red-Haired Captain','Snap Flame','Dragon Saint','Shield Hero','Sleigh Beggy','Water Goddess','Crimson Witch','Light Admiral','Cursed King','Hairpin Healer','Lightning Avenger','Orange Ninja','Rubber Pirate','True Vampire'],
  'Épico': ['Cleaver Doctor','Seal Mage','Sky Dragon Slayer','Surgeon Pirate','Crusader Knight'],
  Raro: ['Tide Witch','Butterfly Swordswoman','Flower Mage'],
};
const raridadeDe = n => Object.keys(raridades).find(r => raridades[r].includes(n)) || 'A definir';

const herois = `Soul King,Crimson Lioness,Number One Hero,Final Moon Fang,Absolute Despair,Ashen Knight Commander,Devil's Footprints,Tempest Slime,Wind Spirit Mage,White Hawk,Phantom Knight,Pure-White Devil,Stone World Scientist,Golden Gangstar,Silver Princess,Lion of Pride,Masked Flame Swordswoman,Sorcerer King,Anti-Magic Swordsman,Black Swordsman,Hero Hunter,Thorn Mage,Snap Flame,Dragon Saint,Arch-Devil,Crimson Witch,Cursed King,Gilded Vampire,Light Admiral,Red Gunslinger,White Wolf,Red-Haired Captain,Spiky Martial Artist,Sleigh Beggy,Water Goddess,Braided Captain,Hairpin Healer,Shield Hero,Cleaver Doctor,Seal Mage,Sky Dragon Slayer,Surgeon Pirate,Shadow Hunter,Lightning Avenger,Blindfold Sorcerer,Bald Hero,Orange Ninja,Rubber Pirate,True Vampire,Ghost Warlord,Orange Reaper,Azure Archer,Clay Bomber,Crow Ninja,Flame Pirate,Frost Maiden,Proud Prince,Spirit Finger,Teal Sniper,Masked Ninja,Scout Captain,Silver Assassin,Three-Sword Swordsman,Cherry Blossom Medic,Diamond Pompadour,Gem Hunter Master,Reindeer Doctor,Crusader Knight,Scout Rebel,Tide Witch,Butterfly Swordswoman,Flower Mage,Rocket Punk,Flame Pillar,Goblin Hunter,Golden Marksman,Checker Gunner,Goggle Slinger,Scarlet Sharpshooter,Black Leg Cook,Boar Swordsman,Checkered Swordsman,Jungle Boy,Pink Brawler,Thunder Swordsman,Bamboo Demon Girl,Green Healer,Reverse Cursed Doctor,Twilight Nun,Sand Ninja`.split(',');

const despertados = `Knight of the Severed Universe,All-Creation Devil,Spirit Saint,Wing of Darkness,Thousand Blades Knight,Guardian Overseer,Requiem Gangstar,Goddess of Light,Chief of the Kingdom of Science,Cosmic Fear Monster,Conqueror of Flames,Overlord of Death,Archmage of Ruin,Rejection Princess,Dragon's Curse,Goddess of the Sacred Flood,Room Surgeon,Dragon Force Slayer,Demon Lord of the Tempest,Serious Hero,Limitless Sorcerer,Nine-Tails Sage,Six Paths Warlord,No-Death Doctor,Flower Princess Mage,Blood Blossom Demon,Monster Point Doctor,Golden Warrior,Winged Gunslinger,Diamond Restorer,Sand Spirit Guardian,Unbreakable Crusader,Dragon Tide Witch`.split(',');

const pets = {
  Divino: ['Wish Dragon'],
  Secreto: ['Ten-Tails','Cursed Queen'],
  'Mítico': ['Wheel Guardian','Five-Tail Horse','Nine-Tail Fox','Two-Tail Cat','Eight-Tail Ox','Four-Tail Ape','One-Tail Tanuki','Three-Tail Turtle','Six-Tail Slug','Seven-Tail Beetle'],
  'Lendário': ['Monkey King'], 'Épico': ['Boss Toad'], Raro: ['Sky Cat','Pilot Duck','Sage Cat'],
};

const equipamentos = {
  'Mítico': ['Thousand Hands Mantle:sobrevivência a golpe fatal','High Shaman Crown:reviver aliado','Darkness Pact Mantle:cegueira','Darkquake Ring:quebra de armadura','Emperor Nova Core:dano em área e queimadura','Kishin Madness Wrap:selamento em área'],
  'Lendário': ['Pantera Claw Gauntlet:dano em área e sangramento','Arachne Spider Brooch:lentidão em área','Control Chain:energia para o time','Charon Counter Gauntlets:contra-ataque','Admiral Magma Gauntlet:queimadura','Commander Greatsword:dano em chefes','Crossbow Armguard:dano por vida máxima','Kusanagi Sword:veneno','Sho Katana:atordoamento','Hand Demon Bracer:atordoamento','Brute Horn Helm:reflexo de dano'],
  'Épico': ['Arrow Flame Bow:queimadura','Assault Bullet Bracer:dano em área','Katana Hybrid Blade:sangramento','Royal Orc Spear:quebra de armadura','Wisteria Ward:imunidade a veneno','Bomb Pin Choker:queimadura','Longclaw Gauntlet:sangramento','Mosquito Cane:roubo de vida','Royal Orc Axe:dano em sequência'],
  Comum: ['Force Armor:defesa','Ash Boots:velocidade de ataque','Battle Boots:velocidade de ataque','Battle Gloves:velocidade de ataque','Castle Spear:crítico','Guard Dagger:velocidade de ataque','Hollow Fang:roubo de vida','Marine Rifle:dano crítico','Scout Scouter:crítico','Bone Mask:defesa','Captive Cloth Wrap:esquiva','Company 3 Helmet:defesa','Doll Joint Charm:esquiva','Goblin Buckler:defesa','Marine Shield:defesa','Sand Shin Guards:esquiva','Spider Cloak:esquiva','Web Shield:defesa','White Clad Hood:esquiva','Clawed Wristguard:velocidade de ataque','Crusader Saber:crítico','Fang Necklace:roubo de vida','Goblin Club:ataque e vida','Goblin Knife:crítico','Goblin Shortbow:velocidade de ataque','Horn Charm:crítico','Kunai:crítico','Marine Saber:crítico','Shuriken:velocidade de ataque','Street Knife:roubo de vida','Yakuza Pistol:crítico','Black Tie:energia','Marine Cap:energia','Sound Headband:energia'],
};

module.exports = function catalogo() {
  const lista = [];
  const add = (nome, categoria, raridade, descricao) => lista.push({ nome, categoria, raridade, descricao });
  for (const n of herois) { const raridade = raridadeDe(n); if (['Divino','Secreto'].includes(raridade)) add(n, 'Heróis', raridade, `Herói ${n} para o seu time no Anime Pixel Legends. Entrega combinada após a confirmação do pagamento.`); }
  for (const n of despertados) add(n, 'Formas Despertadas', 'A definir', `Forma despertada ${n}: versão evoluída, com habilidades mais fortes que a forma base.`);
  for (const [r, ns] of Object.entries(pets)) for (const n of ns) add(n, 'Pets', r, `Pet ${n}. Dá bônus passivo para o time inteiro (um pet por equipe).`);
  for (const [r, ns] of Object.entries(equipamentos)) for (const item of ns) { const [n, efeito] = item.split(':'); add(n, 'Equipamentos', r, `Equipamento ${n}. Efeito principal: ${efeito}.`); }
  return lista;
};
