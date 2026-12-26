/* ==========================================================================
   True Interactive Visual Mind-Map Engine (Mobile + Desktop)
   - Collision-free 2D RTL branching tree layout (NEVER collapses to a list)
   - 1-finger touch pan + 2-finger pinch zoom + mouse drag + wheel zoom
   - Auto fitToView on open / expand / collapse / fullscreen / resize
   - Fullscreen modal + Client-side pure SVG-to-PNG gallery export
   ========================================================================== */
(function (global) {
  function isTrapTag(tag) {
    return tag === 'فخ' || tag === 'فخ نفي' || tag === 'فخ تبديل';
  }

  function formatTagLabel(tag) {
    if (!tag) return '';
    if (isTrapTag(tag)) return '⚠ ' + tag;
    return tag;
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Deterministic Arabic text wrapping helper for zero-clipping pure SVG export & sizing
  function wrapArabicText(text, maxCharsPerLine) {
    const words = String(text).trim().split(/\s+/);
    const lines = [];
    let current = '';
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      if (!current) {
        current = w;
      } else if (current.length + 1 + w.length <= maxCharsPerLine) {
        current += ' ' + w;
      } else {
        lines.push(current);
        current = w;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  /**
   * Computes exact collision-free RTL coordinates for the visible mind-map tree:
   * - Level 0 (Root) sits on the RIGHT
   * - Level 1 (Main Branches) sits in the MIDDLE column
   * - Level 2 (Expanded Leaves) sits in the LEFT column
   */
  function computeLayout(map, expandedNodes) {
    const PAD = 36;
    const COL_GAP = 64;
    const LEAF_GAP = 10;
    const BRANCH_GAP = 18;

    const ROOT_W = 210;
    const ROOT_H = 60;
    const BRANCH_W = 236;
    const BRANCH_H = 48;
    const LEAF_W = 310;

    const rootOpen = Boolean(expandedNodes[map.root.nodeId]);
    const branches = rootOpen && map.root.children ? map.root.children : [];

    // Measure whether any branch is open (to decide if Leaf column exists)
    let hasAnyLeaves = false;
    const branchLayouts = branches.map(function (branch) {
      const isOpen = Boolean(expandedNodes[branch.nodeId]);
      const leaves = isOpen && branch.children ? branch.children : [];
      if (leaves.length > 0) hasAnyLeaves = true;

      const leafLayouts = leaves.map(function (leaf) {
        const lines = wrapArabicText(leaf.title, leaf.tag ? 32 : 40);
        const h = Math.max(40, lines.length * 20 + 18);
        return { node: leaf, lines: lines, w: LEAF_W, h: h, x: 0, y: 0 };
      });

      const leavesTotalH =
        leafLayouts.length > 0
          ? leafLayouts.reduce(function (s, l) {
              return s + l.h;
            }, 0) +
            (leafLayouts.length - 1) * LEAF_GAP
          : 0;

      const rowH = Math.max(BRANCH_H, leavesTotalH);
      return {
        node: branch,
        isOpen: isOpen,
        childCount: branch.children ? branch.children.length : 0,
        leaves: leafLayouts,
        leavesTotalH: leavesTotalH,
        rowH: rowH,
        w: BRANCH_W,
        h: BRANCH_H,
        x: 0,
        y: 0,
      };
    });

    // Determine X columns (RTL: leaves at left -> branches middle -> root right)
    const leafColX = PAD;
    const branchColX = hasAnyLeaves ? leafColX + LEAF_W + COL_GAP : PAD;
    const rootColX =
      branchLayouts.length > 0 ? branchColX + BRANCH_W + COL_GAP : PAD;

    const totalBranchesH =
      branchLayouts.length > 0
        ? branchLayouts.reduce(function (s, b) {
            return s + b.rowH;
          }, 0) +
          (branchLayouts.length - 1) * BRANCH_GAP
        : ROOT_H;

    const contentH = Math.max(ROOT_H, totalBranchesH);
    const totalW = rootColX + ROOT_W + PAD;
    const totalH = contentH + PAD * 2;

    // Position Root centered vertically
    const rootBox = {
      node: map.root,
      lines: wrapArabicText(map.root.title, 20),
      x: rootColX,
      y: PAD + (contentH - ROOT_H) / 2,
      w: ROOT_W,
      h: ROOT_H,
    };

    // Position Branches & Leaves vertically
    let cursorY = PAD + (contentH - totalBranchesH) / 2;
    const edges = [];

    for (let i = 0; i < branchLayouts.length; i++) {
      const b = branchLayouts[i];
      b.x = branchColX;
      b.y = cursorY + (b.rowH - b.h) / 2;

      // Edge from Root (left-center) -> Branch (right-center)
      edges.push({
        x1: rootBox.x,
        y1: rootBox.y + rootBox.h / 2,
        x2: b.x + b.w,
        y2: b.y + b.h / 2,
        active: b.isOpen,
      });

      if (b.leaves.length > 0) {
        let leafY = cursorY + (b.rowH - b.leavesTotalH) / 2;
        for (let j = 0; j < b.leaves.length; j++) {
          const lf = b.leaves[j];
          lf.x = leafColX;
          lf.y = leafY;
          leafY += lf.h + LEAF_GAP;

          // Edge from Branch (left-center) -> Leaf (right-center)
          edges.push({
            x1: b.x,
            y1: b.y + b.h / 2,
            x2: lf.x + lf.w,
            y2: lf.y + lf.h / 2,
            active: true,
          });
        }
      }

      cursorY += b.rowH + BRANCH_GAP;
    }

    return {
      width: totalW,
      height: totalH,
      root: rootBox,
      branches: branchLayouts,
      edges: edges,
    };
  }

  function makeBezierD(e) {
    const midX = (e.x1 + e.x2) / 2;
    return (
      'M ' +
      e.x1 +
      ' ' +
      e.y1 +
      ' C ' +
      midX +
      ' ' +
      e.y1 +
      ', ' +
      midX +
      ' ' +
      e.y2 +
      ', ' +
      e.x2 +
      ' ' +
      e.y2
    );
  }

  /**
   * Builds a 100% pure self-contained SVG string (no foreignObject) for reliable
   * 2x high-DPI PNG export on iOS Safari, Android Chrome, and Desktop.
   */
  function buildExportSvg(map, layout, isDark) {
    const bg = isDark ? '#06101C' : '#FFFFFF';
    const surface = isDark ? '#0D1B2D' : '#F4FAFF';
    const cardBg = isDark ? '#0D1B2D' : '#FFFFFF';
    const border = isDark ? '#1D3E5E' : '#D6EEFF';
    const borderStrong = isDark ? '#38BDF8' : '#0EA5E9';
    const text = isDark ? '#F0F7FF' : '#0C1B2A';
    const muted = isDark ? '#8AA6C1' : '#4A657D';
    const accentText = isDark ? '#041322' : '#FFFFFF';
    const accentGradStart = isDark ? '#7DD3FC' : '#38BDF8';
    const accentGradEnd = isDark ? '#38BDF8' : '#0EA5E9';
    const edgeColor = isDark ? 'rgba(56,189,248,0.48)' : 'rgba(14,165,233,0.48)';
    const trapBg = isDark ? '#2B1420' : '#FFF1F2';
    const trapBorder = isDark ? '#FB7185' : '#FECDD3';
    const trapBadgeBg = isDark ? '#FB7185' : '#E11D48';
    const tagBg = isDark ? '#142F49' : '#E0F2FE';
    const tagFg = isDark ? '#7DD3FC' : '#0369A1';

    const headerH = 54;
    const W = Math.ceil(layout.width);
    const H = Math.ceil(layout.height + headerH);
    const font = "'IBM Plex Sans Arabic', -apple-system, BlinkMacSystemFont, 'Segoe UI', Tahoma, Arial, sans-serif";

    const parts = [
      '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '">',
      '<defs>',
      '<linearGradient id="skyGrad" x1="0%" y1="0%" x2="100%" y2="100%">',
      '<stop offset="0%" stop-color="' + accentGradStart + '"/>',
      '<stop offset="100%" stop-color="' + accentGradEnd + '"/>',
      '</linearGradient>',
      '</defs>',
      '<rect width="' + W + '" height="' + H + '" fill="' + bg + '"/>',
      // Subtle top title bar
      '<text x="' + (W - 28) + '" y="32" text-anchor="end" direction="rtl" font-family="' + font + '" font-size="16" font-weight="700" fill="' + text + '">' + esc(map.title) + ' — اللغة العربية ومهاراتها</text>',
      '<text x="28" y="32" text-anchor="start" direction="rtl" font-family="' + font + '" font-size="12" font-weight="500" fill="' + muted + '">' + esc(map.subtitle) + '</text>',
      '<line x1="24" y1="46" x2="' + (W - 24) + '" y2="46" stroke="' + border + '" stroke-width="1"/>',
      '<g transform="translate(0,' + headerH + ')">',
    ];

    // Edges
    for (let i = 0; i < layout.edges.length; i++) {
      parts.push(
        '<path d="' +
          makeBezierD(layout.edges[i]) +
          '" fill="none" stroke="' +
          edgeColor +
          '" stroke-width="2" stroke-linecap="round"/>'
      );
    }

    // Root Node
    const r = layout.root;
    parts.push(
      '<rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" rx="13" fill="url(#skyGrad)"/>'
    );
    const rStartY = r.y + r.h / 2 - ((r.lines.length - 1) * 19) / 2 + 5;
    for (let li = 0; li < r.lines.length; li++) {
      parts.push(
        '<text x="' + (r.x + r.w / 2) + '" y="' + (rStartY + li * 19) + '" text-anchor="middle" direction="rtl" font-family="' + font + '" font-size="14" font-weight="700" fill="' + accentText + '">' + esc(r.lines[li]) + '</text>'
      );
    }

    // Branches + Leaves
    for (let i = 0; i < layout.branches.length; i++) {
      const b = layout.branches[i];
      parts.push(
        '<rect x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" rx="11" fill="' + (b.isOpen ? surface : cardBg) + '" stroke="' + (b.isOpen ? borderStrong : border) + '" stroke-width="1.5"/>'
      );
      parts.push(
        '<text x="' + (b.x + b.w - 14) + '" y="' + (b.y + b.h / 2 + 5) + '" text-anchor="end" direction="rtl" font-family="' + font + '" font-size="13" font-weight="700" fill="' + text + '">' + esc(b.node.title) + '</text>'
      );
      if (b.node.tag) {
        parts.push(
          '<rect x="' + (b.x + 10) + '" y="' + (b.y + b.h / 2 - 10) + '" width="48" height="20" rx="6" fill="' + tagBg + '"/>' +
            '<text x="' + (b.x + 34) + '" y="' + (b.y + b.h / 2 + 4) + '" text-anchor="middle" direction="rtl" font-family="' + font + '" font-size="10" font-weight="700" fill="' + tagFg + '">' + esc(b.node.tag) + '</text>'
        );
      }

      for (let j = 0; j < b.leaves.length; j++) {
        const lf = b.leaves[j];
        const trap = isTrapTag(lf.node.tag);
        parts.push(
          '<rect x="' +
            lf.x +
            '" y="' +
            lf.y +
            '" width="' +
            lf.w +
            '" height="' +
            lf.h +
            '" rx="10" fill="' +
            (trap ? trapBg : cardBg) +
            '" stroke="' +
            (trap ? trapBorder : border) +
            '" stroke-width="1.25"' +
            (trap ? ' stroke-dasharray="5 3"' : '') +
            '/>'
        );

        const lStartY = lf.y + lf.h / 2 - ((lf.lines.length - 1) * 18) / 2 + 4;
        for (let li = 0; li < lf.lines.length; li++) {
          parts.push(
            '<text x="' + (lf.x + lf.w - 12) + '" y="' + (lStartY + li * 18) + '" text-anchor="end" direction="rtl" font-family="' + font + '" font-size="12" font-weight="500" fill="' + text + '">' + esc(lf.lines[li]) + '</text>'
          );
        }

        if (lf.node.tag) {
          const badgeText = formatTagLabel(lf.node.tag);
          const badgeW = Math.max(44, badgeText.length * 7 + 14);
          parts.push(
            '<rect x="' + (lf.x + 8) + '" y="' + (lf.y + lf.h / 2 - 10) + '" width="' + badgeW + '" height="20" rx="6" fill="' + (trap ? trapBadgeBg : tagBg) + '"/>' +
              '<text x="' + (lf.x + 8 + badgeW / 2) + '" y="' + (lf.y + lf.h / 2 + 4) + '" text-anchor="middle" direction="rtl" font-family="' + font + '" font-size="10" font-weight="700" fill="' + (trap ? '#FFFFFF' : tagFg) + '">' + esc(badgeText) + '</text>'
          );
        }
      }
    }

    parts.push('</g></svg>');
    return { svgString: parts.join(''), width: W, height: H };
  }

  function exportMindMapToPng(map, expandedNodes, isDark, onDone) {
    const layout = computeLayout(map, expandedNodes);
    const built = buildExportSvg(map, layout, isDark);
    const svgBlob = new Blob([built.svgString], {
      type: 'image/svg+xml;charset=utf-8',
    });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();

    img.onload = function () {
      try {
        const scale = 2;
        const canvas = document.createElement('canvas');
        canvas.width = built.width * scale;
        canvas.height = built.height * scale;
        const ctx = canvas.getContext('2d');
        ctx.scale(scale, scale);
        ctx.drawImage(img, 0, 0);
        URL.revokeObjectURL(url);

        const pngUrl = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = pngUrl;
        link.download = map.id + '.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        if (onDone) onDone(true);
      } catch {
        URL.revokeObjectURL(url);
        if (onDone) onDone(false);
      }
    };

    img.onerror = function () {
      URL.revokeObjectURL(url);
      if (onDone) onDone(false);
    };

    img.src = url;
  }

  /**
   * Interactive Mind-Map Viewport Controller:
   * Manages rendering, pan, pinch-zoom, wheel zoom, fitToView, and click vs drag.
   */
  function createController(options) {
    const viewportEl = options.viewportEl;
    const worldEl = options.worldEl;
    const onToggleNode = options.onToggleNode;

    let currentLayout = null;
    let tx = 0;
    let ty = 0;
    let scale = 1;
    const MIN_SCALE = 0.28;
    const MAX_SCALE = 2.4;

    // Active pointers for 1-finger pan and 2-finger pinch-zoom
    const pointers = new Map();
    let dragOrigin = null;
    let pinchOrigin = null;
    let movedDistance = 0;
    let hasCapturedPointer = false;
    let suppressClickUntil = 0;

    function applyTransform() {
      worldEl.style.transform =
        'translate3d(' +
        tx.toFixed(2) +
        'px, ' +
        ty.toFixed(2) +
        'px, 0) scale(' +
        scale.toFixed(4) +
        ')';
    }

    function fitToView() {
      if (!currentLayout || !viewportEl) return;
      const vw = viewportEl.clientWidth;
      const vh = viewportEl.clientHeight;
      if (vw <= 0 || vh <= 0) return;

      // Reserve bottom space for floating control pill (~58px) and top hint (~28px)
      const padX = vw < 500 ? 14 : 26;
      const padTop = 34;
      const padBottom = 68;
      const availW = Math.max(120, vw - padX * 2);
      const availH = Math.max(120, vh - padTop - padBottom);

      const scaleX = availW / currentLayout.width;
      const scaleY = availH / currentLayout.height;
      scale = Math.max(MIN_SCALE, Math.min(1.08, Math.min(scaleX, scaleY)));

      const scaledW = currentLayout.width * scale;
      const scaledH = currentLayout.height * scale;

      tx = (vw - scaledW) / 2;
      ty = padTop + (availH - scaledH) / 2;
      applyTransform();
    }

    function zoomAt(factor, clientX, clientY) {
      const rect = viewportEl.getBoundingClientRect();
      const cx = clientX !== undefined ? clientX - rect.left : rect.width / 2;
      const cy = clientY !== undefined ? clientY - rect.top : rect.height / 2;

      const nextScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale * factor));
      const ratio = nextScale / scale;
      tx = cx - (cx - tx) * ratio;
      ty = cy - (cy - ty) * ratio;
      scale = nextScale;
      applyTransform();
    }

    function renderTree(map, expandedNodes, shouldFit) {
      currentLayout = computeLayout(map, expandedNodes);
      worldEl.style.width = currentLayout.width + 'px';
      worldEl.style.height = currentLayout.height + 'px';

      // Build SVG curved Bezier edges
      const edgesHtml =
        '<svg class="mm-edges-svg" width="' +
        currentLayout.width +
        '" height="' +
        currentLayout.height +
        '" viewBox="0 0 ' +
        currentLayout.width +
        ' ' +
        currentLayout.height +
        '">' +
        currentLayout.edges
          .map(function (e) {
            return (
              '<path d="' +
              makeBezierD(e) +
              '" fill="none" stroke="' +
              (e.active ? 'var(--mm-edge-active)' : 'var(--mm-edge)') +
              '" stroke-width="2" stroke-linecap="round"/>'
            );
          })
          .join('') +
        '</svg>';

      // Build positioned HTML nodes
      const r = currentLayout.root;
      const rootHtml =
        '<button type="button" class="mm-node mm-node-root" data-mm-toggle="' +
        r.node.nodeId +
        '" style="left:' +
        r.x +
        'px;top:' +
        r.y +
        'px;width:' +
        r.w +
        'px;height:' +
        r.h +
        'px">' +
        '<span>' +
        esc(r.node.title) +
        '</span>' +
        (r.node.tag
          ? '<span class="mm-chip-tag">' + esc(r.node.tag) + '</span>'
          : '') +
        '</button>';

      const nodesParts = [rootHtml];

      for (let i = 0; i < currentLayout.branches.length; i++) {
        const b = currentLayout.branches[i];
        nodesParts.push(
          '<button type="button" class="mm-node mm-node-branch' +
            (b.isOpen ? ' is-open' : '') +
            '" data-mm-toggle="' +
            b.node.nodeId +
            '" style="left:' +
            b.x +
            'px;top:' +
            b.y +
            'px;width:' +
            b.w +
            'px;height:' +
            b.h +
            'px">' +
            '<span style="display:flex;align-items:center;gap:8px;min-width:0">' +
            '<span class="mm-branch-icon">' +
            (b.isOpen ? '−' : '+') +
            '</span>' +
            '<span>' +
            esc(b.node.title) +
            '</span></span>' +
            '<span style="display:flex;align-items:center;gap:4px;flex-shrink:0">' +
            (b.node.tag
              ? '<span class="mm-chip-tag">' + esc(b.node.tag) + '</span>'
              : '') +
            (!b.isOpen && b.childCount > 0
              ? '<span class="muted tabular" style="font-size:11px">(' +
                b.childCount +
                ')</span>'
              : '') +
            '</span></button>'
        );

        for (let j = 0; j < b.leaves.length; j++) {
          const lf = b.leaves[j];
          const trap = isTrapTag(lf.node.tag);
          nodesParts.push(
            '<div class="mm-node mm-node-leaf' +
              (trap ? ' is-trap' : '') +
              '" style="left:' +
              lf.x +
              'px;top:' +
              lf.y +
              'px;width:' +
              lf.w +
              'px;height:' +
              lf.h +
              'px">' +
              '<span>' +
              esc(lf.node.title) +
              '</span>' +
              (lf.node.tag
                ? '<span class="mm-chip-tag">' +
                  esc(formatTagLabel(lf.node.tag)) +
                  '</span>'
                : '') +
              '</div>'
          );
        }
      }

      worldEl.innerHTML = edgesHtml + nodesParts.join('');

      if (shouldFit) {
        fitToView();
      } else {
        applyTransform();
      }
    }

    // Pointer Events (unified mouse + 1-finger touch pan + 2-finger pinch zoom)
    function onPointerDown(e) {
      // Ignore clicks on floating control buttons
      if (e.target.closest('.mm-controls')) return;
      if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') {
        return;
      }

      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointers.size === 1) {
        movedDistance = 0;
        hasCapturedPointer = false;
        dragOrigin = { x: e.clientX, y: e.clientY, tx: tx, ty: ty };
        pinchOrigin = null;
      } else if (pointers.size === 2) {
        if (!hasCapturedPointer) {
          try {
            viewportEl.setPointerCapture(e.pointerId);
            hasCapturedPointer = true;
          } catch {}
        }
        const pts = Array.from(pointers.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        const midX = (pts[0].x + pts[1].x) / 2;
        const midY = (pts[0].y + pts[1].y) / 2;
        pinchOrigin = {
          dist: Math.max(10, dist),
          midX: midX,
          midY: midY,
          scale: scale,
          tx: tx,
          ty: ty,
        };
        dragOrigin = null;
      }
    }

    function onPointerMove(e) {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointers.size === 1 && dragOrigin) {
        const dx = e.clientX - dragOrigin.x;
        const dy = e.clientY - dragOrigin.y;
        movedDistance = Math.max(movedDistance, Math.hypot(dx, dy));
        if (movedDistance > 5) {
          if (!hasCapturedPointer) {
            try {
              viewportEl.setPointerCapture(e.pointerId);
              hasCapturedPointer = true;
            } catch {}
          }
          viewportEl.classList.add('is-dragging');
          tx = dragOrigin.tx + dx;
          ty = dragOrigin.ty + dy;
          applyTransform();
        }
      } else if (pointers.size === 2 && pinchOrigin) {
        const pts = Array.from(pointers.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        const midX = (pts[0].x + pts[1].x) / 2;
        const midY = (pts[0].y + pts[1].y) / 2;
        const rect = viewportEl.getBoundingClientRect();

        const nextScale = Math.max(
          MIN_SCALE,
          Math.min(MAX_SCALE, pinchOrigin.scale * (dist / pinchOrigin.dist))
        );
        const ratio = nextScale / pinchOrigin.scale;

        const origLocalX = pinchOrigin.midX - rect.left;
        const origLocalY = pinchOrigin.midY - rect.top;
        const curLocalX = midX - rect.left;
        const curLocalY = midY - rect.top;

        tx = curLocalX - (origLocalX - pinchOrigin.tx) * ratio;
        ty = curLocalY - (origLocalY - pinchOrigin.ty) * ratio;
        scale = nextScale;
        movedDistance = 20;
        applyTransform();
      }
    }

    function onPointerUp(e) {
      if (!pointers.has(e.pointerId)) return;
      const didDrag = movedDistance >= 6;
      pointers.delete(e.pointerId);

      if (didDrag) {
        suppressClickUntil = Date.now() + 260;
      }

      if (pointers.size === 0) {
        dragOrigin = null;
        pinchOrigin = null;
        hasCapturedPointer = false;
        viewportEl.classList.remove('is-dragging');
      } else if (pointers.size === 1) {
        const remaining = Array.from(pointers.values())[0];
        dragOrigin = { x: remaining.x, y: remaining.y, tx: tx, ty: ty };
        pinchOrigin = null;
      }
    }

    // Native click handler supports mouse click, touch tap, and keyboard Enter/Space
    function onWorldClick(e) {
      if (Date.now() < suppressClickUntil) return;
      const nodeBtn = e.target.closest('[data-mm-toggle]');
      if (nodeBtn && onToggleNode) {
        onToggleNode(nodeBtn.getAttribute('data-mm-toggle'));
      }
    }

    function onWheel(e) {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.12 : 0.89;
      zoomAt(factor, e.clientX, e.clientY);
    }

    viewportEl.addEventListener('pointerdown', onPointerDown);
    viewportEl.addEventListener('pointermove', onPointerMove);
    viewportEl.addEventListener('pointerup', onPointerUp);
    viewportEl.addEventListener('pointercancel', onPointerUp);
    viewportEl.addEventListener('wheel', onWheel, { passive: false });
    worldEl.addEventListener('click', onWorldClick);

    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(function () {
        fitToView();
      });
      ro.observe(viewportEl);
    }

    function destroy() {
      viewportEl.removeEventListener('pointerdown', onPointerDown);
      viewportEl.removeEventListener('pointermove', onPointerMove);
      viewportEl.removeEventListener('pointerup', onPointerUp);
      viewportEl.removeEventListener('pointercancel', onPointerUp);
      viewportEl.removeEventListener('wheel', onWheel);
      worldEl.removeEventListener('click', onWorldClick);
      if (ro) ro.disconnect();
    }

    return {
      renderTree: renderTree,
      fitToView: fitToView,
      zoomIn: function () {
        zoomAt(1.22);
      },
      zoomOut: function () {
        zoomAt(0.82);
      },
      destroy: destroy,
    };
  }

  global.APP_MINDMAP = {
    createController: createController,
    exportMindMapToPng: exportMindMapToPng,
  };
})(window);
