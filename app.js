function formatNum(n) {
  return n.toLocaleString('en-US');
}

function pctOfMax(distance) {
  return MAX_DISTANCE ? ((distance / MAX_DISTANCE) * 100).toFixed(1) : '0.0';
}

function totalDistance() {
  return CARRIERS.reduce((sum, c) => sum + c.distance, 0);
}

function meanDistance() {
  return totalDistance() / CARRIERS.length;
}

function medianDistance() {
  const sorted = [...CARRIERS].map((c) => c.distance).sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function stdDev() {
  const mean = meanDistance();
  const variance = CARRIERS.reduce((sum, c) => sum + (c.distance - mean) ** 2, 0) / CARRIERS.length;
  return Math.sqrt(variance);
}

function hBarRows(items, { valueKey = 'distance', max, format = formatNum, nullZero = true } = {}) {
  const peak = max ?? Math.max(...items.map((c) => c[valueKey]), 1);
  return items.map((c) => {
    const val = c[valueKey];
    const width = peak ? (val / peak) * 100 : 0;
    const isNull = nullZero && val === 0;
    return `
      <div class="bar-row">
        <span class="bar-label">${c.name}</span>
        <div class="bar-track">
          <div class="bar-fill${isNull ? ' bar-null' : ''}" style="width:${width}%"></div>
        </div>
        <span class="bar-value">${format(val)}</span>
      </div>
    `;
  }).join('');
}

function renderBar(el) {
  el.innerHTML = `<figure class="chart chart-bar">${hBarRows(CARRIERS)}</figure>`;
}

function renderColumns(el) {
  el.innerHTML = `
    <figure class="chart chart-columns">
      <div class="column-grid">
        ${CARRIERS.map((c) => {
          const height = MAX_DISTANCE ? (c.distance / MAX_DISTANCE) * 100 : 0;
          return `
            <div class="column-cell">
              <span class="column-value">${formatNum(c.distance)}</span>
              <div class="column-track">
                <div class="column-fill${c.distance === 0 ? ' column-null' : ''}" style="height:${height}%"></div>
              </div>
              <span class="column-label">${c.name}</span>
            </div>
          `;
        }).join('')}
      </div>
    </figure>
  `;
}

function renderTable(el) {
  el.innerHTML = `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th scope="col">Rank</th>
            <th scope="col">Subject</th>
            <th scope="col" class="num">km</th>
          </tr>
        </thead>
        <tbody>
          ${CARRIERS.map((c) => `
            <tr${c.distance === 0 ? ' class="row-null"' : ''}>
              <td>${c.rank}</td>
              <td>${c.name}</td>
              <td class="num">${formatNum(c.distance)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function renderRanked(el) {
  el.innerHTML = `
    <ol class="ranked-list">
      ${CARRIERS.map((c) => `
        <li>
          <span class="rank-name">${c.rank}. ${c.name}</span>
          <span class="rank-distance">${formatNum(c.distance)} km</span>
        </li>
      `).join('')}
    </ol>
  `;
}

function renderAlpha(el) {
  const sorted = [...CARRIERS].sort((a, b) => a.name.localeCompare(b.name));
  el.innerHTML = `
    <ol class="ranked-list">
      ${sorted.map((c) => `
        <li>
          <span class="rank-name">${c.name}</span>
          <span class="rank-distance">${formatNum(c.distance)} km · rank ${c.rank}</span>
        </li>
      `).join('')}
    </ol>
  `;
}

function renderAscending(el) {
  const sorted = [...CARRIERS].sort((a, b) => a.distance - b.distance);
  el.innerHTML = `<figure class="chart chart-bar">${hBarRows(sorted)}</figure>`;
}

function renderShare(el) {
  const total = totalDistance() || 1;
  const rows = CARRIERS.map((c) => ({
    ...c,
    distance: (c.distance / total) * 100,
    _fmt: (v) => `${v.toFixed(1)}%`,
  }));
  el.innerHTML = `<figure class="chart chart-bar">${hBarRows(rows, { max: 100, format: (v) => `${v.toFixed(1)}%`, nullZero: false })}</figure>`;
}

function renderIndex(el) {
  const rows = CARRIERS.map((c) => ({
    ...c,
    distance: Number(pctOfMax(c.distance)),
    _fmt: pctOfMax,
  }));
  el.innerHTML = `<figure class="chart chart-bar">${hBarRows(rows, { max: 100, format: (v) => v.toFixed(1), nullZero: false })}</figure>`;
}

function renderDelta(el) {
  const maxDelta = CARRIERS[0].distance - CARRIERS[CARRIERS.length - 2].distance || 1;
  const rows = CARRIERS.map((c, i) => ({
    name: c.name,
    distance: i === 0 ? 0 : CARRIERS[i - 1].distance - c.distance,
    _dash: i === 0,
  }));
  el.innerHTML = `
    <figure class="chart chart-bar">
      ${rows.map((c) => {
        const width = maxDelta ? (c.distance / maxDelta) * 100 : 0;
        return `
          <div class="bar-row">
            <span class="bar-label">${c.name}</span>
            <div class="bar-track">
              <div class="bar-fill${c._dash ? ' bar-null' : ''}" style="width:${width}%"></div>
            </div>
            <span class="bar-value">${c._dash ? '—' : formatNum(c.distance)}</span>
          </div>
        `;
      }).join('')}
    </figure>
  `;
}

function renderLeaderGap(el) {
  const rows = CARRIERS.map((c) => ({
    name: c.name,
    distance: MAX_DISTANCE - c.distance,
  }));
  el.innerHTML = `<figure class="chart chart-bar">${hBarRows(rows)}</figure>`;
}

function renderLog(el) {
  const logMax = Math.log10(MAX_DISTANCE || 1);
  el.innerHTML = `
    <figure class="chart chart-bar">
      ${CARRIERS.map((c) => {
        const width = c.distance === 0 ? 0 : (Math.log10(c.distance) / logMax) * 100;
        return `
          <div class="bar-row">
            <span class="bar-label">${c.name}</span>
            <div class="bar-track">
              <div class="bar-fill${c.distance === 0 ? ' bar-null' : ''}" style="width:${width}%"></div>
            </div>
            <span class="bar-value">${c.distance === 0 ? '0' : formatNum(c.distance)}</span>
          </div>
        `;
      }).join('')}
    </figure>
  `;
}

function renderDistribution(el) {
  let cumulative = 0;
  const points = CARRIERS.map((c) => {
    cumulative += c.distance;
    return { ...c, cumulative };
  });
  const maxCum = points[points.length - 1].cumulative || 1;
  const total = maxCum;
  const mean = Math.round(total / CARRIERS.length);

  el.innerHTML = `
    <figure class="chart chart-step">
      <svg viewBox="0 0 640 280" preserveAspectRatio="xMidYMid meet">
        <line x1="48" y1="240" x2="620" y2="240" class="axis"/>
        <line x1="48" y1="20" x2="48" y2="240" class="axis"/>
        ${points.map((p, i) => {
          const x = 48 + ((i + 1) / CARRIERS.length) * 572;
          const prevCum = i === 0 ? 0 : points[i - 1].cumulative;
          const yPrev = 240 - (prevCum / maxCum) * 200;
          const y = 240 - (p.cumulative / maxCum) * 200;
          const xPrev = i === 0 ? 48 : 48 + (i / CARRIERS.length) * 572;
          return `
            <polyline points="${xPrev},${yPrev} ${x},${yPrev} ${x},${y}" class="step-line"/>
            <circle cx="${x}" cy="${y}" r="3" class="step-dot"/>
          `;
        }).join('')}
        ${points.map((p, i) => {
          const x = 48 + ((i + 1) / CARRIERS.length) * 572;
          return `<text x="${x}" y="258" class="axis-label" text-anchor="middle">${p.rank}</text>`;
        }).join('')}
      </svg>
    </figure>
    <dl class="stats-grid">
      <div><dt>total</dt><dd>${formatNum(total)} km</dd></div>
      <div><dt>mean</dt><dd>${formatNum(mean)} km</dd></div>
      <div><dt>max</dt><dd>${formatNum(MAX_DISTANCE)} km</dd></div>
      <div><dt>min</dt><dd>0 km</dd></div>
    </dl>
  `;
}

function renderPareto(el) {
  const total = totalDistance() || 1;
  const pad = { t: 24, r: 48, b: 72, l: 48 };
  const w = 640;
  const h = 300;
  const plotW = w - pad.l - pad.r;
  const plotH = h - pad.t - pad.b;

  let cum = 0;
  const points = CARRIERS.map((c, i) => {
    cum += c.distance;
    const x = pad.l + (i + 0.5) * (plotW / CARRIERS.length);
    const barW = (plotW / CARRIERS.length) * 0.55;
    const barH = MAX_DISTANCE ? (c.distance / MAX_DISTANCE) * plotH : 0;
    const cumPct = (cum / total) * 100;
    const lineY = pad.t + plotH - (cumPct / 100) * plotH;
    return { ...c, x, barW, barH, cumPct, lineY };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.lineY}`).join(' ');
  const eightyY = pad.t + plotH - 0.8 * plotH;

  el.innerHTML = `
    <figure class="chart chart-pareto">
      <svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">
        <line x1="${pad.l}" y1="${pad.t + plotH}" x2="${w - pad.r}" y2="${pad.t + plotH}" class="axis"/>
        <line x1="${pad.l}" y1="${pad.t}" x2="${pad.l}" y2="${pad.t + plotH}" class="axis"/>
        <line x1="${w - pad.r}" y1="${pad.t}" x2="${w - pad.r}" y2="${pad.t + plotH}" class="axis axis-right"/>
        <line x1="${pad.l}" y1="${eightyY}" x2="${w - pad.r}" y2="${eightyY}" class="pareto-eighty"/>
        <text x="${w - pad.r + 6}" y="${eightyY + 3}" class="axis-label axis-label-right">80%</text>
        ${points.map((p) => `
          <rect
            x="${p.x - p.barW / 2}" y="${pad.t + plotH - p.barH}"
            width="${p.barW}" height="${p.barH}"
            class="pareto-bar-svg${p.distance === 0 ? ' pareto-bar-null' : ''}"
          />
          <text x="${p.x}" y="${pad.t + plotH + 14}" class="axis-label" text-anchor="middle">${p.rank}</text>
          <text x="${p.x}" y="${h - 8}" class="pareto-name" text-anchor="middle">${truncate(p.name, 12)}</text>
        `).join('')}
        <path d="${linePath}" class="pareto-line"/>
        ${points.map((p) => `
          <circle cx="${p.x}" cy="${p.lineY}" r="3.5" class="pareto-dot"/>
          <text x="${p.x}" y="${p.lineY - 8}" class="pareto-cum-label" text-anchor="middle">${p.cumPct.toFixed(0)}%</text>
        `).join('')}
        <text x="${pad.l - 8}" y="${pad.t + plotH / 2}" class="axis-title" transform="rotate(-90 ${pad.l - 8} ${pad.t + plotH / 2})">km</text>
        <text x="${w - pad.r + 6}" y="${pad.t + plotH / 2}" class="axis-title axis-label-right" transform="rotate(90 ${w - pad.r + 6} ${pad.t + plotH / 2})">cumulative %</text>
      </svg>
      <ul class="pareto-legend">
        <li><span class="pareto-swatch pareto-swatch-bar"></span>individual km</li>
        <li><span class="pareto-swatch pareto-swatch-line"></span>cumulative share</li>
      </ul>
    </figure>
  `;
}

function renderWaterfall(el) {
  const pad = { t: 28, r: 24, b: 72, l: 48 };
  const w = 640;
  const h = 320;
  const plotW = w - pad.l - pad.r;
  const plotH = h - pad.t - pad.b;
  const colW = plotW / CARRIERS.length;
  const max = MAX_DISTANCE || 1;

  let running = 0;
  const steps = CARRIERS.map((c, i) => {
    const x = pad.l + i * colW + colW * 0.15;
    const barW = colW * 0.7;
    const scale = (v) => pad.t + plotH - (v / max) * plotH;

    if (i === 0) {
      running = c.distance;
      return {
        ...c, x, barW, kind: 'total',
        y: scale(c.distance), height: (c.distance / max) * plotH,
        label: formatNum(c.distance),
      };
    }

    const drop = running - c.distance;
    const segment = {
      ...c, x, barW, kind: 'drop',
      y: scale(running),
      height: (drop / max) * plotH,
      label: `−${formatNum(drop)}`,
      anchorY: scale(c.distance),
    };
    running = c.distance;
    return segment;
  });

  el.innerHTML = `
    <figure class="chart chart-waterfall">
      <svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">
        <line x1="${pad.l}" y1="${pad.t + plotH}" x2="${w - pad.r}" y2="${pad.t + plotH}" class="axis"/>
        <line x1="${pad.l}" y1="${pad.t}" x2="${pad.l}" y2="${pad.t + plotH}" class="axis"/>
        ${[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = pad.t + plotH - t * plotH;
          const val = Math.round(t * max);
          return `
            <line x1="${pad.l}" y1="${y}" x2="${w - pad.r}" y2="${y}" class="axis-grid"/>
            <text x="${pad.l - 6}" y="${y + 3}" class="axis-label" text-anchor="end">${formatNum(val)}</text>
          `;
        }).join('')}
        ${steps.map((s, i) => {
          const next = steps[i + 1];
          const linkY = s.kind === 'total' ? s.y : s.anchorY;
          const connector = next
            ? `<line x1="${s.x + s.barW}" y1="${linkY}" x2="${next.x}" y2="${linkY}" class="wf-connector"/>`
            : '';
          return `
            ${connector}
            <rect x="${s.x}" y="${s.y}" width="${s.barW}" height="${s.height}" class="wf-seg wf-seg-${s.kind}"/>
            <text x="${s.x + s.barW / 2}" y="${s.y - 6}" class="wf-amount" text-anchor="middle">${s.label}</text>
            <text x="${s.x + s.barW / 2}" y="${h - 36}" class="wf-name" text-anchor="middle">${truncate(s.name, 11)}</text>
            <text x="${s.x + s.barW / 2}" y="${h - 18}" class="axis-label" text-anchor="middle">${s.rank}</text>
          `;
        }).join('')}
        <text x="${pad.l - 8}" y="${pad.t + plotH / 2}" class="axis-title" transform="rotate(-90 ${pad.l - 8} ${pad.t + plotH / 2})">km</text>
      </svg>
    </figure>
  `;
}

function truncate(str, len) {
  return str.length > len ? `${str.slice(0, len - 1)}…` : str;
}

function renderMatrix(el) {
  const total = totalDistance() || 1;

  el.innerHTML = `
    <figure class="chart chart-matrix">
      <div class="matrix-layout">
        ${CARRIERS.map((c) => {
          const heat = MAX_DISTANCE ? c.distance / MAX_DISTANCE : 0;
          const share = ((c.distance / total) * 100).toFixed(1);
          const light = heat < 0.35;
          return `
            <div class="matrix-tile${light ? ' matrix-tile-light' : ''}" style="--heat:${heat}; flex:${c.distance || 0.2}">
              <span class="matrix-rank">${c.rank}</span>
              <span class="matrix-name">${c.name}</span>
              <span class="matrix-val">${formatNum(c.distance)}<span class="matrix-unit"> km</span></span>
              <span class="matrix-share">${share}%</span>
            </div>
          `;
        }).join('')}
      </div>
      <div class="matrix-scale">
        <span>0</span>
        <div class="matrix-scale-bar"></div>
        <span>${formatNum(MAX_DISTANCE)}</span>
      </div>
    </figure>
  `;
}

function renderScatter(el) {
  const pad = 40;
  const w = 600;
  const h = 260;
  const maxRank = CARRIERS.length;

  el.innerHTML = `
    <figure class="chart chart-scatter">
      <svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">
        <line x1="${pad}" y1="${h - pad}" x2="${w - 20}" y2="${h - pad}" class="axis"/>
        <line x1="${pad}" y1="${h - pad}" x2="${pad}" y2="20" class="axis"/>
        ${CARRIERS.map((c) => {
          const x = pad + ((c.rank - 1) / (maxRank - 1)) * (w - pad - 30);
          const y = MAX_DISTANCE
            ? (h - pad) - (c.distance / MAX_DISTANCE) * (h - pad - 30)
            : h - pad;
          return `
            <circle cx="${x}" cy="${y}" r="5" class="scatter-dot${c.distance === 0 ? ' scatter-dot-null' : ''}"/>
            <text x="${x}" y="${h - 12}" class="axis-label" text-anchor="middle">${c.rank}</text>
          `;
        }).join('')}
      </svg>
      <ul class="scatter-legend">
        ${CARRIERS.map((c) => `<li><span>${c.rank}</span> ${c.name}</li>`).join('')}
      </ul>
    </figure>
  `;
}

function renderHeatmap(el) {
  el.innerHTML = `
    <figure class="chart chart-heatmap">
      <div class="heat-strip">
        ${CARRIERS.map((c) => {
          const intensity = MAX_DISTANCE ? c.distance / MAX_DISTANCE : 0;
          return `
            <div class="heat-cell" style="--heat:${intensity}">
              <span class="heat-name">${c.name}</span>
              <span class="heat-value">${formatNum(c.distance)}</span>
            </div>
          `;
        }).join('')}
      </div>
    </figure>
  `;
}

function renderTreemap(el) {
  const total = totalDistance() || 1;
  el.innerHTML = `
    <figure class="chart chart-treemap">
      <div class="treemap">
        ${CARRIERS.map((c) => {
          const flex = c.distance || 0.15;
          return `
            <div class="treemap-cell" style="flex:${flex}">
              <span class="treemap-name">${c.name}</span>
              <span class="treemap-val">${formatNum(c.distance)}</span>
            </div>
          `;
        }).join('')}
      </div>
    </figure>
  `;
}

function renderStacked(el) {
  const total = totalDistance() || 1;
  const segments = CARRIERS.map((c, i) => ({
    ...c,
    pct: (c.distance / total) * 100,
    color: STACK_COLORS[i],
  }));
  el.innerHTML = `
    <figure class="chart chart-stacked">
      <div class="stacked-bar">
        ${segments.map((c) => `
          <div class="stacked-seg" style="width:${c.pct}%;background:${c.color}" title="${c.name}: ${c.pct.toFixed(1)}%"></div>
        `).join('')}
      </div>
      <ul class="stacked-legend">
        ${segments.map((c) => `
          <li><span class="stacked-swatch" style="background:${c.color}"></span>${c.name} · ${c.pct.toFixed(1)}%</li>
        `).join('')}
      </ul>
    </figure>
  `;
}

function renderTiers(el) {
  const tiers = [
    { label: 'Tier I', min: 1500 },
    { label: 'Tier II', min: 500 },
    { label: 'Tier III', min: 1 },
    { label: 'Null', min: 0 },
  ];
  el.innerHTML = `
    <figure class="chart chart-tiers">
      ${tiers.map((tier) => {
        const members = CARRIERS.filter((c) => {
          if (tier.min === 0) return c.distance === 0;
          if (tier.min === 1500) return c.distance >= 1500;
          if (tier.min === 500) return c.distance >= 500 && c.distance < 1500;
          return c.distance > 0 && c.distance < 500;
        });
        if (!members.length) return '';
        return `
          <div class="tier-block">
            <h3 class="tier-label">${tier.label}</h3>
            <ul class="tier-list">
              ${members.map((c) => `<li><span>${c.name}</span><span>${formatNum(c.distance)} km</span></li>`).join('')}
            </ul>
          </div>
        `;
      }).join('')}
    </figure>
  `;
}

function renderZScore(el) {
  const mean = meanDistance();
  const sd = stdDev() || 1;
  const rows = CARRIERS.map((c) => ({
    name: c.name,
    distance: (c.distance - mean) / sd,
  }));
  const maxZ = Math.max(...rows.map((r) => Math.abs(r.distance)), 1);
  el.innerHTML = `
    <figure class="chart chart-bar">
      ${rows.map((c) => {
        const width = (Math.abs(c.distance) / maxZ) * 100;
        const neg = c.distance < 0;
        return `
          <div class="bar-row">
            <span class="bar-label">${c.name}</span>
            <div class="bar-track bar-track-bidir">
              <div class="bar-fill${neg ? ' bar-neg' : ''}" style="width:${width}%"></div>
            </div>
            <span class="bar-value">${c.distance.toFixed(2)}σ</span>
          </div>
        `;
      }).join('')}
    </figure>
  `;
}

function renderSpark(el) {
  el.innerHTML = `
    <figure class="chart chart-spark">
      <ul class="spark-list">
        ${CARRIERS.map((c) => {
          const pts = CARRIERS.slice(0, c.rank).map((x) => x.distance);
          const max = MAX_DISTANCE || 1;
          const coords = pts.map((v, i) => {
            const x = (i / (pts.length - 1 || 1)) * 48;
            const y = 16 - (v / max) * 14;
            return `${x},${y}`;
          }).join(' ');
          return `
            <li>
              <span class="spark-name">${c.name}</span>
              <svg class="spark-svg" viewBox="0 0 48 16" preserveAspectRatio="none">
                <polyline points="${coords}" class="spark-line"/>
              </svg>
              <span class="spark-val">${formatNum(c.distance)}</span>
            </li>
          `;
        }).join('')}
      </ul>
    </figure>
  `;
}

function renderBullet(el) {
  el.innerHTML = `
    <figure class="chart chart-bullet">
      ${CARRIERS.map((c) => {
        const pos = MAX_DISTANCE ? (c.distance / MAX_DISTANCE) * 100 : 0;
        return `
          <div class="bullet-row">
            <span class="bullet-label">${c.name}</span>
            <div class="bullet-track">
              <div class="bullet-range"></div>
              <div class="bullet-marker" style="left:${pos}%"></div>
            </div>
            <span class="bullet-value">${formatNum(c.distance)}</span>
          </div>
        `;
      }).join('')}
    </figure>
  `;
}

function renderSlope(el) {
  const pad = 50;
  const w = 620;
  const h = 280;
  const leader = CARRIERS[0];
  el.innerHTML = `
    <figure class="chart chart-scatter">
      <svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">
        <line x1="${pad}" y1="${h - pad}" x2="${w - 20}" y2="${h - pad}" class="axis"/>
        <line x1="${pad}" y1="${h - pad}" x2="${pad}" y2="20" class="axis"/>
        ${CARRIERS.map((c) => {
          const x1 = pad;
          const y1 = (h - pad) - (leader.distance / MAX_DISTANCE) * (h - pad - 30);
          const x2 = pad + ((c.rank - 1) / (CARRIERS.length - 1)) * (w - pad - 30);
          const y2 = MAX_DISTANCE
            ? (h - pad) - (c.distance / MAX_DISTANCE) * (h - pad - 30)
            : h - pad;
          return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="slope-line"/>`;
        }).join('')}
        ${CARRIERS.map((c) => {
          const x = pad + ((c.rank - 1) / (CARRIERS.length - 1)) * (w - pad - 30);
          const y = MAX_DISTANCE
            ? (h - pad) - (c.distance / MAX_DISTANCE) * (h - pad - 30)
            : h - pad;
          return `<circle cx="${x}" cy="${y}" r="4" class="scatter-dot${c.distance === 0 ? ' scatter-dot-null' : ''}"/>`;
        }).join('')}
      </svg>
    </figure>
  `;
}

function renderMirror(el) {
  el.innerHTML = `
    <figure class="chart chart-mirror">
      ${CARRIERS.map((c) => {
        const width = MAX_DISTANCE ? (c.distance / MAX_DISTANCE) * 100 : 0;
        return `
          <div class="mirror-row">
            <span class="mirror-label">${c.name}</span>
            <div class="mirror-axis">
              <div class="mirror-half mirror-half-l">
                <div class="mirror-fill" style="width:${width}%"></div>
              </div>
              <div class="mirror-half mirror-half-r">
                <div class="mirror-fill" style="width:${width}%"></div>
              </div>
            </div>
            <span class="mirror-value">${formatNum(c.distance)}</span>
          </div>
        `;
      }).join('')}
    </figure>
  `;
}

function renderWideTable(el) {
  const total = totalDistance() || 1;
  const mean = meanDistance();
  el.innerHTML = `
    <div class="table-wrap">
      <table class="table-wide">
        <thead>
          <tr>
            <th>Rank</th>
            <th>Subject</th>
            <th class="num">km</th>
            <th class="num">% max</th>
            <th class="num">% total</th>
            <th class="num">Δ rank</th>
            <th class="num">Δ leader</th>
          </tr>
        </thead>
        <tbody>
          ${CARRIERS.map((c, i) => `
            <tr${c.distance === 0 ? ' class="row-null"' : ''}>
              <td>${c.rank}</td>
              <td>${c.name}</td>
              <td class="num">${formatNum(c.distance)}</td>
              <td class="num">${pctOfMax(c.distance)}</td>
              <td class="num">${((c.distance / total) * 100).toFixed(1)}</td>
              <td class="num">${i === 0 ? '—' : formatNum(CARRIERS[i - 1].distance - c.distance)}</td>
              <td class="num">${formatNum(MAX_DISTANCE - c.distance)}</td>
            </tr>
          `).join('')}
        </tbody>
        <tfoot>
          <tr>
            <td colspan="2">mean</td>
            <td class="num">${formatNum(Math.round(mean))}</td>
            <td colspan="4"></td>
          </tr>
        </tfoot>
      </table>
    </div>
  `;
}

const VIEWS = [
  { id: 'bar', label: 'Bars', render: renderBar },
  { id: 'columns', label: 'Columns', render: renderColumns },
  { id: 'table', label: 'Table', render: renderTable },
  { id: 'wide', label: 'Wide', render: renderWideTable },
  { id: 'ranked', label: 'List', render: renderRanked },
  { id: 'alpha', label: 'A–Z', render: renderAlpha },
  { id: 'asc', label: 'Asc', render: renderAscending },
  { id: 'bullet', label: 'Bullet', render: renderBullet },
  { id: 'share', label: 'Share', render: renderShare },
  { id: 'index', label: 'Index', render: renderIndex },
  { id: 'delta', label: 'Delta', render: renderDelta },
  { id: 'gap', label: 'Gap', render: renderLeaderGap },
  { id: 'log', label: 'Log', render: renderLog },
  { id: 'total', label: 'Total', render: renderDistribution },
  { id: 'pareto', label: 'Pareto', render: renderPareto },
  { id: 'waterfall', label: 'Waterfall', render: renderWaterfall },
  { id: 'scatter', label: 'Scatter', render: renderScatter },
  { id: 'slope', label: 'Slope', render: renderSlope },
  { id: 'heatmap', label: 'Heat', render: renderHeatmap },
  { id: 'matrix', label: 'Matrix', render: renderMatrix },
  { id: 'treemap', label: 'Treemap', render: renderTreemap },
  { id: 'stacked', label: 'Stacked', render: renderStacked },
  { id: 'tiers', label: 'Tiers', render: renderTiers },
  { id: 'zscore', label: 'Z-score', render: renderZScore },
  { id: 'spark', label: 'Spark', render: renderSpark },
  { id: 'mirror', label: 'Mirror', render: renderMirror },
];

let activeView = VIEWS[0].id;

function showView(id) {
  activeView = id;
  const view = VIEWS.find((v) => v.id === id);
  const panel = document.getElementById('view-panel');
  panel.innerHTML = '';
  view.render(panel);

  document.querySelectorAll('.tab').forEach((tab) => {
    const on = tab.dataset.view === id;
    tab.classList.toggle('active', on);
    tab.setAttribute('aria-selected', on ? 'true' : 'false');
  });
}

function init() {
  const nav = document.getElementById('view-tabs');
  nav.innerHTML = VIEWS.map((v, i) => `
    <button type="button" class="tab${i === 0 ? ' active' : ''}" data-view="${v.id}" aria-selected="${i === 0}">
      ${v.label}
    </button>
  `).join('');

  nav.addEventListener('click', (e) => {
    const tab = e.target.closest('.tab');
    if (tab) showView(tab.dataset.view);
  });

  showView(activeView);
}

init();
