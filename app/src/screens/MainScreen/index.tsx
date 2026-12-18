import * as React from 'react'
import { AppState, View, StyleSheet, TouchableOpacity } from 'react-native'
import { ScreenComponent } from '../../navigation/RootNavigator'
import { Carousel } from './components/Carousel'
import { CenterCard } from './components/CenterCard'
import { Wheel } from './components/Wheel'
import { useScreenDimensions } from '../../hooks/useScreenDimensions'
import { DayScrollProvider, useDayScroll } from './DayScrollContext'
import { DayModal } from '../../components/DayModal'
import { CircleProgress } from './components/CircleProgress'
import { Text } from '../../components/Text'
import { Avatar } from '../../components/Avatar'
import { FriendUnlockModal } from '../../components/FriendUnlockModal'
import { TutorialProvider, useTutorial } from './TutorialContext'
import { TutorialTextbox } from './components/TutorialTextbox'
import { TutorialArrow } from './components/TutorialArrow'
import { TutorialFeature } from './components/TutorialFeature'
import { useFocusEffect, useIsFocused } from '@react-navigation/native'
import { useFetchSurvey } from '../../hooks/useFetchSurvey'
import { useLoading, useStopLoadingEffect } from '../../contexts/LoadingProvider'
import { AvatarMessageProvider } from '../../contexts/AvatarMessageContext'
import { IS_ANDROID } from '../../services/device'
import { httpClient } from '../../services/HttpClient'
import { User } from '../../types'
import { editUser, setPredictionUpdateSeen } from '../../redux/actions'
import { useDispatch, useSelector } from 'react-redux'
import {
  appTokenSelector,
  currentLocaleSelector,
  currentUserSelector,
  cyclesNumberSelector,
  notificationReminderFrequencySelector,
  predictionUpdateSeenSelector,
} from '../../redux/selectors'
import { generatePeriodDates } from '../../prediction/predictionLogic'
import { usePredictionEngineState } from '../../contexts/PredictionProvider'
import { usePeriodDateUpdate } from '../../hooks/usePeriodDateUpdate'
import { useAvatarCustomization } from '../../hooks/useAvatarCustomization'
import { PeriodReminderModal } from './components/PeriodReminderModal'
import { isReminderDay, likelyStartDays } from '../../services/notificationScheduler'
import { usePeriodReminderSync } from '../../hooks/usePeriodReminderSync'
import { useCalendarPrediction } from '../../hooks/useCalendarMarks'
import { PredictionUpdateModal } from '../../components/PredictionUpdateModal'
import { subscribeToNotificationTaps } from '../../services/periodReminderLocalNotification'

const MainScreen: ScreenComponent<'Home'> = (props) => {
  const { setLoading } = useLoading()
  React.useEffect(() => {
    setLoading(true)
  }, [])

  useFetchSurvey()
  useStopLoadingEffect()

  return (
    <AvatarMessageProvider>
      <DayScrollProvider>
        <TutorialProvider>
          <MainScreenInner {...props} />
        </TutorialProvider>
      </DayScrollProvider>
    </AvatarMessageProvider>
  )
}

const MainScreenInner: ScreenComponent<'Home'> = ({ navigation, route }) => {
  const { selectedItem, onBodyLayout, dayModalVisible, toggleDayModal } = useDayScroll()

  const { setLoading } = useLoading()
  const { width } = useScreenDimensions()

  const { state, step, onTopLeftLayout, onWheelLayout, dispatch: tutorialDispatch } = useTutorial()

  const currentUser = useSelector(currentUserSelector) as User
  const cyclesNumber = useSelector(cyclesNumberSelector)
  const appToken = useSelector(appTokenSelector)
  const reminderFrequency = useSelector(notificationReminderFrequencySelector)
  const locale = useSelector(currentLocaleSelector)
  const reduxDispatch = useDispatch()
  const { handleDayModalResponse, initPeriodDatesIfEmpty } = usePeriodDateUpdate()
  const predictionFullState = usePredictionEngineState()
  const isAvatarCustomizationEnabled = useAvatarCustomization()
  const isFocused = useIsFocused()
  const { marks: calendarMarks } = useCalendarPrediction()
  const syncPeriodReminders = usePeriodReminderSync(calendarMarks)
  // Reminders are rescheduled only when a most likely start day moves, not on every tap
  const likelyStartsKey = likelyStartDays(calendarMarks).join()
  const [friendUnlockModalVisible, setFriendUnlockModalVisible] = React.useState(false)
  const [reminderModalVisible, setReminderModalVisible] = React.useState(false)
  // Once per account: what changed in the predictions. Home's other pop-ups wait for it, and a
  // moment more: iOS can't open a modal while another one is still closing.
  const updateSeen = useSelector(predictionUpdateSeenSelector)
  const [updateGone, setUpdateGone] = React.useState(updateSeen)
  React.useEffect(() => {
    if (!updateSeen || updateGone) return
    const timeout = setTimeout(() => setUpdateGone(true), MODAL_CLOSE_MS)
    return () => clearTimeout(timeout)
  }, [updateSeen, updateGone])
  const friendUnlockModalShownRef = React.useRef(false)
  const reminderModalShownRef = React.useRef(false)

  // Check if friend unlock modal should be shown
  const shouldShowFriendUnlockModal = React.useMemo(() => {
    if (!isAvatarCustomizationEnabled) return false
    if (!currentUser) return false
    const avatar = currentUser.avatar
    // Show modal if cycles >= 3 and avatar is null or customAvatarUnlocked is false
    return (
      cyclesNumber >= 3 &&
      (avatar === null || avatar === undefined || avatar.customAvatarUnlocked === false)
    )
  }, [currentUser, cyclesNumber, isAvatarCustomizationEnabled])

  // Auto start tutorial due to route params
  useFocusEffect(
    React.useCallback(() => {
      if (route.params?.tutorial) {
        setLoading(true, 'please_wait_tutorial', () => {
          tutorialDispatch({ type: 'start', value: route.params?.tutorial })
          // Reset to prevent re-triggering
          navigation.setParams({ tutorial: undefined })
        })
      }
    }, [shouldShowFriendUnlockModal, route.params?.tutorial]),
  )

  // Check when to trigger the modal only when screen is focused
  React.useEffect(() => {
    if (shouldShowFriendUnlockModal && isFocused && !friendUnlockModalShownRef.current) {
      friendUnlockModalShownRef.current = true
      setFriendUnlockModalVisible(true)
    }
  }, [shouldShowFriendUnlockModal, isFocused])

  // Show the in-app period reminder on the reminder day
  const shouldShowReminderModal = React.useMemo(
    () => !!reminderFrequency && isReminderDay(calendarMarks, reminderFrequency),
    [reminderFrequency, calendarMarks],
  )

  // Opening the app from the background or tapping a notification doesn't change navigation
  // focus, so track those separately
  const [reminderCheckAt, setReminderCheckAt] = React.useState(0)
  React.useEffect(() => {
    const check = () => setReminderCheckAt(Date.now())
    const subscription = AppState.addEventListener('change', (appState) => {
      if (appState === 'active') {
        check()
      }
    })
    const unsubscribeTaps = subscribeToNotificationTaps(check)
    return () => {
      subscription.remove()
      unsubscribeTaps()
    }
  }, [])

  // Keep this account's scheduled reminders in line with its latest prediction, language and
  // name, and show the in-app reminder when one of its notifications was waiting for it
  React.useEffect(() => {
    if (!isFocused) {
      return
    }
    let cancelled = false
    syncPeriodReminders(reminderFrequency)
      .then((hadReminder) => {
        if (hadReminder && !cancelled) {
          reminderModalShownRef.current = true
          setReminderModalVisible(true)
        }
      })
      .catch(() => {
        // best effort, retried on the next focus
      })
    return () => {
      cancelled = true
    }
  }, [
    isFocused,
    reminderCheckAt,
    reminderFrequency,
    likelyStartsKey,
    locale,
    currentUser?.name,
  ])

  React.useEffect(() => {
    if (shouldShowReminderModal && isFocused && !reminderModalShownRef.current) {
      reminderModalShownRef.current = true
      setReminderModalVisible(true)
    }
  }, [shouldShowReminderModal, isFocused])

  React.useEffect(() => {
    if (!currentUser?.metadata?.periodDates?.length) {
      const data = generatePeriodDates(predictionFullState)
      updateUserVerifiedDates({ metadata: { periodDates: data } })
      editUserReduxState({ metadata: { periodDates: data } })
    }
  }, [])

  React.useEffect(() => {
    initPeriodDatesIfEmpty()
  }, [])

  const updateUserVerifiedDates = (changes: Partial<User>) => {
    httpClient.updateUserVerifiedDays({
      appToken,
      ...changes,
    })
  }

  const editUserReduxState = (changes: Partial<User>) => {
    reduxDispatch(editUser(changes))
  }

  const handleReminderModalClose = () => {
    setReminderModalVisible(false)
  }

  const handleReminderNavigateToEncyclopedia = () => {
    setReminderModalVisible(false)
    navigation.navigate('encyclopedia' as never)
  }

  const avatarHidden = state.isPlaying && step !== 'avatar'
  const circleProgressHidden = state.isPlaying && step !== 'calendar'
  const wheelHidden = state.isPlaying && step !== 'wheel' && step !== 'wheel_button'
  const centerCardHidden = state.isPlaying && step !== 'wheel' && step !== 'center_card'
  const carouselHidden = state.isPlaying && !['track', 'summary', 'stars'].includes(step ?? '')

  const goToCalendar = () => navigation.navigate('Calendar')

  return (
    <>
      <View style={styles.screen}>
        <View style={styles.body} onLayout={onBodyLayout}>
          <View style={styles.topLeft} onLayout={onTopLeftLayout}>
            <View style={styles.circleProgressContainer}>
              <CircleProgress
                onPress={goToCalendar}
                style={circleProgressHidden && styles.hidden}
              />
              <TouchableOpacity
                onPress={goToCalendar}
                hitSlop={{ top: 5, bottom: 15, left: 10, right: 10 }}
                style={circleProgressHidden && styles.hidden}
              >
                <Text>calendar</Text>
              </TouchableOpacity>
            </View>
            <Avatar style={avatarHidden && styles.hidden} />
          </View>

          <View
            style={[styles.wheelContainer, { width, right: -width / 2 }]}
            onLayout={onWheelLayout}
          >
            <Wheel style={wheelHidden && styles.hidden} />
            <CenterCard style={centerCardHidden && styles.hidden} />
          </View>
        </View>

        <View style={[styles.carouselContainer, carouselHidden && styles.hidden]}>
          <Carousel />
        </View>

        <TutorialArrow />
        <TutorialTextbox />
        <TutorialFeature />
      </View>
      {selectedItem && (
        <View>
          <DayModal
            visible={dayModalVisible}
            toggleVisible={toggleDayModal}
            data={selectedItem}
            hideLaunchButton={false}
            onHandleResponse={handleDayModalResponse} // Pass the method as a prop
          />
        </View>
      )}
      <PredictionUpdateModal
        visible={!updateSeen && isFocused && !state.isPlaying}
        onClose={() => reduxDispatch(setPredictionUpdateSeen())}
      />
      <View>
        <FriendUnlockModal
          visible={friendUnlockModalVisible && isFocused && updateGone}
          toggleVisible={() => setFriendUnlockModalVisible(false)}
        />
      </View>
      <View>
        <PeriodReminderModal
          visible={reminderModalVisible && isFocused && updateGone}
          onClose={handleReminderModalClose}
          onNavigateToEncyclopedia={handleReminderNavigateToEncyclopedia}
        />
      </View>
    </>
  )
}

export default MainScreen

const MODAL_CLOSE_MS = 500

const styles = StyleSheet.create({
  circleProgressContainer: {
    top: 0,
    zIndex: 100000, // Above AvatarMessage (zIndex 99999) so calendar remains tappable
  },
  screen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  body: {
    width: '100%',
    flex: 1,
  },
  topLeft: {
    flex: 1,
    width: '33%',
    height: '100%',
    flexDirection: 'column',
    alignItems: 'center',
    zIndex: 999, // Keep Avatar(Message) above Wheel
  },
  wheelContainer: {
    position: 'absolute',
    top: 0,
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  carouselContainer: {
    marginTop: 'auto',
    width: '100%',
  },
  button: {
    width: 80,
    height: 80,
    marginLeft: 40,
  },
  // Tutorial
  hidden: {
    opacity: IS_ANDROID ? 0.05 : 0.1,
  },
})
