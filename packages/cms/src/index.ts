import 'reflect-metadata'
import { randomBytes } from 'crypto'
import { safeRequestPath } from './helpers/safeUtils'
import { createConnection, getConnection } from 'typeorm'
import express, { NextFunction, Request, Response } from 'express'
import * as bodyParser from 'body-parser'
import { Routes } from './routes'
import passport from 'passport'
import flash from 'connect-flash'
import i18n from 'i18n'
import cors from 'cors'
import { Strategy } from 'passport-local'
import cookieParser from 'cookie-parser'
import { Authentication } from './access/authentication'
import * as admin from 'firebase-admin'
import { env } from './env'
import ormconfig from '../ormconfig'
import { DataController } from './controller/DataController'
import path from 'path'
import { cmsLocales, defaultLocale } from '@oky/core'
import { ArticleVoiceOverController } from './controller/ArticleVoiceOverController'
import helmet from 'helmet'
import { requestLogger } from './middleware/requestLogger'
import { errorLogger } from './middleware/errorLogger'
import { responseTimeTracker } from './middleware/responseTimeTracker'
import { MonitoringController } from './controller/MonitoringController'
import { HealthController } from './controller/HealthController'
import { DiagnosticsController } from './controller/DiagnosticsController'
import { healthCheckService } from './services/healthCheckService'
import { crashAnalysisService } from './services/crashAnalysisService'
import { crashDetector, crashExceptionCapture } from './middleware/crashDetector'
import { requestTimeout } from './middleware/requestTimeout'
import {
  BANNER_BODY_LIMIT,
  BODY_LIMIT,
  BODY_PARAMETER_LIMIT,
  MOBILE_BODY_LIMIT,
  payloadTooLarge,
  rateLimit,
  singleFileUpload,
  SPREADSHEET_MAX_BYTES,
  SUGGESTION_RATE_MAX,
  SUGGESTION_RATE_WINDOW,
  VOICE_OVER_MAX_BYTES,
} from './middleware/requestLimits'
import { sessionCookie, sessionExpiry } from './middleware/session'
import { requireFeature } from './middleware/featureFlag'
import { withRetry } from './helpers/retry'
import { firebaseCredential } from './helpers/firebaseCredential'
import { logger } from './logger'

withRetry(() => createConnection(ormconfig), {
  maxRetries: 5,
  baseDelay: 2000,
  maxDelay: 30000,
  label: 'Database connection',
})
  .then(() => {
    const app = express()
    app.set('view engine', 'ejs')
    app.set('views', __dirname + '/views')
    // TLS ends before the CMS: trust the proxies' X-Forwarded-* headers so the
    // request counts as HTTPS (secure session cookie) and req.ip is the client
    app.set('trust proxy', env.app.trustProxy)
    // Views read the feature flags to hide what is not live yet
    app.locals.features = env.features

    // Security headers
    app.use((_req, res, next) => {
      res.locals.cspNonce = randomBytes(18).toString('base64')
      next()
    })

    app.use(
      helmet({
        contentSecurityPolicy: {
          directives: {
            defaultSrc: ["'self'"],
            scriptSrc: [
              "'self'",
              (_req, res) => `'nonce-${(res as Response).locals.cspNonce}'`,
              'https://cdnjs.cloudflare.com',
              'https://code.jquery.com',
              'https://maxcdn.bootstrapcdn.com',
              'https://cdn.datatables.net',
              'https://cdn.amcharts.com',
              'https://www.amcharts.com',
            ],
            styleSrc: [
              "'self'",
              "'unsafe-inline'",
              'https://stackpath.bootstrapcdn.com',
              'https://cdnjs.cloudflare.com',
              'https://fonts.googleapis.com',
              'https://cdn.datatables.net',
            ],
            fontSrc: ["'self'", 'https://fonts.gstatic.com', 'https://cdnjs.cloudflare.com'],
            imgSrc: ["'self'", 'data:'],
            // Allow the CDN origins so the browser can fetch the .map source
            // maps for the vendored libraries (axios, popper, bootstrap, etc.)
            // without CSP "connect-src" violations when DevTools is open.
            connectSrc: [
              "'self'",
              'https://cdnjs.cloudflare.com',
              'https://code.jquery.com',
              'https://maxcdn.bootstrapcdn.com',
              'https://stackpath.bootstrapcdn.com',
              'https://cdn.datatables.net',
            ],
            frameAncestors: ["'none'"],
          },
        },
      }),
    )

    // ======================= Health Check Endpoints =============================
    const healthController = new HealthController()
    app.get('/health', (req, res) => healthController.health(req, res))
    app.get('/health/live', (req, res) => healthController.live(req, res))
    app.get('/health/ready', (req, res) => healthController.ready(req, res))

    // ======================= Crash Analysis =============================
    app.use(crashDetector)

    // ======================= Request Timeout =============================
    app.use(requestTimeout())

    // ======================= Monitoring =============================
    app.use(responseTimeTracker)

    // ======================= Logging =============================
    app.use(requestLogger)

    app.use(express.static(__dirname + '/public'))
    i18n.configure({
      locales: cmsLocales,
      directory: path.join(
        path.dirname(require.resolve('@oky/core/package.json')),
        'src/common/translations',
      ),
      defaultLocale,
      cookie: 'i18n',
      updateFiles: false,
    })

    app.use(i18n.init)
    // ======================= Passport Configuration =============================
    app.use(cookieParser())
    app.use(sessionCookie(env.app.secret, env.isProduction))
    app.use(sessionExpiry)
    app.use(passport.initialize())
    app.use(passport.session())
    app.use(flash())

    passport.use(new Strategy(Authentication.authenticate))
    passport.serializeUser<any, any>(Authentication.serializeUser)
    passport.deserializeUser<any, any>(Authentication.deserializeUser)

    app.use((req, res, next) => {
      // @ts-ignore
      res.locals.globalErrors = req.flash('error')
      res.locals.currentUser = req.user
      i18n.setLocale(req, req.user ? req.user.lang : defaultLocale)
      next()
    })

    // ======================= i18n Configuration =============================
    Routes.forEach((route) => {
      if (route.isPublic) {
        return
      }
      app.use(route.route, Authentication.isLoggedIn)
    })

    // ======================= Body parsing =============================
    // After the login check, so a protected route never reads an anonymous body
    app.post(
      '/mobile/suggestions',
      rateLimit({ windowMs: SUGGESTION_RATE_WINDOW, max: SUGGESTION_RATE_MAX }),
    )
    app.use(
      '/mobile',
      bodyParser.json({ limit: MOBILE_BODY_LIMIT }),
      bodyParser.urlencoded({ limit: MOBILE_BODY_LIMIT, extended: true }),
    )
    app.use(
      '/about-banner-management',
      bodyParser.urlencoded({ limit: BANNER_BODY_LIMIT, extended: true }),
    )
    app.use(bodyParser.json({ limit: BODY_LIMIT }))
    app.use(
      bodyParser.urlencoded({
        limit: BODY_LIMIT,
        extended: true,
        parameterLimit: BODY_PARAMETER_LIMIT,
      }),
    )

    if (env.isDevelopment) {
      // Enable web to use all routes
      app.use('/mobile', cors())
    } else {
      app.use('/mobile/suggestions', cors())
      // Version 9 also runs in a browser. The articles are public and the same for everyone.
      app.use('/mobile/articles', cors({ methods: 'GET' }))
    }
    admin.initializeApp({
      credential: firebaseCredential(env.firebase.serviceAccountBase64),
      storageBucket: env.storage.bucket,
      // databaseURL: 'https://oky-app.firebaseio.com', // @TODO:PH
    })
    // ============================ Feature flags  ================================
    app.use('/api/voice-over', requireFeature('voiceOver'))
    app.use('/api/content-filter', requireFeature('contentFilter'))
    app.use('/api/age-restriction', requireFeature('ageRestrictionLevels'))

    // ============================ Upload  =======================================

    const spreadsheetUpload = singleFileUpload(SPREADSHEET_MAX_BYTES).single('spreadsheet')
    // Express 4 ignores the promise an async handler returns: hand its
    // rejection to the error middleware, or the request hangs until the timeout
    const forwardErrors = (
      handler: (req: Request, res: Response, next: NextFunction) => Promise<unknown>,
    ) => (req: Request, res: Response, next: NextFunction) => handler(req, res, next).catch(next)
    const dataController = new DataController()
    app.post(
      '/data/upload-content-sheet',
      spreadsheetUpload,
      forwardErrors(dataController.uploadContentSheet),
    )
    app.post(
      '/data/upload-app-translations-sheet',
      spreadsheetUpload,
      forwardErrors(dataController.uploadAppTranslationsSheet),
    )
    app.post(
      '/data/upload-cms-translations-sheet',
      spreadsheetUpload,
      forwardErrors(dataController.uploadCmsTranslationsSheet),
    )
    app.post(
      '/data/upload-countries-sheet',
      spreadsheetUpload,
      forwardErrors(dataController.uploadCountriesSheet),
    )
    app.post(
      '/data/upload-provinces-sheet',
      spreadsheetUpload,
      forwardErrors(dataController.uploadProvincesSheet),
    )

    const voiceOverController = new ArticleVoiceOverController()

    // Audio
    app.post(
      '/api/voice-over/article/upload',
      singleFileUpload(VOICE_OVER_MAX_BYTES).single('file'),
      forwardErrors(voiceOverController.upload),
    )

    // ============================ Routes  =======================================
    Routes.forEach((route) => {
      ;(app as any)[route.method](route.route, (req: Request, res: Response, next: any) => {
        try {
          const result = new (route.controller as any)()[route.action](req, res, next)
          if (result instanceof Promise) {
            result
              .then((_result) => {
                if (_result !== null && _result !== undefined && !res.headersSent) {
                  res.send(_result)
                }
              })
              .catch((error: Error) => {
                logger.error('Route handler error', {
                  method: req.method,
                  url: safeRequestPath(req.originalUrl),
                  action: route.action,
                  controller: route.controller?.name,
                  message: error?.message,
                  stack: error?.stack,
                })
                if (!res.headersSent) {
                  next(error)
                }
              })
          } else if (result !== null && result !== undefined && !res.headersSent) {
            res.json(result)
          }
        } catch (syncError) {
          logger.error('Route handler sync error', {
            method: req.method,
            url: safeRequestPath(req.originalUrl),
            action: route.action,
            controller: route.controller?.name,
            message: (syncError as Error)?.message,
          })
          if (!res.headersSent) {
            next(syncError)
          }
        }
      })
    })

    // ======================= Monitoring Endpoints ====================
    app.use(['/monitoring', '/diagnostics'], (req, res, next) => {
      res.setHeader('Cache-Control', 'private, no-store')
      if (!req.isAuthenticated()) {
        res.status(401).json({ error: 'Authentication required' })
        return
      }
      if (req.user?.type !== 'superAdmin') {
        res.status(403).json({ error: 'Super admin access required' })
        return
      }
      next()
    })
    const monitoringController = new MonitoringController()
    app.get('/monitoring/health', (req, res, next) => monitoringController.health(req, res, next))
    app.get('/monitoring/metrics', (req, res, next) => monitoringController.metrics(req, res, next))
    app.get('/monitoring/routes', (req, res, next) => monitoringController.routes(req, res, next))
    app.get('/monitoring/slow-routes', (req, res, next) =>
      monitoringController.slowRoutes(req, res, next),
    )

    // ======================= Diagnostics Endpoints ====================
    const diagnosticsController = new DiagnosticsController()
    app.get('/diagnostics/report', (req, res) => diagnosticsController.report(req, res))
    app.get('/diagnostics/exceptions', (req, res) => diagnosticsController.exceptions(req, res))
    app.get('/diagnostics/memory', (req, res) => diagnosticsController.memory(req, res))
    app.get('/diagnostics/timeouts', (req, res) => diagnosticsController.timeouts(req, res))
    app.get('/diagnostics/endpoints', (req, res) => diagnosticsController.endpoints(req, res))

    // ======================= Request Limits =============================
    app.use(payloadTooLarge)

    // ======================= Crash Exception Capture ====================
    app.use(crashExceptionCapture)

    // ======================= Error Logging =============================
    app.use(errorLogger)

    const port = env.api.port || 5000
    const server = app.listen(port, () => {
      healthCheckService.markServiceReady()
      crashAnalysisService.startMemorySampling()
      logger.info(`Server started on port ${port}`)
    })

    // ======================= Graceful Shutdown =============================
    const gracefulShutdown = (signal: string) => {
      logger.info(`${signal} received — starting graceful shutdown`)
      healthCheckService.markServiceNotReady()
      crashAnalysisService.stopMemorySampling()

      server.close(() => {
        logger.info('HTTP server closed')
        getConnection()
          .close()
          .then(() => {
            logger.info('Database connection closed')
            process.exit(0)
          })
          .catch((err) => {
            logger.error('Error closing database connection', { error: err?.message })
            process.exit(1)
          })
      })

      // Force exit if graceful shutdown takes too long
      setTimeout(() => {
        logger.error('Graceful shutdown timed out — forcing exit')
        process.exit(1)
      }, 30000)
    }

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'))
    process.on('SIGINT', () => gracefulShutdown('SIGINT'))

    // ======================= Crash Capture (process-level) ==================
    process.on('uncaughtException', (error) => {
      logger.error('Uncaught exception', { message: error?.message, stack: error?.stack })
      crashAnalysisService.recordException('PROCESS', 'uncaughtException', error, 500)
      gracefulShutdown('uncaughtException')
    })

    process.on('unhandledRejection', (reason: any) => {
      const error = reason instanceof Error ? reason : new Error(String(reason))
      logger.error('Unhandled rejection', { message: error.message, stack: error.stack })
      crashAnalysisService.recordException('PROCESS', 'unhandledRejection', error, 500)
    })
  })
  .catch((error) =>
    logger.error('Failed to start server', { error: error?.message, stack: error?.stack }),
  )
