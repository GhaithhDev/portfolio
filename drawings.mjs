// The site's own illustrations, as inline SVG.

const windows = (x, y, cols, rows, dx, dy) => Array.from({ length: cols * rows }, (_, i) =>
  `<rect class="${(i * 7 + cols) % 5 < 2 ? 'win lit' : 'win'}" x="${x + (i % cols) * dx}" y="${y + Math.floor(i / cols) * dy}" width="16" height="24" rx="${i % 3 ? 0 : 8}"/>`).join('');
const block = (x, y, w, shade = 34) => `<rect class="stone" x="${x}" y="${y}" width="${w}" height="700"/><rect class="shade" x="${x + w - shade}" y="${y}" width="${shade}" height="700"/><rect class="edge" x="${x - 4}" y="${y - 8}" width="${w + 8}" height="10"/>`;
const smallTank = (x, y) => `<rect class="tank" x="${x}" y="${y - 44}" width="40" height="40" rx="6"/><rect class="tankShade" x="${x + 28}" y="${y - 44}" width="12" height="40" rx="5"/><rect class="lid" x="${x + 12}" y="${y - 50}" width="16" height="7" rx="2"/><path class="leg" d="M${x + 5} ${y - 4}v5M${x + 35} ${y - 4}v5"/>`;

// Water spans y=214 (full) to y=494 (empty) inside the cutaway. tank.js moves it.
export const tankScene = `<div class="scene">
<svg viewBox="0 0 640 700" role="img" aria-label="Drawing of a white rooftop water tank with a sensor on its lid. A cutaway shows the water level; behind it are stone apartment buildings with their own tanks.">
<defs><clipPath id="cut"><rect x="222" y="196" width="196" height="300" rx="16"/></clipPath>
<linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#46c3ff"/><stop offset="1" stop-color="#0a63d6"/></linearGradient>
<linearGradient id="body" x1="0" x2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#eef3fa"/><stop offset="1" stop-color="#b9c8dd"/></linearGradient></defs>
<g class="far">${block(24, 330, 124)}${block(500, 300, 200)}${smallTank(74, 322)}${smallTank(590, 292)}${windows(40, 360, 2, 6, 36, 52)}${windows(526, 330, 4, 6, 36, 52)}</g>
<g class="near">${block(4, 470, 96, 24)}${block(576, 440, 200)}${smallTank(24, 462)}${windows(18, 500, 2, 4, 30, 54)}${windows(598, 470, 2, 4, 40, 54)}</g>
<g class="bleed"><rect class="roof" x="-700" y="592" width="702" height="900"/><rect class="edge" x="-700" y="582" width="702" height="14"/></g><rect class="roof" x="0" y="592" width="1700" height="900"/><rect class="edge" x="0" y="582" width="1700" height="14"/>
<path class="leg big" d="M196 540v46M444 540v46M320 540v46"/><rect class="leg-bar" x="172" y="536" width="296" height="12" rx="3"/>
<path d="M176 190q0-34 40-40h208q40 6 40 40v330q0 18-18 18H194q-18 0-18-18z" fill="url(#body)"/>
<path class="rib" d="M176 250h288M176 330h288M176 410h288M176 490h288"/>
<rect class="inside" x="222" y="196" width="196" height="300" rx="16"/>
<g clip-path="url(#cut)"><g id="level" transform="translate(0 78)"><rect x="222" y="214" width="196" height="320" fill="url(#water)"/><rect x="222" y="214" width="196" height="5" fill="#c9f0ff"/></g>
<path id="beam" class="beam" d="M320 196L286 292h68z"/></g>
<path class="tickmarks" d="M418 214h-14M418 284h-8M418 354h-14M418 424h-8M418 494h-14"/>
<rect class="lid" x="262" y="132" width="116" height="20" rx="5"/>
<rect class="puck" x="284" y="104" width="72" height="30" rx="6"/><circle class="led" cx="342" cy="119" r="4"/>
<path class="wave" d="M300 88q20-18 40 0M288 74q32-30 64 0"/>
<text class="tag" x="392" y="112">ESP32 and</text><text class="tag" x="392" y="133">ultrasonic sensor</text>
</svg>
<div class="readout"><label for="tank">Drag to change the water level</label>
<input id="tank" type="range" min="0" max="100" value="72" aria-describedby="sim">
<dl><div><dt>Sensor hears an echo after</dt><dd id="echo">1.92 ms</dd></div><div><dt>Distance to water</dt><dd id="gap">33 cm</dd></div><div><dt>Tank is</dt><dd id="pct">72% full</dd></div></dl>
<p id="sim">A simulation of the project I'm building, not live data. Assumes 1 m of water depth and sound at 343 m/s.</p></div></div>`;

// Same three gates on a straight lane and on a curved road.
const arc = (r, a) => [560 - r * Math.sin(a), 330 - r * Math.cos(a)].map(n => n.toFixed(1));
const bend = [0.15, 0.5, 0.85, 1.2].map(a => { const [x1, y1] = arc(170, a), [x2, y2] = arc(250, a); return `<path class="gate" d="M${x1} ${y1}L${x2} ${y2}"/>`; }).join('');
const along = (r, a0, a1) => { const [x, y] = arc(r, a0), [u, v] = arc(r, a1); return `M${x} ${y}A${r} ${r} 0 0 0 ${u} ${v}`; };
const [kx, ky] = arc(228, 0.72), [sx, sy] = arc(210, 0.72);
export const lane = `<svg class="diagram grass" viewBox="0 0 640 400" role="img" aria-label="Diagram. On the left, a straight lane where flight code runs, with distance and side offset. On the right, the same positions placed on a curved road in the world.">
<rect class="road" x="70" y="80" width="80" height="260"/><path class="mid" d="M110 340V80"/>
${[110, 170, 230, 290].map(y => `<path class="gate" d="M70 ${y}h80"/>`).join('')}
<path class="off" d="M110 200h18"/><circle class="knight" cx="128" cy="200" r="11"/>
<path class="arrow" d="M44 330V96m-8 12l8-14 8 14"/>
<text x="70" y="50" class="t">What flight code sees</text><text x="164" y="196">side offset</text><text x="70" y="370">distance along the road</text>
<path class="arrow" d="M196 240h76m-12-8l14 8-14 8"/><text x="192" y="272">FFlingRoute</text>
<path class="roadline" d="${along(210, -0.05, 1.45)}"/><path class="mid" d="${along(210, -0.05, 1.45)}"/>${bend}
<path class="off" d="M${sx} ${sy}L${kx} ${ky}"/><circle class="knight" cx="${kx}" cy="${ky}" r="11"/>
<text x="330" y="50" class="t">What the player sees</text><text x="400" y="370">the same point, on a bend</text></svg>`;

const box = (x, y, w, h, a, b, cls = '') => `<rect class="box ${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/><text class="t ${cls}" x="${x + 16}" y="${y + 30}">${a}</text>${b.map((t, i) => `<text class="${cls}" x="${x + 16}" y="${y + 52 + i * 19}">${t}</text>`).join('')}`;
export const rooms = `<svg class="diagram night" viewBox="0 0 640 400" role="img" aria-label="Diagram. A Roblox game server using a secret and a client using a sign-in token both call the NestJS API. The API saves to PostgreSQL, then sends the change to that player's Socket.IO room, which reaches their devices.">
<path class="arrow" d="M196 75h40m-12-8l14 8-14 8M196 195h40m-12-8l14 8-14 8M332 250v36m-8-12l8 14 8-14M424 135h28m-12-8l14 8-14 8"/>
${box(20, 30, 176, 90, 'Roblox game', ['game secret', '+ player ID'])}
${box(20, 150, 176, 90, 'Client', ['Roblox sign-in,', 'then a JWT'])}
${box(240, 30, 184, 220, 'NestJS API', ['one guard accepts', 'both callers', '', '1. save the change', '2. announce it'], 'key')}
${box(240, 292, 184, 76, 'PostgreSQL', ['users and lists'])}
${box(456, 50, 164, 170, "Player's room", ['Socket.IO', '', 'every connected', 'device of this', 'player, no others'])}
</svg>`;
