function isPrime(n) {
  if (n < 2) return false;
  for (let i = 2; i <= Math.sqrt(n); i++) {
    if (n % i === 0) return false;
  }
  return true;
}

function showPrimes() {
  const input = document.getElementById('numbers-input');
  const resultText = document.getElementById('result-text');
  const resultLabel = document.getElementById('result-label');

  const numbers = parseInt(input.value);

  if (isNaN(numbers) || numbers < 1) {
    resultText.className = 'error';
    resultText.textContent = 'Vui lòng nhập số nguyên dương hợp lệ.';
    return;
  }

  const primes = [];
  let count = 0;
  let N = 2;

  while (count < numbers) {
    if (isPrime(N)) {
      primes.push(N);
      count++;
    }
    N++;
  }

  resultText.className = '';
  resultLabel.textContent = numbers + ' số nguyên tố đầu tiên:';
  resultText.textContent = primes.join(', ');
}
