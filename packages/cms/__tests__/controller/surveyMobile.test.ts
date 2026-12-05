import { createConnection, Connection } from 'typeorm'
import { v4 as uuid } from 'uuid'
import { Survey } from '../../src/entity/Survey'
import { Question } from '../../src/entity/Question'
import { SurveyController } from '../../src/controller/SurveyController'

let mockConnection: Connection
jest.mock('typeorm', () => ({
  ...jest.requireActual('typeorm'),
  getManager: () => mockConnection.manager,
  getRepository: (entity: any) => mockConnection.getRepository(entity),
}))
jest.mock('../../src/logger', () => ({
  logger: { info: jest.fn(), warn: jest.fn(), error: jest.fn() },
}))

// Run against an isolated PostgreSQL instance; every object belongs to a unique test schema.
const databaseTests = process.env.CMS_TEST_DATABASE_SOCKET ? describe : describe.skip
const schema = `survey_mobile_test_${process.pid}_${Date.now()}`
const request = (lang: string): any => ({ params: { lang }, query: {} })

databaseTests('mobile surveys API with PostgreSQL', () => {
  let controller: SurveyController
  beforeAll(async () => {
    mockConnection = await createConnection({
      name: schema,
      type: 'postgres',
      host: process.env.CMS_TEST_DATABASE_SOCKET,
      port: Number(process.env.CMS_TEST_DATABASE_PORT),
      username: process.env.USER,
      database: 'postgres',
      schema,
      entities: [Survey, Question],
      synchronize: false,
      logging: false,
    })
    await mockConnection.query(`CREATE SCHEMA ${schema}`)
    await mockConnection.synchronize()
    controller = new SurveyController()
  })
  beforeEach(async () => {
    await mockConnection.query(`TRUNCATE ${schema}.question, ${schema}.survey CASCADE`)
  })
  afterAll(async () => {
    if (mockConnection?.isConnected) {
      await mockConnection.query(`DROP SCHEMA ${schema} CASCADE`)
      await mockConnection.close()
    }
  })

  // Saved the way the CMS saves a survey: the survey row keeps its question
  // fields empty and the questions go to the question table.
  async function survey(values: Partial<Survey>, questions: string[]) {
    const saved = await mockConnection.getRepository(Survey).save({
      id: uuid(),
      question: '',
      option1: '',
      option2: '',
      option3: '',
      option4: '',
      option5: '',
      response: '',
      is_multiple: true,
      isAgeRestricted: false,
      live: true,
      lang: 'en',
      ...values,
    })
    for (const [index, text] of questions.entries()) {
      await mockConnection.getRepository(Question).save({
        id: uuid(),
        question: text,
        option1: 'Yes',
        option2: 'No',
        option3: '',
        option4: '',
        option5: '',
        response: '',
        is_multiple: true,
        next_question: '{}',
        sort_number: String(index),
        surveyId: saved.id,
      })
    }
    return saved
  }

  it('returns the live surveys of the language with their questions and options', async () => {
    const older = await survey({ date_created: '2026-09-14 09:30:00' }, ['First', 'Second'])
    const newer = await survey({ date_created: '2026-12-03 08:05:00', isAgeRestricted: true }, [
      'Only',
    ])

    const surveys: any[] = await controller.mobileSurveysByLanguage(
      request('en'),
      {} as any,
      jest.fn(),
    )

    expect(surveys.map((item) => item.id)).toEqual([older.id, newer.id])
    expect(surveys[0].questions.map((item: any) => item.question)).toEqual(['First', 'Second'])
    expect(surveys[0].questions[0].options).toEqual([{ option1: 'Yes' }, { option2: 'No' }])
    expect(surveys[1].isAgeRestricted).toBe(true)
  })

  it('leaves out surveys that are not live, in another language or without questions', async () => {
    const listed = await survey({}, ['Shown'])
    await survey({ live: false }, ['Not live'])
    await survey({ lang: 'es' }, ['Another language'])
    await survey({}, [])

    const surveys: any[] = await controller.mobileSurveysByLanguage(
      request('en'),
      {} as any,
      jest.fn(),
    )

    expect(surveys.map((item) => item.id)).toEqual([listed.id])
  })
})
