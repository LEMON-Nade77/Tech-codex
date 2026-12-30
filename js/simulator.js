(() => {
  'use strict';
  // These constants are intentionally illustrative, not manufacturer specifications.
  const AREA = 12, TANK_L = 150, INLET_C = 20, MAX_C = 60, RESTART_C = 55;
  const HEAT_CAPACITY = TANK_L * 4.186 / 3600; // kWh per degree C
  const MAX_MINUTES = 24 * 60;
  const initialInputs = {sun: 800, ambient: 28, flow: 3, demand: 12};
  const presets = {
    sunny: {sun: 800, ambient: 28},
    cloudy: {sun: 250, ambient: 25},
    night: {sun: 0, ambient: 22}
  };
  const $ = id => document.getElementById(id);
  const inputs = Object.fromEntries(Object.keys(initialInputs).map(id => [id, $(id)]));
  let state = newState();
  let timer = null;
  if (!inputs.sun) return;

  function newState() {
    return {tank: 35, tankLocked: false, minutes: 0, electric: 0, heat: 0, tap: 0, water: 0};
  }
  function values() {
    return Object.fromEntries(Object.entries(inputs).map(([key, el]) => [key, Number(el.value)]));
  }
  function model(v, tank) {
    const factor = Math.min(v.flow / 3, 1);
    const thermalPotential = AREA * Math.max(0, 0.48 * v.sun - 3 * Math.max(tank - v.ambient, 0)) * factor / 1000;
    let reason = 'Heat recovery loop is active.';
    if (v.sun < 150) reason = 'Off: sunlight is below 150 W/m².';
    else if (v.flow <= 0) reason = 'Off: loop flow is set to zero.';
    else if (state.tankLocked || tank >= MAX_C - 1e-8) reason = 'Off: 60 °C limit reached; restarts at 55 °C.';
    else if (thermalPotential <= 0) reason = 'Off: the model predicts no useful heat.';
    const pumping = reason === 'Heat recovery loop is active.';
    const cooling = pumping ? 8 * factor * Math.max(0, 1 - Math.max(tank - v.ambient, 0) / 75) : 0;
    const cell = Math.max(v.ambient, v.ambient + 0.03 * v.sun - cooling);
    const eta = 0.19 * Math.max(0, 1 - 0.004 * (cell - 25));
    const gross = AREA * v.sun * eta / 1000;
    return {
      pumping, reason, cell, gross,
      electric: Math.max(0, gross - (pumping ? 0.045 : 0)),
      heat: pumping ? thermalPotential : 0
    };
  }
  function paintRange(el) {
    const p = 100 * (Number(el.value) - Number(el.min)) / (Number(el.max) - Number(el.min));
    el.style.setProperty('--fill', `${p}%`);
  }
  function fixed(n, places = 2) { return Math.max(0, n).toFixed(places); }
  function render() {
    const v = values(), out = model(v, state.tank);
    for (const el of Object.values(inputs)) paintRange(el);
    $('sun-value').innerHTML = `${v.sun} <small>W/m²</small>`;
    $('ambient-value').innerHTML = `${v.ambient} <small>°C</small>`;
    $('flow-value').innerHTML = `${v.flow.toFixed(1)} <small>L/min</small>`;
    $('demand-value').innerHTML = `${v.demand} <small>L/h</small>`;
    document.querySelectorAll('[data-preset]').forEach(btn => {
      const p = presets[btn.dataset.preset];
      btn.setAttribute('aria-pressed', String(v.sun === p.sun && v.ambient === p.ambient));
    });
    $('electric-output').innerHTML = `${fixed(out.electric)} <span>kW</span>`;
    $('heat-output').innerHTML = `${fixed(out.heat)} <span>kW</span>`;
    $('tank-output').innerHTML = `${state.tank.toFixed(1)} <span>°C</span>`;
    $('electric-total').innerHTML = `${fixed(state.electric)} <span>kWh</span>`;
    $('heat-total').innerHTML = `${fixed(state.heat)} <span>kWh</span>`;
    $('tap-total').innerHTML = `${fixed(state.tap)} <span>kWh</span>`;
    $('water-total').innerHTML = `${Number.isInteger(state.water) ? state.water.toFixed(0) : state.water.toFixed(1)} <span>L</span>`;
    const hours = String(Math.floor(state.minutes / 60)).padStart(2, '0');
    const minutes = String(state.minutes % 60).padStart(2, '0');
    $('elapsed').innerHTML = `${hours}:${minutes} <span>hh:mm</span>`;
    $('sun-svg').textContent = `${v.sun} W/m²`;
    $('pv-svg').textContent = `${fixed(out.electric)} kW net`;
    $('tank-svg').textContent = `${state.tank.toFixed(1)} °C`;
    $('pump-svg').textContent = out.pumping ? 'PUMP ON' : 'PUMP OFF';
    $('pump-graphic').setAttribute('opacity', out.pumping ? '1' : '0.35');
    $('m-pump-graphic').setAttribute('opacity', out.pumping ? '1' : '0.35');
    $('pump-pill').textContent = out.pumping ? 'ON' : 'OFF';
    $('pump-pill').classList.toggle('off', !out.pumping);
    $('pump-reason').textContent = out.reason;
    $('sunGraphic').setAttribute('opacity', v.sun === 0 ? '0.23' : '1');
    $('electric-flow').setAttribute('opacity', out.electric > 0 ? '1' : '0.22');
    $('tap-flow').setAttribute('opacity', v.demand > 0 ? '1' : '0.22');
    $('tap-label').textContent = v.demand > 0 ? 'TO TAPS' : 'NO DRAW';
    $('m-sun-svg').textContent = `${v.sun} W/m²`;
    $('m-pv-svg').textContent = `${fixed(out.electric)} kW net`;
    $('m-tank-svg').textContent = `${state.tank.toFixed(1)} °C`;
    $('m-pump-svg').textContent = out.pumping ? 'PUMP ON' : 'PUMP OFF';
    $('m-sunGraphic').setAttribute('opacity', v.sun === 0 ? '0.23' : '1');
    $('m-electric-flow').setAttribute('opacity', out.electric > 0 ? '1' : '0.22');
    $('m-tap-flow').setAttribute('opacity', v.demand > 0 ? '1' : '0.22');
    $('m-tap-label').textContent = v.demand > 0 ? 'TAPS' : 'NO DRAW';
    $('mobile-schematic').classList.toggle('loop-off', !out.pumping);
    $('mobile-schematic').classList.toggle('loop-running', out.pumping && Boolean(timer));
    $('schematic').classList.toggle('loop-off', !out.pumping);
    $('schematic').classList.toggle('loop-running', out.pumping && Boolean(timer));
    $('clock-dot').classList.toggle('running', Boolean(timer));
    $('run-label').textContent = state.minutes >= MAX_MINUTES ? '24-HOUR LIMIT REACHED' : timer ? 'SIMULATION RUNNING' : 'SIMULATION PAUSED';
    $('play').innerHTML = timer ? 'Ⅱ &nbsp; Pause' : '▶ &nbsp; Play';
    $('play').setAttribute('aria-label', timer ? 'Pause simulation' : 'Play simulation');
    for (const id of ['play', 'step', 'hour']) $(id).disabled = state.minutes >= MAX_MINUTES;
  }
  function pause() {
    if (timer !== null) clearInterval(timer);
    timer = null;
  }
  function tenMinutes() {
    if (state.minutes >= MAX_MINUTES) return;
    const v = values(), out = model(v, state.tank), dt = 1 / 6;
    // Tank loses heat only while warmer than ambient, then drawn water is replaced by 20 C inlet water.
    const loss = Math.min(Math.max(0, (state.tank - v.ambient) * 0.002) * dt,
                          Math.max(0, state.tank - v.ambient) * HEAT_CAPACITY);
    state.tank -= loss / HEAT_CAPACITY;
    const liters = v.demand * dt;
    state.tap += Math.max(0, state.tank - INLET_C) * liters * 4.186 / 3600;
    state.tank += (INLET_C - state.tank) * Math.min(liters / TANK_L, 1);
    const available = out.heat * dt;
    const accepted = Math.min(available, Math.max(0, MAX_C - state.tank) * HEAT_CAPACITY);
    state.tank += accepted / HEAT_CAPACITY;
    // Illustrative hysteresis avoids rapid cycling around the modeled temperature cap.
    if (state.tank >= MAX_C - 1e-8) { state.tank = MAX_C; state.tankLocked = true; }
    else if (state.tankLocked && state.tank <= RESTART_C) state.tankLocked = false;
    state.electric += out.electric * dt;
    state.heat += accepted;
    state.water += liters;
    state.minutes += 10;
  }
  function advance(minutes) {
    const count = Math.ceil(minutes / 10);
    for (let i = 0; i < count && state.minutes < MAX_MINUTES; i++) tenMinutes();
    if (state.minutes >= MAX_MINUTES) pause();
    render();
  }
  Object.values(inputs).forEach(el => el.addEventListener('input', render));
  document.querySelectorAll('[data-preset]').forEach(btn => btn.addEventListener('click', () => {
    const p = presets[btn.dataset.preset];
    inputs.sun.value = p.sun;
    inputs.ambient.value = p.ambient;
    render();
  }));
  $('play').addEventListener('click', () => {
    if (timer !== null) pause();
    else if (state.minutes < MAX_MINUTES) timer = setInterval(() => advance(10), 650);
    render();
  });
  $('step').addEventListener('click', () => advance(10));
  $('hour').addEventListener('click', () => advance(60));
  $('reset').addEventListener('click', () => {
    pause();
    state = newState();
    for (const [key, value] of Object.entries(initialInputs)) inputs[key].value = value;
    render();
  });
  render();
})();
