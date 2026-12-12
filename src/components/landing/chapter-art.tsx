/**
 * 首页「三个无限」的三幅插图：内联 SVG，纯装饰。
 *
 * 统一绘画语言：发丝线 + 虚线辅助 + 一个强调点。
 * 强调点使用赤陶强调色 --accent（随明暗自动变色；五色切换作用于 --brand 体系，与此独立），
 * 不能用 Tailwind 的 fill-accent——@theme inline 会把颜色内联成字面量，暗色模式失效。
 * 描边用 currentColor，颜色由外层容器控制，因此不需要任何额外的主题适配代码。
 * 尺寸完全交给 viewBox，一个文件适配所有屏幕。
 */

interface ArtProps {
  className?: string;
}

const viewBox = "0 0 160 110";

/** 无限探索 · 斐波那契黄金螺旋：一层层缩小的正方形收紧成一个点，再向外无限展开 */
export function ExploreArt({ className = "" }: ArtProps) {
  return (
    <svg
      viewBox={viewBox}
      aria-hidden="true"
      focusable="false"
      className={`h-auto w-full ${className}`}
    >
      <g
        transform="translate(18 17) scale(1.4)"
        fill="none"
        stroke="currentColor"
        strokeWidth={0.45}
      >
        <rect x="0" y="0" width="89" height="55" strokeOpacity="0.34" />
        <rect x="55" y="0" width="34" height="34" strokeOpacity="0.24" />
        <rect x="68" y="34" width="21" height="21" strokeOpacity="0.24" />
        <rect x="55" y="42" width="13" height="13" strokeOpacity="0.24" />
        <rect x="55" y="34" width="8" height="8" strokeOpacity="0.24" />
        {/*
          黄金螺旋的每段弧，圆心都在「最靠近极点（收束中心）的那个角」上，
          因此七段弧全是同一个旋转方向（sweep 全为 1）。
          若某段取反，弧线会在接缝处掉头形成折角，中心就会打结。
        */}
        <path
          d="M0 55 A55 55 0 0 1 55 0 A34 34 0 0 1 89 34 A21 21 0 0 1 68 55 A13 13 0 0 1 55 42 A8 8 0 0 1 63 34 A5 5 0 0 1 68 39 A3 3 0 0 1 65 42 A2 2 0 0 1 63 40"
          strokeWidth={0.65}
          strokeOpacity="0.8"
          strokeLinecap="round"
        />
        {/* 红点 = 螺旋的极点：向内收束的终点，也是向外展开的起点 */}
        <circle cx="64.3" cy="40.5" r="2.2" style={{ fill: "var(--accent)" }} stroke="none" />
      </g>
    </svg>
  );
}

/** 无限创造 · 点线面体：一个点被虚线牵引着长出线段、正方形，最后一个立方体 */
export function CreateArt({ className = "" }: ArtProps) {
  return (
    <svg
      viewBox={viewBox}
      aria-hidden="true"
      focusable="false"
      className={`h-auto w-full ${className}`}
    >
      <g fill="none" stroke="currentColor" strokeWidth={0.9} strokeOpacity="0.8">
        <circle cx="20" cy="58" r="2.6" style={{ fill: "var(--accent)" }} stroke="none" />
        <path d="M27 58 H35" strokeWidth={0.7} strokeOpacity="0.38" strokeDasharray="3 3" />
        <path d="M38 58 H56" strokeLinecap="round" />
        <path d="M59 58 H67" strokeWidth={0.7} strokeOpacity="0.38" strokeDasharray="3 3" />
        <rect x="69" y="38" width="40" height="40" />
        <path d="M112 58 H118" strokeWidth={0.7} strokeOpacity="0.38" strokeDasharray="3 3" />
        <rect x="120" y="42" width="28" height="28" />
        <path d="M120 42 L128 34 L156 34 L148 42 Z" />
        <path d="M148 42 L156 34 L156 62 L148 70 Z" />
        <circle cx="156" cy="34" r="2.4" style={{ fill: "var(--accent)" }} stroke="none" />
      </g>
    </svg>
  );
}

/** 无限可能 · 分叉：一条路走到分叉点散成四条，没有哪条被加粗 */
export function PossibleArt({ className = "" }: ArtProps) {
  return (
    <svg
      viewBox={viewBox}
      aria-hidden="true"
      focusable="false"
      className={`h-auto w-full ${className}`}
    >
      <g fill="none" stroke="currentColor" strokeWidth={0.8} strokeOpacity="0.55">
        <path
          d="M10 58 C26 58 40 56 56 52"
          strokeWidth={0.9}
          strokeOpacity="0.8"
          strokeLinecap="round"
        />
        <circle cx="56" cy="52" r="11" strokeWidth={0.65} strokeDasharray="2 5" strokeOpacity="0.22" />
        <path d="M56 52 C82 40 108 32 148 23" strokeLinecap="round" />
        <path d="M56 52 C88 48 116 44 150 39" strokeLinecap="round" />
        <path d="M56 52 C88 58 116 64 148 70" strokeLinecap="round" />
        <path d="M56 52 C82 66 104 80 128 91" strokeLinecap="round" />
        <circle cx="56" cy="52" r="2.6" style={{ fill: "var(--accent)" }} stroke="none" />
      </g>
    </svg>
  );
}
