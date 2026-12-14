"use strict";

const UI = {
  ko: {
    codex: "도감", world: "층", bosses: "보스", enemies: "몬스터", weapons: "무기", items: "아이템", synergies: "시너지", tags: "태그 세트",
    build: "빌드 실험", heroes: "캐릭터", menu: "메뉴", find: "찾기", close: "닫기", skip: "본문으로",
   
    foot: "개발자가 직접 만드는 공식 도감", foot2: "게임 데이터에서 그대로 뽑아 만들어요.",

    lead: "버려진 봉인 시설로 내려가 항아리를 깨고, 고물 총을 줍고, 장비를 엮어 살아남는 탑다운 로그라이크 슈터.",
    wishlist: "Steam 에서 찜하기", soon: "Steam 출시 준비 중", down: "내려가기", seeGear: "장비 보기",
    gearTitle: n => `주울 수 있는 것 ${n}가지`, gearSub: "그림을 누르면 무엇을 하는 물건인지, 무엇과 잘 맞는지 보여요.",
    buildTitle: "조합은 미리 맞춰 볼 수 있어요", buildSub: "무기와 아이템을 담으면 켜지는 시너지와, 하나만 더 있으면 켜지는 시너지를 알려 드려요.", buildGo: "빌드 실험하기",
    floorShot: "층 둘러보기", toBoss: "이 보스 보기", toFloor: "이 층 자세히",

    worldSub: "5층에서 시작해요. 보스를 쓰러뜨릴 때마다 한 층씩 더 깊이 내려가요.",
    floorFeatures: "이 층에만 있는 것", floorMobs: "사는 몬스터", floorBosses: "기다리는 보스", common: "어느 층에서든",
    rift: "균열 계약", riftSub: "봉인 안정도가 60%, 20%, 0%에 닿으면 게임이 멈추고 카드 세 장이 나와요. 세 장 모두 손해라서, 내 조합에 가장 덜 아픈 것을 골라야 해요. 고른 것은 그 층 끝까지 이어져요.",
    riftTier: ["", "안정도 60%", "안정도 20%", "안정도 0%"], riftNote: ["", "가벼운 손해", "아픈 손해", "무거운 손해"],
    talismans: "부적", talismansSub: "2층 봉인 제단의 싸움방에 붙어 있어요. 주워 던지면 그 자리에서 터져요.",

    bossesSub: "층마다 셋 중 하나가 기다려요. 별이 많을수록 세요.", hp: "체력", attacks: "공격", attacksHint: "누르면 동작을 보여 줘요", signature: "필살기", trick: "이 방에서 싸우는 법",
    enemiesSub: "처음 만나는 층 순서로 모았어요.", alsoOn: "나오는 층",

    weaponsSub: "항아리와 상점에서 나와요. 아래로 갈수록 드물어요.", itemsSub: "줍는 순간 효과가 붙고, 판이 끝날 때까지 남아요.",
    search: "이름이나 효과로 찾기", clear: "모두 지우기", noneTitle: "맞는 장비가 없어요.", none: "검색어를 줄이거나 고른 태그를 풀어 보세요.",
    count: n => `${n}개`, tagFilter: "태그로 고르기",
    weapon: "무기", item: "아이템", hero: "캐릭터", copy: "링크 복사", copied: "복사했어요", addBuild: "빌드에 담기", inBuild: "빌드에서 빼기",
    damage: "피해", interval: "발사 간격", mode: "방식", pellets: "한 번에", magazine: "탄창", reload: "재장전", pierce: "관통", bounces: "벽 튕김",
    homing: "유도", explode: "폭발", yes: "있음", shots: n => `${n}발`, times: n => `${n}번`, starter: "시작 무기", stackable: "여러 개 겹침", sec: n => `${n}초`,
    partners: "함께 들면 켜지는 시너지", noSyn: "짝이 정해진 시너지는 없어요. 태그 세트로 쓰기 좋아요.", tagSet: "모으면 커지는 태그",

    synSub: "짝이 되는 둘을 함께 들면 켜져요.", synTab: "짝 시너지", tagTab: "태그 세트",
    g_wi: ["무기와 아이템", "그 무기를 쓰는 동안만 효과가 붙어요."],
    g_ii: ["아이템 둘", "들고 있는 모든 무기에 효과가 붙어요."],
    g_ww: ["무기 둘", "두 무기를 함께 들고 있으면 켜져요."],
    g_upgrade: ["설치물 강화", "짝 아이템이 하나면 2단, 둘 다면 3단이에요. 놓는 순간 정해져요."],
    g_hero: ["캐릭터 전용", "그 캐릭터로 내려갈 때만 켜져요."],
    tagsSub: "같은 태그 장비를 3개, 4개, 5개 모을 때마다 효과가 커지고, 5개째에 특수 능력이 생겨요.",
    need: n => `${n}개`, power: "특수 능력", members: (w, i) => `무기 ${w} · 아이템 ${i}`,

    buildPageSub: "무기는 셋까지 들 수 있고 첫 칸은 늘 시작 무기예요. 아이템은 줍는 대로 쌓여요. 주소를 복사하면 조합을 그대로 보여 줄 수 있어요.",
    myBuild: "내 조합", buildEmpty: "아래에서 무기나 아이템을 눌러 담아 보세요.", litSyn: "켜진 시너지", almost: "하나만 더 있으면", noLit: "아직 켜진 시너지가 없어요.",
    tagProgress: "태그", reset: "비우기", gunsFull: "무기는 둘까지 더 들 수 있어요. 하나를 빼고 담아 주세요.", pickTitle: "담을 장비", startGun: "시작 무기",
   

    heroesSubBase: "봉인 시설로 내려가는 주인공.", health: "체력", active: "능력", passive: "타고난 것", cooldown: n => `${n}초마다`, startWeapon: "시작 무기",
    challenges: "과제", challengesSub: "깨면 능력이 세져요",
    roomTitle: "특별한 방",

    findHint: "무기, 아이템, 시너지, 보스, 몬스터 이름", findNone: "그런 이름은 없어요. 다른 말로 찾아 보세요.",
    mode_: { shot: "총", lob: "던지기", charge: "모아 쏘기", place: "설치", swing: "휘두르기", cone: "부채꼴", ring: "음파", beam: "줄기", vacuum: "빨아들이기" },
  },
  en: {
    codex: "Codex", world: "Floors", bosses: "Bosses", enemies: "Monsters", weapons: "Weapons", items: "Items", synergies: "Synergies", tags: "Tag sets",
    build: "Build lab", heroes: "Characters", menu: "Menu", find: "Find", close: "Close", skip: "Skip to content",
   
    foot: "The official codex, made by the developer", foot2: "Generated straight from the game's data.",

    lead: "Head down into an abandoned sealing facility. Smash pots, grab junk guns and wire your gear together to survive in this top-down roguelike shooter.",
    wishlist: "Wishlist on Steam", soon: "Coming to Steam", down: "Go down", seeGear: "See the gear",
    gearTitle: n => `${n} things to pick up`, gearSub: "Choose any of them to see what it does and what it pairs with.",
    buildTitle: "Try a combo before you find it", buildSub: "Add weapons and items to see which synergies light up, and which are one piece away.", buildGo: "Open the build lab",
    floorShot: "Look around", toBoss: "See this boss", toFloor: "More on this floor",

    worldSub: "You start on Floor 5. Every boss you beat takes you one floor deeper.",
    floorFeatures: "Only on this floor", floorMobs: "Who lives here", floorBosses: "Who's waiting", common: "On every floor",
    rift: "Rift contracts", riftSub: "When seal stability hits 60%, 20% or 0%, the game pauses and deals three cards. All three hurt, so pick the one your build minds least. It lasts until the end of the floor.",
    riftTier: ["", "Stability 60%", "Stability 20%", "Stability 0%"], riftNote: ["", "Light cost", "Painful cost", "Heavy cost"],
    talismans: "Talismans", talismansSub: "Stuck around the fight rooms of Floor 2. Pick one up and throw it to set it off.",

    bossesSub: "One of three waits on each floor. More stars, more trouble.", hp: "Health", attacks: "Attacks", attacksHint: "Choose one to see it", signature: "Signature", trick: "How to fight here",
    enemiesSub: "In the order you first meet them.", alsoOn: "Found on",

    weaponsSub: "Found in pots and shops. The further down the page, the rarer.", itemsSub: "They work the moment you pick them up and last the whole run.",
    search: "Search names and effects", clear: "Clear all", noneTitle: "No gear matches.", none: "Try a shorter search, or turn off a tag.",
    count: n => `${n}`, tagFilter: "Filter by tag",
    weapon: "Weapon", item: "Item", hero: "Character", copy: "Copy link", copied: "Copied", addBuild: "Add to build", inBuild: "Remove from build",
    damage: "Damage", interval: "Fire interval", mode: "Type", pellets: "Per shot", magazine: "Magazine", reload: "Reload", pierce: "Pierce", bounces: "Wall bounces",
    homing: "Homing", explode: "Explosive", yes: "Yes", shots: n => `${n}`, times: n => `${n}`, starter: "Starting weapon", stackable: "Stacks", sec: n => `${n}s`,
    partners: "Lights up together with", noSyn: "No set partner. It works well toward a tag set.", tagSet: "Tags that grow as you collect",

    synSub: "Carry both halves of a pair and it lights up.", synTab: "Pairs", tagTab: "Tag sets",
    g_wi: ["Weapon and item", "Only while you're using that weapon."],
    g_ii: ["Two items", "Applies to every weapon you carry."],
    g_ww: ["Two weapons", "Lights up while you carry both."],
    g_upgrade: ["Placeable upgrades", "One partner item makes it Mk 2, both make it Mk 3. Locked in when placed."],
    g_hero: ["Character only", "Only while playing that character."],
    tagsSub: "Collect 3, 4 and 5 pieces with the same tag for bigger effects. The fifth brings a special ability.",
    need: n => `${n} pieces`, power: "Special ability", members: (w, i) => `${w} weapons · ${i} items`,

    buildPageSub: "You can carry three weapons, and the first slot is always your starting gun. Items pile up as you find them. Copy the link to share a build.",
    myBuild: "Your build", buildEmpty: "Choose a weapon or item below to add it.", litSyn: "Synergies lit", almost: "One piece away", noLit: "No synergies lit yet.",
    tagProgress: "Tags", reset: "Empty it", gunsFull: "You can carry two more weapons besides the starting gun. Remove one first.", pickTitle: "Gear to add", startGun: "Starting gun",
   

    heroesSubBase: "The one who goes down into the facility.", health: "Health", active: "Ability", passive: "Born with", cooldown: n => `every ${n}s`, startWeapon: "Starts with",
    challenges: "Challenges", challengesSub: "Beat them to strengthen the ability",
    roomTitle: "Special rooms",

    findHint: "Weapon, item, synergy, boss or monster", findNone: "Nothing by that name. Try another word.",
    mode_: { shot: "Gun", lob: "Throw", charge: "Charge", place: "Placeable", swing: "Melee", cone: "Cone", ring: "Sonic", beam: "Beam", vacuum: "Vacuum" },
  },
};
