const PHI = (1 + Math.sqrt(5)) / 2;
const LAMBDA_F = 1.602e5;
const MU_G = 1;
const G_EFF = 6.674e-2;
const TAU_K = Math.E ** 2;
const SIGMA_G = 1 / PHI;
const TENSOR_SCALE = 8e-10;
const HORIZON_DIV = 180;

function gospelSurfaceIntegral(n) {
  if (n <= 0) return 0;
  return (n * Math.log(n + Math.E)) / SIGMA_G;
}

function schwarzschildRadius(n) {
  if (n <= 0) return 0;
  return Math.sqrt(n) * PHI;
}

function hyperbolicFlameTerm(n) {
  if (n <= 0) return 0;
  return Math.sinh(Math.sqrt(Math.PI * n));
}

function kappaRelaxation(n) {
  if (n <= 0) return 0;
  return 1 - Math.exp(-n / TAU_K);
}

function couplingRatio() {
  return (LAMBDA_F * MU_G) / (4 * Math.PI * G_EFF);
}

function rawTensor(n) {
  const psi = gospelSurfaceIntegral(n);
  const sinhTerm = hyperbolicFlameTerm(n);
  const relax = kappaRelaxation(n);
  const coupling = couplingRatio();
  const rs = schwarzschildRadius(n);
  const power = Math.pow(n, PHI);
  return coupling * power * sinhTerm * relax * psi * rs * TENSOR_SCALE;
}

function collapseToFDI(theta) {
  return MAX_DISTANCE * (1 - Math.exp(-theta / HORIZON_DIV));
}

function calculateFDI(n) {
  if (n <= 0) return { km: 0, steps: [] };

  const psi = gospelSurfaceIntegral(n);
  const sinhTerm = hyperbolicFlameTerm(n);
  const relax = kappaRelaxation(n);
  const coupling = couplingRatio();
  const rs = schwarzschildRadius(n);
  const power = Math.pow(n, PHI);
  const theta = rawTensor(n);
  const km = Math.round(collapseToFDI(theta));

  return {
    km,
    steps: [
      { symbol: 'n', label: 'gospel engagements', value: n },
      { symbol: '∬ψ(g)dA', label: 'surface integral on Σ', value: psi },
      { symbol: 'sinh(√πn)', label: 'hyperbolic flame bifurcation', value: sinhTerm },
      { symbol: '1−e^{−n/τκ}', label: 'κ-relaxation toward equilibrium', value: relax },
      { symbol: 'ΛFμg/4πGeff', label: 'renormalized coupling ratio', value: coupling },
      { symbol: 'n^φ', label: 'golden-ratio power law', value: power },
      { symbol: 'Rs(n)', label: 'flame Schwarzschild radius', value: rs },
      { symbol: 'Θ(n)', label: 'raw flame tensor magnitude', value: theta },
      { symbol: '𝒟F', label: 'horizon-normalized distance', value: km },
    ],
  };
}

function formatNum(n) {
  return n.toLocaleString('en-US', { maximumFractionDigits: 4 });
}

function formatSci(n) {
  if (n === 0) return '0';
  if (Math.abs(n) >= 10000 || (Math.abs(n) < 0.01 && n !== 0)) return n.toExponential(4);
  return formatNum(n);
}

function compareToRegistry(km) {
  if (km === 0) {
    return 'Null reference — equivalent to baseline decoupled subject (rank 7).';
  }
  const sorted = [...CARRIERS].sort((a, b) => b.distance - a.distance);
  for (let i = 0; i < sorted.length; i++) {
    if (km >= sorted[i].distance) {
      if (i === 0) return `Exceeds registry maximum — would rank #1 above ${sorted[0].name}.`;
      const above = sorted[i - 1];
      const below = sorted[i];
      return `Interpolates between rank ${below.rank} (${below.name}, ${formatNum(below.distance)} km) and rank ${above.rank} (${above.name}, ${formatNum(above.distance)} km).`;
    }
  }
  const last = sorted[sorted.length - 1];
  return `Below rank ${last.rank - 1} — above ${last.name} (${last.distance} km).`;
}

function renderSteps(steps) {
  const el = document.getElementById('calc-steps');
  if (!steps.length) {
    el.innerHTML = '';
    return;
  }
  el.innerHTML = `
    <h3 class="steps-heading">Intermediate terms</h3>
    <table class="steps-table">
      <thead>
        <tr>
          <th>Term</th>
          <th>Description</th>
          <th class="num">Value</th>
        </tr>
      </thead>
      <tbody>
        ${steps.map((s) => `
          <tr>
            <td><code>${s.symbol}</code></td>
            <td>${s.label}</td>
            <td class="num">${formatSci(s.value)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
    <p class="steps-note">Final normalization: 𝒟<sub>F</sub> = 𝒟<sub>max</sub> · (1 − e<sup>−Θ/ℓ<sub>H</sub></sup>), where 𝒟<sub>max</sub> = ${formatNum(MAX_DISTANCE)} km, ℓ<sub>H</sub> = ${HORIZON_DIV}.</p>
  `;
}

function updateCalculator(n) {
  const parsed = Math.max(0, Math.floor(Number(n) || 0));
  const { km, steps } = calculateFDI(parsed);

  document.getElementById('output-km').textContent = formatNum(km);
  document.getElementById('output-rank').textContent = compareToRegistry(km);
  renderSteps(steps);
}

function initCalculator() {
  const form = document.getElementById('calc-form');
  const input = document.getElementById('gospel-fights');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    updateCalculator(input.value);
  });

  input.addEventListener('input', () => {
    updateCalculator(input.value);
  });

  updateCalculator(0);
}

initCalculator();
