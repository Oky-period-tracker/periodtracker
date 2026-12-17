/* global afterEach, beforeEach, expect, test */
import fs from 'fs'
import os from 'os'
import path from 'path'

import avatars from '@oky/pack/data/avatars.json'

import { DEFAULT_PACK, withPack } from '../metro.pack'

const PROJECT = path.join(__dirname, '..')
let folder

/** Writes a country pack with these files, and returns its folder. */
function createPack(files) {
  const pack = path.join(folder, 'pack')
  for (const [name, content] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(pack, name)), { recursive: true })
    fs.writeFileSync(path.join(pack, name), content)
  }
  return pack
}

/** Resolves a name as Metro does, with a stand-in for Metro that only looks whether a file exists. */
function resolve(config, name) {
  const resolveRequest = (_context, file) => {
    if (path.isAbsolute(file) && !fs.existsSync(file)) throw new Error(`Not found: ${file}`)
    return file
  }
  return config.resolver.resolveRequest({ resolveRequest }, name, 'ios')
}

const config = () => ({ watchFolders: ['/other'], resolver: {} })
/** Never in the folder of the app: a running server would read it. */
const usePack = (pack) => withPack(config(), pack, path.join(folder, 'generated'))
const format = '{ "packFormat": 1 }'

beforeEach(() => {
  folder = fs.mkdtempSync(path.join(os.tmpdir(), 'oky-pack-'))
})
afterEach(() => fs.rmSync(folder, { recursive: true, force: true }))

test('without a country pack, everything comes from the default one', () => {
  const result = usePack(undefined)
  expect(resolve(result, '@oky/pack/data/avatars.json')).toBe(
    path.join(DEFAULT_PACK, 'data/avatars.json'),
  )
  expect(result.watchFolders).toEqual(['/other', DEFAULT_PACK])
})

test('a file of the country pack replaces the default one, a missing file does not', () => {
  const pack = createPack({ 'pack.json': format, 'data/avatars.json': '[]' })
  const result = usePack(pack)
  expect(resolve(result, '@oky/pack/data/avatars.json')).toBe(path.join(pack, 'data/avatars.json'))
  expect(resolve(result, '@oky/pack/assets/backgrounds/hills.png')).toBe(
    path.join(DEFAULT_PACK, 'assets/backgrounds/hills.png'),
  )
  expect(result.watchFolders).toEqual(['/other', DEFAULT_PACK, pack])
})

test('the folder of the pack can be written from mobile/', () => {
  const pack = createPack({ 'pack.json': format })
  expect(usePack(path.relative(PROJECT, pack)).watchFolders).toContain(pack)
})

test('the files of a pack use the libraries of the app', () => {
  expect(usePack(undefined).resolver.nodeModulesPaths).toEqual([path.join(PROJECT, 'node_modules')])
})

test('the pictures of the avatars are found by their id', () => {
  const pack = createPack({
    'pack.json': format,
    'data/avatars.json': '[{ "id": "one" }, { "id": "two" }, { "id": "three" }]',
    'assets/avatars/one.svg': '<svg />',
    'assets/avatars/two.png': '',
    'assets/avatars/stranger.png': '',
  })
  const file = resolve(usePack(pack), '@oky/pack/avatarPictures')
  const picture = (name) => JSON.stringify(path.join(pack, 'assets/avatars', name))

  expect(fs.readFileSync(file, 'utf8')).toBe(
    `module.exports = {\n  "one": require(${picture('one.svg')}),\n  "two": require(${picture('two.png')}),\n}\n`,
  )
})

test('the default pack has no pictures of avatars', () => {
  const file = resolve(usePack(undefined), '@oky/pack/avatarPictures')
  expect(fs.readFileSync(file, 'utf8')).toBe('module.exports = {\n}\n')
})

test('a file that is in no pack is an error', () => {
  expect(() => resolve(usePack(undefined), '@oky/pack/missing.json')).toThrow()
})

test('other names are left alone', () => {
  expect(resolve(usePack(undefined), 'react')).toBe('react')
})

test('a wrong folder stops the build, instead of showing the default pack', () => {
  expect(() => usePack(path.join(folder, 'nowhere'))).toThrow('OKY_PACK')
})

test('a pack of another format stops the build', () => {
  const pack = createPack({ 'pack.json': '{ "packFormat": 2 }' })
  expect(() => usePack(pack)).toThrow('packFormat')
})

test('the default avatars are complete, each with its own id', () => {
  expect(avatars.length).toBeGreaterThan(0)
  expect(new Set(avatars.map(({ id }) => id)).size).toBe(avatars.length)
  for (const avatar of avatars) {
    expect(avatar).toEqual({
      id: expect.any(String),
      name: expect.any(String),
      color: expect.stringMatching(/^#[0-9A-F]{6}$/i),
    })
  }
})
