const fs = require('fs')
const path = require('path')

const PREFIX = '@oky/pack/'
const AVATAR_PICTURES = `${PREFIX}avatarPictures`
const PACK_FORMAT = 1
const DEFAULT_PACK = path.join(__dirname, '../packs/whitelabel')

/** Stops the build when the folder is not a pack that this app can read. */
function checkPack(pack) {
  const file = path.join(pack, 'pack.json')
  if (!fs.existsSync(file)) {
    throw new Error(`OKY_PACK: there is no country pack in ${pack} (pack.json is missing)`)
  }
  const { packFormat } = JSON.parse(fs.readFileSync(file, 'utf8'))
  if (packFormat !== PACK_FORMAT) {
    throw new Error(`${file}: packFormat is ${packFormat}, but this app needs ${PACK_FORMAT}`)
  }
}

/** The first of these files that exists, in the country pack and then in the default one. */
function findFile(packs, names) {
  return packs
    .flatMap((pack) => names.map((name) => path.join(pack, name)))
    .find((file) => fs.existsSync(file))
}

/**
 * The code that loads the picture of each avatar. Metro only accepts pictures that are written in
 * the code, and the app does not know the avatars of each country.
 */
function writeAvatarPictures(packs) {
  const avatars = JSON.parse(fs.readFileSync(findFile(packs, ['data/avatars.json']), 'utf8'))
  const lines = avatars.flatMap(({ id }) => {
    const file = findFile(packs, [`assets/avatars/${id}.svg`, `assets/avatars/${id}.png`])
    return file ? [`  ${JSON.stringify(id)}: require(${JSON.stringify(file)}),\n`] : []
  })
  return `module.exports = {\n${lines.join('')}}\n`
}

/**
 * Makes `@oky/pack/...` read the files of the country pack. A file it does not have comes from the
 * default pack.
 *
 * @param config The Metro configuration.
 * @param countryPack The folder of the country pack, from `mobile/`. Without it: the default pack.
 * @param generated The folder for the code written here. Git ignores it.
 */
function withPack(config, countryPack, generated = path.join(__dirname, '.expo/pack')) {
  const packs = [DEFAULT_PACK]
  if (countryPack) packs.unshift(path.resolve(__dirname, countryPack))
  packs.forEach(checkPack)

  const avatarPictures = path.join(generated, 'avatarPictures.js')
  fs.mkdirSync(generated, { recursive: true })
  fs.writeFileSync(avatarPictures, writeAvatarPictures(packs))

  const resolveOther = config.resolver.resolveRequest

  return {
    ...config,
    watchFolders: [...new Set([...(config.watchFolders ?? []), ...[...packs].reverse()])],
    resolver: {
      ...config.resolver,
      // The packs are outside mobile/: their files use the libraries of the app
      nodeModulesPaths: [
        ...(config.resolver.nodeModulesPaths ?? []),
        path.join(__dirname, 'node_modules'),
      ],
      resolveRequest(context, name, platform) {
        const resolve = resolveOther ?? context.resolveRequest
        if (name === AVATAR_PICTURES) return resolve(context, avatarPictures, platform)
        if (!name.startsWith(PREFIX)) return resolve(context, name, platform)

        const file = name.slice(PREFIX.length)
        for (const pack of packs.slice(0, -1)) {
          try {
            return resolve(context, path.join(pack, file), platform)
          } catch {
            // Not in the country pack: use the default one
          }
        }
        return resolve(context, path.join(DEFAULT_PACK, file), platform)
      },
    },
  }
}

module.exports = { DEFAULT_PACK, withPack }
