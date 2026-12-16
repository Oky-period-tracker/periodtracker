import { type StaticScreenProps, useNavigation } from '@react-navigation/native'

import { useI18n } from '../../i18n/I18nProvider'
import { startFrom } from '../../navigation/startFrom'
import { AppText } from '../../ui/AppText'
import { Card } from '../../ui/Card'
import { ScreenLayout } from '../../ui/ScreenLayout'
// Copy of cms.okyapp.info/mobile/{terms-and-conditions,privacy-policy}/{en,fr}, readable offline
import legal from './legal.json'

type Props = StaticScreenProps<{ document: 'terms' | 'privacy' }>

/** The terms and conditions, or the privacy policy. */
export function LegalScreen({ route }: Props) {
  const { t, language } = useI18n()
  const navigation = useNavigation()
  // On the web, the document comes from the address and can be anything
  const document = route.params?.document === 'privacy' ? 'privacy' : 'terms'

  return (
    <ScreenLayout
      title={t(document === 'privacy' ? 'privacyPolicy' : 'termsAndConditions')}
      onBack={() =>
        navigation.canGoBack()
          ? navigation.goBack()
          : navigation.dispatch(startFrom('BeforeWeBegin'))
      }
    >
      <Card>
        {legal[language][document].map(({ heading, text }, index) => (
          <AppText key={index} variant={heading ? 'label' : 'body'}>
            {text}
          </AppText>
        ))}
      </Card>
    </ScreenLayout>
  )
}
