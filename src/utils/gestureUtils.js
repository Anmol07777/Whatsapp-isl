export function normalizeLandmarks(landmarks) {
  if (!landmarks || landmarks.length === 0) return [];
  
  // landmark 0 is the wrist
  const wrist = landmarks[0];
  const normalized = [];

  for (let i = 0; i < landmarks.length; i++) {
    const point = landmarks[i];
    // Center relative to wrist
    const nx = point.x - wrist.x;
    const ny = point.y - wrist.y;
    const nz = point.z - wrist.z;
    normalized.push(nx, ny, nz);
  }
  
  return normalized;
}

export function drawHand(ctx, landmarks) {
  if (!landmarks) return;

  // MediaPipe hand connections
  const connections = [
    [0, 1], [1, 2], [2, 3], [3, 4], // Thumb
    [0, 5], [5, 6], [6, 7], [7, 8], // Index
    [5, 9], [9, 10], [10, 11], [11, 12], // Middle
    [9, 13], [13, 14], [14, 15], [15, 16], // Ring
    [13, 17], [0, 17], [17, 18], [18, 19], [19, 20] // Pinky
  ];

  const w = ctx.canvas.width;
  const h = ctx.canvas.height;

  // Draw lines
  ctx.strokeStyle = '#00FF00';
  ctx.lineWidth = 2;
  for (let [i, j] of connections) {
    const p1 = landmarks[i];
    const p2 = landmarks[j];
    ctx.beginPath();
    ctx.moveTo(p1.x * w, p1.y * h);
    ctx.lineTo(p2.x * w, p2.y * h);
    ctx.stroke();
  }

  // Draw points
  ctx.fillStyle = '#FF0000';
  for (let point of landmarks) {
    ctx.beginPath();
    ctx.arc(point.x * w, point.y * h, 4, 0, 2 * Math.PI);
    ctx.fill();
  }
}
