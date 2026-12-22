import { build } from 'esbuild'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve, extname } from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const destination = resolve(root, 'dist')
const slice = process.argv.includes('--slice')
const src = slice ? 'src/slice' : 'src'
const [template, license, bundle] = await Promise.all([
  readFile(resolve(root, src, 'index.html'), 'utf8'),
  readFile(resolve(root, 'node_modules/three/LICENSE'), 'utf8'),
  build({
    absWorkingDir: root,
    entryPoints: [`${src}/main.js`],
    outdir: destination,
    platform: 'browser',
    target: 'es2020',
    format: 'iife',
    charset: 'utf8',
    bundle: true,
    write: false,
    minify: true,
    legalComments: 'inline',
    metafile: true,
    // No companion files for images, fonts, or audio referenced from CSS/JS.
    loader: Object.fromEntries(
      ['.svg', '.png', '.jpg', '.webp', '.woff2', '.wav', '.ogg'].map((ext) => [ext, 'dataurl']),
    ),
  }),
])

if (
  bundle.outputFiles.length !== 2 ||
  Object.values(bundle.metafile.outputs).some((output) => output.imports.length)
) {
  throw new Error('构建产生了额外文件或外部依赖，无法作为单文件离线运行。')
}

function inline(ext, tag) {
  const file = bundle.outputFiles.find((file) => extname(file.path) === ext)
  if (!file) throw new Error(`缺少 ${ext} 构建产物`)
  const escaped = file.text.replace(new RegExp(`</${tag}`, 'gi'), (match) => '<\\/' + match.slice(2))
  return `<${tag}>${escaped}</${tag}>`
}

function inject(source, marker, replacement) {
  if (source.split(marker).length !== 2) throw new Error(`模板需要且只能有一个 ${marker}`)
  return source.replace(marker, () => replacement)
}

let html = inject(template, '<!--STYLES-->', inline('.css', 'style'))
html = inject(html, '<!--GAME-->', `<!-- ${license} -->\n${inline('.js', 'script')}`)
await mkdir(destination, { recursive: true })
const output = resolve(destination, slice ? '雨夜与出餐精修试玩.html' : '僵尸厨房.html')
await writeFile(output, html, 'utf8')
console.log(`${output} (${Buffer.byteLength(html)} bytes)`)
