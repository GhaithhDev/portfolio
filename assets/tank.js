// Hero simulation: water level -> distance -> echo time, as the real sensor will measure it.
{
  const input = document.getElementById('tank');
  if (input) {
    const DEPTH_CM = 100;        // water depth when full
    const SENSOR_GAP_CM = 5;     // sensor sits this far above a full tank
    const SOUND_CM_PER_MS = 34.3;
    const TRAVEL = 280;          // drawing units between full and empty
    const el = id => document.getElementById(id);
    const draw = () => {
      const level = input.value / 100;
      const gap = SENSOR_GAP_CM + (1 - level) * DEPTH_CM;
      const y = (1 - level) * TRAVEL;
      const half = 6 + (y + 18) * 0.29;
      el('level').setAttribute('transform', `translate(0 ${y})`);
      el('beam').setAttribute('d', `M320 196L${320 - half} ${214 + y}h${half * 2}z`);
      el('gap').textContent = `${Math.round(gap)} cm`;
      el('echo').textContent = `${(2 * gap / SOUND_CM_PER_MS).toFixed(2)} ms`;
      el('pct').textContent = `${input.value}% full`;
      input.setAttribute('aria-valuetext', `${input.value}% full`);
    };
    input.addEventListener('input', draw);
    draw();
  }
}
