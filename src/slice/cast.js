import { plates } from './plates.js'
import { sin, cos, local, layer, glow, rect, grad, clamp, smooth, abs } from './paint.js'

// Keep all joints in one 800-square bind pose so the floor mirror reuses
// the character's exact current expression and footfall.
function tomato(g, t, { strike, windup, hit, turn, pan }) {
  const stride = sin(t * 5.7),
    lunge = clamp(strike)
  const lean = turn * 0.19 + hit * 0.23 - 0.043 * stride
  const bob = 9 * abs(stride) - 32 * hit + windup * 25
  for (const side of [-1, 1]) {
    const lift = Math.max(0, side * stride)
    local(
      g,
      400 + side * (59 + 17 * windup),
      733 - 32 * lift,
      1 + 0.13 * lift,
      -side * 0.07 * lift,
      () => {
        g.scale(side, 1)
        g.drawImage(lift > 0.48 ? plates.step : plates.boot, -58, -161, 116, 161)
      },
    )
  }
  local(g, 400 + 15 * turn, 529 + bob, 1, lean, () => {
    g.drawImage(plates.apron, -144, -147, 288, 272)
    // Swing the nearer hand in front of the apron. Both hands reach for
    // the player during the final part of a pounce.
    for (const side of [-1, 1]) {
      local(
        g,
        side * (108 + windup * 18),
        -25 + side * stride * 12,
        1 + lunge * 0.55,
        -side * (0.28 + windup * 0.49 + 0.19 * stride),
        () => {
          g.scale(side, 1)
          g.drawImage(plates.claw, -45, -48, 113, 160)
        },
      )
    }
  })
  local(
    g,
    388 + 34 * turn + 12 * stride,
    303 + bob + 17 * lunge,
    1 + 0.135 * lunge - 0.084 * hit,
    lean - 0.075 + 0.06 * cos(3 * t),
    () => {
      g.scale(1 - 0.12 * abs(turn), 1 - 0.13 * windup + 0.08 * hit)
      g.drawImage(windup > 0.24 ? plates.roar : plates.grin, -186, -204, 370, 375)
      for (const side of [-1, 1]) {
        glow(
          g,
          15 + side * 66,
          17,
          68,
          51,
          windup > 0.24 ? '#ff5e0e' : '#43ffda',
          0.2 + windup * 0.55,
        )
      }
    },
  )
  // Mask coloured lantern spill to the puppet; never tint the pavement.
  g.globalCompositeOperation = 'source-atop'
  rect(
    g,
    grad(
      g,
      166,
      0,
      653,
      0,
      `rgba(27,242,242,${0.23 - pan * 0.17})`,
      '#07122706',
      `rgba(255,88,11,${0.21 + pan * 0.17})`,
    ),
    0,
    0,
    800,
    800,
  )
  if (hit) rect(g, `rgba(255,223,175,${hit * 0.76})`, 0, 0, 800, 800)
}

function guest(g, t, { look, joy, spicy, bite, surprise }) {
  const blink = smooth((0.12 - abs((t % 4.8) - 4.56)) / 0.06)
  const nod = joy ? (spicy ? 12 : 7) * sin(t * (spicy ? 10 : 6)) : 0
  const smile = joy || blink > 0.4
  const face = smile ? plates.happy : bite > 0.22 || surprise > 0.53 ? plates.sip : plates.eager
  local(
    g,
    400 + look * 28,
    310 + 4 * sin(t * 3) + nod,
    1 + 0.035 * surprise,
    0.025 * cos(t * 2) + look * 0.095 + (joy ? 0.075 : 0),
    () => {
      g.drawImage(face, -144, -208, 288, 426)
      // Highlight flashes travel with the lenses rather than the whole frame.
      for (const side of [-1, 1]) {
        glow(g, side * 43 - 15, -19, 19, 7, '#ffdfa1', 0.21 + 0.15 * sin(t * 2.4))
        if (joy) glow(g, side * 61, 43, 38, 20, '#f95625', spicy ? 0.37 : 0.15)
      }
    },
  )
  g.globalCompositeOperation = 'source-atop'
  rect(g, grad(g, 252, 0, 548, 0, '#e46b1436', '#ffda7e00', '#ff9f312a'), 0, 0, 800, 800)
}

export function cast() {
  const canvas = layer(800, 800)
  const g = canvas.getContext('2d')
  return (t, night, pose) => {
    g.clearRect(0, 0, 800, 800)
    g.save()
    if (night) tomato(g, t, pose)
    else guest(g, t, pose)
    g.restore()
    return canvas
  }
}
