import { refreshStore } from '../../../src/redux/actions/appActions'
import { rootReducer } from '../../../src/redux/reducers'
import {
  currentAvatarSelector,
  savedAvatarSelector,
} from '../../../src/redux/selectors/appSelectors'
import { avatarNames, defaultAvatar } from '../../../src/resources/translations'

describe('currentAvatarSelector', () => {
  const initial = rootReducer(undefined, { type: '@@INIT' } as never)

  it('displays the local default without replacing an avatar from another app version', () => {
    const app = { ...initial.app, avatar: 'unknown-avatar' as typeof initial.app.avatar }
    const restored = rootReducer(initial, refreshStore({ userID: 'u1', app }))

    expect(currentAvatarSelector(restored)).toBe(defaultAvatar)
    expect(savedAvatarSelector(restored)).toBe('unknown-avatar')
    expect(restored.app.avatar).toBe('unknown-avatar')
  })

  it.each(avatarNames)('keeps the local avatar %s', (avatar) => {
    const app = { ...initial.app, avatar }
    expect(currentAvatarSelector({ ...initial, app })).toBe(avatar)
  })
})
