import { OkyUserApplicationService } from '../../../src/application/oky/OkyUserApplicationService'
import { SignupCommand } from '../../../src/application/oky/commands/SignupCommand'
import { AuthenticationService } from '../../../src/domain/oky/AuthenticationService'
import { OkyUserRepository } from '../../../src/domain/oky/OkyUserRepository'

describe('OkyUserApplicationService', () => {
  let authenticationService: AuthenticationService
  let okyUserRepository: OkyUserRepository
  let okyUserApplicationService: OkyUserApplicationService
  const mockOkyUser = {
    id: '123',
    name: 'aaa',
    resetPassword: jest.fn(),
    deleteFromPassword: jest.fn(),
    replaceStore: jest.fn(),
    editInfo: jest.fn(),
    hasName: jest.fn(),
    savePreferences: jest.fn(),
    editSecretAnswer: jest.fn(),
  }

  beforeEach(() => {
    okyUserRepository = {
      nextIdentity: jest.fn(),
      byId: jest.fn(),
      byName: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
    } as OkyUserRepository

    authenticationService = new AuthenticationService()
    authenticationService.setRepository(okyUserRepository)

    authenticationService.authenticateUser = jest.fn()

    okyUserApplicationService = new OkyUserApplicationService()
    okyUserApplicationService.setAuthenticationService(authenticationService)
    okyUserApplicationService.setRepository(okyUserRepository)
  })

  describe('userDescriptor', () => {
    it('should return null if user is not found', async () => {
      ;(okyUserRepository.byName as jest.Mock).mockResolvedValueOnce(null)

      const result = await okyUserApplicationService.userDescriptor('nonexistent')

      expect(result).toBeNull()
    })

    it('should return user descriptor if user is found', async () => {
      const mockUser = {
        getId: jest.fn().mockReturnValue('id123'),
        getMemorableQuestion: jest.fn().mockReturnValue('What is your favorite color?'),
      }
      ;(okyUserRepository.byName as jest.Mock).mockResolvedValueOnce(mockUser)

      const result = await okyUserApplicationService.userDescriptor('existingUser')

      expect(result).toEqual({
        id: 'id123',
        secretQuestion: 'What is your favorite color?',
      })
    })
  })

  describe('signup', () => {
    it('should successfully signup a new user', async () => {
      ;(okyUserRepository.nextIdentity as jest.Mock).mockResolvedValue('newId')
      ;(okyUserRepository.byId as jest.Mock).mockResolvedValue(null)
      ;(okyUserRepository.byName as jest.Mock).mockResolvedValue(null)
      ;(okyUserRepository.save as jest.Mock).mockResolvedValue('someValue')

      const command: SignupCommand = {
        preferredId: '123e4567-e89b-42d3-a456-426614174000',
        name: 'aaa',
        plainPassword: 'aaa',
        secretQuestion: 'favourite_actor',
        secretAnswer: 'a',
        gender: 'Female',
        location: 'Urban',
        country: 'AF',
        province: '0',
        dateOfBirth: new Date(),
        dateSignedUp: new Date().toISOString(),
        dateAccountSaved: new Date().toISOString(),
        metadata: null
      }

      const result = await okyUserApplicationService.signup(command)
      expect(result).toBe('someValue')
    })

    it('should fail if the username is already taken', async () => {
      ;(okyUserRepository.byName as jest.Mock).mockResolvedValue({
        // Simulate an existing user
      })
      const command: SignupCommand = {
        preferredId: '123e4567-e89b-42d3-a456-426614174000',
        name: 'aaa',
        plainPassword: 'aaa',
        secretQuestion: 'favourite_actor',
        secretAnswer: 'a',
        gender: 'Female',
        location: 'Urban',
        country: 'AF',
        province: '0',
        dateOfBirth: new Date(),
        dateSignedUp: new Date().toISOString(),
        dateAccountSaved: new Date().toISOString(),
        metadata: null
      }

      await expect(okyUserApplicationService.signup(command)).rejects.toThrow(
        'User with this name already exists',
      )
    })
  })

  describe('login', () => {
    it('should successfully login a user', async () => {
      ;(authenticationService.authenticateUser as jest.Mock).mockResolvedValue('someValue')

      const result = await okyUserApplicationService.login({
        name: 'aaa',
        password: 'aaa',
      })

      expect(result).toBe('someValue')
    })

    it('should fail if the username is not found', async () => {
      ;(okyUserRepository.byName as jest.Mock).mockResolvedValue(null)

      const result = await okyUserApplicationService.login({
        name: 'aaa',
        password: 'aaa',
      })

      expect(result).toBeUndefined()
    })
  })

  describe('resetPassword', () => {
    it('should successfully reset password', async () => {
      ;(okyUserRepository.nextIdentity as jest.Mock).mockResolvedValue('newId')
      ;(okyUserRepository.byId as jest.Mock).mockResolvedValue(null)
      ;(okyUserRepository.byName as jest.Mock).mockResolvedValue(null)
      ;(okyUserRepository.save as jest.Mock).mockResolvedValue(mockOkyUser)

      const command: SignupCommand = {
        preferredId: '123e4567-e89b-42d3-a456-426614174000',
        name: 'aaa',
        plainPassword: 'aaa',
        secretQuestion: 'favourite_actor',
        secretAnswer: 'a',
        gender: 'Female',
        location: 'Urban',
        country: 'AF',
        province: '0',
        dateOfBirth: new Date(),
        dateSignedUp: new Date().toISOString(),
        dateAccountSaved: new Date().toISOString(),
        metadata: null
      }

      const okyUser = await okyUserApplicationService.signup(command)

      expect(okyUser).toBe(mockOkyUser)
      ;(okyUserRepository.byName as jest.Mock).mockResolvedValue(mockOkyUser)

      const result = await okyUserApplicationService.resetPassword({
        userName: 'aaa',
        secretAnswer: 'a',
        newPassword: 'bbb',
      })

      expect(result).toBe(mockOkyUser)
      expect(mockOkyUser.resetPassword).toHaveBeenCalledWith('a', 'bbb')
    })

    it('should fail if the user is not found', async () => {
      ;(okyUserRepository.byId as jest.Mock).mockResolvedValue(null)
      await expect(
        okyUserApplicationService.resetPassword({
          userName: 'aaa',
          secretAnswer: 'a',
          newPassword: 'bbb',
        }),
      ).rejects.toThrow("User with this name doesn't exists")
    })
  })

  describe('deleteUser', () => {
    it('should successfully delete a user', async () => {
      ;(okyUserRepository.byId as jest.Mock).mockResolvedValue(mockOkyUser)
      ;(okyUserRepository.delete as jest.Mock).mockResolvedValue(undefined)

      const result = await okyUserApplicationService.deleteUser({ userId: 'someUserId' })

      expect(result).toBe(undefined)
      expect(okyUserRepository.byId).toHaveBeenCalledWith('someUserId')
      expect(okyUserRepository.delete).toHaveBeenCalledWith(mockOkyUser)
    })

    it('should not fail if the user is not found', async () => {
      ;(okyUserRepository.byId as jest.Mock).mockResolvedValue(null)

      const result = await okyUserApplicationService.deleteUser({ userId: 'someNonExistingUserId' })

      expect(result).toBeUndefined()
      expect(okyUserRepository.byId).toHaveBeenCalledWith('someNonExistingUserId')
      expect(okyUserRepository.delete).not.toHaveBeenCalled()
    })
  })

  describe('deleteUserFromPassword', () => {
    it('should successfully delete a user from password', async () => {
      ;(okyUserRepository.nextIdentity as jest.Mock).mockResolvedValue('newId')
      ;(okyUserRepository.byId as jest.Mock).mockResolvedValue(null)
      ;(okyUserRepository.byName as jest.Mock).mockResolvedValue(mockOkyUser)
      ;(okyUserRepository.save as jest.Mock).mockResolvedValue(mockOkyUser)
      ;(okyUserRepository.byId as jest.Mock).mockResolvedValue(mockOkyUser)
      ;(okyUserRepository.delete as jest.Mock).mockResolvedValue(undefined)

      const result = await okyUserApplicationService.deleteUserFromPassword({
        userName: 'aaa',
        password: 'aaa',
      })

      expect(result).toBe(undefined)
      expect(okyUserRepository.byName).toHaveBeenCalledWith('aaa')
      expect(mockOkyUser.deleteFromPassword).toHaveBeenCalled()
    })

    it('should not fail if the user is not found', async () => {
      ;(okyUserRepository.byId as jest.Mock).mockResolvedValue(null)

      const result = await okyUserApplicationService.deleteUser({ userId: 'someNonExistingUserId' })

      expect(result).toBeUndefined()
      expect(okyUserRepository.byId).toHaveBeenCalledWith('someNonExistingUserId')
      expect(okyUserRepository.delete).not.toHaveBeenCalled()
    })
  })

  describe('replaceStore', () => {
    it('should successfully replace store', async () => {
      ;(okyUserRepository.byId as jest.Mock).mockResolvedValue(mockOkyUser)
      ;(okyUserRepository.save as jest.Mock).mockResolvedValue(mockOkyUser)

      const result = await okyUserApplicationService.replaceStore({
        userId: 'someUserId',
        storeVersion: 1,
        appState: { some: 'appState' },
      })

      expect(result).toBe(mockOkyUser)
      expect(okyUserRepository.byId).toHaveBeenCalledWith('someUserId')
      expect(mockOkyUser.replaceStore).toHaveBeenCalledWith(1, { some: 'appState' })
    })

    it('should throw an error if the user is not found', async () => {
      ;(okyUserRepository.byId as jest.Mock).mockResolvedValue(null)

      try {
        await okyUserApplicationService.replaceStore({
          userId: 'someUserId',
          storeVersion: 1,
          appState: { some: 'appState' },
        })
        fail('should have thrown an error')
      } catch (e) {
        expect(e.message).toBe(`Cannot replace store for missing someUserId user`)
      }

      expect(okyUserRepository.byId).toHaveBeenCalledWith('someUserId')
    })
  })

  describe('editInfo', () => {
    it('should successfully edit info', async () => {
      ;(okyUserRepository.byId as jest.Mock).mockResolvedValue(mockOkyUser)
      ;(okyUserRepository.save as jest.Mock).mockResolvedValue(mockOkyUser)

      const command = {
        userId: 'someUserId',
        name: 'bbb',
        dateOfBirth: new Date(),
        location: 'Urban',
        gender: 'Male' as const,
        secretQuestion: 'favourite_actor',
       metadata: {  
        periodDates: {
          date: new Date().toISOString(),
          mlGenerated: false,
          userVerified: true,
        }
      }
      }

      const result = await okyUserApplicationService.editInfo(command)

      expect(result).toBe(mockOkyUser)
      expect(okyUserRepository.byId).toHaveBeenCalledWith('someUserId')
      expect(mockOkyUser.editInfo).toHaveBeenCalledWith({ ...command, userId: undefined })
    })

    it('should throw an error if the user is not found', async () => {
      ;(okyUserRepository.byId as jest.Mock).mockResolvedValue(null)

      try {
        const command = {
          userId: 'someUserId',
          name: 'bbb',
          dateOfBirth: new Date(),
          location: 'Urban',
          gender: 'Male' as const,
          secretQuestion: 'favourite_actor',
          metadata: {  
          periodDates: {
            date: new Date().toISOString(),
            mlGenerated: false,
            userVerified: true,
          }
        }
        }

        await okyUserApplicationService.editInfo(command)
        fail('should have thrown an error')
      } catch (e) {
        expect(e.message).toBe(`Cannot edit info for missing someUserId user`)
      }

      expect(okyUserRepository.byId).toHaveBeenCalledWith('someUserId')
    })
  })

  describe('editInfo with a name that is already used', () => {
    const command = {
      userId: '123',
      name: 'bbb',
      dateOfBirth: new Date(),
      location: 'Urban',
      gender: 'Male' as const,
      secretQuestion: 'favourite_actor',
    }

    beforeEach(() => {
      mockOkyUser.editInfo.mockClear()
      ;(okyUserRepository.byId as jest.Mock).mockResolvedValue(mockOkyUser)
      ;(okyUserRepository.byName as jest.Mock).mockResolvedValue({ id: '456' })
    })

    it('refuses to change to it', async () => {
      mockOkyUser.hasName.mockResolvedValue(false)
      await expect(okyUserApplicationService.editInfo(command)).rejects.toMatchObject({
        httpCode: 409,
      })
      expect(mockOkyUser.editInfo).not.toHaveBeenCalled()
      expect(okyUserRepository.save).not.toHaveBeenCalled()
    })

    it('does not look for a name when it is left out', async () => {
      mockOkyUser.hasName.mockClear()
      await okyUserApplicationService.editInfo({ userId: '123', province: '2' })
      expect(mockOkyUser.hasName).not.toHaveBeenCalled()
      expect(okyUserRepository.byName).not.toHaveBeenCalled()
      expect(mockOkyUser.editInfo).toHaveBeenCalledWith({ province: '2' })
    })

    it('refuses a country that is not a text', async () => {
      mockOkyUser.hasName.mockResolvedValue(true)
      const bad = { ...command, country: { a: 1 } as unknown as string }
      await expect(okyUserApplicationService.editInfo(bad)).rejects.toMatchObject({ httpCode: 400 })
      expect(okyUserRepository.save).not.toHaveBeenCalled()
    })

    it('still accepts other changes from two people who already share a name', async () => {
      mockOkyUser.hasName.mockResolvedValue(true)
      await okyUserApplicationService.editInfo(command)
      expect(mockOkyUser.editInfo).toHaveBeenCalled()
    })
  })

  describe('savePreferences', () => {
    it('saves them for this user', async () => {
      ;(okyUserRepository.byId as jest.Mock).mockResolvedValue(mockOkyUser)
      await okyUserApplicationService.savePreferences({ userId: '123', theme: 'hills' })
      expect(mockOkyUser.savePreferences).toHaveBeenCalledWith({ theme: 'hills' })
      expect(okyUserRepository.save).toHaveBeenCalledWith(mockOkyUser)
    })

    it.each([{ theme: { a: 1 } }, { avatar: '' }, { avatar: 'x'.repeat(51) }])(
      'refuses %j',
      async (bad) => {
        ;(okyUserRepository.byId as jest.Mock).mockResolvedValue(mockOkyUser)
        await expect(
          okyUserApplicationService.savePreferences({ userId: '123', ...(bad as object) }),
        ).rejects.toMatchObject({ httpCode: 400 })
        expect(okyUserRepository.save).not.toHaveBeenCalled()
      },
    )

    it('fails when the user is not found', async () => {
      ;(okyUserRepository.byId as jest.Mock).mockResolvedValue(null)
      await expect(
        okyUserApplicationService.savePreferences({ userId: '123', theme: 'hills' }),
      ).rejects.toMatchObject({ httpCode: 404 })
    })
  })

  describe('editSecretAnswer', () => {
    it('should successfully edit secret answer', async () => {
      ;(okyUserRepository.byId as jest.Mock).mockResolvedValue(mockOkyUser)
      ;(okyUserRepository.save as jest.Mock).mockResolvedValue(mockOkyUser)

      const command = {
        userId: 'someUserId',
        previousSecretAnswer: 'a',
        nextSecretAnswer: 'b',
      }

      const result = await okyUserApplicationService.editSecretAnswer(command)

      expect(result).toBe(mockOkyUser)
      expect(okyUserRepository.byId).toHaveBeenCalledWith('someUserId')
      expect(mockOkyUser.editSecretAnswer).toHaveBeenCalledWith('a', 'b')
    })

    it('should throw an error if the user is not found', async () => {
      ;(okyUserRepository.byId as jest.Mock).mockResolvedValue(null)

      try {
        const command = {
          userId: 'someUserId',
          previousSecretAnswer: 'a',
          nextSecretAnswer: 'b',
        }

        await okyUserApplicationService.editSecretAnswer(command)
        fail('should have thrown an error')
      } catch (e) {
        expect(e.message).toBe(`Cannot edit info for missing someUserId user`)
      }

      expect(okyUserRepository.byId).toHaveBeenCalledWith('someUserId')
    })
  })
})
