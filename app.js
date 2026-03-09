const charsInput = document.getElementById('charsInput');
const countInput = document.getElementById('countInput');
const analyzeBtn = document.getElementById('analyzeBtn');

const nValue = document.getElementById('nValue');
const permValue = document.getElementById('permValue');
const entropyValue = document.getElementById('entropyValue');
const securityTag = document.getElementById('securityTag');
const examplesEl = document.getElementById('examples');
const examplesInfo = document.getElementById('examplesInfo');

function sanitizeChars(value) {
  return value.replace(/\s+/g, '');
}

function factorialBigInt(n) {
  let result = 1n;
  for (let i = 2n; i <= BigInt(n); i++) {
    result *= i;
  }
  return result;
}

function formatBigInt(value) {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function log2Factorial(n) {
  if (n < 2) return 0;
  let sum = 0;
  for (let i = 2; i <= n; i++) {
    sum += Math.log2(i);
  }
  return sum;
}

function getSecurityLevel(entropyBits) {
  if (entropyBits < 28) {
    return { label: 'DÉBIL', className: 'weak' };
  }
  if (entropyBits < 36) {
    return { label: 'MEDIA', className: 'medium' };
  }
  if (entropyBits < 60) {
    return { label: 'FUERTE', className: 'strong' };
  }
  return { label: 'MUY FUERTE', className: 'very-strong' };
}

function fisherYatesShuffle(chars) {
  const arr = chars.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.join('');
}

function generateRandomPermutations(base, count) {
  const chars = [...base];
  const seen = new Set();
  const output = [];
  const maxAttempts = Math.max(count * 10, 100);
  let attempts = 0;

  while (output.length < count && attempts < maxAttempts) {
    const candidate = fisherYatesShuffle(chars);
    attempts++;

    if (!seen.has(candidate)) {
      seen.add(candidate);
      output.push(candidate);
    }

    if (seen.size === 1 && chars.length <= 1) {
      break;
    }
  }

  return output;
}

function analyze() {
  const raw = charsInput.value;
  const sanitized = sanitizeChars(raw);
  charsInput.value = sanitized;

  const n = sanitized.length;
  const requestedCount = Number.parseInt(countInput.value, 10);
  const count = Number.isFinite(requestedCount)
    ? Math.min(Math.max(requestedCount, 1), 500)
    : 50;
  countInput.value = String(count);

  if (n === 0) {
    nValue.textContent = '0';
    permValue.textContent = '0';
    entropyValue.textContent = '0 bits';
    securityTag.textContent = 'DÉBIL';
    securityTag.className = 'tag weak';
    examplesEl.textContent = 'Ingrese al menos 1 carácter para generar resultados.';
    examplesInfo.textContent = '';
    return;
  }

  const permutations = factorialBigInt(n);
  const entropy = log2Factorial(n);
  const level = getSecurityLevel(entropy);

  const examples = generateRandomPermutations(sanitized, count);

  nValue.textContent = String(n);
  permValue.textContent = formatBigInt(permutations);
  entropyValue.textContent = `${entropy.toFixed(2)} bits`;
  securityTag.textContent = level.label;
  securityTag.className = `tag ${level.className}`;
  examplesEl.textContent = examples.join('\n');
  examplesInfo.textContent = `Mostrando ${examples.length} ejemplo(s) aleatorio(s).`;
}

analyzeBtn.addEventListener('click', analyze);
charsInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') analyze();
});
