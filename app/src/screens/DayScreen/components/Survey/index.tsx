import { Alert, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native'
import React from 'react'
import { Text } from '../../../../components/Text'
import { Hr } from '../../../../components/Hr'
import { SurveyConsent } from './SurveyConsent'
import { isAwaitingAnswer, useSurvey } from './SurveyContext'
import { SurveyCollect } from './SurveyCollect'
import { InfoButton } from '../../../../components/InfoButton'
import { Vr } from '../../../../components/Vr'
import { useColor } from '../../../../hooks/useColor'
import { useTranslate } from '../../../../hooks/useTranslate'

export const Survey = () => {
  const { state, dispatch } = useSurvey()
  const { palette, backgroundColor } = useColor()
  const translate = useTranslate()

  const onConfirm = () => {
    dispatch({ type: 'continue' })
  }

  const consentQuestion = 'will_you_answer_survey_questions'

  if (!state.survey) {
    return null
  }

  const currentQuestion = state.survey.questions[state.questionIndex]

  const question = state.consented ? currentQuestion.question : consentQuestion

  const awaitingChoice = isAwaitingAnswer(state)
  const hintKey =
    state.consented && !currentQuestion.is_multiple
      ? 'type_answer_placeholder'
      : 'select_option_button'
  const isLastQuestion =
    state.consented && state.questionIndex === state.survey.questions.length - 1

  const onSkip = () => {
    const skip = () => dispatch({ type: 'skip' })
    if (isLastQuestion && state.answers.length > 0) {
      Alert.alert(translate('submit'), translate('are_you_sure'), [
        { text: translate('cancel'), style: 'cancel' },
        { text: translate('submit'), onPress: skip },
      ])
      return
    }
    skip()
  }

  return (
    <View style={[styles.page, { backgroundColor }]}>
      <ScrollView
        style={styles.body}
        showsVerticalScrollIndicator={true}
        persistentScrollbar={true} // For Android
      >
        <View style={{ padding: 24 }}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: palette.secondary.text }]}>survey</Text>
            <InfoButton title={'survey'} content={'info_button_survey'} />
          </View>
          {state.hasAnsweredAll ? (
            <Text style={styles.thanks} status={'danger'}>
              thank_you_msg
            </Text>
          ) : state.consented ? (
            <>
              <Text style={styles.question} enableTranslate={false}>
                {question}
              </Text>
              <SurveyCollect />
            </>
          ) : (
            <>
              <Text style={styles.question}>{consentQuestion}</Text>
              <SurveyConsent />
            </>
          )}
        </View>
      </ScrollView>

      <Hr />
      <View style={styles.buttons}>
        {state.consented && !state.hasAnsweredAll && (
          <>
            <TouchableOpacity accessibilityRole="button" onPress={onSkip} style={styles.button}>
              <Text style={styles.buttonText}>{'skip'}</Text>
            </TouchableOpacity>
            <Vr />
          </>
        )}
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityHint={awaitingChoice ? translate(hintKey) : undefined}
          disabled={awaitingChoice}
          onPress={onConfirm}
          style={[styles.button, awaitingChoice && styles.disabled]}
        >
          <Text style={styles.buttonText}>
            {state.hasAnsweredAll ? 'end' : isLastQuestion ? 'submit' : 'confirm'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  page: {
    borderRadius: 20,
    width: '100%',
    flex: 1,
    marginBottom: 80, // Same as Swiper footer
    maxWidth: 800,
  },
  body: {
    width: '100%',
    flex: 1,
    marginBottom: 'auto',
  },
  header: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginRight: 12,
  },
  question: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 24,
    marginBottom: 12,
  },
  thanks: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 24,
    marginBottom: 12,
  },
  contact: {
    alignSelf: 'center',
  },
  buttons: {
    alignSelf: 'flex-end',
    width: '100%',
    flexDirection: 'row',
  },
  button: {
    flex: 1,
    padding: 24,
  },
  disabled: {
    opacity: 0.5,
  },
  buttonText: {
    textAlign: 'center',
    fontWeight: 'bold',
  },
})
