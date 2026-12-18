import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import FontAwesome from '@expo/vector-icons/FontAwesome'
import { useColor } from '../../hooks/useColor'
import { useAccessibilityLabel } from '../../hooks/useAccessibilityLabel'

// Month name with the info button next to it. The name shrinks before it pushes the arrows out.
export const MonthHeader = ({ month, onInfoPress }: { month: string; onInfoPress: () => void }) => {
  const { calendar: c } = useColor()
  const getAccessibilityLabel = useAccessibilityLabel()
  return (
    <View style={styles.row}>
      <Text
        style={[styles.month, { color: c.monthTitle }]}
        numberOfLines={1}
        adjustsFontSizeToFit
        allowFontScaling={false}
      >
        {month}
      </Text>
      <TouchableOpacity
        onPress={onInfoPress}
        hitSlop={8}
        style={[styles.info, { backgroundColor: c.action }]}
        accessibilityRole="button"
        accessibilityLabel={getAccessibilityLabel('prediction_update_info_button')}
      >
        <FontAwesome name="info" size={14} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', flexShrink: 1, margin: 8 },
  month: { fontSize: 22, fontWeight: 'bold', flexShrink: 1 },
  info: {
    width: 28,
    height: 28,
    borderRadius: 14,
    marginLeft: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
