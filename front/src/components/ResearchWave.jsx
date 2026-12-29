// Superficie de la propuesta Archivo. Se calcula una sola vez para ambas vistas públicas.
const curves = Array.from({ length: 49 }, (_, row) => {
  const y = row / 48;
  return Array.from({ length: 101 }, (_, column) => {
    const x = column / 100;
    const height = Math.exp(-11 * ((x - .44) ** 2 + (y - .48) ** 2)) * 148
      * Math.sin(x * 5 + 3.9 + y * 2) + 50 * Math.sin(x * 6 + y * 4 + 3);
    return [20 + x * 501 + y * 110, 150 + y * 216 - x * 32 - height].join(",");
  }).join(" ");
});

export default function ResearchWave() {
  return <svg className="research-wave" viewBox="0 0 650 480" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7">
    {curves.map((points, index) => <polyline key={index} points={points} opacity={.25 + index / 70} />)}
  </svg>;
}
