import { type StaticScreenProps, useFocusEffect, useNavigation } from '@react-navigation/native'

import type { LegalDocument } from '../../core/legal/types'
import { useI18n } from '../../i18n/I18nProvider'
import { startFrom } from '../../navigation/startFrom'
import { AppText } from '../../ui/AppText'
import { Card } from '../../ui/Card'
import { NotDownloaded } from '../../ui/NotDownloaded'
import { ScreenLayout } from '../../ui/ScreenLayout'
import { useLegal } from './LegalContext'

type Props = StaticScreenProps<{ document: LegalDocument }>

/** The terms and conditions, or the privacy policy. */
export function LegalScreen({ route }: Props) {
  const { t } = useI18n()
  const navigation = useNavigation()
  // On the web, the document comes from the address and can be anything
  const document = route.params?.document === 'privacy' ? 'privacy' : 'terms'
  const legal = useLegal(document)

  useFocusEffect(legal.refreshIfOld)

  return (
    <ScreenLayout
      title={t(document === 'privacy' ? 'privacyPolicy' : 'termsAndConditions')}
      onBack={() =>
        navigation.canGoBack()
          ? navigation.goBack()
          : navigation.dispatch(startFrom('BeforeWeBegin'))
      }
    >
      {legal.content ? (
        <Card>
          {legal.content.map(({ isHeading, text }, index) => (
            <AppText
              key={index}
              variant={isHeading ? 'label' : 'body'}
              accessibilityRole={isHeading ? 'header' : undefined}
            >
              {text}
            </AppText>
          ))}
        </Card>
      ) : (
        <NotDownloaded download={legal} loading={t('legalLoading')} failed={t('legalFailed')} />
      )}
    </ScreenLayout>
  )
}
