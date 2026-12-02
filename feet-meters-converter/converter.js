function footToMeter(foot) {
  return 0.305 * foot;
}

function meterToFoot(meter) {
  return 3.279 * meter;
}

// Kiểm thử feet → meters
console.log("=== Feet → Meters ===");
console.log(`1 feet  = ${footToMeter(1)} m`);
console.log(`5 feet  = ${footToMeter(5)} m`);
console.log(`10 feet = ${footToMeter(10)} m`);

// Kiểm thử meters → feet
console.log("\n=== Meters → Feet ===");
console.log(`1 m  = ${meterToFoot(1)} feet`);
console.log(`5 m  = ${meterToFoot(5)} feet`);
console.log(`10 m = ${meterToFoot(10)} feet`);
