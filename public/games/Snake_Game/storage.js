(function (root) {
    'use strict';

    const MODES = ['classic', 'timed', 'endless', 'level'];
    const DIFFICULTIES = ['easy', 'normal', 'hard'];
    const EMPTY_STATS = { games: 0, totalScore: 0, maxScore: 0 };

    function read(key, fallback) {
        try {
            const value = localStorage.getItem(key);
            return value === null ? fallback : JSON.parse(value);
        } catch {
            return fallback;
        }
    }

    function write(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch {
            return false;
        }
    }

    function number(value, fallback = 0) {
        const parsed = Number(value);
        return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
    }

    const SnakeStorage = {
        loadSettings() {
            const value = read('snakeSettings', {});
            return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
        },

        saveSettings(settings) {
            write('snakeSettings', settings);
        },

        getLeaderboard() {
            const entries = read('snakeLeaderboard', []);
            if (!Array.isArray(entries)) return [];
            return entries.filter(entry => entry && Number.isFinite(Number(entry.score)))
                .map(entry => ({
                    score: number(entry.score),
                    mode: MODES.includes(entry.mode) ? entry.mode : 'classic',
                    difficulty: DIFFICULTIES.includes(entry.difficulty) ? entry.difficulty : 'normal',
                    date: typeof entry.date === 'string' ? entry.date : '',
                    duration: number(entry.duration)
                }))
                .sort((a, b) => b.score - a.score || a.duration - b.duration);
        },

        // 每个模式独立保留前十，避免单一模式挤掉其他榜单。
        recordScore(entry) {
            const entries = [...this.getLeaderboard(), entry];
            const perMode = MODES.flatMap(mode => entries
                .filter(item => item.mode === mode)
                .sort((a, b) => b.score - a.score || a.duration - b.duration)
                .slice(0, 10));
            perMode.sort((a, b) => b.score - a.score || a.duration - b.duration);
            write('snakeLeaderboard', perMode);
            return perMode;
        },

        getHighScore(mode, difficulty) {
            const current = read(`snakeHighScore_${mode}_${difficulty}`, null);
            if (current !== null) return number(current);
            // 兼容旧版按模式保存的最高分。
            return number(read(`snakeHighScore_${mode}`, 0));
        },

        updateHighScore(mode, difficulty, score) {
            const previous = this.getHighScore(mode, difficulty);
            if (score <= previous) return false;
            write(`snakeHighScore_${mode}_${difficulty}`, score);
            return true;
        },

        getStats() {
            const stats = read('snakeStats', EMPTY_STATS);
            return {
                games: number(stats && stats.games),
                totalScore: number(stats && stats.totalScore),
                maxScore: number(stats && stats.maxScore)
            };
        },

        updateStats(score) {
            const stats = this.getStats();
            stats.games += 1;
            stats.totalScore += score;
            stats.maxScore = Math.max(stats.maxScore, score);
            write('snakeStats', stats);
            return stats;
        },

        getAchievements() {
            const unlocked = read('snakeAchievements', []);
            return Array.isArray(unlocked) ? unlocked.filter(id => typeof id === 'string') : [];
        },

        unlockAchievement(id) {
            const unlocked = this.getAchievements();
            if (unlocked.includes(id)) return false;
            unlocked.push(id);
            write('snakeAchievements', unlocked);
            return true;
        },

        getLevelProgress(levelCount) {
            let value = read('snakeLevelProgress', 1);
            if (typeof value !== 'number') value = Number(value);
            return Math.max(1, Math.min(levelCount, Number.isFinite(value) ? Math.floor(value) : 1));
        },

        setLevelProgress(value) {
            write('snakeLevelProgress', value);
        }
    };

    root.SnakeStorage = SnakeStorage;
})(typeof globalThis !== 'undefined' ? globalThis : this);
