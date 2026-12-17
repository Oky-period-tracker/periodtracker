const { getDefaultConfig } = require('expo/metro-config')

const CMS_URL = process.env.EXPO_PUBLIC_API_BASE_CMS_URL || 'https://cms-dev.okyapp.info'

const config = getDefaultConfig(__dirname)

// Development on the web: the browser may not read the CMS directly, so /cms passes it on
config.server.enhanceMiddleware = (middleware) => async (request, response, next) => {
  if (request.method !== 'GET' || !request.url.startsWith('/cms/mobile/')) {
    return middleware(request, response, next)
  }
  try {
    const answer = await fetch(CMS_URL + request.url.slice('/cms'.length))
    response.statusCode = answer.status
    response.setHeader('Content-Type', answer.headers.get('Content-Type') ?? 'application/json')
    response.end(Buffer.from(await answer.arrayBuffer()))
  } catch {
    response.statusCode = 502
    response.end()
  }
}

module.exports = config
