const player = {
    hp: 100,
    maxHp: 100,
    energy: 100,
    defending: false,
    potions: 2
};

const enemy = {
    name: "Virus X",
    hp: 100,
    maxHp: 100
};

let battleActive = false;
let playerTurn = true;
let turnTimeoutId = null;

const playerSprite = document.querySelector(".player-sprite");
const enemySprite = document.querySelector(".enemy-sprite");

const playerHpBar = document.getElementById("player-hp-bar");
const enemyHpBar = document.getElementById("enemy-hp-bar");

const playerHpText = document.getElementById("player-hp-text");
const enemyHpText = document.getElementById("enemy-hp-text");

const battleMessage = document.getElementById("battle-message");
const turnLabel = document.getElementById("turn-label");
const energyLabel = document.getElementById("energy-label");

const actionPanel = document.getElementById("action-panel");
const resultPanel = document.getElementById("result-panel");

const resultTitle = document.getElementById("result-title");
const resultDescription = document.getElementById("result-description");

const attackButton = document.getElementById("attack-button");
const defendButton = document.getElementById("defend-button");
const skillButton = document.getElementById("skill-button");
const itemButton = document.getElementById("item-button");

const restartButton = document.getElementById("restart-button");
const menuButton = document.getElementById("menu-button");

function clearPendingTimeout() {
    if (turnTimeoutId !== null) {
        clearTimeout(turnTimeoutId);
        turnTimeoutId = null;
    }
}

function triggerAnimation(element, className, duration = 350) {
    if (!element) return;
    element.classList.remove(className);
    void element.offsetWidth;
    element.classList.add(className);
    setTimeout(() => {
        element.classList.remove(className);
    }, duration);
}

function startBattle() {
    clearPendingTimeout();

    player.hp = 100;
    player.maxHp = 100;
    player.energy = 100;
    player.defending = false;
    player.potions = 2;

    enemy.hp = 100;
    enemy.maxHp = 100;

    battleActive = true;
    playerTurn = true;

    resultPanel.classList.add("hidden");
    actionPanel.classList.remove("hidden");
    turnLabel.textContent = "TURNO DEL JUGADOR";

    updateInterface();

    battleMessage.textContent =
        "¡Virus X ha infectado la red! Usa los botones o teclas [1/A] Atacar, [2/D] Defender, [3/H] Habilidad, [4/O] Objeto.";

    setButtonsEnabled(true);
}

function updateInterface() {
    const playerHpPercent = (player.hp / player.maxHp) * 100;
    const enemyHpPercent = (enemy.hp / enemy.maxHp) * 100;

    playerHpBar.style.width = playerHpPercent + "%";
    enemyHpBar.style.width = enemyHpPercent + "%";

    playerHpBar.setAttribute("aria-valuenow", player.hp);
    enemyHpBar.setAttribute("aria-valuenow", enemy.hp);

    playerHpText.textContent = player.hp + " / " + player.maxHp;
    enemyHpText.textContent = enemy.hp + " / " + enemy.maxHp;

    energyLabel.textContent = "ENERGÍA: " + player.energy + "%";

    const canAct = battleActive && playerTurn;
    skillButton.disabled = !canAct || player.energy < 30;
    itemButton.disabled =
        !canAct || player.potions <= 0 || player.hp >= player.maxHp;
}

function setButtonsEnabled(enabled) {
    const active = Boolean(enabled && battleActive && playerTurn);
    attackButton.disabled = !active;
    defendButton.disabled = !active;
    skillButton.disabled = !active || player.energy < 30;
    itemButton.disabled =
        !active || player.potions <= 0 || player.hp >= player.maxHp;
}

function playerAction(action) {
    if (!battleActive || !playerTurn) {
        return;
    }

    if (action === "skill" && player.energy < 30) {
        battleMessage.textContent =
            "No tienes suficiente energía para utilizar esta habilidad.";
        return;
    }

    if (action === "item" && (player.potions <= 0 || player.hp >= player.maxHp)) {
        battleMessage.textContent =
            player.potions <= 0
                ? "No te quedan kits de reparación."
                : "La vida del agente ya está al máximo.";
        return;
    }

    playerTurn = false;
    player.defending = false;
    setButtonsEnabled(false);
    turnLabel.textContent = "TURNO DEL ENEMIGO";

    if (action === "attack") {
        const damage = 20;
        enemy.hp = Math.max(0, enemy.hp - damage);

        triggerAnimation(playerSprite, "attack-anim-player");
        triggerAnimation(enemySprite, "hit-anim");

        battleMessage.textContent =
            "¡Ataque ejecutado! Has causado " + damage +
            " puntos de daño a Virus X.";
    } else if (action === "defend") {
        player.defending = true;

        battleMessage.textContent =
            "El agente activa su escudo digital. El siguiente ataque enemigo causará menos daño.";
    } else if (action === "skill") {
        const damage = 40;
        enemy.hp = Math.max(0, enemy.hp - damage);
        player.energy -= 30;

        triggerAnimation(playerSprite, "attack-anim-player");
        triggerAnimation(enemySprite, "hit-anim");

        battleMessage.textContent =
            "¡DESCARGA DIGITAL! Has causado " + damage +
            " puntos de daño a Virus X.";
    } else if (action === "item") {
        const healing = 25;
        player.hp = Math.min(player.maxHp, player.hp + healing);
        player.potions--;

        battleMessage.textContent =
            "Has utilizado un kit de reparación. Recuperaste " +
            healing + " puntos de vida. Kits restantes: " +
            player.potions + ".";
    }

    updateInterface();

    if (enemy.hp <= 0) {
        endBattle(true);
        return;
    }

    clearPendingTimeout();
    turnTimeoutId = setTimeout(enemyTurn, 1100);
}

function enemyTurn() {
    turnTimeoutId = null;

    if (!battleActive) {
        return;
    }

    turnLabel.textContent = "TURNO DEL ENEMIGO";

    const baseDamage = Math.floor(Math.random() * 11) + 10;
    let damage = baseDamage;

    triggerAnimation(enemySprite, "attack-anim-enemy");
    triggerAnimation(playerSprite, "hit-anim");

    if (player.defending) {
        damage = Math.ceil(baseDamage * 0.4);
        player.defending = false;

        battleMessage.textContent =
            "Virus X ataca, pero tu escudo digital reduce el daño a " +
            damage + " puntos.";
    } else {
        battleMessage.textContent =
            "¡Virus X ejecuta un ataque informático y causa " +
            damage + " puntos de daño!";
    }

    player.hp = Math.max(0, player.hp - damage);

    if (player.hp <= 0) {
        updateInterface();
        endBattle(false);
        return;
    }

    // Recuperación gradual de energía.
    player.energy = Math.min(100, player.energy + 15);
    updateInterface();

    clearPendingTimeout();
    turnTimeoutId = setTimeout(() => {
        turnTimeoutId = null;

        if (!battleActive) {
            return;
        }

        playerTurn = true;
        turnLabel.textContent = "TURNO DEL JUGADOR";
        setButtonsEnabled(true);
        updateInterface();
    }, 1300);
}

function endBattle(victory) {
    clearPendingTimeout();
    battleActive = false;
    playerTurn = false;

    setButtonsEnabled(false);
    actionPanel.classList.add("hidden");
    resultPanel.classList.remove("hidden");

    if (victory) {
        resultTitle.textContent = "¡MISIÓN COMPLETADA!";
        resultDescription.textContent =
            "Virus X ha sido eliminado. La red de Nodósfera está protegida. Has recuperado el control del sistema.";
        battleMessage.textContent =
            "¡Victoria! Amenaza digital neutralizada.";
    } else {
        resultTitle.textContent = "SISTEMA COMPROMETIDO";
        resultDescription.textContent =
            "El agente ha sido derrotado. Virus X continúa infectando la red. Debes intentarlo nuevamente.";
        battleMessage.textContent =
            "Derrota. La amenaza ha superado tus defensas.";
    }

    turnLabel.textContent = "COMBATE FINALIZADO";
}

attackButton.addEventListener("click", () => {
    playerAction("attack");
});

defendButton.addEventListener("click", () => {
    playerAction("defend");
});

skillButton.addEventListener("click", () => {
    playerAction("skill");
});

itemButton.addEventListener("click", () => {
    playerAction("item");
});

restartButton.addEventListener("click", startBattle);

menuButton.addEventListener("click", () => {
    clearPendingTimeout();
    battleActive = false;
    playerTurn = false;
    showMenu();
});

document.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();

    const isMenuVisible =
        menuScreen && !menuScreen.classList.contains("hidden");
    const isResultVisible =
        resultPanel && !resultPanel.classList.contains("hidden");

    if (isMenuVisible && (key === "enter" || key === " ")) {
        event.preventDefault();
        showBattle();
        return;
    }

    if (isResultVisible) {
        if (key === "enter") {
            event.preventDefault();
            startBattle();
        } else if (key === "escape") {
            event.preventDefault();
            clearPendingTimeout();
            battleActive = false;
            playerTurn = false;
            showMenu();
        }
        return;
    }

    if (!battleActive || !playerTurn) {
        return;
    }

    if (key === "1" || key === "a") {
        playerAction("attack");
    } else if (key === "2" || key === "d") {
        playerAction("defend");
    } else if (key === "3" || key === "h") {
        playerAction("skill");
    } else if (key === "4" || key === "o") {
        playerAction("item");
    }
});