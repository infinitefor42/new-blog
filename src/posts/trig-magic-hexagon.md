---
title: 高数锦囊 01 · 三角函数魔法六边形：一图记住六种三角函数的核心关系
date: 2026-12-10 18:40:00
comments: true
tags:
  - 高等数学
categories:
  - 数学
series: 高数锦囊
mathjax: true
excerpt: 六种三角函数的定义与相互关系繁多易混，本文用一张「魔法六边形」把它们全部串起来：对角互为倒数、相邻相乘得中间、连续三点成商数、三组勾股恒等式、左右对应余角关系，并附完整推导与配套例题。
---

三角函数一共有六个：$\sin x$、$\cos x$、$\tan x$、$\cot x$、$\sec x$、$\csc x$。它们之间的定义、倒数关系、商数关系、平方关系加起来有十几条公式，死记硬背极易混淆。

「三角函数魔法六边形」是一种经典的图形记忆法：把六个函数按固定顺序排在一个六边形的顶点上，中心放一个 $1$，那么**所有核心恒等式都可以从这张图的几何结构中直接读出来**。本文系统梳理六边形的五条核心性质，给出完整推导，并配例题巩固。

## 一、六边形的排布与六函数定义

### 1.1 顶点排布

六个顶点按如下位置摆放，中心为 $1$：

- **上排**：左上 $\sin x$，右上 $\cos x$
- **中排**：左 $\tan x$，右 $\cot x$
- **下排**：左下 $\sec x$，右下 $\csc x$

记忆口诀：**上弦、中切、下割；左正、右余、中心一**。即上排是"弦"（正弦、余弦），中排是"切"（正切、余切），下排是"割"（正割、余割）；左侧一列全是"正"字辈（正弦、正切、正割），右侧一列全是"余"字辈（余弦、余切、余割），中心是 $1$。

<div align="center">
<svg viewBox="0 0 360 320" width="360" role="img" aria-label="三角函数魔法六边形：上排 sin x 与 cos x，中排 tan x 与 cot x，下排 sec x 与 csc x，中心为 1，三组对角顶点以过中心的直线相连" style="max-width: 100%; height: auto;">
  <!-- 六边形轮廓（估算：中心 (180,160)，外接圆半径 110） -->
  <polygon points="125,64.7 235,64.7 290,160 235,255.3 125,255.3 70,160"
    fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5" />
  <!-- 三条过中心的对角线：sin–csc、cos–sec、tan–cot -->
  <line x1="125" y1="64.7" x2="235" y2="255.3" stroke="currentColor" stroke-opacity="0.35" stroke-width="1" />
  <line x1="235" y1="64.7" x2="125" y2="255.3" stroke="currentColor" stroke-opacity="0.35" stroke-width="1" />
  <line x1="70" y1="160" x2="290" y2="160" stroke="currentColor" stroke-opacity="0.35" stroke-width="1" />
  <!-- 六个顶点 -->
  <g fill="currentColor">
    <circle cx="125" cy="64.7" r="4" />
    <circle cx="235" cy="64.7" r="4" />
    <circle cx="70" cy="160" r="4" />
    <circle cx="290" cy="160" r="4" />
    <circle cx="125" cy="255.3" r="4" />
    <circle cx="235" cy="255.3" r="4" />
  </g>
  <!-- 顶点标签 -->
  <g fill="currentColor" font-family="Georgia, 'Songti SC', serif" font-style="italic" font-size="16">
    <text x="125" y="42" text-anchor="middle">sin x</text>
    <text x="235" y="42" text-anchor="middle">cos x</text>
    <text x="48" y="165" text-anchor="end">tan x</text>
    <text x="312" y="165" text-anchor="start">cot x</text>
    <text x="125" y="284" text-anchor="middle">sec x</text>
    <text x="235" y="284" text-anchor="middle">csc x</text>
  </g>
  <!-- 中心的 1 -->
  <circle cx="180" cy="160" r="17" style="fill: var(--color-brand);" />
  <text x="180" y="166" text-anchor="middle" font-size="17" font-weight="bold" fill="#ffffff">1</text>
</svg>
</div>

**全文读图约定**：灰色细线表示六边形的固定结构，主题色线条、箭头和阴影表示当前正在讲解的关系。后续每节都按“先观察图形，再写公式，最后验证”的顺序展开。

### 1.2 六种三角函数的定义与基本关系

在直角三角形中（锐角 $x$，对边、邻边、斜边）：

| 函数 | 定义（直角三角形中） | 基本关系 |
|------|---------------------|----------|
| $\sin x$ | $\dfrac{\text{对边}}{\text{斜边}}$ | $\sin x \cdot \csc x = 1$ |
| $\cos x$ | $\dfrac{\text{邻边}}{\text{斜边}}$ | $\cos x \cdot \sec x = 1$ |
| $\tan x$ | $\dfrac{\text{对边}}{\text{邻边}}$ | $\tan x = \dfrac{\sin x}{\cos x}$ |
| $\cot x$ | $\dfrac{\text{邻边}}{\text{对边}}$ | $\cot x = \dfrac{\cos x}{\sin x}$ |
| $\sec x$ | $\dfrac{1}{\cos x}$ | $\sec x = \dfrac{1}{\cos x}$ |
| $\csc x$ | $\dfrac{1}{\sin x}$ | $\csc x = \dfrac{1}{\sin x}$ |

## 二、性质一：对角互为倒数

### 2.1 看图：找到三组对角顶点

下图中，三条主题色虚线都穿过中心的 $1$。每条虚线的两个端点构成一组对角顶点：左上对右下、右上对左下、最左对最右。

<div align="center">
<svg viewBox="0 0 360 320" width="360" role="img" aria-label="对角互为倒数示意图：sin x 对 csc x，cos x 对 sec x，tan x 对 cot x" style="max-width: 100%; height: auto;">
  <!-- 六边形轮廓（估算：中心 (180,160)，外接圆半径 110） -->
  <polygon points="125,64.7 235,64.7 290,160 235,255.3 125,255.3 70,160" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5" />
  <!-- 三组对角顶点连线 -->
  <g style="stroke: var(--color-brand);" stroke-width="2.5" stroke-dasharray="6 4">
    <line x1="125" y1="64.7" x2="235" y2="255.3" />
    <line x1="235" y1="64.7" x2="125" y2="255.3" />
    <line x1="70" y1="160" x2="290" y2="160" />
  </g>
  <g fill="currentColor">
    <circle cx="125" cy="64.7" r="4" /><circle cx="235" cy="64.7" r="4" />
    <circle cx="70" cy="160" r="4" /><circle cx="290" cy="160" r="4" />
    <circle cx="125" cy="255.3" r="4" /><circle cx="235" cy="255.3" r="4" />
  </g>
  <g fill="currentColor" font-family="Georgia, 'Songti SC', serif" font-style="italic" font-size="16">
    <text x="125" y="42" text-anchor="middle">sin x</text><text x="235" y="42" text-anchor="middle">cos x</text>
    <text x="48" y="165" text-anchor="end">tan x</text><text x="312" y="165" text-anchor="start">cot x</text>
    <text x="125" y="284" text-anchor="middle">sec x</text><text x="235" y="284" text-anchor="middle">csc x</text>
  </g>
  <circle cx="180" cy="160" r="17" style="fill: var(--color-brand);" />
  <text x="180" y="166" text-anchor="middle" font-size="17" font-weight="bold" fill="#ffffff">1</text>
</svg>
</div>

**读图顺序**：先选一条过中心的虚线，再看它连接的两个函数。例如，$\sin x$ 与 $\csc x$ 位于同一条对角线的两端。

### 2.2 从图中读出公式

**性质陈述**：每一组对角顶点上的两个函数互为倒数，其乘积等于 $1$：

$$\sin x \cdot \csc x = 1, \qquad \cos x \cdot \sec x = 1, \qquad \tan x \cdot \cot x = 1.$$

因此，已知其中一个函数，就可以直接写出另一个函数：

$$\csc x = \frac{1}{\sin x}, \qquad \sec x = \frac{1}{\cos x}, \qquad \cot x = \frac{1}{\tan x}.$$

### 2.3 由定义证明

在相应函数有定义的范围内，由三角函数的定义，

$$\sin x \cdot \csc x = \sin x \cdot \frac{1}{\sin x} = 1.$$

同理，

$$\cos x \cdot \sec x = 1, \qquad \tan x \cdot \cot x = 1. \qquad \blacksquare$$

### 2.4 记忆

**对顶成倒数，乘积等于 $1$。** 看图时只要确认两点是否位于同一条过中心的直线上，不需要额外背诵公式。

## 三、性质二：相邻两顶点相乘

### 3.1 看图：两端相乘得到中间

下面以连续三个顶点 $\tan x,\sin x,\cos x$ 为例。主题色粗线标出了这三个顶点形成的折线：$\sin x$ 位于中间，$\tan x$ 与 $\cos x$ 位于两端。

<div align="center">
<svg viewBox="0 0 360 320" width="360" role="img" aria-label="相邻两顶点相乘示意图：tan x 乘 cos x 等于位于两者之间的 sin x" style="max-width: 100%; height: auto;">
  <!-- 六边形轮廓（估算：中心 (180,160)，外接圆半径 110） -->
  <polygon points="125,64.7 235,64.7 290,160 235,255.3 125,255.3 70,160" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5" />
  <g stroke="currentColor" stroke-opacity="0.25" stroke-width="1">
    <line x1="125" y1="64.7" x2="235" y2="255.3" /><line x1="235" y1="64.7" x2="125" y2="255.3" /><line x1="70" y1="160" x2="290" y2="160" />
  </g>
  <!-- 连续三个顶点 tan–sin–cos 所在的两条边 -->
  <path d="M70 160 L125 64.7 L235 64.7" fill="none" style="stroke: var(--color-brand);" stroke-width="4" stroke-linecap="round" />
  <g fill="currentColor">
    <circle cx="70" cy="160" r="4" /><circle cx="290" cy="160" r="4" />
    <circle cx="125" cy="255.3" r="4" /><circle cx="235" cy="255.3" r="4" />
  </g>
  <circle cx="125" cy="64.7" r="6" style="fill: var(--color-brand);" />
  <circle cx="70" cy="160" r="5" style="fill: var(--color-brand);" /><circle cx="235" cy="64.7" r="5" style="fill: var(--color-brand);" />
  <g fill="currentColor" font-family="Georgia, 'Songti SC', serif" font-style="italic" font-size="16">
    <text x="125" y="42" text-anchor="middle">sin x</text><text x="235" y="42" text-anchor="middle">cos x</text>
    <text x="48" y="165" text-anchor="end">tan x</text><text x="312" y="165" text-anchor="start">cot x</text>
    <text x="125" y="284" text-anchor="middle">sec x</text><text x="235" y="284" text-anchor="middle">csc x</text>
  </g>
  <g font-size="12" font-weight="bold" style="fill: var(--color-brand);">
    <text x="48" y="142">端点 A</text><text x="103" y="83">中间 B</text><text x="242" y="83">端点 C</text>
  </g>
  <circle cx="180" cy="160" r="17" style="fill: var(--color-brand);" />
  <text x="180" y="166" text-anchor="middle" font-size="17" font-weight="bold" fill="#ffffff">1</text>
</svg>
</div>

**读图顺序**：先确定中间的顶点 $B$，再找与它相邻的两个端点 $A,C$。中间函数等于两个端点函数之积，与沿顺时针还是逆时针观察无关。

### 3.2 从图中读出公式

若 $A,B,C$ 是六边形上按顺序排列的三个相邻顶点，则

$$B = A \cdot C.$$

将这条规律应用到六组连续顶点，得到：

$$\sin x = \tan x \cdot \cos x, \qquad \tan x = \sin x \cdot \sec x, \qquad \cot x = \cos x \cdot \csc x,$$

$$\cos x = \sin x \cdot \cot x, \qquad \sec x = \tan x \cdot \csc x, \qquad \csc x = \sec x \cdot \cot x.$$

### 3.3 以第一式为例验证

由 $\tan x=\dfrac{\sin x}{\cos x}$，在 $\cos x\neq 0$ 时有

$$\tan x\cdot\cos x=\frac{\sin x}{\cos x}\cdot\cos x=\sin x.$$

这与图中“$\tan x$ 与 $\cos x$ 相乘得到中间的 $\sin x$”完全一致。其余五式也可以用商数关系和倒数关系作同样验证。

### 3.4 记忆

**两邻相乘得中间。** 读图时不要从中间顶点向外乘，而是把两个端点相乘，结果写回中间顶点。

## 四、性质三：连续三个顶点的商数关系

### 4.1 看图：严格按方向取三个顶点

下面沿顺时针方向依次取 $A=\tan x$、$B=\sin x$、$C=\cos x$。主题色箭头表示取点的先后顺序：$A\to B\to C$。

<div align="center">
<svg viewBox="0 0 360 320" width="360" role="img" aria-label="连续三个顶点的商数关系：顺时针依次取 tan x、sin x、cos x，得到 tan x 等于 sin x 除以 cos x" style="max-width: 100%; height: auto;">
  <defs>
    <marker id="hex-quotient-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto">
      <path d="M1 1 L7 4 L1 7 Z" style="fill: var(--color-brand);" />
    </marker>
  </defs>
  <!-- 六边形轮廓（估算：中心 (180,160)，外接圆半径 110） -->
  <polygon points="125,64.7 235,64.7 290,160 235,255.3 125,255.3 70,160" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5" />
  <g stroke="currentColor" stroke-opacity="0.25" stroke-width="1">
    <line x1="125" y1="64.7" x2="235" y2="255.3" /><line x1="235" y1="64.7" x2="125" y2="255.3" /><line x1="70" y1="160" x2="290" y2="160" />
  </g>
  <!-- A→B→C 的方向箭头 -->
  <path d="M73 146 Q82 105 115 75" fill="none" style="stroke: var(--color-brand);" stroke-width="3" stroke-linecap="round" marker-end="url(#hex-quotient-arrow)" />
  <path d="M141 58 L217 58" fill="none" style="stroke: var(--color-brand);" stroke-width="3" stroke-linecap="round" marker-end="url(#hex-quotient-arrow)" />
  <g fill="currentColor">
    <circle cx="125" cy="64.7" r="4" /><circle cx="235" cy="64.7" r="4" />
    <circle cx="70" cy="160" r="4" /><circle cx="290" cy="160" r="4" />
    <circle cx="125" cy="255.3" r="4" /><circle cx="235" cy="255.3" r="4" />
  </g>
  <g fill="currentColor" font-family="Georgia, 'Songti SC', serif" font-style="italic" font-size="16">
    <text x="125" y="42" text-anchor="middle">sin x</text><text x="235" y="42" text-anchor="middle">cos x</text>
    <text x="48" y="165" text-anchor="end">tan x</text><text x="312" y="165" text-anchor="start">cot x</text>
    <text x="125" y="284" text-anchor="middle">sec x</text><text x="235" y="284" text-anchor="middle">csc x</text>
  </g>
  <g font-size="13" font-weight="bold" style="fill: var(--color-brand);">
    <text x="45" y="140">A</text><text x="105" y="84">B</text><text x="246" y="83">C</text>
  </g>
  <circle cx="180" cy="160" r="17" style="fill: var(--color-brand);" />
  <text x="180" y="166" text-anchor="middle" font-size="17" font-weight="bold" fill="#ffffff">1</text>
</svg>
</div>

**读图顺序**：先确定方向，再把三个顶点依次记为 $A,B,C$，最后按“第一个 = 第二个 ÷ 第三个”写式子。不能先写公式再随意调换三个函数的位置。

### 4.2 从图中读出公式

沿顺时针或逆时针方向取连续三个顶点 $A,B,C$，都有

$$A = \frac{B}{C}.$$

上图对应的就是

$$\tan x = \frac{\sin x}{\cos x}.$$

再按同样的方法取点，可以得到

$$\sin x = \frac{\tan x}{\sec x}, \qquad \cos x = \frac{\sin x}{\tan x}, \qquad \cot x = \frac{\cos x}{\sin x}, \qquad \sec x = \frac{\tan x}{\sin x}.$$

商数关系还有两个常用的等价变形：

$$B = AC, \qquad C = \frac{B}{A}.$$

其中 $B=AC$ 正是上一节的“相邻两顶点相乘”，所以这两条性质实际上是同一规律的两种写法。

### 4.3 以第二式为例验证

由 $\tan x=\dfrac{\sin x}{\cos x}$ 和 $\sec x=\dfrac{1}{\cos x}$，得

$$\frac{\tan x}{\sec x}=\frac{\dfrac{\sin x}{\cos x}}{\dfrac{1}{\cos x}}=\sin x.$$

### 4.4 记忆

**首等于次除以末。** 商数关系比乘积关系多一个“方向”条件；只要按 $A\to B\to C$ 的顺序读图，就不会把分子、分母写反。

## 五、性质四：三组勾股恒等式

### 5.1 看图：找到三个小三角形

六边形与三条对角线相交后，上方、左下、右下各形成一个小三角形。下图用主题色标出这三个区域，并分别编号为①、②、③。

<div align="center">
<svg viewBox="0 0 360 320" width="360" role="img" aria-label="三组勾股恒等式示意图：上方 sin x、cos x、1，左下 tan x、sec x、1，右下 cot x、csc x、1" style="max-width: 100%; height: auto;">
  <!-- 三个重点三角形 -->
  <g style="fill: var(--color-brand);" fill-opacity="0.14" stroke="none">
    <polygon points="125,64.7 235,64.7 180,160" />
    <polygon points="70,160 125,255.3 180,160" />
    <polygon points="290,160 235,255.3 180,160" />
  </g>
  <!-- 六边形与三条对角线（估算坐标） -->
  <polygon points="125,64.7 235,64.7 290,160 235,255.3 125,255.3 70,160" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5" />
  <g stroke="currentColor" stroke-opacity="0.35" stroke-width="1">
    <line x1="125" y1="64.7" x2="235" y2="255.3" /><line x1="235" y1="64.7" x2="125" y2="255.3" /><line x1="70" y1="160" x2="290" y2="160" />
  </g>
  <g fill="currentColor">
    <circle cx="125" cy="64.7" r="4" /><circle cx="235" cy="64.7" r="4" />
    <circle cx="70" cy="160" r="4" /><circle cx="290" cy="160" r="4" />
    <circle cx="125" cy="255.3" r="4" /><circle cx="235" cy="255.3" r="4" />
  </g>
  <g fill="currentColor" font-family="Georgia, 'Songti SC', serif" font-style="italic" font-size="16">
    <text x="125" y="42" text-anchor="middle">sin x</text><text x="235" y="42" text-anchor="middle">cos x</text>
    <text x="48" y="165" text-anchor="end">tan x</text><text x="312" y="165" text-anchor="start">cot x</text>
    <text x="125" y="284" text-anchor="middle">sec x</text><text x="235" y="284" text-anchor="middle">csc x</text>
  </g>
  <circle cx="180" cy="160" r="17" style="fill: var(--color-brand);" />
  <text x="180" y="166" text-anchor="middle" font-size="17" font-weight="bold" fill="#ffffff">1</text>
  <g font-size="14" font-weight="bold" style="fill: var(--color-brand);">
    <text x="180" y="101" text-anchor="middle">①</text><text x="125" y="184" text-anchor="middle">②</text><text x="235" y="184" text-anchor="middle">③</text>
  </g>
</svg>
</div>

**读图方法**：每个小三角形的三个顶点给出三个量；把中心顶点的 $1$ 也看作一条“边长”，就能与对应的直角三角形联系起来。

### 5.2 三个区域对应三组公式

| 图中区域 | 三个顶点 | 勾股恒等式 |
|----------|----------|------------|
| ① 上方 | $\sin x,\cos x,1$ | $\sin^2x+\cos^2x=1$ |
| ② 左下 | $\tan x,\sec x,1$ | $1+\tan^2x=\sec^2x$ |
| ③ 右下 | $\cot x,\csc x,1$ | $1+\cot^2x=\csc^2x$ |

三式合写为

$$\sin^2 x + \cos^2 x = 1, \qquad 1 + \tan^2 x = \sec^2 x, \qquad 1 + \cot^2 x = \csc^2 x.$$

### 5.3 用直角三角形逐条推导

下面三个直角三角形分别对应上图的①、②、③。直角用小方框标出，斜边始终是与直角相对的边。

<div align="center">
<svg viewBox="0 0 720 220" width="720" role="img" aria-label="三个直角三角形：分别推导 sin 平方加 cos 平方等于 1，1 加 tan 平方等于 sec 平方，1 加 cot 平方等于 csc 平方" style="max-width: 100%; height: auto;">
  <g fill="none" stroke="currentColor" stroke-width="1.6">
    <!-- ① 两直角边为 cos x、sin x，斜边为 1 -->
    <polygon points="45,170 185,170 185,50" fill="currentColor" fill-opacity="0.04" />
    <polyline points="171,170 171,156 185,156" stroke-width="1" />
    <!-- ② 两直角边为 1、tan x，斜边为 sec x -->
    <polygon points="285,170 425,170 425,50" fill="currentColor" fill-opacity="0.04" />
    <polyline points="411,170 411,156 425,156" stroke-width="1" />
    <!-- ③ 两直角边为 cot x、1，斜边为 csc x -->
    <polygon points="525,170 665,170 665,50" fill="currentColor" fill-opacity="0.04" />
    <polyline points="651,170 651,156 665,156" stroke-width="1" />
  </g>
  <g fill="currentColor" font-family="Georgia, 'Songti SC', serif" font-style="italic" font-size="15">
    <text x="115" y="28" text-anchor="middle" font-style="normal">① 单位斜边</text>
    <text x="115" y="193" text-anchor="middle">cos x</text><text x="199" y="115">sin x</text><text x="91" y="103">1</text><text x="57" y="161">x</text>
    <text x="355" y="28" text-anchor="middle" font-style="normal">② 正切与正割</text>
    <text x="355" y="193" text-anchor="middle">1</text><text x="439" y="115">tan x</text><text x="325" y="103">sec x</text><text x="297" y="161">x</text>
    <text x="595" y="28" text-anchor="middle" font-style="normal">③ 余切与余割</text>
    <text x="595" y="193" text-anchor="middle">cot x</text><text x="679" y="115">1</text><text x="562" y="103">csc x</text><text x="537" y="161">x</text>
  </g>
</svg>
</div>

1. **图①**：两直角边为 $\cos x,\sin x$，斜边为 $1$。由勾股定理得 $(\cos x)^2+(\sin x)^2=1^2$，即 $\sin^2x+\cos^2x=1$。
2. **图②**：两直角边为 $1,\tan x$，斜边为 $\sec x$。由勾股定理得 $1^2+(\tan x)^2=(\sec x)^2$，即 $1+\tan^2x=\sec^2x$。
3. **图③**：两直角边为 $\cot x,1$，斜边为 $\csc x$。由勾股定理得 $(\cot x)^2+1^2=(\csc x)^2$，即 $1+\cot^2x=\csc^2x$。

后两式也可以分别由第一式两边同除以 $\cos^2x$、$\sin^2x$ 得到，这说明三组公式彼此等价，并非三套互不相干的知识。

### 5.4 记忆

- 每个区域都遵循“**两个直角边的平方和 = 斜边的平方**”，先找斜边，就不容易写错等号两侧；
- 口诀：**上弦同余** $\sin^2x+\cos^2x=1$；**中切同割** $1+\tan^2x=\sec^2x$；**下余同割** $1+\cot^2x=\csc^2x$。

## 六、性质五：左右对应函数的余角关系

### 6.1 看图：同一横排，左正右余

下图中，三组主题色双向箭头分别连接同一横排的左右顶点：$\sin x\leftrightarrow\cos x$、$\tan x\leftrightarrow\cot x$、$\sec x\leftrightarrow\csc x$。

<div align="center">
<svg viewBox="0 0 360 320" width="360" role="img" aria-label="余角关系示意图：sin x 与 cos x 对应，tan x 与 cot x 对应，sec x 与 csc x 对应" style="max-width: 100%; height: auto;">
  <defs>
    <marker id="hex-cofunction-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto">
      <path d="M1 1 L7 4 L1 7 Z" style="fill: var(--color-brand);" />
    </marker>
  </defs>
  <!-- 六边形与六条半径（估算坐标） -->
  <polygon points="125,64.7 235,64.7 290,160 235,255.3 125,255.3 70,160" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5" />
  <g stroke="currentColor" stroke-opacity="0.22" stroke-width="1">
    <line x1="125" y1="64.7" x2="180" y2="160" /><line x1="235" y1="64.7" x2="180" y2="160" />
    <line x1="70" y1="160" x2="180" y2="160" /><line x1="290" y1="160" x2="180" y2="160" />
    <line x1="125" y1="255.3" x2="180" y2="160" /><line x1="235" y1="255.3" x2="180" y2="160" />
  </g>
  <!-- 三组左右对应关系 -->
  <g fill="none" style="stroke: var(--color-brand);" stroke-width="2.5" stroke-linecap="round">
    <line x1="137" y1="58" x2="223" y2="58" marker-start="url(#hex-cofunction-arrow)" marker-end="url(#hex-cofunction-arrow)" />
    <line x1="82" y1="148" x2="278" y2="148" marker-start="url(#hex-cofunction-arrow)" marker-end="url(#hex-cofunction-arrow)" />
    <line x1="137" y1="248" x2="223" y2="248" marker-start="url(#hex-cofunction-arrow)" marker-end="url(#hex-cofunction-arrow)" />
  </g>
  <g fill="currentColor">
    <circle cx="125" cy="64.7" r="4" /><circle cx="235" cy="64.7" r="4" />
    <circle cx="70" cy="160" r="4" /><circle cx="290" cy="160" r="4" />
    <circle cx="125" cy="255.3" r="4" /><circle cx="235" cy="255.3" r="4" />
  </g>
  <g fill="currentColor" font-family="Georgia, 'Songti SC', serif" font-style="italic" font-size="16">
    <text x="125" y="42" text-anchor="middle">sin x</text><text x="235" y="42" text-anchor="middle">cos x</text>
    <text x="48" y="165" text-anchor="end">tan x</text><text x="312" y="165" text-anchor="start">cot x</text>
    <text x="125" y="284" text-anchor="middle">sec x</text><text x="235" y="284" text-anchor="middle">csc x</text>
  </g>
  <circle cx="180" cy="160" r="17" style="fill: var(--color-brand);" />
  <text x="180" y="166" text-anchor="middle" font-size="17" font-weight="bold" fill="#ffffff">1</text>
  <g font-size="12" style="fill: var(--color-brand);">
    <text x="89" y="307" text-anchor="middle">左正</text><text x="271" y="307" text-anchor="middle">右余</text>
  </g>
</svg>
</div>

**读图方法**：先找左侧的“正”函数，再看它同一横排右侧的“余”函数。把左侧函数中的角 $x$ 换成余角 $\dfrac{\pi}{2}-x$，就得到右侧对应的函数值。

### 6.2 从图中读出公式

三组左右对应关系分别为

$$\sin x = \cos\left(\frac{\pi}{2} - x\right), \qquad \tan x = \cot\left(\frac{\pi}{2} - x\right), \qquad \sec x = \csc\left(\frac{\pi}{2} - x\right).$$

也可以反过来写：

$$\cos x = \sin\left(\frac{\pi}{2} - x\right), \qquad \cot x = \tan\left(\frac{\pi}{2} - x\right), \qquad \csc x = \sec\left(\frac{\pi}{2} - x\right).$$

这些等式都在相应函数有定义的范围内成立。

### 6.3 为什么“正”与“余”可以互换

在单位直角三角形中，斜边为 $1$。若左下锐角为 $x$，则右上锐角为 $\dfrac{\pi}{2}-x$。对左下角而言，竖直边是对边、水平边是邻边；但对右上角而言，两者的“对边、邻边”身份恰好互换。

<div align="center">
<svg viewBox="0 0 340 240" width="340" role="img" aria-label="单位直角三角形：斜边为 1，两个锐角为 x 和 π/2 减 x，两直角边为 sin x 与 cos x" style="max-width: 100%; height: auto;">
  <!-- 单位直角三角形（估算坐标） -->
  <polygon points="55,185 255,185 255,45" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-width="1.8" />
  <polyline points="239,185 239,169 255,169" fill="none" stroke="currentColor" stroke-width="1.2" />
  <g fill="currentColor" font-family="Georgia, 'Songti SC', serif" font-style="italic" font-size="16">
    <text x="155" y="211" text-anchor="middle">cos x</text>
    <text x="271" y="120">sin x</text>
    <text x="127" y="103">1</text>
    <text x="75" y="174">x</text>
    <text x="165" y="67">π/2 − x</text>
  </g>
</svg>
</div>

因此，角 $x$ 的“对边 ÷ 斜边”恰好等于角 $\dfrac{\pi}{2}-x$ 的“邻边 ÷ 斜边”，即

$$\sin x=\cos\left(\frac{\pi}{2}-x\right).$$

同理，对边与邻边互换还可以得到

$$\cos x=\sin\left(\frac{\pi}{2}-x\right),\qquad \tan x=\cot\left(\frac{\pi}{2}-x\right),\qquad \sec x=\csc\left(\frac{\pi}{2}-x\right).$$

### 6.4 记忆

- **左正、右余**：左侧为正弦型，右侧为余弦型；
- **角度互换**：$x$ 与 $\dfrac{\pi}{2}-x$ 是一对余角；
- **本质原因**：同一个直角三角形中，观察的锐角改变后，对边与邻边的身份互换。

## 七、配套例题

### 例 1（基础：倒数关系与商数关系）

已知 $\tan x = 2$，且 $x$ 为锐角，求 $\cot x$、$\sin x$、$\cos x$ 的值。

**解**：由对角互为倒数，

$$\cot x = \frac{1}{\tan x} = \frac{1}{2}.$$

由商数关系 $\tan x = \dfrac{\sin x}{\cos x}$ 与勾股恒等式 $\sin^2 x + \cos^2 x = 1$，设 $\sin x = 2\cos x$，代入得

$$4\cos^2 x + \cos^2 x = 1 \implies \cos^2 x = \frac{1}{5}.$$

因 $x$ 为锐角，取正根：

$$\cos x = \frac{\sqrt{5}}{5}, \qquad \sin x = \frac{2\sqrt{5}}{5}.$$

### 例 2（基础：勾股恒等式求值）

已知 $\sin x + \cos x = \dfrac{1}{2}$，求 $\sin x \cos x$ 的值。

**解**：将已知等式两边平方：

$$(\sin x + \cos x)^2 = \sin^2 x + 2\sin x\cos x + \cos^2 x = \frac{1}{4}.$$

由勾股恒等式 $\sin^2 x + \cos^2 x = 1$，得

$$1 + 2\sin x\cos x = \frac{1}{4} \implies \sin x \cos x = -\frac{3}{8}.$$

### 例 3（中档：化简与恒等变形）

化简：$(\sec x - \tan x)(\sec x + \tan x)$。

**解**：利用平方差公式展开：

$$(\sec x - \tan x)(\sec x + \tan x) = \sec^2 x - \tan^2 x.$$

由勾股恒等式 $1 + \tan^2 x = \sec^2 x$，得 $\sec^2 x - \tan^2 x = 1$，故

$$(\sec x - \tan x)(\sec x + \tan x) = 1.$$

**点评**：本题同时说明 $\sec x - \tan x$ 与 $\sec x + \tan x$ 互为倒数，是求极限、积分中常用的变形技巧。

### 例 4（中档：恒等式证明）

求证：$\tan x + \cot x = \sec x \cdot \csc x$。

**证明**：由商数关系将左边化为弦：

$$\tan x + \cot x = \frac{\sin x}{\cos x} + \frac{\cos x}{\sin x} = \frac{\sin^2 x + \cos^2 x}{\sin x \cos x}.$$

由勾股恒等式 $\sin^2 x + \cos^2 x = 1$，得

$$\tan x + \cot x = \frac{1}{\sin x \cos x} = \frac{1}{\cos x} \cdot \frac{1}{\sin x} = \sec x \cdot \csc x. \qquad \blacksquare$$

**点评**："切化弦"是证明三角恒等式的通法；最后一步正是对角互为倒数关系的直接应用。

### 例 5（综合：余角关系与勾股恒等式）

已知 $\sin 20° = a$，试用 $a$ 表示：（1）$\cos 70°$；（2）$\tan 20° \cdot \tan 70°$；（3）$\cos 20°$。

**解**：

（1）由余角关系，$70° = 90° - 20°$，故

$$\cos 70° = \cos\left(\frac{\pi}{2} - 20°\right) = \sin 20° = a.$$

（2）由余角关系 $\tan 70° = \cot 20°$，再由对角互为倒数 $\tan x \cdot \cot x = 1$：

$$\tan 20° \cdot \tan 70° = \tan 20° \cdot \cot 20° = 1.$$

（3）由勾股恒等式 $\sin^2 x + \cos^2 x = 1$，且 $20°$ 为锐角：

$$\cos 20° = \sqrt{1 - \sin^2 20°} = \sqrt{1 - a^2}.$$

## 八、总结

三角函数魔法六边形用一张图统一了六函数的全部核心关系：

| 性质 | 口诀 | 核心内容 |
|------|------|----------|
| 对角互为倒数 | 对顶成倒数，乘积等于 $1$ | $\sin\csc = \cos\sec = \tan\cot = 1$ |
| 相邻两顶点相乘 | 两邻相乘得中间 | $\sin = \tan\cos$ 等六式 |
| 连续三点商数关系 | 首等于次除以末 | $\tan = \dfrac{\sin}{\cos}$ 等六式 |
| 三组勾股恒等式 | 上弦同余、中切同割、下余同割 | $\sin^2+\cos^2=1$，$1+\tan^2=\sec^2$，$1+\cot^2=\csc^2$ |
| 左右余角关系 | 左正、右余 | $\sin x = \cos\left(\dfrac{\pi}{2}-x\right)$ 等三式 |

所有公式均在相应函数有定义的范围内成立。掌握六边形之后，遇到任何三角恒等式变形，先在图中定位相关顶点的位置关系，再选择对应的性质，即可快速写出推导路径，无需逐条死记。
