import { V, group, glow, shadow, point } from '../graphics/primitives.js'
import { gear, colors, cacheBox } from '../graphics/props.js'
import { contracts, progress, forecast } from '../game/orders.js'
import { stats } from '../game/forge.js'
import { monster, pose, pickup } from '../graphics/painted.js'
import { tools, ingredients, tiers, inks, traits } from '../game/catalog.js'
import { ingredient } from '../game/recipes.js'
import { clamp, dir, range, stickToStreet } from './space.js'
import { drawHud } from './hud.js'
import { ring, piece, waveFX, spray, ragdoll, updateEffects } from './effects.js'
import { fire, projectile, updateProjectiles } from './weapons.js'
import { windUp, strike } from './counter.js'
import { lightStalls, updateStalls } from './market.js'
import * as input from './input.js'
const { sin, PI, hypot, random: r, min, max, floor } = Math
export class Hunt {
  constructor(opts) {
    Object.assign(this, opts)
    this.root = group(this.world.scene)
    this.time = this.record = this.kills = this.risk = this.spawnTime = this.bob = 0
    this.yaw = 0
    this.pitch = -0.084
    this.pos = V(0, 0, 1.78)
    this.cd = [0, 0]
    this.swing = [0, 0]
    this.held = [false, false]
    this.shake =
      this.flash =
      this.hurt =
      this.invul =
      this.step =
      this.dash =
      this.wait =
      this.hit =
      this.extract =
      this.space =
      this.stop =
        0
    this.dashDir = V()
    this.touches = new Map()
    this.joy = V()
    this.justPressed = [false, false]
    this.keys = {}
    this.bag = []
    this.enemies = []
    this.drops = []
    this.fx = []
    this.shots = []
    this.feed = []
    this.hitNums = []
    this.bossKill = false
    this.wave = 0
    this.rush = 0
    this.touch = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0
    document.querySelector('#pad').hidden = !this.touch
    const { hands, buffs, day } = this.state
    this.stats = tools.map((_, i) => stats(i, this.state.levels[i]))
    this.basket = hands.includes(0)
    this.cap = this.basket ? this.stats[0].cap : 8
    this.order = contracts(day)[this.state.contract]
    this.weather = forecast(day)
    lightStalls(this)
    this.world.scene.fog.color.set(this.weather.tint)
    this.world.scene.fog.density = this.weather.fog
    this.world.rain.material.opacity = this.weather.cacheBonus ? 0.42 : 0.2
    this.parts = this.opened = this.harvest = this.elites = this.guard = this.burnTimer = 0
    this.caches = [23, 53, 85].map((z, i) => {
      const model = cacheBox()
      this.root.add(model)
      model.position.set([1.35, -3.4, 3.5][i], 0, -z)
      return { model, amount: i + 1 + (this.weather.cacheBonus || 0), alerted: false, open: false }
    })
    this.torch = hands.includes(1)
    if (this.torch) this.play(1)
    this.hp = this.maxHp = 100 + buffs[0] * 15
    this.root.add(this.camera)
    this.hands = hands.map((id) => {
      let m = gear(id, this.state.levels[id], true)
      this.camera.add(m)
      return m
    })
    this.light = point(this.root, 0xff8c21, 0, 2, 0, 0, 8)
    this.drop(0, V(-0.61, 0, -0.57), false, true)
    this.drop(1, V(0.55, 0, -2.73), false, true)
    for (let i = 0; i < 6; i++) this.drop(i % 2, V(i % 2 ? 0.92 : -0.92, 0, -8 - i * 8.5))
    for (let i = 0; i < 51; i++) this.drop(i % 2, V((r() - 0.5) * 18.5, 0, -5 - r() * 98))
    this.spawn(2, V(0.1, 0, -5.56))
    this.spawn(3, V(-4.5, 0, -11))
    this.spawn(4, V(4.6, 0, -16))
    if (day % 3 === 0) this.spawn(5, V(-0.9, 0, -18.7))
    this.spawnTime = 5
  }
  release() {
    input.release(this)
  }
  lock() {
    input.lock(this)
  }
  press(code) {
    input.press(this, code)
  }
  event(e) {
    input.event(this, e)
  }
  move() {
    return input.move(this)
  }
  aim(...args) {
    input.aim(this, ...args)
  }
  dispose() {
    this.release()
    this.world.scene.fog.color.set(forecast(1).tint)
    this.world.scene.fog.density = forecast(1).fog
    this.world.rain.material.opacity = 0.2
    this.world.key.intensity = 15
    this.camera.clear()
    this.camera.removeFromParent()
    this.root.removeFromParent()
  }
  note(text, color = '#ffbe54') {
    this.feed.unshift({ text, color, until: this.time + 3.4 })
    this.feed.length = min(this.feed.length, 4)
  }
  drop(id, pos, boss = false, starter = false) {
    let g = group(this.root)
    g.position.copy(pos)
    stickToStreet(g.position)
    const m = pickup(id)
    m.scale.setScalar(0.72)
    g.add(m)
    const color = boss ? 0xffbe23 : id <= 1 ? 0x9df795 : 0x82edff
    glow(g, color, 0, 0.29, 0, 1.24, 0.45)
    ring(g, V(), 0.377, color)
    this.drops.push({ id, g, m, boss, starter })
  }
  collect(rad, manual = false) {
    const targets = this.drops
      .filter((d) => range(d.g.position, this.pos) < rad)
      .sort((a, b) => Number(b.boss) - Number(a.boss))
    if (manual && !targets.length) this.note('附近没有可拾取的食材')
    for (let d of targets) {
      const full = this.bag.length >= this.cap
      const requested = d.id === this.stalls[1].j
      const needed = this.stalls.reduce(
        (n, s) => n + Number(s.i === d.id) + Number(s.j === d.id),
        0,
      )
      const missing = full && needed > this.bag.filter((v) => v.id === d.id && v.trait < 3).length
      if (full && !d.boss && !manual && !missing) continue
      const bonus =
        d.id <= 1
          ? (this.basket && this.state.levels[0] >= 7 ? 1.5 : 0) + (this.weather.forage || 0)
          : 0
      let a = (d.roll ??= ingredient(d.id, this.risk + this.state.buffs[3] * 0.69 + bonus, d.boss))
      if ((d.starter || requested) && a.trait > 2) a.trait = 0
      if (full) {
        const reserve = new Set()
        for (const stall of this.stalls)
          for (const id of [stall.i, stall.j]) {
            const item = this.bag.find((v) => v.id === id && v.trait < 3 && !reserve.has(v))
            if (item) reserve.add(item)
          }
        const rank = (v) => (reserve.has(v) ? 9 : v.id === 5 ? 6 : v.trait >= 3 ? -1 : v.tier)
        const worst = min(...this.bag.map(rank))
        if ((!missing || a.trait >= 3) && rank(a) <= worst) {
          if (manual) this.note('没有更稀有的食材')
          continue
        }
        this.bag.splice(
          this.bag.findIndex((v) => rank(v) === worst),
          1,
        )
        this.note(missing ? '已换入预订食材' : '已保留预订食材，替换余料')
      }
      this.bag.push(a)
      this.harvest++
      d.g.removeFromParent()
      this.drops.splice(this.drops.indexOf(d), 1)
      this.play(0, 'all', 0.86)
      this.note(`＋ ${tiers[a.tier]} · ${traits[a.trait]}${ingredients[d.id]}`, inks[a.tier])
    }
  }
  spawn(id, p, elite = false) {
    let boss = id === 5,
      m = monster(id),
      size = boss ? 1.91 : id === 4 ? 1.16 : id === 3 ? 0.84 : 1
    if (elite) {
      size *= 1.18
      glow(m.children[1], 0xc55dff, 0, 0.27, 0.28, 1.4, 0.71)
    }
    m.scale.setScalar(size)
    m.position.copy(p)
    stickToStreet(m.position)
    this.root.add(m)
    const hp = boss
      ? 535 + Math.min(1700, (this.state.day - 3) * 37)
      : [0, 0, 67, 47, 100][id] *
        (1 + this.risk * 0.093 + min(1.3, (this.state.day - 1) * 0.037)) *
        (elite ? 2.35 : 1)
    let a = {
      id,
      m,
      p: m.position,
      boss,
      elite,
      slow: 0,
      size,
      hp,
      maxHp: hp,
      clock: r() * 6,
      stun: 0,
      cool: 1.24,
      wind: 0,
      push: V(),
      shadow: shadow(this.root, p.x, p.z, size * 2.34),
      ranged: 3,
      skill: this.time < 1 ? 3.2 : 1.5,
    }
    if (boss) this.boss = a
    this.enemies.push(a)
  }
  hurtPlayer(dmg, p) {
    if (this.invul > 0 || this.guard > 0) return
    this.hp -= dmg
    this.hurt = 0.54
    this.invul = 0.617
    this.shake = 0.052
    this.from = p.clone().sub(this.pos)
    if (this.extract) {
      this.extract = 0
      this.note('受到攻击，撤回中断', '#ff7556')
    }
    this.sound(138, 0.24, 0.24, 'sawtooth', 44)
  }
  chase(a, dt) {
    a.slow -= dt
    if (a.slow > 0 && a.wind <= 0) dt *= a.boss ? 0.72 : 0.35
    let delta = this.pos.clone().sub(a.p),
      dist = delta.length(),
      toward = delta.normalize()
    a.stun -= dt
    a.cool -= dt
    a.clock += dt * (4.2 + 0.38 * a.id)
    a.ranged -= dt
    a.skill -= dt
    a.p.addScaledVector(a.push, dt)
    a.push.multiplyScalar(Math.exp(-7 * dt))
    a.m.rotation.y = Math.atan2(toward.x, toward.z)
    const reach = a.boss ? 3.55 : 1.79 * a.size
    if (a.wind > 0) {
      a.wind -= dt
      if (a.pulse) a.pulse.scale.setScalar(2.35 * (1 - a.wind / 1.19))
      if (a.wind <= 0) {
        if (a.target) strike(this, a)
        else if (dist < reach + 0.45)
          this.hurtPlayer(Math.ceil((a.boss ? 28 : 8 + a.id) * (1 + 0.1 * this.risk)), a.p)
        a.cool = a.boss ? 1.56 : 1.1
        if (a.boss) waveFX(this, a.p, 4.4, 0xff6b26)
        a.alert?.removeFromParent()
      }
    } else if (a.stun <= 0) {
      const back =
        this.torch &&
        !a.boss &&
        !a.elite &&
        dist < max(1.34, this.stats[1].radius - this.risk * 0.31)
      if ((a.boss || a.elite) && a.ranged <= 0 && dist > 4) {
        a.ranged = a.boss && a.hp < a.maxHp / 2 ? 2.45 : 3.8
        const origin = V(a.p.x, 2.31, a.p.z)
        projectile(
          this,
          origin,
          V(this.pos.x, 1, this.pos.z).sub(origin).normalize().multiplyScalar(8.9),
          -1,
          a.elite ? 12 : 16,
        )
        if (a.boss && a.hp < a.maxHp / 2)
          for (const side of [-1, 1]) {
            const spread = V(this.pos.x, 1, this.pos.z)
              .sub(origin)
              .normalize()
              .applyAxisAngle(V(0, 1, 0), side * 0.26)
            projectile(this, origin, spread.multiplyScalar(8.9), -1, 16)
          }
      }
      if (!back && a.skill <= 0 && dist > 3 && dist < 8.5 && (a.id === 3 || a.id === 4)) {
        windUp(this, a, toward, dist)
      } else if (back || dist > reach * 0.81) {
        let speed =
          (a.boss ? 2.04 : a.id === 3 ? 2.1 : a.id === 4 ? 1.22 : 1.45) * (1 + 0.122 * this.risk)
        a.p.addScaledVector(toward, (back ? -2.41 : speed * (this.weather.speed || 1)) * dt)
      }
      if (!back && dist < reach && a.cool <= 0) {
        a.wind = a.boss ? 0.86 : 0.62
        a.alert = ring(this.root, a.p, reach + 0.45, 0xff573a)
      }
    }
    for (let b of this.enemies)
      if (b !== a) {
        let d = a.p.clone().sub(b.p),
          gap = (a.size + b.size) * 0.43 - d.length()
        if (gap > 0) a.p.addScaledVector(d.normalize(), gap * min(0.48, dt * 8))
      }
    const spacing = a.size * 1.21
    if (dist < spacing) a.p.addScaledVector(toward, dist - spacing)
    stickToStreet(a.p)
    a.shadow.position.set(a.p.x, 0.014, a.p.z)
    pose(a.m, a.clock, a.wind > 0 ? -0.44 : a.cool > 1 ? 0.42 : 0, max(0, a.stun * 4.8))
  }
  damage(a, amount, force, explosion = false, crit = false) {
    a.hp -= amount
    a.stun = a.boss ? 0.065 : 0.18
    if (!a.boss) {
      a.wind = 0
      if (a.target) a.skill = 2
      a.target = a.pulse = null
      a.alert?.removeFromParent()
    }
    a.push.addScaledVector(force, a.boss ? 0.19 : 1)
    let p = a.p.clone()
    p.y = a.size * 1.42
    this.hitNums.push({ p, text: (crit ? '暴击 ' : '') + amount, age: 0, crit })
    spray(this, p, colors[a.id], 7, 5.4)
    this.hit = 0.195
    this.shake = max(this.shake, 0.023)
    this.stop = 0.046
    if (a.hp > 0) return
    this.kills++
    if (a.elite) {
      const reward = 2 + (this.weather.eliteBonus || 0)
      this.parts += reward
      this.elites++
      this.note(`精英击破 · 零件 +${reward}`, '#dba4ff')
    }
    a.alert?.removeFromParent()
    a.shadow.removeFromParent()
    this.enemies.splice(this.enemies.indexOf(a), 1)
    if (a.boss) {
      this.bossKill = true
      this.note('金瓜王倒下了！靠近金光拾取王核')
    }
    this.drop(a.id, a.p, a.boss || a.elite)
    if (a.boss)
      for (let i = 0; i < 2; i++) this.drop(i + 2, a.p.clone().add(V(i ? 1 : -1, 0, -0.7)), true)
    if (explosion) {
      ragdoll(this, a, force)
      return
    }
    // Separate the rig at its joints. Each body part retains its world transform,
    // inherits the impact impulse, tumbles under gravity and bounces on the road.
    a.m.updateMatrixWorld(true)
    for (let part of [...a.m.children]) {
      this.root.attach(part)
      let impulse = V((r() - 0.5) * 4, 2 + r() * 3, (r() - 0.5) * 4).addScaledVector(force, 0.28)
      piece(this, part, impulse, 1.27, 0.45)
    }
    a.m.removeFromParent()
  }
  update(dt) {
    if (this.stop > 0) {
      this.stop -= dt
      dt *= 0.15
    }
    this.time += dt
    this.rush -= dt
    this.guard -= dt
    let t = this.time,
      k = this.keys
    this.dash -= dt
    this.step -= dt
    this.invul -= dt
    this.hit -= dt
    this.flash -= dt
    this.hurt -= dt
    this.yaw += dt * 2.1 * (+!!k.ArrowRight - !!k.ArrowLeft)
    this.pitch = clamp(this.pitch + dt * 1.34 * (+!!k.ArrowUp - !!k.ArrowDown), -1.22, 1.045)
    let move = this.move(),
      speed =
        (k.ShiftLeft || k.ShiftRight || this.joy.length() > 0.9 ? 5.6 : 3.93) *
        (1 + this.state.buffs[2] * 0.08)
    if (this.extract > 0) {
      this.extract -= dt
      if (this.extract <= 0) {
        this.finish(false)
        return
      }
    } else
      this.pos.addScaledVector(
        this.step > 0 ? this.dashDir : move,
        dt * (this.step > 0 ? 15 : speed),
      )
    stickToStreet(this.pos)
    const dist = hypot(this.pos.x, this.pos.z - 1.78)
    this.record = max(dist, this.record)
    this.risk = min(10, floor(dist / 20) + floor(t / 25))
    if ((this.spawnTime -= dt) <= 0 && this.enemies.length < min(22, 7 + this.risk * 2)) {
      this.spawnTime = max(0.78, 4.36 - this.risk * 0.51)
      let a = this.yaw + (r() - 0.5) * (r() < 0.7 ? 1.89 : PI * 2)
      let p = this.pos.clone().addScaledVector(dir(a), 10 + r() * 6)
      stickToStreet(p)
      if (range(this.pos, p) < 6) p = this.pos.clone().add(V(0, 0, this.pos.z > -55 ? -11 : 11))
      this.spawn(2 + floor(r() * 3), p)
    }
    for (const cache of this.caches) {
      if (cache.open) continue
      const p = cache.model.position,
        d = range(p, this.pos)
      if (d < 14 && !cache.alerted) {
        cache.alerted = true
        this.spawn(2 + (cache.amount % 3), p.clone().add(V(-1.1, 0, -1)), true)
        this.note('补给箱附近有精英守卫', '#e2a7ff')
      }
      if (d <= 2.3) {
        cache.open = true
        this.opened++
        this.parts += cache.amount
        cache.model.removeFromParent()
        this.play(8, 'all', 0.76, 1.4)
        this.note(`补给箱 · 零件 +${cache.amount}　体力 +12`)
        this.hp = min(this.maxHp, this.hp + 12)
        waveFX(this, p, 2.3, 0x61efde)
      }
    }
    if (this.torch && this.stats[1].burn && (this.burnTimer -= dt) <= 0) {
      this.burnTimer = 1.45
      for (const a of [...this.enemies])
        if (range(a.p, this.pos) < 4.5) {
          this.damage(a, this.stats[1].burn, V())
          spray(this, a.p, 0xff9343, 5, 3)
        }
    }
    updateStalls(this, dt)
    this.collect(this.basket ? this.stats[0].radius : 1.28)
    if (!this.fulfilled && progress(this).complete) {
      this.fulfilled = true
      this.note('委托达成 · 安全撤回领取奖励', '#a4f5c2')
      this.sound(644, 0.33, 0.17, 'sine', 1000)
    }
    this.bob += dt * move.length() * speed * 2.4
    const camera = this.camera,
      amp = this.settings.jolt ? this.shake : 0
    this.shake *= Math.exp(-dt * 12)
    camera.position.set(this.pos.x, 1.55 + 0.037 * sin(this.bob), this.pos.z)
    camera.rotation.set(
      this.pitch + amp * (r() - 0.44),
      -this.yaw + amp * (r() - 0.5),
      amp * (r() - 0.5),
    )
    this.world.key.position.set(this.pos.x - 3, 3, this.pos.z - 4)
    this.world.key.intensity = this.weather.cacheBonus ? 25 + 9 * sin(t * 2) : 15
    this.world.rim.position.set(this.pos.x + 3, 3, this.pos.z + 1)
    this.world.light.position.copy(camera.position)
    this.world.light.intensity = this.torch ? 25 + sin(t * 28) * 2 : 3
    this.light.intensity = max(0, this.flash * 269)
    for (let h = 0; h < 2; h++) {
      const id = this.state.hands[h],
        m = this.hands[h],
        s = h ? 1 : -1
      this.cd[h] -= dt
      if (this.cd[h] <= 0 && (this.held[h] || this.justPressed[h] || k[h ? 'KeyK' : 'KeyJ']))
        fire(this, h)
      this.justPressed[h] = false
      let sw = this.swing[h]
      this.swing[h] = max(0, sw - dt / min(0.44, tools[id][4] || 1))
      const slash = sin(sw * PI),
        stab = id === 4,
        shoot = id >= 5,
        w = min(1, camera.aspect / 1.46),
        scale = min(0.776, w + 0.084)
      m.scale.setScalar(scale)
      m.position.set(
        s * (0.507 * w + 0.014 * sin(this.bob / 2) - slash * (shoot ? 0 : 0.445 * w)),
        (-0.446 + 0.014 * sin(this.bob) + slash * 0.133) * (camera.aspect < 0.8 ? 1.12 : 1),
        -0.78 - slash * (stab ? 0.53 : shoot ? -0.15 : 0.02),
      )
      m.rotation.set(
        (id === 6 || id === 7 || id === 9 ? 0 : id === 4 ? -0.74 : -0.253) -
          slash * (shoot ? -0.37 : stab ? 0.16 : 0.745),
        s * (shoot ? 0.132 : 0.041),
        s * (0.17 + slash * (stab ? 0.16 : shoot ? 0 : 1.39)),
      )
    }
    for (let a of this.enemies) this.chase(a, dt)
    for (let d of this.drops) {
      d.g.visible = range(d.g.position, this.pos) < 24
      d.m.position.y = 0.064 + 0.049 * sin(t * 2.5 + d.g.position.x)
      d.m.rotation.y = Math.atan2(this.pos.x - d.g.position.x, this.pos.z - d.g.position.z)
      d.m.rotation.z = 0.12 * sin(t * 2 + d.g.position.z)
    }
    updateProjectiles(this, dt)
    updateEffects(this, dt)
    if (this.hp <= 0) {
      this.finish(true)
      return
    }
    camera.updateMatrixWorld()
    drawHud(this, dt, dist)
  }
}
