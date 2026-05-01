const COMMANDS = {
  forward: { label: "前に進む", icon: "⬆️" },
  turnRight: { label: "右を向く", icon: "↪️" },
  turnLeft: { label: "左を向く", icon: "↩️" },
  jump: { label: "ジャンプ", icon: "🪽" },
  pick: { label: "宝を取る", icon: "💎" },
  repeat2: { label: "2回くり返す", icon: "🔁2" },
  repeat3: { label: "3回くり返す", icon: "🔁3" },
  ifWallRight: { label: "岩なら右", icon: "🪨?" },
};

const DIRECTIONS = [
  { name: "up", icon: "⬆️", dx: 0, dy: -1 },
  { name: "right", icon: "➡️", dx: 1, dy: 0 },
  { name: "down", icon: "⬇️", dx: 0, dy: 1 },
  { name: "left", icon: "⬅️", dx: -1, dy: 0 },
];

const COSTUMES = [
  { id: "classic", label: "ロボット", icon: "🤖", cost: 0 },
  { id: "cat", label: "ねこ耳", icon: "😺", cost: 3 },
  { id: "rocket", label: "宇宙服", icon: "🚀", cost: 5 },
  { id: "rainbow", label: "虹色", icon: "🌈", cost: 7 },
];

const STAGES = [
  {
    id: "forest",
    area: "はじまりの森",
    title: "森の宝箱",
    story: "森の奥で宝箱が光っています。ロボットを案内して、宝を取ってみましょう。",
    rows: 4,
    cols: 5,
    start: { x: 0, y: 1, dir: 1 },
    gems: [{ x: 3, y: 2 }],
    walls: [],
    allowed: ["forward", "turnRight", "turnLeft", "pick"],
    limit: 6,
    hints: [
      "まず、宝箱の近くまで横に進みましょう。",
      "下に進みたいときは、右を向いてから前に進みます。",
      "最後は「宝を取る」ブロックを忘れないようにしましょう。",
    ],
  },
  {
    id: "beach",
    area: "キラキラ海岸",
    title: "貝がらの道",
    story: "海岸にまっすぐな道があります。同じ命令をまとめる方法を使ってみましょう。",
    rows: 3,
    cols: 6,
    start: { x: 0, y: 1, dir: 1 },
    gems: [{ x: 4, y: 1 }],
    walls: [],
    allowed: ["forward", "pick", "repeat2", "repeat3"],
    limit: 4,
    hints: [
      "前に進む命令を何回使うか数えてみましょう。",
      "「3回くり返す」を使うと、命令を短くできます。",
      "「前に進む」のあとに「3回くり返す」を置くと、宝に届きます。",
    ],
  },
  {
    id: "cave",
    area: "どうくつ迷路",
    title: "岩をよけよう",
    story: "どうくつには大きな岩があります。向きを変えながら進みましょう。",
    rows: 5,
    cols: 5,
    start: { x: 0, y: 3, dir: 1 },
    gems: [{ x: 4, y: 1 }],
    walls: [
      { x: 2, y: 3 },
      { x: 2, y: 2 },
    ],
    allowed: ["forward", "turnRight", "turnLeft", "pick"],
    limit: 10,
    hints: [
      "岩にぶつからない道を探しましょう。",
      "上に進むには、左を向いてから前に進みます。",
      "宝の列まで進んだら、右を向いて進みましょう。",
    ],
  },
  {
    id: "candy",
    area: "おかしの町",
    title: "もし岩があったら",
    story: "おかしの町の道は曲がり角だらけです。「もし岩なら右」を使ってみましょう。",
    rows: 4,
    cols: 5,
    start: { x: 0, y: 0, dir: 1 },
    gems: [{ x: 3, y: 3 }],
    walls: [
      { x: 4, y: 0 },
      { x: 4, y: 1 },
      { x: 4, y: 2 },
    ],
    allowed: ["forward", "ifWallRight", "pick", "repeat3"],
    limit: 8,
    hints: [
      "前が岩のときだけ右を向く命令があります。",
      "「もし岩なら右」と「前に進む」を組み合わせてみましょう。",
      "岩の前まで進んだら「もし岩なら右」を使い、下に進みましょう。",
    ],
  },
  {
    id: "dragon",
    area: "ドラゴン山",
    title: "ドラゴンへの道",
    story: "山の上で小さなドラゴンが待っています。これまでの命令を組み合わせて助けに行きましょう。",
    rows: 6,
    cols: 6,
    start: { x: 0, y: 5, dir: 0 },
    gems: [{ x: 5, y: 0 }],
    walls: [
      { x: 1, y: 5 },
      { x: 1, y: 4 },
      { x: 2, y: 4 },
      { x: 2, y: 3 },
      { x: 4, y: 3 },
      { x: 4, y: 2 },
    ],
    allowed: ["forward", "turnRight", "turnLeft", "ifWallRight", "pick", "repeat2", "repeat3"],
    limit: 14,
    hints: [
      "岩をよけながら、山の上を目指しましょう。",
      "同じ動きが続くところは、くり返しを使えます。",
      "最後に宝を取ると、ドラゴンを助けられます。",
    ],
  },
];

const STORAGE_KEY = "magicRobotIslandProgress";

let state = {
  stageIndex: 0,
  program: [],
  robot: null,
  remainingGems: [],
  running: false,
  hintIndex: 0,
  progress: loadProgress(),
  activeTool: "path",
  customStage: null,
  creator: createEmptyCreator(),
};

const elements = {
  areaName: document.querySelector("#areaName"),
  stageTitle: document.querySelector("#stageTitle"),
  storyText: document.querySelector("#storyText"),
  stageList: document.querySelector("#stageList"),
  board: document.querySelector("#board"),
  statusMessage: document.querySelector("#statusMessage"),
  palette: document.querySelector("#palette"),
  programList: document.querySelector("#programList"),
  stepLimit: document.querySelector("#stepLimit"),
  hintText: document.querySelector("#hintText"),
  runButton: document.querySelector("#runButton"),
  stopButton: document.querySelector("#stopButton"),
  resetButton: document.querySelector("#resetButton"),
  hintButton: document.querySelector("#hintButton"),
  dailyButton: document.querySelector("#dailyButton"),
  coinCount: document.querySelector("#coinCount"),
  heroRobot: document.querySelector("#heroRobot"),
  costumeList: document.querySelector("#costumeList"),
  stampList: document.querySelector("#stampList"),
  streakText: document.querySelector("#streakText"),
  creatorGrid: document.querySelector("#creatorGrid"),
  loadCustomButton: document.querySelector("#loadCustomButton"),
  toolButtons: document.querySelectorAll(".tool-button"),
};

function loadProgress() {
  const fallback = {
    completed: [],
    coins: 0,
    costume: "classic",
    unlockedCostumes: ["classic"],
    stamps: [],
  };

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved ? { ...fallback, ...saved } : fallback;
  } catch {
    return fallback;
  }
}

function saveProgress() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress));
}

function createEmptyCreator() {
  const cells = Array.from({ length: 25 }, (_, index) => ({
    x: index % 5,
    y: Math.floor(index / 5),
    type: "path",
  }));
  cells[0].type = "start";
  cells[24].type = "gem";
  return cells;
}

function currentStage() {
  return state.customStage || STAGES[state.stageIndex];
}

function init() {
  bindEvents();
  resetStage();
  renderStageList();
  renderRewards();
  renderCreator();
}

function bindEvents() {
  elements.runButton.addEventListener("click", runProgram);
  elements.stopButton.addEventListener("click", () => {
    state.running = false;
    setStatus("ストップしました。命令を直してもう一度試せます。");
  });
  elements.resetButton.addEventListener("click", () => {
    state.program = [];
    state.hintIndex = 0;
    resetStage();
  });
  elements.hintButton.addEventListener("click", showHint);
  elements.dailyButton.addEventListener("click", loadDailyPuzzle);
  elements.loadCustomButton.addEventListener("click", loadCustomStage);

  elements.toolButtons.forEach((button) => {
    button.addEventListener("click", () => {
      state.activeTool = button.dataset.tool;
      elements.toolButtons.forEach((toolButton) => toolButton.classList.remove("active"));
      button.classList.add("active");
    });
  });
}

function resetStage() {
  const stage = currentStage();
  state.robot = { ...stage.start };
  state.remainingGems = stage.gems.map((gem) => ({ ...gem }));
  state.running = false;
  state.hintIndex = 0;
  elements.hintText.textContent = "";
  renderStage();
  renderPalette();
  renderProgram();
  setStatus("命令をならべてスタートしよう。");
}

function renderStage() {
  const stage = currentStage();
  elements.areaName.textContent = stage.area;
  elements.stageTitle.textContent = stage.title;
  elements.storyText.textContent = stage.story;
  elements.stepLimit.textContent = `目標 ${stage.limit}こまで`;
  elements.board.style.gridTemplateColumns = `repeat(${stage.cols}, 1fr)`;
  elements.board.innerHTML = "";

  for (let y = 0; y < stage.rows; y += 1) {
    for (let x = 0; x < stage.cols; x += 1) {
      const cell = document.createElement("div");
      cell.className = "cell";
      cell.dataset.x = x;
      cell.dataset.y = y;

      if (isWall(x, y)) {
        cell.classList.add("wall");
        cell.textContent = "🪨";
      } else if (hasGem(x, y)) {
        cell.classList.add("gem");
        cell.textContent = "💎";
      } else {
        cell.textContent = "·";
      }

      if (state.robot.x === x && state.robot.y === y) {
        cell.classList.add("robot-cell");
        cell.textContent = `${selectedCostume().icon}${DIRECTIONS[state.robot.dir].icon}`;
      }

      elements.board.appendChild(cell);
    }
  }
}

function renderStageList() {
  elements.stageList.innerHTML = "";
  STAGES.forEach((stage, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "stage-button";
    if (index === state.stageIndex && !state.customStage) {
      button.classList.add("active");
    }
    if (state.progress.completed.includes(stage.id)) {
      button.classList.add("completed");
    }
    button.innerHTML = `<span>${stage.area}</span><strong>${stage.title}</strong>`;
    button.addEventListener("click", () => {
      state.stageIndex = index;
      state.customStage = null;
      state.program = [];
      resetStage();
      renderStageList();
    });
    elements.stageList.appendChild(button);
  });
}

function renderPalette() {
  const stage = currentStage();
  elements.palette.innerHTML = "";

  stage.allowed.forEach((commandId) => {
    const command = COMMANDS[commandId];
    const button = document.createElement("button");
    button.type = "button";
    button.className = "command-button";
    button.innerHTML = `<span>${command.icon}</span>${command.label}`;
    button.addEventListener("click", () => addCommand(commandId));
    elements.palette.appendChild(button);
  });
}

function addCommand(commandId) {
  if (state.running) return;

  const stage = currentStage();
  if (state.program.length >= stage.limit) {
    setStatus("命令がいっぱいです。少なくする方法を考えてみましょう。");
    return;
  }

  state.program.push(commandId);
  renderProgram();
}

function renderProgram(activeIndex = -1) {
  elements.programList.innerHTML = "";

  if (state.program.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-program";
    empty.textContent = "ここに命令が入ります。";
    elements.programList.appendChild(empty);
    return;
  }

  state.program.forEach((commandId, index) => {
    const item = document.createElement("li");
    item.className = "program-item";
    if (index === activeIndex) {
      item.classList.add("active");
    }
    item.innerHTML = `<span>${COMMANDS[commandId].icon}</span>${COMMANDS[commandId].label}`;
    item.addEventListener("click", () => {
      if (state.running) return;
      state.program.splice(index, 1);
      renderProgram();
    });
    elements.programList.appendChild(item);
  });
}

async function runProgram() {
  if (state.running || state.program.length === 0) {
    return;
  }

  resetRobotOnly();
  state.running = true;
  setStatus("ロボットが動いています。");

  for (let index = 0; index < state.program.length; index += 1) {
    if (!state.running) break;
    renderProgram(index);
    const ok = await executeCommand(state.program[index], index);
    renderStage();
    await wait(360);
    if (!ok) {
      state.running = false;
      renderProgram();
      return;
    }
  }

  state.running = false;
  renderProgram();

  if (state.remainingGems.length === 0) {
    completeStage();
  } else {
    setStatus("宝がまだ残っています。どこで取るか考えてみましょう。");
  }
}

function resetRobotOnly() {
  const stage = currentStage();
  state.robot = { ...stage.start };
  state.remainingGems = stage.gems.map((gem) => ({ ...gem }));
  renderStage();
}

async function executeCommand(commandId, programIndex = state.program.length) {
  if (commandId === "forward") {
    return moveForward();
  }

  if (commandId === "turnRight") {
    state.robot.dir = (state.robot.dir + 1) % DIRECTIONS.length;
    return true;
  }

  if (commandId === "turnLeft") {
    state.robot.dir = (state.robot.dir + DIRECTIONS.length - 1) % DIRECTIONS.length;
    return true;
  }

  if (commandId === "jump") {
    return jumpForward();
  }

  if (commandId === "pick") {
    return pickGem();
  }

  if (commandId === "ifWallRight") {
    if (isBlockedAhead()) {
      state.robot.dir = (state.robot.dir + 1) % DIRECTIONS.length;
    }
    return true;
  }

  if (commandId === "repeat2" || commandId === "repeat3") {
    const count = commandId === "repeat2" ? 2 : 3;
    return repeatPrevious(count, programIndex);
  }

  return false;
}

function moveForward() {
  const direction = DIRECTIONS[state.robot.dir];
  const next = {
    x: state.robot.x + direction.dx,
    y: state.robot.y + direction.dy,
  };

  if (!isInside(next.x, next.y) || isWall(next.x, next.y)) {
    setStatus("あれ？前に進めません。岩や道の外を見直してみましょう。");
    return false;
  }

  state.robot.x = next.x;
  state.robot.y = next.y;
  return true;
}

function jumpForward() {
  const direction = DIRECTIONS[state.robot.dir];
  const landing = {
    x: state.robot.x + direction.dx * 2,
    y: state.robot.y + direction.dy * 2,
  };

  if (!isInside(landing.x, landing.y) || isWall(landing.x, landing.y)) {
    setStatus("ジャンプの着地場所がありません。別の命令を試しましょう。");
    return false;
  }

  state.robot.x = landing.x;
  state.robot.y = landing.y;
  return true;
}

function pickGem() {
  const gemIndex = state.remainingGems.findIndex(
    (gem) => gem.x === state.robot.x && gem.y === state.robot.y,
  );

  if (gemIndex === -1) {
    setStatus("ここには宝がありません。宝のマスで使ってみましょう。");
    return false;
  }

  state.remainingGems.splice(gemIndex, 1);
  setStatus("宝を取りました。やったね！");
  return true;
}

async function repeatPrevious(count, programIndex) {
  const previousCommand = findPreviousAction(programIndex);
  if (!previousCommand) {
    setStatus("くり返す命令の前に、くり返したい命令を置きましょう。");
    return false;
  }

  for (let i = 0; i < count; i += 1) {
    const ok = await executeCommand(previousCommand);
    renderStage();
    await wait(260);
    if (!ok) return false;
  }
  return true;
}

function findPreviousAction(programIndex) {
  for (let index = programIndex - 1; index >= 0; index -= 1) {
    const commandId = state.program[index];
    if (commandId !== "repeat2" && commandId !== "repeat3") {
      return commandId;
    }
  }
  return null;
}

function completeStage() {
  const stage = currentStage();
  setStatus("クリア！ロボットがうれしそうに手をふっています。");

  if (!state.progress.completed.includes(stage.id)) {
    state.progress.completed.push(stage.id);
    state.progress.coins += state.customStage ? 1 : 2;
  }

  addStamp();
  unlockAffordableCostumes();
  saveProgress();
  renderRewards();
  renderStageList();
}

function addStamp() {
  const today = new Date().toISOString().slice(0, 10);
  if (!state.progress.stamps.includes(today)) {
    state.progress.stamps.push(today);
  }
}

function unlockAffordableCostumes() {
  COSTUMES.forEach((costume) => {
    if (
      state.progress.coins >= costume.cost &&
      !state.progress.unlockedCostumes.includes(costume.id)
    ) {
      state.progress.unlockedCostumes.push(costume.id);
    }
  });
}

function renderRewards() {
  elements.coinCount.textContent = state.progress.coins;
  elements.heroRobot.textContent = selectedCostume().icon;
  elements.costumeList.innerHTML = "";

  COSTUMES.forEach((costume) => {
    const unlocked = state.progress.unlockedCostumes.includes(costume.id);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "costume-button";
    if (state.progress.costume === costume.id) {
      button.classList.add("active");
    }
    button.disabled = !unlocked;
    button.innerHTML = `<span>${costume.icon}</span>${costume.label}<small>${
      unlocked ? "使えます" : `${costume.cost}コイン`
    }</small>`;
    button.addEventListener("click", () => {
      state.progress.costume = costume.id;
      saveProgress();
      renderRewards();
      renderStage();
    });
    elements.costumeList.appendChild(button);
  });

  elements.stampList.innerHTML = "";
  for (let index = 0; index < 7; index += 1) {
    const stamp = document.createElement("span");
    stamp.className = "stamp";
    stamp.textContent = index < state.progress.stamps.length ? "⭐" : "☆";
    elements.stampList.appendChild(stamp);
  }
  elements.streakText.textContent = `${state.progress.stamps.length}日分のスタンプを集めました。`;
}

function selectedCostume() {
  return COSTUMES.find((costume) => costume.id === state.progress.costume) || COSTUMES[0];
}

function showHint() {
  const stage = currentStage();
  const hint = stage.hints[Math.min(state.hintIndex, stage.hints.length - 1)];
  elements.hintText.textContent = hint;
  state.hintIndex += 1;
}

function loadDailyPuzzle() {
  const dateNumber = Number(new Date().toISOString().slice(8, 10));
  state.stageIndex = dateNumber % STAGES.length;
  state.customStage = null;
  state.program = [];
  resetStage();
  renderStageList();
  setStatus("今日のパズルを開きました。短い時間で挑戦してみましょう。");
}

function renderCreator() {
  elements.creatorGrid.innerHTML = "";
  state.creator.forEach((cell) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `creator-cell ${cell.type}`;
    button.textContent = creatorIcon(cell.type);
    button.addEventListener("click", () => updateCreatorCell(cell.x, cell.y));
    elements.creatorGrid.appendChild(button);
  });
}

function updateCreatorCell(x, y) {
  if (state.activeTool === "start") {
    state.creator.forEach((cell) => {
      if (cell.type === "start") {
        cell.type = "path";
      }
    });
  }

  if (state.activeTool === "gem") {
    state.creator.forEach((cell) => {
      if (cell.type === "gem") {
        cell.type = "path";
      }
    });
  }

  const target = state.creator.find((cell) => cell.x === x && cell.y === y);
  target.type = state.activeTool;
  renderCreator();
}

function loadCustomStage() {
  const start = state.creator.find((cell) => cell.type === "start") || { x: 0, y: 0 };
  const gem = state.creator.find((cell) => cell.type === "gem") || { x: 4, y: 4 };
  const walls = state.creator
    .filter((cell) => cell.type === "wall")
    .map((cell) => ({ x: cell.x, y: cell.y }));

  state.customStage = {
    id: `custom-${Date.now()}`,
    area: "自分で作る",
    title: "手作りパズル",
    story: "自分で作った問題です。家族に見せる前に、まずは自分で解いてみましょう。",
    rows: 5,
    cols: 5,
    start: { x: start.x, y: start.y, dir: 1 },
    gems: [{ x: gem.x, y: gem.y }],
    walls,
    allowed: ["forward", "turnRight", "turnLeft", "pick", "repeat2", "repeat3"],
    limit: 12,
    hints: [
      "ロボットから宝までの道を指でたどってみましょう。",
      "曲がる場所では、右を向く・左を向く命令を使います。",
      "宝のマスに着いたら、最後に宝を取りましょう。",
    ],
  };
  state.program = [];
  resetStage();
  renderStageList();
}

function creatorIcon(type) {
  return {
    path: "·",
    wall: "🪨",
    gem: "💎",
    start: "🤖",
  }[type];
}

function isInside(x, y) {
  const stage = currentStage();
  return x >= 0 && y >= 0 && x < stage.cols && y < stage.rows;
}

function isWall(x, y) {
  return currentStage().walls.some((wall) => wall.x === x && wall.y === y);
}

function hasGem(x, y) {
  return state.remainingGems.some((gem) => gem.x === x && gem.y === y);
}

function isBlockedAhead() {
  const direction = DIRECTIONS[state.robot.dir];
  const nextX = state.robot.x + direction.dx;
  const nextY = state.robot.y + direction.dy;
  return !isInside(nextX, nextY) || isWall(nextX, nextY);
}

function setStatus(message) {
  elements.statusMessage.textContent = message;
}

function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

init();
