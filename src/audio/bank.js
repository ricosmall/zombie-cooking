// Deterministic layered foley bank. Render once on demand, with no sample downloads.
export const Foley = (() => {
  const rate = 44100,
    tau = Math.PI * 2,
    cache = new Map()
  const items = [
    [2, '土豆锤', '挥动＋命中', '木柄破风、闷击、碎屑滚落', '弹簧下坠、重拍、回弹'],
    [3, '削皮刀', '挥动＋命中', '金属轻擦、利刃切开脆皮', '短促双斩、上扬亮音'],
    [4, '薯条长矛', '突刺＋命中', '窄风啸、硬质穿刺、杆身颤动', '蓄能滑音、穿透电弧'],
    [5, '土豆球手榴弹袋', '投掷＋引爆', '拔环、两次落地、碎片爆裂', '三声倒数、跳弹爆破'],
    [6, '土豆炮', '开炮＋引爆', '膛压释放、重炮回响、弹壳落地', '充能脉冲、低频冲击波'],
    [0, '藤编篮', '拾取', '藤条摩擦、果实入篮', '弹跳入袋、双音确认'],
    [1, '松脂火把', '点燃', '擦火、升焰、松脂噼啪', '点火上行、星火闪烁'],
    [7, '料理锅', '开火', '热油入锅、翻炒、锅铲敲边', '气泡音阶、出锅提示'],
    [8, '金币', '售卖', '硬币相碰、落入钱盒', '四音上行、和弦收尾'],
    [10, '冰薯喷筒'],
    [11, '雷薯线圈'],
    [12, '薯饼圆盾'],
  ]
  function render(index, version) {
    const key = index + ':' + version
    if (cache.has(key)) return cache.get(key)
    const id = items[index][0],
      b = version === 2
    let seed = 9876 + version * 8467 + id * 17125
    function rand() {
      seed = (1664525 * seed + 1013904223) >>> 0
      return seed / 4294967296
    }
    const data = new Float32Array(rate * 3)
    let end = 0
    function layer(t, dur, fn) {
      const n = Math.round(dur * rate),
        offset = Math.round(t * rate)
      for (let j = 0; j < n; j++) data[offset + j] += fn(j / rate, j / n)
      end = Math.max(end, offset + n)
    }
    function tone(t, f, endF, dur, amp, type = 'sine', decay = 6, rise = 0.001) {
      let phase = 0
      layer(t, dur, (s, u) => {
        phase = (phase + (f * (endF / f) ** u) / rate) % 1
        const a = phase * tau
        const wave =
          type === 'sine'
            ? Math.sin(a)
            : type === 'square'
              ? phase < 0.5
                ? 1
                : -1
              : type === 'triangle'
                ? 1 - 4 * Math.abs(phase - 0.5)
                : type === 'saw'
                  ? 2 * phase - 1
                  : Math.sin(a) + 0.24 * Math.sin(a * 2) + 0.15 * Math.sin(a * 3)
        return amp * wave * Math.min(1, s / rise, (1 - u) * 30) * Math.exp(-decay * u)
      })
    }
    // Band-limited noise with an independent attack and tail per contact.
    function noise(t, dur, amp, lo, hi, rise = 0.002, decay = 5) {
      let low = 0,
        high = 0
      const l = 1 - Math.exp((-tau * lo) / rate),
        h = 1 - Math.exp((-tau * hi) / rate)
      layer(t, dur, (s, u) => {
        const x = 2 * rand() - 1
        low += l * (x - low)
        high += h * (x - high)
        return (high - low) * amp * Math.min(1, s / rise, (1 - u) * 15) * Math.exp(-u * decay)
      })
    }
    const ping = (t, f, a = 0.29, d = 0.45) => {
      tone(t, f, f * 0.997, d, a)
      tone(t, f * 2.47, f * 2.45, d * 0.42, a * 0.33)
      tone(t, f * 3.81, f * 3.8, d * 0.26, a * 0.125)
    }
    function knock(t, f = 215, a = 0.7) {
      tone(t, f, f * 0.49, 0.158, a, 'round', 6)
      tone(t, f * 2.1, f * 1.88, 0.083, a * 0.24)
      noise(t, 0.093, a * 0.91, 441, 5200)
    }
    function crumbs(t, count, span, vol = 1) {
      for (let j = 0; j < count; j++) {
        const offset = rand() * span
        noise(
          t + offset,
          0.012 + rand() * 0.041,
          vol * (0.16 + rand() * 0.66) * (1 - (offset / span) * 0.82),
          950,
          4000 + rand() * 5100,
          0.0007,
        )
      }
    }
    function boom(t, power) {
      noise(t, 0.147, 1.49, 410, 7500, 0.001)
      noise(t, 0.497, 3.05, 95, 1380, 0.002)
      noise(t + 0.016, 0.99, 3.64, 34, 370, 0.027)
      tone(t, 184, 47, 0.123, 0.708, 'round', 2.13)
      tone(t + 0.045, 88, 44, 0.786, power, 'round', 4.34, 0.009)
      noise(t + 0.128, 0.694, 0.68, 280, 2700, 0.018)
    }
    if (id === 10) {
      noise(0, 0.43, 1.24, 1650, 7870, 0.04, 3.2)
      for (let j = 0; j < 5; j++) ping(0.032 * j, 1700 + rand() * 1510, 0.11, 0.235)
      tone(0.026, 311, 148, 0.31, 0.23)
    } else if (id === 11) {
      tone(0, 955, 93, 0.29, 0.37, 'saw', 4)
      for (let i = 0; i < 6; i++) {
        tone(i * 0.031, 1376 - i * 97, 168, 0.044, 0.31, 'triangle')
        noise(i * 0.031, 0.048, 1.06, 1000, 6880)
      }
      ping(0.171, 694, 0.133)
    } else if (id === 12) {
      knock(0, 198, 0.7)
      noise(0.012, 0.341, 1.1, 243, 5400)
      ping(0.017, 437, 0.24, 0.855)
      ping(0.02, 924, 0.125, 0.579)
      tone(0.036, 142, 72, 0.44, 0.62, 'round')
    } else if (version === 0) {
      // Original envelopes from the game, played in a short typical action sequence.
      const old = (t, f, d, a = 0.11, w = 'sine', e = f * 0.74) =>
        tone(t, f, e, d, a, w, Math.log(a / 0.0001), 0.00025)
      if (id === 0) old(0, 548, 0.153, 0.102, 'sine', 934)
      if (id === 1) return null
      if (id === 2 || id === 3 || id === 4) {
        old(0, id === 2 ? 183 : 289, 0.125, 0.09, 'triangle', 51)
        old(0.075, 117, 0.118, 0.19, 'square', 31)
      }
      if (id === 5 || id === 6) {
        old(0, 216, 0.23, 0.2, 'saw', 59)
        old(id === 5 ? 1.16 : 0.24, 170, 0.52, 0.46, 'saw', 22)
      }
      if (id === 7) {
        old(0, 437, 0.06, 0.07)
        old(0, 127, 0.37, 0.13, 'triangle', 545)
      }
      if (id === 8) {
        old(0, 437, 0.06, 0.07)
        old(0, 612, 0.15)
        old(0.086, 918, 0.26)
      }
    } else if (id === 2) {
      noise(0, 0.217, 1.42, 160, 1720, 0.129, 1.18)
      if (!b) {
        knock(0.14, 182, 0.85)
        tone(0.141, 129, 52, 0.51, 0.93, 'round', 5.2)
        noise(0.147, 0.306, 1.38, 170, 1280)
        knock(0.188, 339, 0.266)
        crumbs(0.166, 22, 0.38)
      } else {
        tone(0.008, 521, 114, 0.17, 0.44, 'triangle', 0.67, 0.028)
        tone(0.145, 216, 41, 0.26, 0.96, 'round', 3)
        noise(0.15, 0.167, 0.94, 235, 5800)
        tone(0.21, 83, 279, 0.32, 0.49, 'round', 3.56)
        knock(0.374, 167, 0.406)
      }
    } else if (id === 3) {
      if (!b) {
        noise(0, 0.18, 1.23, 1940, 10200, 0.051, 2.2)
        ping(0.014, 1643, 0.158, 0.318)
        noise(0.074, 0.153, 1.31, 980, 5580)
        crumbs(0.063, 11, 0.101, 0.76)
        tone(0.099, 427, 211, 0.112, 0.39, 'triangle')
        ping(0.115, 2634, 0.137, 0.303)
      } else
        for (let i = 0; i < 2; i++) {
          let t = i * 0.116
          noise(t, 0.118, 0.79, 1386, 7946, 0.029, 1.6)
          tone(t, 2480 + i * 411, 598, 0.077, 0.33, 'sine', 1.6, 0.005)
          ping(t + 0.056, 1175 + i * 588, 0.249, 0.303)
          tone(t + 0.063, 633, 309, 0.096, 0.31)
        }
    } else if (id === 4) {
      if (!b) {
        noise(0, 0.26, 1.53, 460, 3850, 0.143, 1)
        tone(0.018, 476, 928, 0.169, 0.253, 'sine', 0.82, 0.1)
        knock(0.184, 323)
        noise(0.178, 0.127, 1.1, 1180, 7390)
        tone(0.2, 168, 126, 0.428, 0.36, 'round', 4.8)
        ping(0.205, 754, 0.21, 0.548)
        crumbs(0.234, 8, 0.17, 0.44)
      } else {
        tone(0, 228, 1180, 0.242, 0.412, 'triangle', 0.58, 0.099)
        tone(0.211, 1660, 129, 0.276, 0.619, 'round', 2.8)
        noise(0.216, 0.224, 1.39, 460, 5500)
        for (let j = 0; j < 4; j++) ping(0.253 + j * 0.071, 784 + j * 146, 0.171 / (j + 1), 0.245)
      }
    } else if (id === 5) {
      if (!b) {
        ping(0.002, 2264, 0.184, 0.221)
        noise(0.045, 0.183, 1.04, 466, 6103, 0.024)
        ping(0.045, 1362, 0.28, 0.27)
        noise(0.169, 0.27, 1.22, 176, 1940, 0.104, 1.35)
        knock(0.448, 307, 0.614)
        knock(0.674, 375, 0.384)
        crumbs(0.633, 9, 0.314)
        boom(0.972, 0.63)
        crumbs(1.024, 46, 0.656, 1.37)
      } else {
        for (let i = 0; i < 3; i++) {
          tone(i * 0.267, 621 + i * 152, 621 + i * 152, 0.132, 0.39, 'round', 1.68, 0.008)
          knock(i * 0.267, 231, 0.252)
        }
        tone(0.693, 620, 167, 0.131, 0.407, 'triangle', 1)
        boom(0.811, 0.823)
        for (let i = 0; i < 4; i++) tone(0.905 + 0.044 * i, 419 + i * 321, 170, 0.229, 0.281, 'triangle')
      }
    } else if (id === 6) {
      if (!b) {
        knock(0.002, 247, 0.73)
        noise(0.016, 0.23, 1.87, 420, 5410)
        tone(0.011, 256, 67, 0.28, 0.812, 'round', 3.8)
        tone(0.078, 869, 373, 0.21, 0.22, 'sine', 2.55)
        boom(0.274, 1.09)
        noise(0.491, 0.81, 2.38, 45, 390, 0.046)
        for (let j = 0; j < 3; j++)
          ping(0.817 + [0, 0.152, 0.24][j], 1483 + j * 92, 0.226 / (j + 1), 0.31)
      } else {
        tone(0.001, 97, 711, 0.222, 0.48, 'round', 0.15, 0.08)
        tone(0.005, 212, 1396, 0.211, 0.21, 'sine', 0.36, 0.05)
        tone(0.213, 860, 66, 0.22, 0.877, 'round', 2.76)
        boom(0.279, 0.949)
        tone(0.46, 142, 44, 0.592, 0.69, 'triangle', 3.6)
        noise(0.56, 0.61, 0.961, 145, 1230, 0.032, 2.9)
      }
    } else if (id === 0) {
      if (!b) {
        crumbs(0.001, 23, 0.267, 0.68)
        noise(0.01, 0.241, 0.52, 932, 5200, 0.026)
        knock(0.108, 337, 0.49)
        knock(0.248, 491, 0.346)
        ping(0.277, 936, 0.139, 0.196)
      } else {
        tone(0.001, 284, 590, 0.174, 0.514, 'round', 2.55)
        ping(0.084, 786, 0.346, 0.283)
        ping(0.191, 1174, 0.338, 0.421)
      }
    } else if (id === 1) {
      noise(0.001, 0.145, 1.067, 928, 7138, 0.025)
      noise(0.107, 1.112, 2.16, 92, 1017, 0.113, 3.09)
      crumbs(0.157, 29, 0.974, 0.991)
      if (b) {
        tone(0.118, 136, 754, 0.347, 0.371, 'round', 2.72, 0.043)
        ;[988, 1318, 1568].forEach((f, i) => ping(0.265 + i * 0.075, f, 0.14, 0.396))
      } else {
        noise(0.16, 0.84, 1.62, 122, 366, 0.055, 4)
        noise(0.173, 0.89, 0.692, 980, 4010, 0.059, 3.41)
      }
    } else if (id === 7) {
      if (!b) {
        noise(0, 1.082, 0.584, 1060, 8864, 0.059, 2.57)
        crumbs(0.01, 111, 0.939, 0.565)
        for (const t of [0.167, 0.635]) {
          noise(t, 0.224, 0.82, 479, 2993, 0.056)
          ping(t + 0.141, 867, 0.226, 0.39)
          ping(t + 0.145, 1367, 0.14, 0.214)
        }
      } else {
        noise(0, 0.848, 0.591, 1800, 7320, 0.047)
        for (let j = 0; j < 6; j++) tone(j * 0.106, 305 + 72 * j, 622 + 152 * j, 0.125, 0.424, 'sine', 3)
        ping(0.653, 1396, 0.361, 0.447)
        ping(0.67, 2094, 0.121, 0.4)
      }
    } else {
      if (!b) {
        for (let j = 0; j < 5; j++) {
          let t = [0, 0.068, 0.185, 0.263, 0.32][j]
          ping(t, 1818 - j * 181, 0.21, 0.36)
          noise(t, 0.059, 0.437, 863, 6336)
        }
        knock(0.36, 367, 0.352)
        ping(0.369, 1362, 0.327, 0.448)
      } else
        [659, 830, 988, 1318].forEach((f, i) => {
          ping(i * 0.09, f, 0.3, 0.525)
          tone(i * 0.09, 2 * f, 2 * f, 0.338, 0.114, 'triangle')
        })
    }
    if (version) {
      for (const [delay, amt] of [
        [0.038, 0.088],
        [0.072, 0.054],
        [0.112, 0.036],
      ]) {
        let d = Math.floor(delay * rate)
        for (let i = end; i > 0; i--) data[i + d] += data[i] * amt
      }
      end += Math.floor(0.112 * rate)
    }
    // Match short-term level, not full duration (the grenade has a long silent gap).
    const samples = data.slice(0, end),
      windowSize = 2205
    let power = 0,
      peak = 0,
      dc = 0
    for (let j = 0; j < samples.length; j++) {
      dc += 0.0035 * (samples[j] - dc)
      samples[j] -= dc
      power += samples[j] ** 2 - (j >= windowSize ? samples[j - windowSize] ** 2 : 0)
      peak = Math.max(peak, power)
    }
    const gain = 0.275 / Math.sqrt(peak / windowSize)
    for (let j = 0; j < samples.length; j++)
      samples[j] =
        0.904 * Math.tanh(samples[j] * gain) * Math.min(1, j / 24, (samples.length - j - 1) / 150)
    cache.set(key, samples)
    return samples
  }
  return { rate, items, render }
})()
