// Puts the Togawa test's raw files into dist/ after the build, one archive per article.
// They live in GitHub releases so they stay out of git history: delete a release
// asset and its entry here, and those files are gone from the site.
// scripts/import-togawa.py makes the archives and prints their SHA-256.
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const releases = 'https://github.com/lushuyu/hyacine.ai/releases/download'
const archives = [
  {
    run: 'claude-opus-5-6',
    url: `${releases}/togawa-test-files-1/togawa-test-files.tar.gz`,
    sha256: 'f66973b7b6a2408ef1d3fb1c54d97372b051577bb32a69601d33cf13dcfbdb36',
  },
  {
    run: 'kimi-k3.2-flash',
    url: `${releases}/togawa-test-files-kimi-k3.2-flash-1/togawa-test-files-kimi-k3.2-flash.tar.gz`,
    sha256: '08ea6f75b598d2c431e2cbb8839e0d9c25547de975af1db8d3d30660a82e3657',
  },
]

const cache = 'node_modules/.cache/hyacine'
const digest = (data) => createHash('sha256').update(data).digest('hex')

for (const { run, url, sha256 } of archives) {
  const archive = `${cache}/${sha256}.tar.gz`
  const target = `dist/research/togawa-test/${run}`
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
}
