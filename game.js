// ================= PLAYER =================
let player = {
  name: "",
  class: "",
  hp: 100,
  maxHp: 100,
  attack: 10,
  gold: 0,
  level: 1,
  xp: 0,
  xpNeeded: 100,
  skills: [],
  inventory: [],
  weapon: null,
  floor: 1,
  guild: null
};

// ================= ENEMY =================
let enemy = null;

// ================= ACCOUNTS =================
let accounts = JSON.parse(localStorage.getItem("accounts") || "{}");

// ================= BATTLE LOG =================
function logBattle(msg) {
  let log = document.getElementById("battleLog");
  let div = document.createElement("div");
  div.className = "battleLogMsg";
  div.innerHTML = msg;
  log.appendChild(div);
  log.scrollTop = log.scrollHeight;
}
function clearBattleLog() {
  document.getElementById("battleLog").innerHTML = "";
}

// ================= GUILDS =================
let guilds = JSON.parse(localStorage.getItem("guilds") || "{}");

// ================= LEADERBOARDS =================
function updateLeaderboards() {
  let playerLB = document.getElementById("playerLeaderboard");
  let guildLB = document.getElementById("guildLeaderboard");

  // Player leaderboard
  let allPlayers = Object.values(accounts).map(a => ({
    name: a.username,
    class: a.class || "N/A",
    level: a.level || 1,
    xp: a.xp || 0,
    gold: a.gold || 0
  }));
  allPlayers.sort((a, b) => (b.level * 100 + b.xp + b.gold) - (a.level * 100 + a.xp + a.gold));
  playerLB.innerHTML = "<b>Players</b><br>" + allPlayers.map(p =>
    `${p.name} [${p.class}] L:${p.level} XP:${p.xp} Gold:${p.gold}`
  ).join("<br>");

  // Guild leaderboard
  let allGuilds = [];
  for (let g in guilds) {
    let total = guilds[g].members.length * 10 + guilds[g].xp + guilds[g].gold;
    allGuilds.push({ name: g, total: total });
  }
  allGuilds.sort((a, b) => b.total - a.total);
  guildLB.innerHTML = "<b>Guilds</b><br>" + allGuilds.map(g =>
    `${g.name} Total:${g.total}`
  ).join("<br>");
}

// ================= SIGN UP / LOGIN =================
function showLogin() {
  document.getElementById("signupBox").classList.add("hidden");
  document.getElementById("loginBox").classList.remove("hidden");
}
function showSignUp() {
  document.getElementById("loginBox").classList.add("hidden");
  document.getElementById("signupBox").classList.remove("hidden");
}

function signUp() {
  let u = document.getElementById("signupUsername").value;
  let p = document.getElementById("signupPassword").value;
  if (!u || !p) { alert("Enter username & password"); return; }
  if (accounts[u]) { alert("Username exists"); return; }
  accounts[u] = { username: u, password: p, class: null, level: 1, xp: 0, gold: 0, skills: [], inventory: [], floor: 1, guild: null };
  localStorage.setItem("accounts", JSON.stringify(accounts));
  alert("Sign up successful! Login now.");
  showLogin();
}

function login() {
  let u = document.getElementById("loginUsername").value;
  let p = document.getElementById("loginPassword").value;
  if (!accounts[u]) { alert("No account"); return; }
  if (accounts[u].password !== p) { alert("Wrong password"); return; }
  player.name = u;
  Object.assign(player, accounts[u]);
  document.getElementById("loginBox").classList.add("hidden");
  document.getElementById("classBox").classList.remove("hidden");
  renderClassSelection();
}

// ================= CLASS SELECTION =================
function renderClassSelection() {
  let classButtons = document.getElementById("classButtons");
  classButtons.innerHTML = "";
  if (player.name === "Rapture") {
    let btn = document.createElement("button");
    btn.innerText = "Supreme Being";
    btn.onclick = function () { chooseClass("Supreme Being") };
    classButtons.appendChild(btn);
  } else {
    ["Warrior", "Mage", "Rogue"].forEach(c => {
      let btn = document.createElement("button");
      btn.innerText = c;
      btn.onclick = function () { chooseClass(c) };
      classButtons.appendChild(btn);
    });
  }
}

function chooseClass(chosen) {
  player.class = chosen;

  // Supreme Being exclusive bonuses
  if (player.name === "Rapture" && chosen === "Supreme Being") {
    player.hp = 9999;
    player.maxHp = 9999;
    player.attack = 999;
    player.gold = 999999;
    player.xp = 999999;
    player.skills = [
      "Star Breaker", "Void Slash", "Reality Collapse", "Absolute Dominion",
      "Chaos Burst", "Infinity Strike", "Shadow Annihilation"
    ];
  } else {
    if (chosen === "Warrior") { player.attack = 20; player.skills = ["Power Slash"]; }
    if (chosen === "Mage") { player.attack = 12; player.skills = ["Fireball"]; }
    if (chosen === "Rogue") { player.attack = 15; player.skills = ["Backstab"]; }
  }

  accounts[player.name].class = chosen;
  localStorage.setItem("accounts", JSON.stringify(accounts));

  document.getElementById("classBox").classList.add("hidden");
  document.getElementById("gameBox").classList.remove("hidden");
  renderSkills();
  updatePlayer();
  updateInventory();
  clearBattleLog();
  updateFloor();
  renderGuildInfo();
  updateLeaderboards();
}

// ================= UPDATE FUNCTIONS =================
function updatePlayer() {
  document.getElementById("playerInfo").innerText =
    player.name + " | " + player.class + " | Gold:" + player.gold;
  document.getElementById("playerLevel").innerText =
    "Level " + player.level + " | XP " + player.xp + "/" + player.xpNeeded;
  let hpPercent = (player.hp / player.maxHp) * 100;
  document.getElementById("playerHP").style.width = hpPercent + "%";
  updateLeaderboards();
}
function updateEnemyBar() {
  if (!enemy) { document.getElementById("enemyHP").style.width = "0%"; return; }
  let hpPercent = (enemy.hp / enemy.maxHp) * 100;
  document.getElementById("enemyHP").style.width = hpPercent + "%";
}
function updateFloor() { document.getElementById("floorInfo").innerText = "Dungeon Floor: " + player.floor; }

// ================= SKILLS =================
function renderSkills() {
  let skillBox = document.getElementById("skills");
  skillBox.innerHTML = "";
  player.skills.forEach(skill => {
    let btn = document.createElement("button");
    btn.innerText = skill;
    btn.onclick = function () { useSkill(skill) };
    skillBox.appendChild(btn);
  });
}
function updateInventory() {
  let inv = document.getElementById("inventory");
  inv.innerHTML = "";
  player.inventory.forEach(item => {
    let btn = document.createElement("button");
    btn.innerText = item;
    btn.onclick = function () { equipWeapon(item) };
    inv.appendChild(btn);
  });
}

// ================= MONSTERS / DUNGEON =================
function generateMonster() {
  let monsters = [
    { name: "Goblin", hp: 30, attack: 5, xp: 30 },
    { name: "Wolf", hp: 40, attack: 6, xp: 40 },
    { name: "Orc", hp: 60, attack: 8, xp: 60 }
  ];
  return monsters[Math.floor(Math.random() * monsters.length)];
}
function explore() {
  clearBattleLog();
  if (player.floor > 100) { logBattle("🎉 You cleared all 100 floors!"); return; }
  enemy = generateMonster();
  enemy.maxHp = enemy.hp;
  logBattle("Encountered " + enemy.name);
  logBattle("Click Attack to fight");
  updateEnemyBar();
}

// ================= DUNGEON BOSS =================
function spawnBoss() {
  clearBattleLog();
  let baseHp = player.floor * 50;
  let baseAttack = player.floor * 10;
  enemy = {
    name: "Floor Boss",
    hp: baseHp,
    maxHp: baseHp,
    attack: baseAttack,
    xp: baseHp,
    phase: 1,
    maxPhase: 3
  };
  logBattle("🔥 BOSS APPEARED on Floor " + player.floor + ": " + enemy.name + " [Phase 1]");
  updateEnemyBar();
}
function checkBossPhase() {
  if (!enemy || enemy.name !== "Floor Boss") return;
  let hpPercent = enemy.hp / enemy.maxHp;
  if (enemy.phase === 1 && hpPercent <= 0.66) {
    enemy.phase = 2;
    enemy.attack *= 1.5;
    enemy.hp = enemy.maxHp * 0.66;
    logBattle("⚠ Boss changed to Phase 2! Attack increased!");
  } else if (enemy.phase === 2 && hpPercent <= 0.33) {
    enemy.phase = 3;
    enemy.attack *= 1.5;
    enemy.hp = enemy.maxHp * 0.33;
    logBattle("⚠ Boss changed to Phase 3! Attack massively increased!");
  }
  updateEnemyBar();
}

// ================= ATTACK =================
function attackEnemy() {
  if (!enemy) { alert("No enemy"); return; }
  let damage = Math.floor(Math.random() * player.attack);
  enemy.hp -= damage;
  animateHP("enemyHP");
  logBattle("You dealt " + damage + " damage");

  if (enemy.hp <= 0) {
    gainXP(enemy.xp);
    player.gold += 50 * player.floor;
    dropItem();
    logBattle("Enemy defeated!");
    enemy = null;
    player.floor++;
    updateFloor();
    updateEnemyBar();
    setTimeout(() => { clearBattleLog() }, 3000);
    return;
  }

  let enemyDamage = Math.floor(Math.random() * enemy.attack);
  player.hp -= enemyDamage;
  animateHP("playerHP", "red");
  logBattle(enemy.name + " hit you for " + enemyDamage);

  checkBossPhase();

  if (player.hp <= 0) {
    logBattle("💀 You died on floor " + player.floor + "!");
    player.hp = player.maxHp;
    player.gold = 0;
    player.xp = 0;
    enemy = null;
    player.floor = 1;
    updateFloor();
    setTimeout(() => { clearBattleLog() }, 3000);
  }

  updatePlayer();
  updateEnemyBar();
}

// ================= SKILLS USAGE =================
function useSkill(skill) {
  if (!enemy) { alert("No enemy"); return; }
  let damage = 0;
  switch (skill) {
    case "Star Breaker": damage = 300; break;
    case "Void Slash": damage = 250; break;
    case "Reality Collapse": damage = 400; break;
    case "Absolute Dominion": damage = 500; break;
    case "Chaos Burst": damage = 450; break;
    case "Infinity Strike": damage = 350; break;
    case "Shadow Annihilation": damage = 600; break;
    case "Power Slash": damage = 40; break;
    case "Fireball": damage = 35; break;
    case "Backstab": damage = 45; break;
  }
  enemy.hp -= damage;
  animateHP("enemyHP");
  logBattle(skill + " dealt " + damage + " damage");

  if (enemy.hp <= 0) {
    gainXP(enemy.xp);
    player.gold += 100;
    dropItem();
    logBattle("Enemy defeated!");
    enemy = null;
    player.floor++;
    updateFloor();
    setTimeout(() => { clearBattleLog() }, 3000);
  }
  updateEnemyBar();
  updatePlayer();
}

// ================= ANIMATIONS =================
function animateHP(barId, color = "lime") {
  let bar = document.getElementById(barId);
  bar.style.background = color;
  setTimeout(() => { bar.style.background = (barId === "playerHP") ? "lime" : "red" }, 300);
}

// ================= REST =================
function rest() {
  player.hp += 50;
  if (player.hp > player.maxHp) player.hp = player.maxHp;
  logBattle("You rested and recovered 50 HP");
  updatePlayer();
}

// ================= XP / LEVEL =================
function gainXP(amount) {
  if (player.name === "Rapture") { player.xp = 999999; player.level = 999; return; }
  player.xp += amount;
  if (player.xp >= player.xpNeeded) {
    player.xp = 0;
    player.level++;
    player.attack += 5;
    player.maxHp += 20;
    player.hp = player.maxHp;
    player.xpNeeded += 50;
    logBattle("🔥 LEVEL UP! You are now level " + player.level);
    updatePlayer();
  }
}

// ================= ITEMS =================
function dropItem() {
  let items = ["Iron Sword", "Magic Staff", "Shadow Dagger", "Dragon Blade"];
  if (Math.random() < 0.4) {
    let item = items[Math.floor(Math.random() * items.length)];
    player.inventory.push(item);
    updateInventory();
    logBattle("🎁 You found " + item);
  }
}
function equipWeapon(item) {
  player.weapon = item;
  player.attack += 10;
  logBattle(item + " equipped! Attack +10");
}

// ================= 1v1 PvP =================
let onlinePlayers = [
  { name: "Alice", class: "Mage", hp: 80, attack: 12 },
  { name: "Bob", class: "Warrior", hp: 100, attack: 15 }
];
function enterPvP() {
  clearBattleLog();
  enemy = onlinePlayers[Math.floor(Math.random() * onlinePlayers.length)];
  enemy.maxHp = enemy.hp;
  logBattle("⚔ PvP: You challenged " + enemy.name);
  logBattle("Click Attack to fight");
  updateEnemyBar();
}

// ================= ADMIN PANEL =================
function addGoldXP() {
  player.gold = 999999;
  player.xp = 999999;
  logBattle("💰 Infinite Gold & XP added!");
  updatePlayer();
}
function healPlayer() {
  player.hp = player.maxHp;
  logBattle("💚 Player fully healed");
  updatePlayer();
}

// ================= GUILD SYSTEM =================
function renderGuildInfo() {
  let info = document.getElementById("guildInfo");
  if (player.guild && guilds[player.guild]) {
    info.innerHTML = "Guild: " + player.guild + " | Members: " + guilds[player.guild].members.join(", ");
  } else {
    info.innerHTML = "No Guild";
  }
  updateLeaderboards();
}
function createGuild() {
  let name = document.getElementById("guildName").value;
  if (!name) { alert("Enter guild name"); return; }
  if (guilds[name]) { alert("Guild exists"); return; }
  guilds[name] = { members: [player.name], xp: 0, gold: 0 };
  player.guild = name;
  localStorage.setItem("guilds", JSON.stringify(guilds));
  renderGuildInfo();
  logBattle("🏰 Guild " + name + " created!");
}
function joinGuild() {
  let name = document.getElementById("guildName").value;
  if (!name || !guilds[name]) { alert("Guild does not exist"); return; }
  guilds[name].members.push(player.name);
  player.guild = name;
  localStorage.setItem("guilds", JSON.stringify(guilds));
  renderGuildInfo();
  logBattle("🏰 Joined guild " + name);
}
function attackGuild() {
  if (!player.guild) { alert("Join a guild first"); return; }
  let guildNames = Object.keys(guilds).filter(g => g != player.guild);
  if (guildNames.length == 0) { logBattle("No enemy guilds"); return; }
  let target = guildNames[Math.floor(Math.random() * guildNames.length)];
  let damage = Math.floor(Math.random() * player.attack * 2);
  guilds[target].xp -= damage;
  if (guilds[target].xp < 0) guilds[target].xp = 0;
  localStorage.setItem("guilds", JSON.stringify(guilds));
  logBattle("⚔ " + player.name + " dealt " + damage + " damage to guild " + target);
  renderGuildInfo();
}

// ================= SAVE / LOAD =================
function saveGame() {
  accounts[player.name] = player;
  localStorage.setItem("accounts", JSON.stringify(accounts));
  localStorage.setItem("guilds", JSON.stringify(guilds));
  logBattle("💾 Game saved");
}
function loadGame() {
  if (accounts[player.name]) Object.assign(player, accounts[player.name]);
  if (!player.skills) player.skills = [];
  if (!player.inventory) player.inventory = [];
  updatePlayer();
  updateInventory();
  updateFloor();
  renderSkills();
  renderGuildInfo();
  updateLeaderboards();
  logBattle("📂 Game loaded");
}

// ================= LOGOUT =================
function logout() {
  saveGame();
  location.reload();
}