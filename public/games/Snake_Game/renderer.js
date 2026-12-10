(function (root) {
    'use strict';

    const SKINS = {
        classic: { name: '经典绿', head: ['#65a30d', '#3f6212'], hue: 105, saturation: [58, 76], lightness: [42, 58] },
        rainbow: { name: '彩虹', head: ['#fb7185', '#e11d48'], hue: null, saturation: [80, 90], lightness: [50, 65] },
        neon: { name: '霓虹', head: ['#22d3ee', '#2563eb'], hue: 180, saturation: [90, 100], lightness: [50, 70] },
        fire: { name: '火焰', head: ['#fb923c', '#dc2626'], hue: null, saturation: [90, 100], lightness: [45, 60] },
        ice: { name: '冰霜', head: ['#bae6fd', '#3b82f6'], hue: 205, saturation: [60, 80], lightness: [60, 80] },
        gold: { name: '黄金', head: ['#fde047', '#ca8a04'], hue: 45, saturation: [80, 100], lightness: [45, 60], unlock: 'score_500' },
        purple: { name: '紫色', head: ['#c084fc', '#7e22ce'], hue: 280, saturation: [60, 80], lightness: [45, 62] },
        pink: { name: '樱花', head: ['#f9a8d4', '#db2777'], hue: 330, saturation: [80, 100], lightness: [60, 75] },
        ocean: { name: '海洋', head: ['#2dd4bf', '#0f766e'], hue: 180, saturation: [70, 90], lightness: [40, 60], unlock: 'score_300' },
        cyber: { name: '赛博', head: ['#f0abfc', '#7c3aed'], hue: null, saturation: [90, 100], lightness: [50, 70], unlock: 'level_all' }
    };

    const BACKGROUNDS = {
        dark: { name: '深色', bg: '#151713', grid: 'rgba(255,255,255,.045)', border: '#34382f' },
        light: { name: '浅色', bg: '#f3f0e8', grid: 'rgba(25,19,15,.06)', border: '#c9c2b4' },
        starry: { name: '星空', bg: '#111329', grid: 'rgba(129,140,248,.07)', border: '#4c1d95' },
        grid: { name: '网格', bg: '#121713', grid: 'rgba(101,163,13,.14)', border: '#4d7c0f' },
        ocean: { name: '海洋', bg: '#0b2030', grid: 'rgba(56,189,248,.07)', border: '#0369a1' },
        sunset: { name: '日落', bg: '#291714', grid: 'rgba(251,146,60,.07)', border: '#9a3412' },
        forest: { name: '森林', bg: '#102217', grid: 'rgba(74,222,128,.06)', border: '#166534' },
        'neon-bg': { name: '霓虹', bg: '#171127', grid: 'rgba(232,121,249,.09)', border: '#a21caf' }
    };

    const FOOD_TYPES = {
        classic: { normal: ['', '#ef4444'], bonus: ['+30', '#eab308'], speed: ['⚡', '#0ea5e9'] },
        fruit: { normal: ['🍎', '#ef4444'], bonus: ['🍊', '#f97316'], speed: ['🍋', '#eab308'] },
        food: { normal: ['🍔', '#d2691e'], bonus: ['🍕', '#f97316'], speed: ['🍦', '#0ea5e9'] },
        animal: { normal: ['🐱', '#f97316'], bonus: ['🐶', '#eab308'], speed: ['🐰', '#0ea5e9'] },
        gem: { normal: ['💎', '#06b6d4'], bonus: ['👑', '#eab308'], speed: ['⚡', '#0ea5e9'] },
        emoji: { normal: ['😊', '#eab308'], bonus: ['🎉', '#ec4899'], speed: ['🚀', '#0ea5e9'] }
    };

    function roundedRect(ctx, x, y, width, height, radius) {
        const r = Math.min(radius, width / 2, height / 2);
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + width, y, x + width, y + height, r);
        ctx.arcTo(x + width, y + height, x, y + height, r);
        ctx.arcTo(x, y + height, x, y, r);
        ctx.arcTo(x, y, x + width, y, r);
        ctx.closePath();
    }

    class Renderer {
        constructor(canvas) {
            this.canvas = canvas;
            this.ctx = canvas.getContext('2d', { alpha: false });
            this.staticLayer = document.createElement('canvas');
            this.size = 0;
            this.dpr = 1;
            this.cell = 1;
            this.dirty = true;
            this.signature = '';
            this.lastTime = 0;
            this.particles = [];
            this.stars = Array.from({ length: 55 }, () => ({
                x: Math.random(), y: Math.random(), radius: 0.5 + Math.random() * 1.4, alpha: 0.3 + Math.random() * 0.7
            }));
            this.bubbles = Array.from({ length: 20 }, () => ({
                x: Math.random(), y: Math.random(), radius: 1 + Math.random() * 3, alpha: 0.08 + Math.random() * 0.18
            }));
            this.onResize = () => {};
            this.resizeObserver = typeof ResizeObserver !== 'undefined'
                ? new ResizeObserver(() => this.resize())
                : null;
            if (this.resizeObserver) this.resizeObserver.observe(canvas.parentElement);
            root.addEventListener('resize', () => this.resize(), { passive: true });
            this.resize();
        }

        get hasParticles() {
            return this.particles.length > 0;
        }

        invalidate() {
            this.dirty = true;
        }

        resize() {
            const rect = this.canvas.parentElement.getBoundingClientRect();
            const size = Math.max(1, Math.round(rect.width));
            const dpr = Math.min(root.devicePixelRatio || 1, 2);
            if (size === this.size && dpr === this.dpr) return;
            this.size = size;
            this.dpr = dpr;
            this.cell = size / 20;
            this.canvas.width = Math.round(size * dpr);
            this.canvas.height = Math.round(size * dpr);
            this.staticLayer.width = this.canvas.width;
            this.staticLayer.height = this.canvas.height;
            this.signature = '';
            this.dirty = true;
            this.onResize();
        }

        buildStatic(view) {
            const ctx = this.staticLayer.getContext('2d', { alpha: false });
            const theme = BACKGROUNDS[view.background] || BACKGROUNDS.dark;
            ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
            ctx.fillStyle = theme.bg;
            ctx.fillRect(0, 0, this.size, this.size);

            if (view.background === 'starry') {
                for (const star of this.stars) {
                    ctx.fillStyle = `rgba(255,255,255,${star.alpha})`;
                    ctx.beginPath();
                    ctx.arc(star.x * this.size, star.y * this.size, star.radius, 0, Math.PI * 2);
                    ctx.fill();
                }
            } else if (view.background === 'ocean') {
                for (const bubble of this.bubbles) {
                    ctx.strokeStyle = `rgba(125,211,252,${bubble.alpha})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.arc(bubble.x * this.size, bubble.y * this.size, bubble.radius, 0, Math.PI * 2);
                    ctx.stroke();
                }
            } else if (view.background === 'sunset') {
                const glow = ctx.createRadialGradient(this.size * 0.5, this.size * 0.9, 0, this.size * 0.5, this.size * 0.9, this.size * 0.65);
                glow.addColorStop(0, 'rgba(249,115,22,.22)');
                glow.addColorStop(1, 'rgba(249,115,22,0)');
                ctx.fillStyle = glow;
                ctx.fillRect(0, 0, this.size, this.size);
            } else if (view.background === 'forest') {
                const glow = ctx.createRadialGradient(this.size * 0.2, this.size * 0.15, 0, this.size * 0.2, this.size * 0.15, this.size * 0.7);
                glow.addColorStop(0, 'rgba(74,222,128,.1)');
                glow.addColorStop(1, 'rgba(74,222,128,0)');
                ctx.fillStyle = glow;
                ctx.fillRect(0, 0, this.size, this.size);
            }

            ctx.strokeStyle = view.mode === 'endless' ? 'rgba(129,140,248,.14)' : theme.grid;
            ctx.lineWidth = 1;
            ctx.beginPath();
            for (let i = 0; i <= 20; i += 1) {
                const position = Math.round(i * this.cell) + 0.5;
                ctx.moveTo(position, 0);
                ctx.lineTo(position, this.size);
                ctx.moveTo(0, position);
                ctx.lineTo(this.size, position);
            }
            ctx.stroke();

            for (const [x, y] of view.obstacles || []) {
                const px = x * this.cell;
                const py = y * this.cell;
                roundedRect(ctx, px + 1.5, py + 1.5, this.cell - 3, this.cell - 3, this.cell * 0.16);
                ctx.fillStyle = '#57534e';
                ctx.fill();
                ctx.strokeStyle = 'rgba(255,255,255,.2)';
                ctx.stroke();
                ctx.fillStyle = 'rgba(255,255,255,.12)';
                ctx.fillRect(px + 3, py + 3, Math.max(0, this.cell - 6), 2);
            }
        }

        burst(x, y, color, count = 16) {
            const available = Math.max(0, 180 - this.particles.length);
            for (let i = 0; i < Math.min(count, available); i += 1) {
                const angle = Math.random() * Math.PI * 2;
                const speed = 1.5 + Math.random() * 4;
                this.particles.push({
                    x: x + 0.5, y: y + 0.5,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    life: 0.45 + Math.random() * 0.45,
                    maxLife: 0.9,
                    size: 1.5 + Math.random() * 3,
                    color
                });
            }
            this.dirty = true;
        }

        clearParticles() {
            this.particles.length = 0;
            this.dirty = true;
        }

        updateParticles(delta) {
            for (let i = this.particles.length - 1; i >= 0; i -= 1) {
                const particle = this.particles[i];
                particle.x += particle.vx * delta;
                particle.y += particle.vy * delta;
                particle.vx *= Math.pow(0.12, delta);
                particle.vy *= Math.pow(0.12, delta);
                particle.life -= delta;
                if (particle.life <= 0) this.particles.splice(i, 1);
            }
        }

        drawFood(game, view, time) {
            if (!game.food) return;
            const style = (FOOD_TYPES[view.foodStyle] || FOOD_TYPES.classic)[game.food.type];
            const pulse = view.animate ? 1 + Math.sin(time * 5) * 0.07 : 1;
            const centerX = (game.food.x + 0.5) * this.cell;
            const centerY = (game.food.y + 0.5) * this.cell;
            const radius = this.cell * 0.34 * pulse;
            const ctx = this.ctx;

            const glow = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius * 1.8);
            glow.addColorStop(0, `${style[1]}55`);
            glow.addColorStop(1, `${style[1]}00`);
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(centerX, centerY, radius * 1.8, 0, Math.PI * 2);
            ctx.fill();

            if (style[0] && style[0] !== '+30' && style[0] !== '⚡') {
                ctx.font = `${this.cell * 0.72}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(style[0], centerX, centerY + this.cell * 0.03);
                return;
            }

            const fill = ctx.createRadialGradient(centerX - radius * 0.3, centerY - radius * 0.35, 0, centerX, centerY, radius);
            fill.addColorStop(0, '#ffffff');
            fill.addColorStop(0.18, style[1]);
            fill.addColorStop(1, style[1]);
            ctx.fillStyle = fill;
            ctx.beginPath();
            ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
            ctx.fill();
            if (style[0]) {
                ctx.fillStyle = game.food.type === 'bonus' ? '#713f12' : '#ffffff';
                ctx.font = `700 ${this.cell * (game.food.type === 'bonus' ? 0.3 : 0.5)}px system-ui`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(style[0], centerX, centerY);
            }
        }

        segmentColor(skinName, index, length, time) {
            const skin = SKINS[skinName] || SKINS.classic;
            const ratio = length <= 1 ? 0 : index / length;
            let hue = skin.hue;
            if (skinName === 'rainbow') hue = (time * 55 + index * 28) % 360;
            if (skinName === 'cyber') hue = (time * 85 + index * 18) % 360;
            if (skinName === 'fire') hue = 32 - ratio * 30;
            const saturation = skin.saturation[0] + (skin.saturation[1] - skin.saturation[0]) * ratio;
            const lightness = skin.lightness[0] + (skin.lightness[1] - skin.lightness[0]) * ratio;
            return `hsl(${hue} ${saturation}% ${lightness}%)`;
        }

        drawSnake(game, view, time) {
            const ctx = this.ctx;
            const skin = SKINS[view.skin] || SKINS.classic;
            const length = game.snake.length;
            for (let index = length - 1; index >= 0; index -= 1) {
                const part = game.snake[index];
                const x = part.x * this.cell;
                const y = part.y * this.cell;
                const padding = Math.max(1, this.cell * 0.07);
                if (index === 0) {
                    const gradient = ctx.createLinearGradient(x, y, x + this.cell, y + this.cell);
                    gradient.addColorStop(0, skin.head[0]);
                    gradient.addColorStop(1, skin.head[1]);
                    ctx.fillStyle = gradient;
                } else {
                    ctx.fillStyle = this.segmentColor(view.skin, index, length, time);
                }
                roundedRect(ctx, x + padding, y + padding, this.cell - padding * 2, this.cell - padding * 2, this.cell * (index === 0 ? 0.3 : 0.22));
                ctx.fill();
            }

            const head = game.snake[0];
            if (!head) return;
            const vectors = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] };
            const [dx, dy] = vectors[game.direction];
            const centerX = (head.x + 0.5) * this.cell;
            const centerY = (head.y + 0.5) * this.cell;
            const px = -dy;
            const py = dx;
            for (const side of [-1, 1]) {
                const eyeX = centerX + (dx * 0.17 + px * side * 0.2) * this.cell;
                const eyeY = centerY + (dy * 0.17 + py * side * 0.2) * this.cell;
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(eyeX, eyeY, this.cell * 0.12, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#19130f';
                ctx.beginPath();
                ctx.arc(eyeX + dx * this.cell * 0.035, eyeY + dy * this.cell * 0.035, this.cell * 0.065, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        drawParticles() {
            const ctx = this.ctx;
            for (const particle of this.particles) {
                ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
                ctx.fillStyle = particle.color;
                ctx.beginPath();
                ctx.arc(particle.x * this.cell, particle.y * this.cell, particle.size, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;
        }

        render(game, view, now) {
            const delta = this.lastTime ? Math.min((now - this.lastTime) / 1000, 0.05) : 0;
            this.lastTime = now;
            this.updateParticles(delta);
            const signature = [view.background, view.mode, view.levelKey, this.size, this.dpr].join('|');
            if (signature !== this.signature) {
                this.signature = signature;
                this.buildStatic(view);
                this.dirty = true;
            }
            if (!this.dirty && !view.animate && !this.hasParticles) return;

            const ctx = this.ctx;
            ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
            ctx.drawImage(this.staticLayer, 0, 0, this.size, this.size);
            this.drawFood(game, view, now / 1000);
            this.drawSnake(game, view, now / 1000);
            this.drawParticles();
            this.dirty = false;
        }
    }

    root.SnakeRenderer = { Renderer, SKINS, BACKGROUNDS, FOOD_TYPES };
})(typeof globalThis !== 'undefined' ? globalThis : this);
