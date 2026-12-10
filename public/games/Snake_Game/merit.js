/**
 * 电子木鱼：右栏解压小玩意。
 * 点击木鱼 → 功德 +1（localStorage 持久化）、木鱼敲击音（复用 SnakeSound，
 * 自动跟随「外观与反馈」里的音效开关）、按压回弹动画与「功德 +1」飘字。
 * 每 108 次触发一次「功德圆满」特别飘字与低音余韵。
 */
(function () {
    'use strict';

    var KEY = 'snakeMeritCount';
    var fish = document.getElementById('merit-fish');
    var countEl = document.querySelector('#merit-count strong');
    var stage = document.getElementById('merit-stage');
    var vibrationToggle = document.getElementById('vibration-toggle');
    if (!fish || !countEl || !stage) return;

    var count = parseInt(localStorage.getItem(KEY), 10);
    if (!Number.isFinite(count) || count < 0) count = 0;
    countEl.textContent = String(count);

    function knock() {
        count += 1;
        try { localStorage.setItem(KEY, String(count)); } catch { /* 隐私模式下忽略 */ }
        countEl.textContent = String(count);

        var grand = count % 108 === 0;

        // 敲击音：高频短促的「笃」+ 低频余韵，复用游戏音效管理器（静音时自动无声）
        var Sound = window.SnakeSound;
        if (Sound && !Sound.muted) {
            Sound.tone(720, 0.07, 'sine', 0.55);
            Sound.tone(1440, 0.035, 'square', 0.12);
            if (grand) Sound.tone(432, 0.45, 'sine', 0.4, 0.08);
        }

        // 移动端震动反馈，跟随「震动」开关
        if (vibrationToggle && vibrationToggle.checked && navigator.vibrate) {
            navigator.vibrate(12);
        }

        // 按压回弹
        fish.classList.add('knocked');
        setTimeout(function () { fish.classList.remove('knocked'); }, 90);

        // 飘字
        var float = document.createElement('span');
        float.className = grand ? 'merit-float grand' : 'merit-float';
        float.textContent = grand ? '功德圆满' : '功德 +1';
        float.style.marginLeft = (Math.random() * 48 - 24).toFixed(0) + 'px';
        float.addEventListener('animationend', function () { float.remove(); }, { once: true });
        stage.appendChild(float);
    }

    fish.addEventListener('click', knock);
})();
