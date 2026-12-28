/* Trueangle free web tools: angle math ported from the Trueangle iOS app (Engine/Angle.swift). No network use. */
(function (root) {
  "use strict";
  var RAD = Math.PI / 180;
  function deg(rad) { return rad / RAD; }

  // Wraps any angle into (−180, 180].
  function wrap(d) {
    d = d % 360;
    if (d <= -180) d += 360;
    if (d > 180) d -= 360;
    return d;
  }

  // Slope as a percent; null when steeper than 89.9°.
  function percent(d) { var a = Math.abs(d); return a < 89.9 ? Math.tan(a * RAD) * 100 * (d < 0 ? -1 : 1) : null; }
  // Roof pitch as rise per 12 of run; null when steeper than 85°.
  function pitch12(d) { var a = Math.abs(d); return a < 85 ? Math.tan(a * RAD) * 12 : null; }
  function degFromPitch(p) { return deg(Math.atan(p / 12)); }
  function degFromPercent(p) { return deg(Math.atan(p / 100)); }
  function degFromRiseRun(rise, run) { return deg(Math.atan2(rise, run)); }

  // Common rafter for a gable roof: run is half the span; overhang is measured level, past the wall.
  function rafter(span, pitch, overhang) {
    var run = span / 2, rise = run * pitch / 12, slopeFactor = Math.sqrt(1 + (pitch / 12) * (pitch / 12));
    return { run: run, rise: rise, length: run * slopeFactor, overhangLength: (overhang || 0) * slopeFactor,
      total: (run + (overhang || 0)) * slopeFactor, slopeFactor: slopeFactor };
  }

  // "12.3°", never "−0.0°".
  function label(d) { var r = Math.round(d * 10) / 10; if (r === 0) r = 0; return r.toFixed(1) + "°"; }

  // Gravity direction in device axes (x right, y top of screen, z out of the screen), the same frame the app
  // uses from Core Motion, from W3C DeviceOrientation Euler angles (beta, gamma in degrees).
  function gravityFromOrientation(beta, gamma) {
    var b = beta * RAD, g = gamma * RAD;
    return { x: Math.sin(g) * Math.cos(b), y: -Math.sin(b), z: -Math.cos(g) * Math.cos(b) };
  }
  // Clockwise rotation in the screen plane, 0 when upright portrait.
  function roll(g) { return wrap(deg(Math.atan2(g.x, -g.y))); }
  // How far the screen is from facing straight up, 0…180.
  function tiltFromFlat(g) {
    var l = Math.sqrt(g.x * g.x + g.y * g.y + g.z * g.z);
    return l > 0 ? deg(Math.acos(Math.max(-1, Math.min(1, -g.z / l)))) : 0;
  }
  function flatTilt(g) { return { x: deg(Math.atan2(g.x, -g.z)), y: deg(Math.atan2(g.y, -g.z)) }; }
  // Angle from level of whichever edge the phone stands on, ±45.
  function edgeAngle(g) { var r = roll(g); return wrap(r - Math.round(r / 90) * 90); }

  // Angle between two protractor arms given as directions in degrees (0 = right, counterclockwise), 0…180.
  function between(a, b) { var d = Math.abs(wrap(a - b)); return d; }

  root.Angle = { wrap: wrap, percent: percent, pitch12: pitch12, degFromPitch: degFromPitch, degFromPercent: degFromPercent,
    degFromRiseRun: degFromRiseRun, rafter: rafter, label: label, gravityFromOrientation: gravityFromOrientation,
    roll: roll, tiltFromFlat: tiltFromFlat, flatTilt: flatTilt, edgeAngle: edgeAngle, between: between };
  if (typeof module !== "undefined" && module.exports) module.exports = root.Angle;
})(typeof window !== "undefined" ? window : globalThis);
