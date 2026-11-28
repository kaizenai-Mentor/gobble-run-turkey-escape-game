// Everything the player sees, drawn with plain Canvas 2D: no images, no
// fonts loaded over the network. The field is 1280x720 logical pixels and
// the canvas is scaled to fit the window, letterboxed.

import { FIELD, FONT, PALETTE, STAGES, TURKEY } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    offsetX = (canvas.width - FIELD.width * scale) / 2;
    offsetY = (canvas.height - FIELD.height * scale) / 2;
  }

  function panel(x, y, width, height, alpha = 0.82) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(x, y, width, height);
    ctx.restore();
    ctx.strokeStyle = '#e8cfa8';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, width - 2, height - 2);
  }

  function text(str, x, y, size, color = PALETTE.text, align = 'left', weight = '700') {
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }

  function drawTurkey(x, y, ducking, running, time, flashing) {
    const height = ducking ? TURKEY.duckHeight : TURKEY.height;
    const top = y + (TURKEY.height - height);
    ctx.save();
    if (flashing && Math.floor(time * 12) % 2 === 0) ctx.globalAlpha = 0.35;
    const bob = running && !ducking ? Math.sin(time * 14) * 3 : 0;
    // Tail feathers: a fan of three.
    for (let i = -1; i <= 1; i += 1) {
      ctx.save();
      ctx.translate(x + 8, top + 26 + bob);
      ctx.rotate(i * 0.5 - 0.4);
      ctx.fillStyle = PALETTE.turkeyTail[i + 1];
      ctx.beginPath();
      ctx.ellipse(-14, -8, 20, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Body.
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(x + 32, top + 32 + bob, 30, ducking ? 16 : 24, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = PALETTE.turkeyWing;
    ctx.beginPath();
    ctx.ellipse(x + 30, top + 30 + bob, 16, 10, -0.3, 0, Math.PI * 2);
    ctx.fill();
    // Head and neck.
    ctx.fillStyle = PALETTE.turkeyHead;
    ctx.beginPath();
    ctx.arc(x + 56, top + 8 + bob, 11, 0, Math.PI * 2);
    ctx.fill();
    // Beak.
    ctx.fillStyle = PALETTE.beak;
    ctx.beginPath();
    ctx.moveTo(x + 66, top + 6 + bob);
    ctx.lineTo(x + 80, top + 10 + bob);
    ctx.lineTo(x + 66, top + 13 + bob);
    ctx.closePath();
    ctx.fill();
    // Wattle.
    ctx.fillStyle = PALETTE.wattle;
    ctx.beginPath();
    ctx.ellipse(x + 60, top + 18 + bob, 4, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Eye.
    ctx.fillStyle = '#1c1c1c';
    ctx.beginPath();
    ctx.arc(x + 59, top + 5 + bob, 2.5, 0, Math.PI * 2);
    ctx.fill();
    // Legs: two, scissoring while running.
    ctx.strokeStyle = '#f2a93b';
    ctx.lineWidth = 4;
    const stride = running ? Math.sin(time * 16) * 8 : 0;
    ctx.beginPath();
    ctx.moveTo(x + 24, top + height - 2);
    ctx.lineTo(x + 20 + stride, FIELD.groundY);
    ctx.moveTo(x + 40, top + height - 2);
    ctx.lineTo(x + 44 - stride, FIELD.groundY);
    ctx.stroke();
    ctx.restore();
  }

  function drawFarmer(x, gap, time) {
    const run = Math.sin(time * 12) * 6;
    const baseY = FIELD.groundY;
    // Legs.
    ctx.strokeStyle = '#3a2c1e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x + 18, baseY - 52);
    ctx.lineTo(x + 12 + run, baseY);
    ctx.moveTo(x + 30, baseY - 52);
    ctx.lineTo(x + 36 - run, baseY);
    ctx.stroke();
    // Body: overalls and shirt.
    ctx.fillStyle = PALETTE.farmerShirt;
    ctx.fillRect(x + 8, baseY - 96, 40, 48);
    ctx.fillStyle = '#2f4a6b';
    ctx.fillRect(x + 8, baseY - 52, 40, 14);
    // Arm reaching forward, knife in hand.
    ctx.strokeStyle = PALETTE.farmerSkin;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x + 40, baseY - 84);
    ctx.lineTo(x + 62, baseY - 70);
    ctx.stroke();
    // Head.
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath();
    ctx.arc(x + 28, baseY - 110, 14, 0, Math.PI * 2);
    ctx.fill();
    // Straw hat.
    ctx.fillStyle = PALETTE.farmerHat;
    ctx.beginPath();
    ctx.ellipse(x + 28, baseY - 118, 24, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + 16, baseY - 132, 24, 14);
    // The farmer's carving knife, glinting.
    ctx.fillStyle = PALETTE.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(x + 62, baseY - 72);
    ctx.lineTo(x + 92, baseY - 60);
    ctx.lineTo(x + 64, baseY - 56);
    ctx.closePath();
    ctx.fill();
    // Distance warning: the closer he is, the redder the shout.
    if (gap < 120) {
      text('HE\'S RIGHT BEHIND YOU!', x + 28, baseY - 158, 20, '#ff5a4e', 'center');
    }
  }

  function drawObstacle(o) {
    if (o.kind === 'fence') {
      ctx.fillStyle = '#8a6a3f';
      ctx.fillRect(o.x, o.y + 8, o.width, 8);
      ctx.fillRect(o.x, o.y + 30, o.width, 8);
      ctx.fillRect(o.x + 4, o.y, 8, o.height);
      ctx.fillRect(o.x + o.width - 12, o.y, 8, o.height);
    } else if (o.kind === 'hay') {
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.arc(o.x + o.width / 2, o.y + o.height, o.width / 2, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#a67c2e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(o.x + o.width / 2, o.y + o.height, o.width / 2 - 10, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    } else if (o.kind === 'oven') {
      ctx.fillStyle = PALETTE.ovenBody;
      ctx.fillRect(o.x, o.y, o.width, o.height);
      ctx.fillStyle = PALETTE.ovenDoor;
      ctx.fillRect(o.x + 12, o.y + 30, o.width - 24, o.height - 42);
      // Fire glow in the oven window.
      ctx.fillStyle = PALETTE.ovenFire;
      ctx.beginPath();
      ctx.moveTo(o.x + 22, o.y + o.height - 16);
      ctx.quadraticCurveTo(o.x + 34, o.y + 44, o.x + 46, o.y + o.height - 16);
      ctx.quadraticCurveTo(o.x + 58, o.y + 50, o.x + 70, o.y + o.height - 16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#c9ced6';
      ctx.fillRect(o.x + 8, o.y + 6, o.width - 16, 10);
      text('OVEN', o.x + o.width / 2, o.y + 22, 13, '#22222a', 'center');
    } else if (o.kind === 'rack') {
      // Knife rack: a post with blades sticking out.
      ctx.fillStyle = '#5a3a1e';
      ctx.fillRect(o.x + 16, o.y, 8, o.height);
      ctx.fillStyle = PALETTE.knifeBlade;
      for (let i = 0; i < 3; i += 1) {
        ctx.save();
        ctx.translate(o.x + 20, o.y + 12 + i * 20);
        ctx.rotate(-0.5);
        ctx.fillRect(0, -4, 26, 8);
        ctx.restore();
      }
    }
  }

  function drawKnife(k) {
    ctx.save();
    ctx.translate(k.x, k.y);
    ctx.rotate(k.angle);
    ctx.fillStyle = PALETTE.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(-6, -6);
    ctx.lineTo(34, -6);
    ctx.lineTo(44, 0);
    ctx.lineTo(34, 6);
    ctx.lineTo(-6, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.knifeHandle;
    ctx.fillRect(-26, -6, 20, 12);
    ctx.restore();
  }

  function drawCorn(c, time) {
    const wobble = Math.sin(time * 5 + c.x * 0.02) * 2;
    ctx.fillStyle = PALETTE.corn;
    ctx.beginPath();
    ctx.ellipse(c.x, c.y + wobble, 11, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a9a3a';
    ctx.beginPath();
    ctx.moveTo(c.x - 6, c.y - 12 + wobble);
    ctx.lineTo(c.x + 6, c.y - 12 + wobble);
    ctx.lineTo(c.x, c.y - 22 + wobble);
    ctx.closePath();
    ctx.fill();
  }

  function drawBackdrop(state, time) {
    const stage = STAGES[state.stage];
    // Sky.
    ctx.fillStyle = stage.sky;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Sun, low on the right so it never washes out the HUD.
    ctx.fillStyle = '#fff2b0';
    ctx.beginPath();
    ctx.arc(1150, 230, 46, 0, Math.PI * 2);
    ctx.fill();
    // Clouds drifting with the scroll.
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    const cloudX = (time * -12) % 1400;
    for (const [cx, cy, cw] of [[200, 90, 120], [700, 60, 150], [1150, 130, 110]]) {
      const x = ((cx + cloudX) % 1400 + 1400) % 1400 - 60;
      ctx.beginPath();
      ctx.ellipse(x, cy, cw / 2, 22, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Hills.
    ctx.fillStyle = stage.hill;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.groundY - 120);
    ctx.quadraticCurveTo(320, FIELD.groundY - 260, 640, FIELD.groundY - 130);
    ctx.quadraticCurveTo(960, FIELD.groundY - 230, 1280, FIELD.groundY - 120);
    ctx.lineTo(1280, FIELD.groundY);
    ctx.lineTo(0, FIELD.groundY);
    ctx.closePath();
    ctx.fill();
    // Barn silhouette in the farmyard, kitchen roof in stage 2.
    if (state.stage === 0) {
      ctx.fillStyle = '#a63a2e';
      ctx.fillRect(880, FIELD.groundY - 150, 180, 150);
      ctx.fillStyle = '#7d2a20';
      ctx.beginPath();
      ctx.moveTo(860, FIELD.groundY - 150);
      ctx.lineTo(970, FIELD.groundY - 210);
      ctx.lineTo(1080, FIELD.groundY - 150);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff7e8';
      ctx.fillRect(940, FIELD.groundY - 90, 60, 90);
    }
    // Ground.
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, FIELD.groundY, FIELD.width, 6);
    // Scrolling ground texture: fence posts and tufts.
    const offset = (state.distance * 50) % 90;
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    for (let x = -offset; x < FIELD.width; x += 90) {
      ctx.fillRect(x, FIELD.groundY + 24, 26, 4);
      ctx.fillRect(x + 40, FIELD.groundY + 58, 18, 4);
    }
  }

  function drawHud(state, best) {
    panel(16, 14, 330, 92);
    text(`SCORE  ${state.score}`, 32, 40, 26);
    text(`DIST  ${Math.floor(state.distance)} m / ${3000} m`, 32, 70, 18, PALETTE.muted);
    text(`BEST  ${Math.max(best, state.score)}`, 32, 92, 18, PALETTE.muted);
    // Lives as feathers.
    for (let i = 0; i < 3; i += 1) {
      const x = 1180 - i * 46;
      ctx.save();
      ctx.translate(x, 44);
      ctx.rotate(-0.5);
      ctx.fillStyle = i < state.lives ? PALETTE.turkeyTail[1] : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    text('LIVES', 1080, 82, 14, PALETTE.muted, 'right');
    // Stage banner: a dark backing so the text reads over sky and clouds.
    panel(420, 14, 440, 92, 0.55);
    text(STAGES[state.stage].name.toUpperCase(), 640, 40, 22, PALETTE.text, 'center');
    if (state.stageFlash > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, state.stageFlash);
      text(`— ${STAGES[state.stage].name} —`, 640, 120, 30, '#fff7e8', 'center');
      ctx.restore();
    }
    // Escape progress bar.
    const barW = 420;
    const progress = Math.min(1, state.distance / 3000);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(640 - barW / 2, 66, barW, 12);
    ctx.fillStyle = '#7ddb6a';
    ctx.fillRect(640 - barW / 2, 66, barW * progress, 12);
    ctx.strokeStyle = '#fff7e8';
    ctx.lineWidth = 2;
    ctx.strokeRect(640 - barW / 2, 66, barW, 12);
    text('ESCAPE', 640, 92, 12, PALETTE.muted, 'center');
  }

  function drawTitle(state, best) {
    drawBackdrop(state, 0);
    drawTurkey(560, FIELD.groundY - TURKEY.height, false, false, 0, false);
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = '#1c140d';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.restore();
    panel(290, 110, 700, 380);
    text('GOBBLE RUN', 640, 168, 64, '#ffd76a', 'center');
    text('A Turkey Escape Game', 640, 214, 24, PALETTE.muted, 'center');
    text('Thanksgiving is coming. The farmer is behind you.', 640, 262, 20, PALETTE.text, 'center');
    text('The oven is hot. The forest is 3,000 m away. Run.', 640, 292, 20, PALETTE.text, 'center');
    text('SPACE / ↑ / CLICK — jump      ↓ / S — duck', 640, 348, 20, PALETTE.text, 'center');
    text('SHIFT — burst of speed      P — pause      M — mute', 640, 380, 20, PALETTE.text, 'center');
    text('Dodge fences, hay bales, ovens and flying carving knives.', 640, 412, 18, PALETTE.muted, 'center');
    text('Eat corn to slow the farmer. Three stumbles and you are dinner.', 640, 438, 18, PALETTE.muted, 'center');
    text('PRESS ENTER OR CLICK TO RUN', 640, 470, 20, '#7ddb6a', 'center');
    if (best > 0) text(`Best score: ${best}`, 640, 540, 20, PALETTE.muted, 'center');
    text('An original game — no copied art, sound or levels.', 640, 580, 14, PALETTE.muted, 'center');
  }

  function drawOver(state, best) {
    ctx.save();
    ctx.globalAlpha = 0.6;
    ctx.fillStyle = '#1c140d';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.restore();
    panel(340, 150, 600, 330);
    if (state.escaped) {
      text('YOU ESCAPED!', 640, 210, 52, '#7ddb6a', 'center');
      text('The turkey made it to the forest.', 640, 262, 22, PALETTE.text, 'center');
      text('Thanksgiving is cancelled this year.', 640, 292, 20, PALETTE.muted, 'center');
    } else {
      text('CAUGHT!', 640, 210, 52, '#ff5a4e', 'center');
      text('The farmer got you. Dinner is served.', 640, 262, 22, PALETTE.text, 'center');
    }
    text(`Score: ${state.score}      Distance: ${Math.floor(state.distance)} m`, 640, 340, 22, PALETTE.text, 'center');
    text(`Best: ${Math.max(best, state.score)}`, 640, 376, 20, PALETTE.muted, 'center');
    text('PRESS ENTER OR CLICK TO RUN AGAIN', 640, 430, 20, '#7ddb6a', 'center');
  }

  return {
    resize,
    draw(state, screen, best) {
      resize();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#1c140d';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
      if (screen === SCREEN_TITLE) {
        drawTitle(state, best);
        return;
      }
      drawBackdrop(state, state.time);
      for (const corn of state.corns) drawCorn(corn, state.time);
      for (const obstacle of state.obstacles) drawObstacle(obstacle);
      for (const knife of state.knives) drawKnife(knife);
      // Farmer behind the turkey, gap in pixels.
      drawFarmer(TURKEY.x - state.farmerGap - 48, state.farmerGap, state.time);
      drawTurkey(TURKEY.x, state.turkey.y, state.turkey.ducking, true, state.time, state.turkey.stumble > 0);
      drawHud(state, best);
      if (screen === SCREEN_PAUSED) {
        ctx.save();
        ctx.globalAlpha = 0.6;
        ctx.fillStyle = '#1c140d';
        ctx.fillRect(0, 0, FIELD.width, FIELD.height);
        ctx.restore();
        panel(440, 260, 400, 160);
        text('PAUSED', 640, 310, 44, PALETTE.text, 'center');
        text('P or Esc to resume — M to mute', 640, 366, 18, PALETTE.muted, 'center');
      } else if (screen === SCREEN_OVER) {
        drawOver(state, best);
      }
    },
  };
}
