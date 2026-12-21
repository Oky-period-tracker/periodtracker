import 'reflect-metadata'
import { plainToClass } from 'class-transformer'
import { validateSync } from 'class-validator'
import { EditInfoRequest } from 'interfaces/api/controllers/account/requests/EditInfoRequest'
import { PreferencesRequest } from 'interfaces/api/controllers/account/requests/PreferencesRequest'

const errorsOf = (Request: new () => object, values: object) =>
  validateSync(plainToClass(Request, values)).map(({ property }) => property)

const version8Edit = {
  name: 'Amina',
  dateOfBirth: '2012-01-01T00:00:00.000Z',
  gender: 'Female',
  location: 'Urban',
  secretQuestion: 'favourite_actor',
}

describe('EditInfoRequest', () => {
  it('accepts a request of version 8, without country and province', () => {
    expect(errorsOf(EditInfoRequest, version8Edit)).toEqual([])
  })

  it('accepts only the changed values', () => {
    expect(errorsOf(EditInfoRequest, { province: '2' })).toEqual([])
    expect(errorsOf(EditInfoRequest, { name: 'Al' })).toEqual(['name'])
  })

  it('accepts a country and a province, but not empty ones', () => {
    expect(errorsOf(EditInfoRequest, { ...version8Edit, country: 'MA', province: '0' })).toEqual([])
    expect(errorsOf(EditInfoRequest, { ...version8Edit, country: '', province: 1 })).toEqual([
      'country',
      'province',
    ])
  })
})

describe('PreferencesRequest', () => {
  it.each([[{ avatar: 'nur' }], [{ theme: 'hills' }], [{ avatar: 'nur', theme: 'hills' }]])(
    'accepts %j',
    (values) => expect(errorsOf(PreferencesRequest, values)).toEqual([]),
  )

  it.each([[{ avatar: '' }], [{ theme: { a: 1 } }], [{ avatar: 'x'.repeat(51) }]])(
    'rejects %j',
    (values) => expect(errorsOf(PreferencesRequest, values)).toHaveLength(1),
  )
})
