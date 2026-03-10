/* ==========================================
   SISTEMA DE SONIDO
   ========================================== */
const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioCtx = new AudioContext();

function playTone(freq, type, dur, vol = 0.1) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc  = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + dur);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + dur);
}
const playSoundFlip  = () => playTone(300, 'sine', 0.1);
const playSoundMatch = () => { playTone(600,'triangle',0.1); setTimeout(()=>playTone(900,'triangle',0.2),100); };
const playSoundWin   = () => { [400,500,600,800].forEach((f,i)=>setTimeout(()=>playTone(f,'square',0.3),i*120)); };
const playSoundCombo = () => { playTone(1000,'sine',0.1); setTimeout(()=>playTone(1200,'sine',0.15),80); };
const playSoundError = () => playTone(200, 'sawtooth', 0.2);
const playSoundCoin  = () => { playTone(700,'sine',0.1); setTimeout(()=>playTone(900,'sine',0.1),80); };

/* ==========================================
   SISTEMA DE NAVEGACIÓN
   ========================================== */
function switchScreen(target) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    if (typeof target === 'string') target = document.getElementById(target);
    target.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Referencias a todas las pantallas
const menuScreen        = document.getElementById('menu-screen');
const gameScreen        = document.getElementById('game-screen');
const leaderboardScreen = document.getElementById('leaderboard-screen');
const moreGamesScreen   = document.getElementById('more-games-screen');
const snakeScreen       = document.getElementById('snake-screen');
const tttScreen         = document.getElementById('ttt-screen');
const moleScreen        = document.getElementById('mole-screen');
const rpsScreen         = document.getElementById('rps-screen');
const brainrotScreen    = document.getElementById('brainrot-screen');
const marketScreen      = document.getElementById('market-screen');
const characterScreen   = document.getElementById('character-screen');
const rouletteScreen    = document.getElementById('roulette-screen');

/* ==========================================
   TOAST NOTIFICATIONS
   ========================================== */
const toastEl = document.getElementById('toast');
let toastTimeout;
function showToast(msg, duration = 2500) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toastEl.classList.add('hidden'), duration);
}

/* ==========================================
   SISTEMA DE ECONOMÍA
   ========================================== */
let coins    = parseInt(localStorage.getItem('gz_coins'))    || 0;
let diamonds = parseInt(localStorage.getItem('gz_diamonds')) || 0;

function updateCurrencyUI() {
    document.getElementById('coin-count').innerText    = coins;
    document.getElementById('diamond-count').innerText = diamonds;
}
function saveCurrency() {
    localStorage.setItem('gz_coins',    coins);
    localStorage.setItem('gz_diamonds', diamonds);
}
function addCoins(n)    { coins    += n; updateCurrencyUI(); saveCurrency(); }
function addDiamonds(n) { diamonds += n; updateCurrencyUI(); saveCurrency(); }
updateCurrencyUI();

/* ==========================================
   NAVEGACIÓN — BOTONES
   ========================================== */
// Menú principal
document.getElementById('btn-back').addEventListener('click', () => { clearInterval(timer); switchScreen(menuScreen); loadRecords(); });
document.getElementById('btn-leaderboard').addEventListener('click', showLeaderboard);
document.getElementById('btn-back-leaderboard').addEventListener('click', () => switchScreen(menuScreen));
document.getElementById('btn-more-games').addEventListener('click', () => switchScreen(moreGamesScreen));
document.getElementById('btn-back-more-games').addEventListener('click', () => switchScreen(menuScreen));

// Minijuegos
document.getElementById('btn-open-snake').addEventListener('click',  () => { switchScreen(snakeScreen);    startSnake(); });
document.getElementById('btn-back-snake').addEventListener('click',  () => { clearInterval(snakeInterval); switchScreen(moreGamesScreen); });

document.getElementById('btn-open-ttt').addEventListener('click',    () => { switchScreen(tttScreen);      startTicTacToe(); });
document.getElementById('btn-back-ttt').addEventListener('click',    () => switchScreen(moreGamesScreen));

document.getElementById('btn-open-mole').addEventListener('click',  () => { switchScreen(moleScreen);     resetMoleGame(); });
document.getElementById('btn-back-mole').addEventListener('click',  () => { clearInterval(moleTimerInterval); switchScreen(moreGamesScreen); });

document.getElementById('btn-open-rps').addEventListener('click',   () => { switchScreen(rpsScreen);      resetRPS(); });
document.getElementById('btn-back-rps').addEventListener('click',   () => switchScreen(moreGamesScreen));

document.getElementById('btn-open-brainrot').addEventListener('click', () => switchScreen(brainrotScreen));
document.getElementById('btn-back-brainrot').addEventListener('click', () => switchScreen(moreGamesScreen));

// HUD buttons
document.getElementById('btn-market').addEventListener('click',          () => switchScreen(marketScreen));
document.getElementById('btn-back-market').addEventListener('click',     () => switchScreen(menuScreen));
document.getElementById('btn-character-index').addEventListener('click', () => switchScreen(characterScreen));
document.getElementById('btn-back-characters').addEventListener('click', () => switchScreen(menuScreen));
document.getElementById('btn-roulette-menu').addEventListener('click',   () => switchScreen(rouletteScreen));
document.getElementById('btn-back-roulette').addEventListener('click',   () => switchScreen(menuScreen));

/* ==========================================
   MÚSICA DE FONDO
   ========================================== */
const bgMusic  = document.getElementById('bg-music');
const btnMusic = document.getElementById('btn-music');
let isMusicOn  = false;
bgMusic.volume = 0.3;
btnMusic.addEventListener('click', () => {
    isMusicOn = !isMusicOn;
    if (isMusicOn) { bgMusic.play(); btnMusic.textContent = '🎶 ON'; btnMusic.style.background = 'linear-gradient(to bottom,#72d919,#388e04)'; }
    else           { bgMusic.pause(); btnMusic.textContent = '🎵 OFF'; btnMusic.style.background = ''; }
});

/* ==========================================
   MODAL DE VICTORIA
   ========================================== */
const winModal = document.getElementById('win-modal');
function showWinModal(scoreVal, timeVal, level, rewardCoins) {
    document.getElementById('modal-score-text').textContent = `⭐ Puntuación: ${scoreVal}`;
    document.getElementById('modal-time-text').textContent  = `⏱️ Tiempo: ${formatTime(timeVal)}`;
    document.getElementById('modal-reward').textContent     = `🪙 +${rewardCoins} monedas ganadas`;
    winModal.classList.remove('hidden');
    playSoundWin();
    addCoins(rewardCoins);
    showToast(`+${rewardCoins} 🪙 monedas añadidas!`);
}
document.getElementById('modal-btn-menu').addEventListener('click', () => {
    winModal.classList.add('hidden');
    switchScreen(menuScreen);
    loadRecords();
});
document.getElementById('modal-btn-replay').addEventListener('click', () => {
    winModal.classList.add('hidden');
    startMemoryGame(currentLevel);
});

/* ==========================================
   JUEGO DE MEMORIA
   ========================================== */
let currentLevel  = 'facil';
let score         = 0;
let seconds       = 0;
let matchedPairs  = 0;
let timer;
let flippedCards  = [];
let isLocked      = false;
let comboCount    = 0;

const levelsConfig = {
    facil:   { pairs: 6,  cols: 4, startScore: 1000, reward: 30  },
    normal:  { pairs: 8,  cols: 4, startScore: 1500, reward: 60  },
    dificil: { pairs: 10, cols: 5, startScore: 2000, reward: 100 }
};
const allEmojis = ['🧠','💎','🎈','🚀','🌟','🔮','🧩','🔥','🎲','🎉'];

// Nivel seleccionado resaltado
document.querySelectorAll('.btn-level').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.btn-level').forEach(b => b.classList.remove('selected'));
        e.target.classList.add('selected');
        currentLevel = e.target.dataset.level;
        startMemoryGame(currentLevel);
    });
});
document.querySelector('.btn-level.facil').classList.add('selected');

document.getElementById('btn-jugar').addEventListener('click', () => startMemoryGame(currentLevel));

function startMemoryGame(level) {
    switchScreen(gameScreen);
    const cfg = levelsConfig[level];
    score = cfg.startScore; matchedPairs = 0; seconds = 0;
    flippedCards = []; isLocked = false; comboCount = 0;
    document.getElementById('current-score').innerText  = score;
    document.getElementById('current-time').innerText   = '00:00';
    document.getElementById('current-pairs').innerText  = `0/${cfg.pairs}`;
    document.getElementById('combo-display').classList.add('hidden');
    clearInterval(timer);
    timer = setInterval(updateTime, 1000);
    createBoard(level, cfg);
}

// Tips rotativos en menú
const tips = [
    '💡 Tip: Farmea Rizz y canjéalo en el Mercado',
    '🗿 Tip: Encuentra los pares rápido para ganar combo',
    '💰 Tip: Gana partidas para obtener monedas',
    '🎡 Tip: Gira la Ruleta para ganar diamantes gratis',
    '💀 Tip: Dificil da más recompensas pero menos tiempo',
];
let tipIdx = 0;
setInterval(() => {
    tipIdx = (tipIdx + 1) % tips.length;
    const el = document.getElementById('menu-tip');
    if (el) el.textContent = tips[tipIdx];
}, 5000);

function createBoard(level, cfg) {
    const board = document.getElementById('game-board');
    board.innerHTML = '';
    board.style.gridTemplateColumns = `repeat(${cfg.cols}, 1fr)`;
    const emojis = allEmojis.slice(0, cfg.pairs);
    const cards  = [...emojis, ...emojis].sort(() => Math.random() - 0.5);
    cards.forEach(emoji => {
        const card = document.createElement('div');
        card.classList.add('card');
        card.dataset.emoji = emoji;
        card.innerHTML = `<div class="card-face card-front"></div><div class="card-face card-back">${emoji}</div>`;
        card.addEventListener('click', flipCard);
        board.appendChild(card);
    });
}

function flipCard() {
    if (isLocked || this.classList.contains('flipped') || this.classList.contains('matched')) return;
    playSoundFlip();
    this.classList.add('flipped');
    flippedCards.push(this);
    if (flippedCards.length === 2) { isLocked = true; checkMatch(); }
}

function checkMatch() {
    const [c1, c2] = flippedCards;
    const cfg = levelsConfig[currentLevel];
    if (c1.dataset.emoji === c2.dataset.emoji) {
        comboCount++;
        const bonus = comboCount > 1 ? comboCount * 50 : 100;
        score += bonus; matchedPairs++;
        c1.classList.add('matched'); c2.classList.add('matched');
        flippedCards = []; isLocked = false;
        document.getElementById('current-score').innerText  = score;
        document.getElementById('current-pairs').innerText  = `${matchedPairs}/${cfg.pairs}`;

        if (comboCount > 1) {
            playSoundCombo();
            const cd = document.getElementById('combo-display');
            document.getElementById('combo-count').textContent = comboCount;
            cd.classList.remove('hidden');
            setTimeout(() => cd.classList.add('hidden'), 1200);
        } else {
            playSoundMatch();
        }

        if (matchedPairs === cfg.pairs) {
            clearInterval(timer);
            saveRecords();
            const reward = cfg.reward + Math.floor(score / 100);
            setTimeout(() => showWinModal(score, seconds, currentLevel, reward), 400);
        }
    } else {
        comboCount = 0;
        score = Math.max(0, score - 20);
        document.getElementById('current-score').innerText = score;
        setTimeout(() => {
            playSoundFlip();
            c1.classList.remove('flipped');
            c2.classList.remove('flipped');
            flippedCards = []; isLocked = false;
        }, 900);
    }
}

function updateTime() {
    seconds++;
    document.getElementById('current-time').innerText = formatTime(seconds);
    if (score > 0) { score = Math.max(0, score - 3); document.getElementById('current-score').innerText = score; }
}

function formatTime(s) { return `${Math.floor(s/60).toString().padStart(2,'0')}:${(s%60).toString().padStart(2,'0')}`; }

function saveRecords() {
    const bs = localStorage.getItem('gz_best_score') || 0;
    if (score > bs) localStorage.setItem('gz_best_score', score);
    const bt = localStorage.getItem('gz_best_time') || 9999;
    if (seconds < bt) localStorage.setItem('gz_best_time', seconds);
    let history = JSON.parse(localStorage.getItem('gz_history')) || [];
    history.push({ score, time: seconds, level: currentLevel });
    history.sort((a,b) => b.score - a.score || a.time - b.time);
    localStorage.setItem('gz_history', JSON.stringify(history.slice(0, 10)));
}

function loadRecords() {
    const bs = localStorage.getItem('gz_best_score') || 0;
    const bt = localStorage.getItem('gz_best_time');
    document.getElementById('high-score').innerText = `${bs} pts`;
    document.getElementById('best-time').innerText  = bt ? formatTime(parseInt(bt)) : '--:--';
}
loadRecords();

function showLeaderboard() {
    switchScreen(leaderboardScreen);
    const history = JSON.parse(localStorage.getItem('gz_history')) || [];
    const tbody   = document.getElementById('leaderboard-body');
    if (!history.length) {
        tbody.innerHTML = '<tr><td colspan="4" style="color:#aaa;padding:20px;">¡Aún no hay partidas! 🎮</td></tr>';
        return;
    }
    const icons = ['🥇','🥈','🥉'];
    tbody.innerHTML = history.map((g,i) =>
        `<tr><td>${icons[i]||`#${i+1}`}</td><td>${g.score}</td><td>${formatTime(g.time)}</td><td>${g.level||'?'}</td></tr>`
    ).join('');
}

/* ==========================================
   TRES EN RAYA
   ========================================== */
let tttBoard = Array(9).fill('');
let currentPlayerTTT = '❌';
let isGameActiveTTT  = true;
let tttWinsX = 0, tttWinsO = 0, tttDraws = 0;
const tttCells = document.querySelectorAll('.ttt-cell');

function startTicTacToe() {
    tttBoard = Array(9).fill('');
    currentPlayerTTT = '❌'; isGameActiveTTT = true;
    document.getElementById('ttt-status').innerText = `Turno de: ${currentPlayerTTT}`;
    tttCells.forEach(c => { c.innerText = ''; c.style.color = ''; c.classList.remove('winner'); });
}

tttCells.forEach(cell => cell.addEventListener('click', (e) => {
    const idx = +e.target.dataset.index;
    if (tttBoard[idx] || !isGameActiveTTT) return;
    tttBoard[idx] = currentPlayerTTT;
    e.target.innerText = currentPlayerTTT;
    e.target.style.color = currentPlayerTTT === '❌' ? '#ff4d4d' : '#0056b3';
    playSoundFlip();
    checkTTTWin();
}));

function checkTTTWin() {
    const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    for (const [a,b,c] of wins) {
        if (tttBoard[a] && tttBoard[a]===tttBoard[b] && tttBoard[a]===tttBoard[c]) {
            document.getElementById('ttt-status').innerText = `¡Gana ${currentPlayerTTT}! 🏆`;
            [a,b,c].forEach(i => tttCells[i].classList.add('winner'));
            isGameActiveTTT = false; playSoundWin();
            currentPlayerTTT === '❌' ? tttWinsX++ : tttWinsO++;
            document.getElementById('ttt-wins-x').innerText = tttWinsX;
            document.getElementById('ttt-wins-o').innerText = tttWinsO;
            addCoins(20);
            showToast(`¡${currentPlayerTTT} gana! +20 🪙`);
            return;
        }
    }
    if (!tttBoard.includes('')) {
        document.getElementById('ttt-status').innerText = '¡Empate! 🤝';
        isGameActiveTTT = false; tttDraws++;
        document.getElementById('ttt-draws').innerText = tttDraws;
        return;
    }
    currentPlayerTTT = currentPlayerTTT === '❌' ? '⭕' : '❌';
    document.getElementById('ttt-status').innerText = `Turno de: ${currentPlayerTTT}`;
}
document.getElementById('btn-reset-ttt').addEventListener('click', startTicTacToe);

/* ==========================================
   SNAKE
   ========================================== */
const canvas = document.getElementById('snake-canvas');
const ctx    = canvas.getContext('2d');
let snake, dx, dy, foodX, foodY, snakeScore, snakeInterval, changingDir;
let snakeBest = parseInt(localStorage.getItem('gz_snake_best')) || 0;
document.getElementById('snake-best').innerText = snakeBest;

function startSnake() {
    snake = [{x:200,y:200},{x:180,y:200},{x:160,y:200}];
    dx = 20; dy = 0; snakeScore = 0; changingDir = false;
    document.getElementById('snake-score').innerText = snakeScore;
    generateFood();
    clearInterval(snakeInterval);
    snakeInterval = setInterval(mainSnake, 110);
}

function mainSnake() {
    if (hasGameEnded()) {
        clearInterval(snakeInterval); playSoundError();
        if (snakeScore > snakeBest) {
            snakeBest = snakeScore;
            localStorage.setItem('gz_snake_best', snakeBest);
            document.getElementById('snake-best').innerText = snakeBest;
        }
        const reward = Math.floor(snakeScore / 10) * 5;
        addCoins(reward);
        showToast(`🐍 Game Over! +${reward} 🪙`);
        setTimeout(() => startSnake(), 1500);
        return;
    }
    changingDir = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGrid(); drawFood(); advanceSnake(); drawSnake();
}

function drawGrid() {
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 0.5;
    for (let x=0; x<=canvas.width; x+=20) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,canvas.height); ctx.stroke(); }
    for (let y=0; y<=canvas.height; y+=20) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(canvas.width,y); ctx.stroke(); }
}

function drawSnake() {
    snake.forEach((p, i) => {
        const ratio = i / snake.length;
        ctx.fillStyle = i===0 ? '#ffeb3b' : `hsl(${100+ratio*20}, 80%, ${50-ratio*15}%)`;
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(p.x+1, p.y+1, 18, 18, 4) : ctx.rect(p.x+1, p.y+1, 18, 18);
        ctx.fill();
        if (i===0) { ctx.fillStyle='#000'; ctx.fillRect(p.x+5, p.y+5, 3, 3); ctx.fillRect(p.x+12, p.y+5, 3, 3); }
    });
}
function drawFood() {
    ctx.font = '18px serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🍎', foodX+10, foodY+10);
}

function advanceSnake() {
    const head = {x: snake[0].x + dx, y: snake[0].y + dy};
    snake.unshift(head);
    if (head.x===foodX && head.y===foodY) {
        snakeScore += 10;
        document.getElementById('snake-score').innerText = snakeScore;
        playSoundMatch(); generateFood();
    } else { snake.pop(); }
}

function generateFood() {
    do {
        foodX = Math.round(Math.random()*(canvas.width-20)/20)*20;
        foodY = Math.round(Math.random()*(canvas.height-20)/20)*20;
    } while (snake.some(p => p.x===foodX && p.y===foodY));
}

function hasGameEnded() {
    const h = snake[0];
    if (h.x<0 || h.x>=canvas.width || h.y<0 || h.y>=canvas.height) return true;
    return snake.slice(4).some(p => p.x===h.x && p.y===h.y);
}

document.addEventListener('keydown', (e) => {
    if (!snakeScreen.classList.contains('active')) return;
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) e.preventDefault();
    if (changingDir) return;
    if (e.key==='ArrowLeft'  && dx!==20)  { dx=-20; dy=0;  changingDir=true; }
    if (e.key==='ArrowUp'    && dy!==20)  { dx=0;  dy=-20; changingDir=true; }
    if (e.key==='ArrowRight' && dx!==-20) { dx=20;  dy=0;  changingDir=true; }
    if (e.key==='ArrowDown'  && dy!==-20) { dx=0;  dy=20;  changingDir=true; }
});

// Controles táctiles para móvil
document.getElementById('snake-up').addEventListener('click',    () => { if(dy!==20)  { dx=0;   dy=-20; } });
document.getElementById('snake-down').addEventListener('click',  () => { if(dy!==-20) { dx=0;   dy=20;  } });
document.getElementById('snake-left').addEventListener('click',  () => { if(dx!==20)  { dx=-20; dy=0;   } });
document.getElementById('snake-right').addEventListener('click', () => { if(dx!==-20) { dx=20;  dy=0;   } });

/* ==========================================
   ATRAPA AL TOPO (con COMBO)
   ========================================== */
const holes         = document.querySelectorAll('.hole');
const moleDivs      = document.querySelectorAll('.mole');
let lastHole, timeUpMole=false, scoreMole=0, moleTimerInterval, moleCurrentTime=30;
let moleCombo=1, moleComboTimer=null;

function randomHole() {
    const idx  = Math.floor(Math.random()*holes.length);
    const hole = holes[idx];
    if (hole===lastHole) return randomHole();
    lastHole = hole; return hole;
}
function peep() {
    const time = Math.round(Math.random()*(900-400)+400);
    const hole = randomHole();
    hole.classList.add('up');
    setTimeout(() => { hole.classList.remove('up'); if (!timeUpMole) peep(); }, time);
}
function startMoleGame() {
    scoreMole=0; timeUpMole=false; moleCurrentTime=30; moleCombo=1;
    document.getElementById('mole-score').textContent = 0;
    document.getElementById('mole-time').textContent  = 30;
    document.getElementById('mole-combo').textContent = 1;
    document.getElementById('btn-start-mole').disabled = true;
    peep();
    moleTimerInterval = setInterval(() => {
        moleCurrentTime--;
        document.getElementById('mole-time').textContent = moleCurrentTime;
        if (moleCurrentTime <= 0) {
            timeUpMole = true; clearInterval(moleTimerInterval);
            document.getElementById('btn-start-mole').disabled = false;
            holes.forEach(h => h.classList.remove('up'));
            const reward = scoreMole * 2;
            addCoins(reward);
            playSoundWin();
            showToast(`🐹 ¡Atrapaste ${scoreMole} topos! +${reward} 🪙`);
        }
    }, 1000);
}

function whack(e) {
    if (!e.isTrusted || timeUpMole) return;
    // Actualizar combo
    moleCombo = Math.min(moleCombo + 1, 8);
    clearTimeout(moleComboTimer);
    moleComboTimer = setTimeout(() => { moleCombo = 1; document.getElementById('mole-combo').textContent = 1; }, 1500);
    document.getElementById('mole-combo').textContent = moleCombo;

    scoreMole += moleCombo;
    this.parentNode.classList.remove('up');
    document.getElementById('mole-score').textContent = scoreMole;
    moleCombo > 2 ? playSoundCombo() : playSoundMatch();
}
moleDivs.forEach(m => m.addEventListener('click', whack));
document.getElementById('btn-start-mole').addEventListener('click', startMoleGame);

function resetMoleGame() {
    document.getElementById('mole-score').textContent = '0';
    document.getElementById('mole-time').textContent  = '30';
    document.getElementById('mole-combo').textContent = '1';
    document.getElementById('btn-start-mole').disabled = false;
    timeUpMole = true; clearInterval(moleTimerInterval);
    holes.forEach(h => h.classList.remove('up'));
}

/* ==========================================
   PIEDRA, PAPEL O TIJERA
   ========================================== */
const rpsButtons    = document.querySelectorAll('.btn-rps');
const rpsOptions    = ['✊','🖐️','✌️'];
let rpsPlayerWins   = 0, rpsCpuWins = 0, rpsDraws = 0;

rpsButtons.forEach(btn => btn.addEventListener('click', () => playRPS(btn.dataset.choice)));

function playRPS(player) {
    playSoundFlip();
    const cpu = rpsOptions[Math.floor(Math.random()*3)];
    document.getElementById('rps-player-choice').textContent = '🤔';
    document.getElementById('rps-cpu-choice').textContent    = '🤖';
    document.getElementById('rps-result').textContent        = 'Piedra, Papel, Tijera...';
    document.getElementById('rps-result').style.color        = '#ffd700';

    setTimeout(() => {
        document.getElementById('rps-player-choice').textContent = player;
        document.getElementById('rps-cpu-choice').textContent    = cpu;

        let result;
        if (player === cpu) {
            result = '¡Empate! 🤝'; document.getElementById('rps-result').style.color = '#ffd700';
            rpsDraws++;
        } else if ((player==='✊'&&cpu==='✌️')||(player==='🖐️'&&cpu==='✊')||(player==='✌️'&&cpu==='🖐️')) {
            result = '¡Ganaste! 🎉'; document.getElementById('rps-result').style.color = '#72d919';
            rpsPlayerWins++; playSoundMatch(); addCoins(10); showToast('+10 🪙');
        } else {
            result = '¡CPU Gana! 💻'; document.getElementById('rps-result').style.color = '#ff4d4d';
            rpsCpuWins++; playSoundError();
        }
        document.getElementById('rps-result').textContent        = result;
        document.getElementById('rps-player-score').textContent  = rpsPlayerWins;
        document.getElementById('rps-cpu-score').textContent      = rpsCpuWins;
        document.getElementById('rps-draw-score').textContent     = rpsDraws;
    }, 600);
}

function resetRPS() {
    rpsPlayerWins=0; rpsCpuWins=0; rpsDraws=0;
    document.getElementById('rps-player-score').textContent = '0';
    document.getElementById('rps-cpu-score').textContent    = '0';
    document.getElementById('rps-draw-score').textContent   = '0';
    document.getElementById('rps-player-choice').textContent = '❓';
    document.getElementById('rps-cpu-choice').textContent    = '🤖';
    document.getElementById('rps-result').textContent        = '¡Elige tu jugada!';
    document.getElementById('rps-result').style.color        = '#ffd700';
}

/* ==========================================
   RIZZ CLICKER (MEJORADO)
   ========================================== */
let rizzScore    = 0;
let rizzPerClick = 1;
let rizzPerSec   = 0;
let costMewing   = 50,  levelMewing   = 0;
let costSkibidi  = 100, levelSkibidi  = 0;
let costAntiNerd = 300, levelAntiNerd = 0;
let costSigma    = 500, levelSigma    = 0;

function updateRizz() {
    document.getElementById('rizz-score').innerText               = rizzScore;
    document.getElementById('rizz-per-click-display').innerText   = rizzPerClick;
    document.getElementById('rizz-per-sec-display').innerText     = rizzPerSec;
}

document.getElementById('btn-rizz-click').addEventListener('click', (e) => {
    rizzScore += rizzPerClick;
    updateRizz();
    playSoundFlip();

    // Efecto visual de +N flotante
    const el  = document.createElement('div');
    el.textContent = `+${rizzPerClick}`;
    el.style.cssText = `position:fixed;left:${e.clientX-10}px;top:${e.clientY-20}px;color:#ffd700;font-size:1.2rem;font-weight:700;pointer-events:none;z-index:9999;transition:all 0.8s;font-family:'Fredoka',cursive;`;
    document.body.appendChild(el);
    setTimeout(() => { el.style.transform='translateY(-50px)'; el.style.opacity='0'; }, 50);
    setTimeout(() => el.remove(), 900);

    const btn = document.getElementById('btn-rizz-click');
    btn.style.transform = `scale(0.82) rotate(${Math.random()*16-8}deg)`;
    setTimeout(() => btn.style.transform = 'scale(1) rotate(0deg)', 120);
});

function setupUpgrade(btnId, getCost, setLevel, getLevel, getBonus, type, name) {
    document.getElementById(btnId).addEventListener('click', () => {
        const cost = getCost();
        if (rizzScore >= cost) {
            rizzScore -= cost;
            setLevel();
            playSoundCoin();
            showToast(`✅ ${name} nivel ${getLevel()} comprado!`);
            updateRizz();
        } else {
            playSoundError();
            showToast(`❌ Necesitas ${cost} Rizz`);
        }
    });
}

document.getElementById('btn-upgrade-mewing').addEventListener('click', () => {
    if (rizzScore >= costMewing) {
        rizzScore -= costMewing; rizzPerClick += 1; levelMewing++;
        costMewing = Math.floor(costMewing * 1.6);
        document.getElementById('cost-mewing').innerText = `${costMewing} Rizz`;
        updateRizz(); playSoundCoin(); showToast(`🤫 Mewing lv${levelMewing}! +1/click`);
    } else { playSoundError(); showToast(`❌ Necesitas ${costMewing} Rizz`); }
});

document.getElementById('btn-upgrade-skibidi').addEventListener('click', () => {
    if (rizzScore >= costSkibidi) {
        rizzScore -= costSkibidi; rizzPerSec += 1; levelSkibidi++;
        costSkibidi = Math.floor(costSkibidi * 1.6);
        document.getElementById('cost-skibidi').innerText = `${costSkibidi} Rizz`;
        updateRizz(); playSoundCoin(); showToast(`🚽 Skibidi lv${levelSkibidi}! +1/seg`);
    } else { playSoundError(); showToast(`❌ Necesitas ${costSkibidi} Rizz`); }
});

document.getElementById('btn-upgrade-antinerd').addEventListener('click', () => {
    if (rizzScore >= costAntiNerd) {
        rizzScore -= costAntiNerd; rizzPerClick += 3; levelAntiNerd++;
        costAntiNerd = Math.floor(costAntiNerd * 1.8);
        document.getElementById('cost-antinerd').innerText = `${costAntiNerd} Rizz`;
        updateRizz(); playSoundCoin(); showToast(`🤓 Anti-Nerd lv${levelAntiNerd}! +3/click`);
    } else { playSoundError(); showToast(`❌ Necesitas ${costAntiNerd} Rizz`); }
});

document.getElementById('btn-upgrade-sigma').addEventListener('click', () => {
    if (rizzScore >= costSigma) {
        rizzScore -= costSigma; rizzPerSec += 5; levelSigma++;
        costSigma = Math.floor(costSigma * 2);
        document.getElementById('cost-sigma').innerText = `${costSigma} Rizz`;
        updateRizz(); playSoundCoin(); showToast(`💎 Sigma Mode lv${levelSigma}! +5/seg`);
    } else { playSoundError(); showToast(`❌ Necesitas ${costSigma} Rizz`); }
});

setInterval(() => {
    if (rizzPerSec > 0 && brainrotScreen.classList.contains('active')) {
        rizzScore += rizzPerSec;
        updateRizz();
    }
}, 1000);

/* ==========================================
   MERCADO — COMPRAS
   ========================================== */
document.querySelectorAll('.btn-buy').forEach(btn => {
    btn.addEventListener('click', () => {
        if (btn.dataset.bought === 'true') { showToast('¡Ya tienes este item! ✅'); return; }
        const currency = btn.dataset.currency;
        const price    = parseInt(btn.dataset.price);
        if (currency === 'diamond') {
            if (diamonds >= price) {
                diamonds -= price; saveCurrency(); updateCurrencyUI();
                btn.textContent = '¡Comprado! ✅'; btn.classList.add('bought');
                btn.dataset.bought = 'true';
                playSoundWin(); showToast('¡Compra exitosa! 💎');
            } else { playSoundError(); showToast(`❌ Te faltan ${price-diamonds} 💎`); }
        } else {
            if (coins >= price) {
                coins -= price; saveCurrency(); updateCurrencyUI();
                btn.textContent = '¡Comprado! ✅'; btn.classList.add('bought');
                btn.dataset.bought = 'true';
                playSoundWin(); showToast('¡Compra exitosa! 🪙');
            } else { playSoundError(); showToast(`❌ Te faltan ${price-coins} 🪙`); }
        }
    });
});

/* ==========================================
   RULETA ÉPICA
   ========================================== */
const wheel          = document.getElementById('wheel');
const btnSpin        = document.getElementById('btn-spin');
const rouletteResult = document.getElementById('roulette-result');
let currentDeg = 0;
let isSpinning = false;

const prizes = [
    { name:'🗿 Moai (Sigma)',  text:'¡Ganaste 50 Diamantes!',   type:'diamond',   amount:50  },
    { name:'🎧 Alok',          text:'¡Ganaste 100 Monedas!',    type:'coin',      amount:100 },
    { name:'🚽 Skibidi',       text:'¡Pierdes 50 Monedas!',     type:'lose_coin', amount:50  },
    { name:'🏃‍♀️ Kelly',          text:'¡Ganaste 200 Monedas!',   type:'coin',      amount:200 },
    { name:'🤫 Mewing',        text:'Silencio... Nada para ti.', type:'none',      amount:0   },
    { name:'🗡️ Hayato',        text:'¡Ganaste 10 Diamantes!',   type:'diamond',   amount:10  },
];

btnSpin.addEventListener('click', () => {
    if (isSpinning) return;
    isSpinning = true;
    rouletteResult.textContent = '🎲 Girando la suerte...';
    btnSpin.disabled = true;

    const spinDeg = Math.floor(Math.random()*360) + 360*6;
    currentDeg += spinDeg;
    wheel.style.transform = `rotate(${currentDeg}deg)`;

    setTimeout(() => {
        isSpinning = false; btnSpin.disabled = false;
        const realDeg    = currentDeg % 360;
        const pointerDeg = (360 - realDeg + 30) % 360; // offset by half slice
        const index      = Math.floor(pointerDeg / 60) % 6;
        const prize      = prizes[index];

        rouletteResult.textContent = `${prize.name}: ${prize.text}`;
        if (prize.type==='coin')      { addCoins(prize.amount);    playSoundCoin(); showToast(`+${prize.amount} 🪙`); }
        if (prize.type==='diamond')   { addDiamonds(prize.amount); playSoundWin();  showToast(`+${prize.amount} 💎`); }
        if (prize.type==='lose_coin') {
            coins = Math.max(0, coins-prize.amount);
            saveCurrency(); updateCurrencyUI();
            playSoundError(); showToast(`-${prize.amount} 🪙`);
        }
        if (prize.type==='none') playSoundFlip();
    }, 4100);
});