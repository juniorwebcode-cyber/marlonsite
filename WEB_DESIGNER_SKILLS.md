# WEB_DESIGNER_SKILLS.md — Padrão Internacional WEB DESIGNER AI PRO

Este documento registra a arquitetura visual, os padrões de estúdios internacionais e os componentes interativos implementados para **Marlon Gomes Rodrigues — Corretor de Imóveis** (`@marlongomesrodrigues.corretor` · Indaiatuba/SP).

## 1. Direção de Arte Internacional (Tríade Arquitetônica)
Inspirado na convergência de referências globais de arquitetura e mercado imobiliário de alto padrão:
- **Sotheby's International Realty** (`venturethree` / curadoria editorial): Imóveis tratados como obras únicas, sem poluição transacional; pesquisa subordinada à narrativa visual.
- **Olson Kundig** (arquitetura e materialidade): Grids assimétricos, enquadramentos de paisagem (*sightlines*), proporções generosas de espaço negativo e contraste entre aço escurecido, concreto e madeira.
- **Aman Resorts** (luxo silencioso): Ritmo sensorial calmo, transições suaves (`cubic-bezier(0.19, 1, 0.22, 1)`), micro-zoom lento em fotografias e linguagem consultiva sem jargão agressivo.

## 2. Biblioteca de Componentes Interativos (React Bits · Magic UI · Aceternity UI · Motion)
Implementados em `src/components/ui/MotionPrimitives.tsx`:
- **`SplitLineReveal`** *(React Bits `SplitText` + máscara Awwwards)*: Revelação tipográfica palavra a palavra a partir de máscara `overflow-hidden`.
- **`BlurText`** *(React Bits)*: Desfoque progressivo combinado a elevação sutil na entrada.
- **`MagneticWrapper`** *(React Bits `Magnet`)*: Atração magnética física com `useMotionValue` + `useSpring` ao aproximar o ponteiro de CTAs e botões circulares.
- **`ScrollTextHighlight`** *(Magic UI `TextReveal`)*: Manifesto editorial que ilumina palavra por palavra conforme a rolagem (`useScroll` + `useTransform`).
- **`ArchitecturalMarquee`** *(Magic UI `Marquee`)*: Faixa tipográfica contínua de regiões e especialidades de Indaiatuba, com pausa suave ao passar o cursor.
- **`ImageCurtainReveal`** *(Aceternity / Editorial Sightline)*: Cortina arquitetônica (`clipPath: inset(...)`) sincronizada ao scroll com acomodação de escala (`1.08 → 1.0`).
- **`TiltedShowcaseFrame`** *(React Bits `TiltedCard`)*: Perspectiva 3D contida (`±4°`) e reflexo especular em molduras de destaque.
- **`SpotlightCard`** *(React Bits / Aceternity)*: Iluminação radial controlada pelo ponteiro sobre cartões de curadoria e diferenciais.
- **`StickyReadingProgress`** *(Editorial Monograph)*: Fio superior de progresso de leitura em bronze arquitetônico.
- **`ShimmerButton`** *(Magic UI)*: Botão de ação primária com varredura luminosa.

## 3. Paleta & Materialidade (60-30-10)
- **60% Canvas Neutro Arquitetônico**: Travertino / papel de arquivo `#F5F2EB` e Obsidiana profunda `#11100E`.
- **30% Superfícies Estruturais**: Calcário claro `#FBF9F5`, divisores linho `#E5E0D5` e carvão `#1B1917`.
- **10% Acento Bronze**: Ouro-bronze arquitetônico `#9D7843` / `#B48A4E` (editável pelo painel admin).

## 4. Tipografia (Regra 2+1)
- **Display Editorial**: `Cormorant Garamond` (500 / 600 / itálico editorial, `text-wrap: balance`).
- **Corpo e UI**: `Plus Jakarta Sans` (400 / 500 / 600 / 700, medida 65–75ch).
- **Numéricos e Especificações**: `JetBrains Mono` (`tabular-nums`).

## 5. Regras Inegociáveis
- Zero cápsulas (`pills`) empilhadas em metadados — separadores tipográficos limpos (`·`, `/`).
- Zero dados simulados ou imóveis fictícios.
- Respeito integral a `prefers-reduced-motion` e acessibilidade WCAG AA.
