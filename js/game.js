const menuScreen = document.getElementById("menu-screen");
const battleScreen = document.getElementById("battle-screen");
const resultPanel = document.getElementById("result-panel");
const startButton = document.getElementById("start-button");

function showBattle() {
    if (!menuScreen || !battleScreen) return;

    menuScreen.classList.add("hidden");
    battleScreen.classList.remove("hidden");

    if (typeof startBattle === "function") {
        startBattle();
    } else {
        console.warn("La función startBattle() aún no está definida.");
    }
}

function showMenu() {
    if (!menuScreen || !battleScreen) return;

    battleScreen.classList.add("hidden");
    if (resultPanel) {
        resultPanel.classList.add("hidden");
    }
    menuScreen.classList.remove("hidden");
}

if (startButton) {
    startButton.addEventListener("click", showBattle);
}