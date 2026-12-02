function isPrime(number) {
  if (number < 2) return false;
  if (number === 2) return true;
  if (number % 2 === 0) return false;

  for (let i = 3; i <= Math.sqrt(number); i += 2) {
    if (number % i === 0) return false;
  }
  return true;
}

const primes = [];
for (let n = 2; n < 10000; n++) {
  if (isPrime(n)) primes.push(n);
}

console.log(`Các số nguyên tố nhỏ hơn 10.000 (tổng: ${primes.length} số):`);
console.log(primes.join(", "));
