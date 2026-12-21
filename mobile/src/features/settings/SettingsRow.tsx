import { StyleSheet, View } from 'react-native'

import { LinkRow } from '../../ui/Rows'
import { Icon, type IconName } from '../../ui/icons'
import { colors, radius } from '../../ui/theme'

type Props = {
  label: string
  detail?: string
  icon: IconName
  color: keyof typeof colors.symbols
  isDanger?: boolean
  onPress(): void
}

/** A line of the settings, with its round icon. */
export function SettingsRow({ icon, color, ...row }: Props) {
  return (
    <LinkRow
      {...row}
      icon={
        <View style={[styles.icon, { backgroundColor: colors.symbols[color] }]}>
          <Icon name={icon} size={16} color={colors.onDark} />
        </View>
      }
    />
  )
}

const styles = StyleSheet.create({
  icon: {
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
