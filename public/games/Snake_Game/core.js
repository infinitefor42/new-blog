(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    root.SnakeCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';

    const GRID_SIZE = 20;
    const DIRECTIONS = {
        up: { x: 0, y: -1 },
        right: { x: 1, y: 0 },
        down: { x: 0, y: 1 },
        left: { x: -1, y: 0 }
    };
    const OPPOSITES = { up: 'down', down: 'up', left: 'right', right: 'left' };

    const DIFFICULTIES = {
        easy: { name: '休闲', stepMs: 180 },
        normal: { name: '标准', stepMs: 135 },
        hard: { name: '挑战', stepMs: 95 }
    };

    const LEVELS = [
        { name: '初露锋芒', target: 50, obstacles: [[5, 5], [14, 5], [5, 14], [14, 14]] },
        {
            name: '四方立柱', target: 80,
            obstacles: [
                [4, 4], [5, 4], [4, 5], [5, 5], [14, 4], [15, 4], [14, 5], [15, 5],
                [4, 14], [5, 14], [4, 15], [5, 15], [14, 14], [15, 14], [14, 15], [15, 15]
            ]
        },
        {
            name: '上下回廊', target: 100,
            obstacles: [
                ...[3, 4, 5, 6, 7, 8, 11, 12, 13, 14, 15, 16].map(x => [x, 5]),
                ...[3, 4, 5, 6, 7, 8, 11, 12, 13, 14, 15, 16].map(x => [x, 14])
            ]
        },
        {
            name: '左右夹击', target: 120,
            obstacles: [
                ...[3, 4, 5, 6, 7, 8, 11, 12, 13, 14, 15, 16].map(y => [5, y]),
                ...[3, 4, 5, 6, 7, 8, 11, 12, 13, 14, 15, 16].map(y => [14, y])
            ]
        },
        {
            name: '回字迷城', target: 150,
            obstacles: [
                ...[4, 5, 6, 7, 8, 11, 12, 13, 14, 15].map(x => [x, 4]),
                ...[4, 5, 6, 7, 8, 11, 12, 13, 14, 15].map(x => [x, 15]),
                ...[5, 6, 7, 8, 11, 12, 13, 14].map(y => [4, y]),
                ...[5, 6, 7, 8, 11, 12, 13, 14].map(y => [15, y])
            ]
        },
        {
            name: '双十字阵', target: 180,
            obstacles: [
                [6, 5], [6, 6], [6, 7], [5, 6], [7, 6], [13, 5], [13, 6], [13, 7], [12, 6], [14, 6],
                [6, 12], [6, 13], [6, 14], [5, 13], [7, 13], [13, 12], [13, 13], [13, 14], [12, 13], [14, 13]
            ]
        },
        {
            name: '锯齿长墙', target: 200,
            obstacles: [
                ...[2, 3, 4, 7, 8, 9, 10, 11, 12, 15, 16, 17].map(x => [x, 7]),
                ...[2, 3, 4, 7, 8, 9, 10, 11, 12, 15, 16, 17].map(x => [x, 12]),
                [9, 3], [10, 3], [9, 16], [10, 16]
            ]
        },
        {
            name: '死亡回廊', target: 250,
            obstacles: [
                ...[2, 3, 4, 7, 8, 9, 10, 11, 12, 15, 16, 17].map(y => [4, y]),
                ...[2, 3, 4, 7, 8, 9, 10, 11, 12, 15, 16, 17].map(y => [15, y]),
                ...[6, 7, 8, 9, 10, 11, 12, 13].map(x => [x, 4]),
                ...[6, 7, 8, 9, 10, 11, 12, 13].map(x => [x, 15]),
                [6, 9], [6, 11], [13, 9], [13, 11]
            ]
        }
    ];

    class SnakeGame {
        constructor(options = {}) {
            this.size = options.size || GRID_SIZE;
            this.wallPass = Boolean(options.wallPass);
            this.random = options.random || Math.random;
            this.obstacles = new Set((options.obstacles || []).map(([x, y]) => this.key(x, y)));
            this.reset();
        }

        key(x, y) {
            return y * this.size + x;
        }

        reset() {
            const center = Math.floor(this.size / 2);
            this.snake = [
                { x: center, y: center },
                { x: center - 1, y: center },
                { x: center - 2, y: center }
            ];
            this.direction = 'right';
            this.directionQueue = [];
            this.food = null;
            this.score = 0;
            this.speedBoost = 0;
            this.steps = 0;
            this.gameOver = false;
            this.reason = '';
            this.occupied = new Set(this.snake.map(part => this.key(part.x, part.y)));
            this.spawnFood();
        }

        // 每次只校验队尾方向，避免“向右→向上→向左”被误判成直接掉头。
        queueDirection(next) {
            if (!DIRECTIONS[next] || this.gameOver || this.directionQueue.length >= 3) return false;
            const previous = this.directionQueue.length
                ? this.directionQueue[this.directionQueue.length - 1]
                : this.direction;
            if (next === previous || next === OPPOSITES[previous]) return false;
            this.directionQueue.push(next);
            return true;
        }

        step() {
            if (this.gameOver) return { type: 'none' };
            if (this.directionQueue.length) this.direction = this.directionQueue.shift();

            const head = this.snake[0];
            const vector = DIRECTIONS[this.direction];
            let x = head.x + vector.x;
            let y = head.y + vector.y;
            const outside = x < 0 || x >= this.size || y < 0 || y >= this.size;

            if (outside && !this.wallPass) return this.end('wall');
            if (outside) {
                x = (x + this.size) % this.size;
                y = (y + this.size) % this.size;
            }

            const nextKey = this.key(x, y);
            if (this.obstacles.has(nextKey)) return this.end('obstacle');

            const ateFood = this.food && this.food.x === x && this.food.y === y;
            const tail = this.snake[this.snake.length - 1];
            const tailKey = this.key(tail.x, tail.y);
            // 未进食时尾格会在同一时刻离开，因此允许蛇头进入该格。
            if (this.occupied.has(nextKey) && (ateFood || nextKey !== tailKey)) {
                return this.end('self');
            }

            this.snake.unshift({ x, y });
            this.occupied.add(nextKey);
            if (ateFood) {
                const eaten = this.food;
                this.score += eaten.type === 'bonus' ? 30 : 10;
                if (eaten.type === 'speed') this.speedBoost = 20;
                this.spawnFood();
                this.steps += 1;
                return {
                    type: 'eat',
                    food: eaten,
                    position: { x, y },
                    score: this.score,
                    won: this.gameOver && this.reason === 'win'
                };
            }

            this.snake.pop();
            if (tailKey !== nextKey) this.occupied.delete(tailKey);
            if (this.speedBoost > 0) this.speedBoost -= 1;
            this.steps += 1;
            return { type: 'move' };
        }

        spawnFood() {
            const freeCells = [];
            for (let y = 0; y < this.size; y += 1) {
                for (let x = 0; x < this.size; x += 1) {
                    const key = this.key(x, y);
                    if (!this.occupied.has(key) && !this.obstacles.has(key)) freeCells.push({ x, y });
                }
            }

            this.food = null;
            if (!freeCells.length) {
                this.end('win');
                return;
            }

            const cell = freeCells[Math.floor(this.random() * freeCells.length)];
            const roll = this.random() * 100;
            const type = roll < 10 ? 'bonus' : roll < 18 ? 'speed' : 'normal';
            this.food = { x: cell.x, y: cell.y, type };
        }

        end(reason) {
            this.gameOver = true;
            this.reason = reason;
            this.directionQueue.length = 0;
            return { type: 'gameover', reason };
        }
    }

    return { SnakeGame, DIRECTIONS, DIFFICULTIES, LEVELS, GRID_SIZE };
});
