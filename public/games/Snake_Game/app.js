(function () {
    'use strict';

    const { SnakeGame, DIFFICULTIES, LEVELS } = window.SnakeCore;
    const { Renderer, SKINS, BACKGROUNDS, FOOD_TYPES } = window.SnakeRenderer;
    const Storage = window.SnakeStorage;
    const Sound = window.SnakeSound;
    const MODE_LABELS = { classic: '经典', timed: '限时', endless: '无尽', level: '关卡' };
    const $ = id => document.getElementById(id);

    const elements = {
        container: $('game-container'), canvas: $('game-board'), score: $('score'), highScore: $('high-score'),
        timerDisplay: $('timer-display'), timer: $('timer'), boostDisplay: $('boost-display'), boostSteps: $('boost-steps'),
        comboDisplay: $('combo-display'), comboCount: $('combo-count'), levelDisplay: $('level-display'), levelTarget: $('level-target'),
        settings: $('settings'), difficulty: $('difficulty-select'), speed: $('speed-select'), wallPass: $('wall-pass'),
        difficultyUp: $('difficulty-up'), timedOptions: $('timed-options'), timedDuration: $('timed-duration'),
        levelOptions: $('level-options'), levelSelect: $('level-select'), startOverlay: $('start-overlay'),
        countdown: $('countdown'), pauseOverlay: $('pause-overlay'), recordOverlay: $('record-overlay'),
        levelComplete: $('level-complete'), levelCompleteTitle: $('level-complete-title'), levelCompleteStats: $('level-complete-stats'),
        nextLevel: $('next-level-btn'), gameOver: $('game-over'), gameOverTitle: $('game-over-title'),
        finalScore: $('final-score'), gameOverStats: $('game-over-stats'), start: $('start'), pause: $('pause'),
        skin: $('skin-select'), background: $('bg-select'), foodStyle: $('food-select'), sound: $('sound-toggle'),
        vibration: $('vibration-toggle'), particles: $('particles-toggle'), leaderboard: $('leaderboard-list'),
        stats: $('game-stats'), achievements: $('achievement-grid'), achievementCount: $('achievement-count'),
        toast: $('achievement-toast'), toastTitle: $('toast-title'), toastDesc: $('toast-desc')
    };

    const ACHIEVEMENTS = [
        { id: 'first_score', name: '初次得分', desc: '第一次吃到食物', icon: '🍎', check: stats => stats.maxScore >= 1 },
        { id: 'score_100', name: '小有成就', desc: '单局得分达到 100 分', icon: '⭐', check: stats => stats.maxScore >= 100 },
        { id: 'score_300', name: '贪吃蛇高手', desc: '单局得分达到 300 分', icon: '🏅', check: stats => stats.maxScore >= 300 },
        { id: 'score_500', name: '贪吃蛇大师', desc: '单局得分达到 500 分', icon: '👑', check: stats => stats.maxScore >= 500 },
        { id: 'games_10', name: '坚持不懈', desc: '累计游玩 10 局', icon: '🎮', check: stats => stats.games >= 10 },
        { id: 'games_50', name: '忠实玩家', desc: '累计游玩 50 局', icon: '🎯', check: stats => stats.games >= 50 },
        { id: 'max_score_3000', name: '三千分传奇', desc: '单局得分达到 3000 分', icon: '💯', check: stats => stats.maxScore >= 3000 },
        { id: 'games_500', name: '传奇玩家', desc: '累计游玩 500 局', icon: '🏆', check: stats => stats.games >= 500 },
        { id: 'level_first', name: '初出茅庐', desc: '通过关卡模式第 1 关', icon: '🗝️' },
        { id: 'level_half', name: '过关斩将', desc: '通过关卡模式第 4 关', icon: '⚔️' },
        { id: 'level_all', name: '通关达人', desc: '通过全部 8 关并解锁赛博皮肤', icon: '🌟' }
    ];

    let engine = null;
    let phase = 'ready';
    let rafId = 0;
    let lastFrame = 0;
    let accumulator = 0;
    let countdownRemaining = 0;
    let countdownValue = 0;
    let activeElapsed = 0;
    let bonusScore = 0;
    let combo = 0;
    let lastEatAt = -Infinity;
    let currentLevelIndex = 0;
    let leaderboardFilter = 'all';
    let finished = false;
    let recordTimer = 0;
    let toastTimer = 0;
    let toastQueue = [];
    let toastVisible = false;
    let savedWallPass = false;

    const renderer = new Renderer(elements.canvas);
    renderer.onResize = () => {
        if (engine && !rafId) draw(isAnimating());
    };

    function currentMode() {
        return document.querySelector('input[name="game-mode"]:checked').value;
    }

    function currentDifficulty() {
        return DIFFICULTIES[elements.difficulty.value] ? elements.difficulty.value : 'normal';
    }

    function totalScore() {
        return (engine ? engine.score : 0) + bonusScore;
    }

    function isAnimating() {
        return phase === 'running' || phase === 'countdown';
    }

    function setText(element, value) {
        const text = String(value);
        if (element.textContent !== text) element.textContent = text;
    }

    function vibrate(pattern) {
        if (elements.vibration.checked && navigator.vibrate) navigator.vibrate(pattern);
    }

    function viewOptions(animate) {
        const mode = currentMode();
        return {
            skin: elements.skin.value,
            background: elements.background.value,
            foodStyle: elements.foodStyle.value,
            obstacles: mode === 'level' ? LEVELS[currentLevelIndex].obstacles : [],
            levelKey: mode === 'level' ? currentLevelIndex : '',
            mode,
            animate
        };
    }

    function draw(animate = false) {
        if (engine) renderer.render(engine, viewOptions(animate), performance.now());
    }

    function ensureLoop() {
        if (!rafId) {
            lastFrame = 0;
            rafId = requestAnimationFrame(tick);
        }
    }

    function stopLoop() {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0;
        lastFrame = 0;
    }

    function saveSettings() {
        Storage.saveSettings({
            mode: currentMode(), difficulty: currentDifficulty(), wallPass: elements.wallPass.checked,
            difficultyUp: elements.difficultyUp.checked, timedDuration: elements.timedDuration.value,
            level: currentLevelIndex, skin: elements.skin.value, bg: elements.background.value,
            food: elements.foodStyle.value, speed: elements.speed.value, sound: elements.sound.checked,
            vibration: elements.vibration.checked, particles: elements.particles.checked
        });
    }

    function loadSettings() {
        const settings = Storage.loadSettings();
        if (MODE_LABELS[settings.mode]) {
            const radio = document.querySelector(`input[name="game-mode"][value="${settings.mode}"]`);
            if (radio) radio.checked = true;
        }
        if (DIFFICULTIES[settings.difficulty]) elements.difficulty.value = settings.difficulty;
        if (['30', '60', '120'].includes(String(settings.timedDuration))) elements.timedDuration.value = String(settings.timedDuration);
        if (['0.5', '1', '1.5', '2', '3'].includes(String(settings.speed))) elements.speed.value = String(settings.speed);
        if (BACKGROUNDS[settings.bg]) elements.background.value = settings.bg;
        if (FOOD_TYPES[settings.food]) elements.foodStyle.value = settings.food;
        if (typeof settings.wallPass === 'boolean') savedWallPass = settings.wallPass;
        if (typeof settings.difficultyUp === 'boolean') elements.difficultyUp.checked = settings.difficultyUp;
        if (typeof settings.sound === 'boolean') elements.sound.checked = settings.sound;
        if (typeof settings.vibration === 'boolean') elements.vibration.checked = settings.vibration;
        if (typeof settings.particles === 'boolean') elements.particles.checked = settings.particles;
        const level = Number(settings.level);
        if (Number.isInteger(level)) currentLevelIndex = Math.max(0, Math.min(LEVELS.length - 1, level));
        elements.wallPass.checked = savedWallPass;
        Sound.muted = !elements.sound.checked;
    }

    function isSkinUnlocked(key) {
        const requirement = SKINS[key].unlock;
        return !requirement || Storage.getAchievements().includes(requirement);
    }

    function refreshSkinOptions() {
        const selected = elements.skin.value || Storage.loadSettings().skin;
        const fragment = document.createDocumentFragment();
        Object.entries(SKINS).forEach(([key, skin]) => {
            const option = document.createElement('option');
            option.value = key;
            option.textContent = isSkinUnlocked(key) ? skin.name : `${skin.name}（未解锁）`;
            option.disabled = !isSkinUnlocked(key);
            fragment.appendChild(option);
        });
        elements.skin.replaceChildren(fragment);
        elements.skin.value = SKINS[selected] && isSkinUnlocked(selected) ? selected : 'classic';
    }

    function buildLevelSelect() {
        const progress = Storage.getLevelProgress(LEVELS.length);
        const fragment = document.createDocumentFragment();
        LEVELS.forEach((level, index) => {
            const option = document.createElement('option');
            const unlocked = index < progress;
            option.value = String(index);
            option.disabled = !unlocked;
            option.textContent = `第 ${index + 1} 关 · ${level.name}${unlocked ? '' : '（未解锁）'}`;
            fragment.appendChild(option);
        });
        currentLevelIndex = Math.min(currentLevelIndex, progress - 1);
        elements.levelSelect.replaceChildren(fragment);
        elements.levelSelect.value = String(currentLevelIndex);
    }

    function applyModeUI() {
        const mode = currentMode();
        elements.timedOptions.hidden = mode !== 'timed';
        elements.levelOptions.hidden = mode !== 'level';
        elements.levelDisplay.hidden = mode !== 'level';
        if (mode === 'endless') {
            if (!elements.wallPass.disabled) savedWallPass = elements.wallPass.checked;
            elements.wallPass.checked = true;
        } else {
            elements.wallPass.checked = savedWallPass;
        }
        elements.wallPass.disabled = mode === 'endless' || isAnimating() || phase === 'paused';
        if (mode === 'level') setText(elements.levelTarget, LEVELS[currentLevelIndex].target);
        loadHighScore();
    }

    function setGameplayLocked(locked) {
        elements.settings.querySelectorAll('input, select').forEach(control => {
            control.disabled = locked;
        });
        elements.wallPass.disabled = locked || currentMode() === 'endless';
    }

    function loadHighScore() {
        setText(elements.highScore, Storage.getHighScore(currentMode(), currentDifficulty()));
    }

    function updateControlState() {
        elements.start.disabled = isAnimating() || phase === 'paused';
        elements.start.textContent = phase === 'ready' ? '开始' : '再来一局';
        elements.pause.disabled = phase !== 'running' && phase !== 'paused';
        elements.pause.textContent = phase === 'paused' ? '继续' : '暂停';
    }

    function updateHUD() {
        const mode = currentMode();
        setText(elements.score, totalScore());
        elements.boostDisplay.hidden = !engine || engine.speedBoost <= 0;
        if (engine) setText(elements.boostSteps, engine.speedBoost);
        elements.comboDisplay.hidden = mode !== 'timed' || combo < 2;
        setText(elements.comboCount, Math.max(1, combo));
        elements.levelDisplay.hidden = mode !== 'level';
        elements.timerDisplay.hidden = mode !== 'timed';
        if (mode === 'timed') {
            const duration = Number(elements.timedDuration.value) * 1000;
            const seconds = Math.max(0, Math.ceil((duration - activeElapsed) / 1000));
            setText(elements.timer, seconds);
            elements.timerDisplay.classList.toggle('warning', seconds <= 10 && phase === 'running');
        }
    }

    function resetGame() {
        stopLoop();
        clearTimeout(recordTimer);
        currentLevelIndex = Number(elements.levelSelect.value) || currentLevelIndex;
        currentLevelIndex = Math.max(0, Math.min(LEVELS.length - 1, currentLevelIndex));
        phase = 'ready';
        finished = false;
        accumulator = 0;
        activeElapsed = 0;
        bonusScore = 0;
        combo = 0;
        lastEatAt = -Infinity;
        applyModeUI();
        const mode = currentMode();
        engine = new SnakeGame({
            wallPass: mode === 'endless' || elements.wallPass.checked,
            obstacles: mode === 'level' ? LEVELS[currentLevelIndex].obstacles : []
        });
        renderer.clearParticles();
        elements.startOverlay.hidden = false;
        elements.countdown.hidden = true;
        elements.pauseOverlay.hidden = true;
        elements.recordOverlay.hidden = true;
        elements.levelComplete.hidden = true;
        elements.gameOver.hidden = true;
        elements.container.classList.remove('starting', 'ended');
        setGameplayLocked(false);
        updateControlState();
        updateHUD();
        loadHighScore();
        draw(false);
    }

    function showCountdown(value) {
        countdownValue = value;
        setText(elements.countdown, value);
        elements.countdown.hidden = false;
        if (elements.countdown.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
            elements.countdown.animate([
                { opacity: 0, transform: 'scale(.55)' },
                { opacity: 1, transform: 'scale(1.05)', offset: 0.45 },
                { opacity: 0.85, transform: 'scale(1)' }
            ], { duration: 400, easing: 'ease-out' });
        }
        Sound.play('countdown');
    }

    function beginGame() {
        Sound.unlock();
        if (phase === 'over' || phase === 'complete') resetGame();
        if (phase !== 'ready') return;
        setGameplayLocked(true);
        elements.startOverlay.hidden = true;
        elements.gameOver.hidden = true;
        elements.levelComplete.hidden = true;
        phase = 'countdown';
        countdownRemaining = 2400;
        showCountdown(3);
        elements.container.classList.add('starting');
        updateControlState();
        ensureLoop();
    }

    function stepInterval() {
        const base = DIFFICULTIES[currentDifficulty()].stepMs;
        const speed = Number(elements.speed.value) || 1;
        const progression = elements.difficultyUp.checked
            ? 1 + Math.min(Math.floor(engine.score / 50) * 0.12, 1.8)
            : 1;
        const boost = engine.speedBoost > 0 ? 1.5 : 1;
        return Math.max(45, base / (speed * progression * boost));
    }

    function handleStepEvent(event) {
        if (event.type === 'gameover') {
            endGame(event.reason);
            return;
        }
        if (event.type !== 'eat') return;

        const special = event.food.type !== 'normal';
        Sound.play(special ? 'special' : 'eat');
        if (special) vibrate(45);
        if (elements.particles.checked) {
            const colors = { normal: '#ef4444', bonus: '#eab308', speed: '#0ea5e9' };
            renderer.burst(event.position.x, event.position.y, colors[event.food.type], special ? 24 : 14);
        }

        if (currentMode() === 'timed') {
            combo = activeElapsed - lastEatAt <= 3000 ? combo + 1 : 1;
            lastEatAt = activeElapsed;
            if (combo >= 2) bonusScore += (combo - 1) * 5;
        }

        updateHUD();
        if (event.won) endGame('win');
        else if (currentMode() === 'level' && engine.score >= LEVELS[currentLevelIndex].target) endGame('level');
    }

    function tick(now) {
        rafId = 0;
        if (!lastFrame) lastFrame = now;
        const rawDelta = Math.max(0, now - lastFrame);
        lastFrame = now;

        if (phase === 'countdown') {
            countdownRemaining -= rawDelta;
            const value = Math.ceil(countdownRemaining / 800);
            if (value > 0 && value !== countdownValue) showCountdown(value);
            if (countdownRemaining <= 0) {
                phase = 'running';
                elements.countdown.hidden = true;
                elements.container.classList.remove('starting');
                accumulator = 0;
                activeElapsed = 0;
                Sound.play('start');
                updateControlState();
            }
        }

        if (phase === 'running') {
            activeElapsed += rawDelta;
            if (currentMode() === 'timed' && activeElapsed >= Number(elements.timedDuration.value) * 1000) {
                endGame('time');
            } else {
                if (combo && activeElapsed - lastEatAt > 3000) combo = 0;
                // 物理最多补算 5 步，避免页面卡顿后出现“死亡螺旋”。
                accumulator += Math.min(rawDelta, 250);
                let steps = 0;
                while (phase === 'running' && accumulator >= stepInterval() && steps < 5) {
                    accumulator -= stepInterval();
                    handleStepEvent(engine.step());
                    steps += 1;
                }
                if (steps === 5 && accumulator >= stepInterval()) accumulator = 0;
            }
        }

        updateHUD();
        draw(isAnimating());
        if (isAnimating() || renderer.hasParticles) rafId = requestAnimationFrame(tick);
        else lastFrame = 0;
    }

    function togglePause() {
        if (phase === 'running') {
            phase = 'paused';
            stopLoop();
            elements.pauseOverlay.hidden = false;
            Sound.play('pause');
            updateControlState();
            updateHUD();
            draw(false);
        } else if (phase === 'paused') {
            phase = 'running';
            elements.pauseOverlay.hidden = true;
            Sound.play('start');
            updateControlState();
            ensureLoop();
        }
    }

    function restartGame() {
        Sound.unlock();
        resetGame();
        beginGame();
    }

    function endGame(reason) {
        if (finished) return;
        finished = true;
        const completed = reason === 'level';
        phase = completed ? 'complete' : 'over';
        const score = totalScore();
        const duration = Math.floor(activeElapsed / 1000);
        const mode = currentMode();
        const difficulty = currentDifficulty();
        const isRecord = Storage.updateHighScore(mode, difficulty, score);

        if (score > 0) {
            Storage.recordScore({ score, mode, difficulty, duration, date: new Date().toISOString() });
        }
        const stats = Storage.updateStats(score);
        if (completed) {
            const progress = Storage.getLevelProgress(LEVELS.length);
            if (currentLevelIndex + 1 >= progress && progress < LEVELS.length) {
                Storage.setLevelProgress(currentLevelIndex + 2);
            }
            if (currentLevelIndex === 0) unlockAchievement('level_first');
            if (currentLevelIndex === 3) unlockAchievement('level_half');
            if (currentLevelIndex === LEVELS.length - 1) unlockAchievement('level_all');
        }

        checkAchievements(stats);
        renderLeaderboard();
        renderStats(stats);
        buildLevelSelect();
        setGameplayLocked(false);
        setText(elements.finalScore, score);
        elements.startOverlay.hidden = true;
        elements.pauseOverlay.hidden = true;
        elements.countdown.hidden = true;
        elements.recordOverlay.hidden = true;
        elements.gameOver.hidden = completed;
        elements.levelComplete.hidden = !completed;
        elements.container.classList.add('ended');

        if (completed) {
            setText(elements.levelCompleteTitle, `过关 · ${LEVELS[currentLevelIndex].name}`);
            setText(elements.levelCompleteStats, `得分 ${score} · 目标 ${LEVELS[currentLevelIndex].target} · 用时 ${duration} 秒`);
            elements.nextLevel.hidden = currentLevelIndex >= LEVELS.length - 1;
            Sound.play('special');
        } else {
            const titles = { wall: '撞到墙壁', self: '咬到自己', obstacle: '撞到障碍', time: '时间到', win: '棋盘已填满' };
            setText(elements.gameOverTitle, titles[reason] || '游戏结束');
            const detail = mode === 'level' ? `第 ${currentLevelIndex + 1} 关 · ${LEVELS[currentLevelIndex].name}` : MODE_LABELS[mode];
            setText(elements.gameOverStats, `${detail} · ${DIFFICULTIES[difficulty].name} · 用时 ${duration} 秒 · 长度 ${engine.snake.length}`);
            Sound.play('over');
        }

        if (isRecord && score > 0) {
            elements.recordOverlay.hidden = false;
            Sound.play('record');
            recordTimer = setTimeout(() => { elements.recordOverlay.hidden = true; }, 2300);
        }
        vibrate(completed ? [60, 40, 60] : 120);
        if (elements.particles.checked) {
            const color = completed ? '#a3e635' : '#ef4444';
            engine.snake.slice(0, 24).forEach((part, index) => renderer.burst(part.x, part.y, color, index === 0 ? 18 : 3));
        }
        updateControlState();
        updateHUD();
        loadHighScore();
        draw(false);
    }

    function renderLeaderboard() {
        const entries = Storage.getLeaderboard()
            .filter(entry => leaderboardFilter === 'all' || entry.mode === leaderboardFilter)
            .slice(0, leaderboardFilter === 'all' ? 8 : 10);
        elements.leaderboard.replaceChildren();
        if (!entries.length) {
            const empty = document.createElement('li');
            empty.className = 'empty';
            empty.textContent = '暂无记录，完成一局来上榜';
            elements.leaderboard.appendChild(empty);
            return;
        }

        entries.forEach((entry, index) => {
            const item = document.createElement('li');
            const rank = document.createElement('span');
            rank.className = `rank${index < 3 ? ' top' : ''}`;
            rank.textContent = String(index + 1).padStart(2, '0');
            const main = document.createElement('div');
            main.className = 'record-main';
            const title = document.createElement('strong');
            title.textContent = `${MODE_LABELS[entry.mode]} · ${DIFFICULTIES[entry.difficulty].name}`;
            const detail = document.createElement('small');
            const date = new Date(entry.date);
            const dateText = Number.isNaN(date.getTime()) ? entry.date : date.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' });
            detail.textContent = `${dateText} · ${entry.duration}s`;
            main.append(title, detail);
            const score = document.createElement('span');
            score.className = 'record-score';
            score.textContent = `${entry.score} 分`;
            item.append(rank, main, score);
            elements.leaderboard.appendChild(item);
        });
    }

    function renderStats(stats = Storage.getStats()) {
        const average = stats.games ? Math.round(stats.totalScore / stats.games) : 0;
        setText(elements.stats, `总局数 ${stats.games} · 平均分 ${average} · 最高 ${stats.maxScore}`);
    }

    function renderAchievements() {
        const unlocked = Storage.getAchievements();
        setText(elements.achievementCount, `${unlocked.filter(id => ACHIEVEMENTS.some(item => item.id === id)).length}/${ACHIEVEMENTS.length}`);
        elements.achievements.replaceChildren();
        ACHIEVEMENTS.forEach(achievement => {
            const item = document.createElement('div');
            const isUnlocked = unlocked.includes(achievement.id);
            item.className = `achievement-item ${isUnlocked ? 'unlocked' : 'locked'}`;
            const icon = document.createElement('span');
            icon.className = 'achievement-icon';
            icon.textContent = achievement.icon;
            const info = document.createElement('div');
            const name = document.createElement('div');
            name.className = 'achievement-name';
            name.textContent = achievement.name;
            const desc = document.createElement('div');
            desc.className = 'achievement-desc';
            desc.textContent = achievement.desc;
            info.append(name, desc);
            item.append(icon, info);
            elements.achievements.appendChild(item);
        });
    }

    function unlockAchievement(id) {
        if (!Storage.unlockAchievement(id)) return;
        const achievement = ACHIEVEMENTS.find(item => item.id === id);
        if (!achievement) return;
        toastQueue.push(achievement);
        showNextToast();
        renderAchievements();
        refreshSkinOptions();
    }

    function showNextToast() {
        if (toastVisible || !toastQueue.length) return;
        toastVisible = true;
        const achievement = toastQueue.shift();
        setText(elements.toastTitle, `成就解锁 · ${achievement.name}`);
        setText(elements.toastDesc, achievement.desc);
        elements.toast.classList.add('show');
        toastTimer = setTimeout(() => {
            elements.toast.classList.remove('show');
            toastVisible = false;
            setTimeout(showNextToast, 300);
        }, 2800);
    }

    function checkAchievements(stats) {
        ACHIEVEMENTS.forEach(achievement => {
            if (achievement.check && achievement.check(stats)) unlockAchievement(achievement.id);
        });
    }

    function queueDirection(direction) {
        if (!engine || !isAnimating()) return;
        engine.queueDirection(direction);
    }

    function handleKeydown(event) {
        if (/^(INPUT|SELECT|TEXTAREA)$/.test(event.target.tagName) || event.ctrlKey || event.metaKey || event.altKey) return;
        const key = event.key.toLowerCase();
        const directions = { arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right' };
        if (directions[key]) {
            event.preventDefault();
            Sound.unlock();
            queueDirection(directions[key]);
            return;
        }
        if (event.repeat) return;
        if (key === ' ' || event.code === 'Space') {
            event.preventDefault();
            Sound.unlock();
            if (phase === 'ready' || phase === 'over' || phase === 'complete') beginGame();
            else togglePause();
        } else if (key === 'e') {
            event.preventDefault();
            togglePause();
        } else if (key === 'q' || key === 'enter') {
            event.preventDefault();
            beginGame();
        } else if (key === 'r') {
            event.preventDefault();
            restartGame();
        }
    }

    function bindEvents() {
        $('start').addEventListener('click', beginGame);
        $('start-overlay-btn').addEventListener('click', beginGame);
        $('pause').addEventListener('click', togglePause);
        $('pad-pause').addEventListener('click', togglePause);
        $('resume-btn').addEventListener('click', togglePause);
        $('restart').addEventListener('click', restartGame);
        $('restart-btn').addEventListener('click', restartGame);
        $('replay-level-btn').addEventListener('click', restartGame);
        elements.nextLevel.addEventListener('click', () => {
            currentLevelIndex = Math.min(currentLevelIndex + 1, LEVELS.length - 1);
            elements.levelSelect.value = String(currentLevelIndex);
            saveSettings();
            restartGame();
        });

        document.querySelectorAll('.direction-btn[data-direction]').forEach(button => {
            button.addEventListener('pointerdown', event => {
                event.preventDefault();
                Sound.unlock();
                queueDirection(button.dataset.direction);
            });
            button.addEventListener('click', event => {
                if (event.detail === 0) queueDirection(button.dataset.direction);
            });
        });

        let gesture = null;
        elements.canvas.addEventListener('pointerdown', event => {
            if (!event.isPrimary || !isAnimating()) return;
            gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
            elements.canvas.setPointerCapture(event.pointerId);
            Sound.unlock();
        });
        elements.canvas.addEventListener('pointerup', event => {
            if (!gesture || gesture.id !== event.pointerId) return;
            const dx = event.clientX - gesture.x;
            const dy = event.clientY - gesture.y;
            gesture = null;
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
            queueDirection(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
        });
        elements.canvas.addEventListener('pointercancel', () => { gesture = null; });

        document.querySelectorAll('input[name="game-mode"]').forEach(radio => {
            radio.addEventListener('change', () => {
                if (currentMode() !== 'endless') elements.wallPass.checked = savedWallPass;
                applyModeUI();
                saveSettings();
                resetGame();
            });
        });
        [elements.difficulty, elements.speed, elements.timedDuration, elements.difficultyUp].forEach(control => {
            control.addEventListener('change', () => { saveSettings(); resetGame(); });
        });
        elements.wallPass.addEventListener('change', () => {
            savedWallPass = elements.wallPass.checked;
            saveSettings();
            resetGame();
        });
        elements.levelSelect.addEventListener('change', () => {
            currentLevelIndex = Number(elements.levelSelect.value);
            saveSettings();
            resetGame();
        });
        [elements.skin, elements.background, elements.foodStyle].forEach(control => {
            control.addEventListener('change', () => {
                saveSettings();
                renderer.invalidate();
                draw(isAnimating());
            });
        });
        elements.sound.addEventListener('change', () => {
            Sound.muted = !elements.sound.checked;
            if (!Sound.muted) { Sound.unlock(); Sound.play('start'); }
            saveSettings();
        });
        [elements.vibration, elements.particles].forEach(control => control.addEventListener('change', saveSettings));
        elements.particles.addEventListener('change', () => {
            if (!elements.particles.checked) renderer.clearParticles();
        });

        document.querySelectorAll('.lb-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.lb-tab').forEach(item => item.classList.remove('active'));
                tab.classList.add('active');
                leaderboardFilter = tab.dataset.mode;
                renderLeaderboard();
            });
        });

        document.addEventListener('keydown', handleKeydown);
        document.addEventListener('visibilitychange', () => {
            if (document.hidden && phase === 'running') togglePause();
        });
    }

    function loadComments() {
        let theme = 'system';
        try { theme = localStorage.getItem('theme') || 'system'; } catch { /* 存储不可用时使用系统主题 */ }
        const dark = theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
        const script = document.createElement('script');
        script.src = 'https://giscus.app/client.js';
        const attributes = {
            'data-repo': 'infinitefor42/new-blog', 'data-repo-id': 'R_kgDOStseQg',
            'data-category': 'General', 'data-category-id': 'DIC_kwDOStseQs4C-Ru4',
            'data-mapping': 'pathname', 'data-strict': '0', 'data-reactions-enabled': '1',
            'data-emit-metadata': '0', 'data-input-position': 'top',
            'data-theme': dark ? 'noborder_dark' : 'noborder_light', 'data-lang': 'zh-CN', 'data-loading': 'lazy'
        };
        Object.entries(attributes).forEach(([key, value]) => script.setAttribute(key, value));
        script.crossOrigin = 'anonymous';
        script.async = true;
        document.querySelector('.giscus-wrapper').appendChild(script);
    }

    loadSettings();
    refreshSkinOptions();
    buildLevelSelect();
    applyModeUI();
    bindEvents();
    resetGame();
    renderLeaderboard();
    renderStats();
    renderAchievements();

    const idle = window.requestIdleCallback || (callback => setTimeout(callback, 1800));
    idle(loadComments, { timeout: 4000 });
})();
