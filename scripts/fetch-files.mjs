// Puts the Togawa test's raw files (about 60 MB) into dist/ after the build.
// They live in a GitHub release so they stay out of git history: delete the
// release asset and this step, and they are gone from the site.
// scripts/import-togawa.py makes the archive and prints its SHA-256.
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const url = 'https://github.com/lushuyu/hyacine.ai/releases/download/togawa-test-files-1/togawa-test-files.tar.gz'
const sha256 = 'f66973b7b6a2408ef1d3fb1c54d97372b051577bb32a69601d33cf13dcfbdb36'

const cache = 'node_modules/.cache/hyacine'
const archive = `${cache}/${sha256}.tar.gz`
const target = 'dist/research/togawa-test/claude-opus-5-6'
const digest = (data) => createHash('sha256').update(data).digest('hex')

if (!existsSync(archive) || digest(readFileSync(archive)) !== sha256) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${url}: ${response.status}`)
  const data = Buffer.from(await response.arrayBuffer())
  if (digest(data) !== sha256) throw new Error(`${url}: SHA-256 does not match`)
  mkdirSync(cache, { recursive: true })
  writeFileSync(archive, data)
}
mkdirSync(target, { recursive: true })
execFileSync('tar', ['-xzf', archive, '-C', target])
console.log(`${target}/files unpacked`)
