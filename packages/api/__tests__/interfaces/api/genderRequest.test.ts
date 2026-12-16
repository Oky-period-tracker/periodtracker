import 'reflect-metadata'
import { plainToClass } from 'class-transformer'
import { validateSync } from 'class-validator'
import { EditInfoRequest } from 'interfaces/api/controllers/account/requests/EditInfoRequest'
import { SignupRequest } from 'interfaces/api/controllers/account/requests/SignupRequest'

const requests: [string, new () => object][] = [
  ['SignupRequest', SignupRequest],
  ['EditInfoRequest', EditInfoRequest],
]

const isGenderAccepted = (Request: new () => object, gender: string) =>
  !validateSync(plainToClass(Request, { gender })).some((error) => error.property === 'gender')

describe.each(requests)('gender in %s', (_name, Request) => {
  it.each(['Male', 'Female', 'Other', 'Prefer not to say'])('accepts "%s"', (gender) => {
    expect(isGenderAccepted(Request, gender)).toBe(true)
  })

  it.each(['', 'Unknown'])('rejects "%s"', (gender) => {
    expect(isGenderAccepted(Request, gender)).toBe(false)
  })
})
