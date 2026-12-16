import { useState } from 'react'
import { FlatList, Pressable, StyleSheet } from 'react-native'

import { useI18n } from '../i18n/I18nProvider'
import { AppText } from './AppText'
import { Field, fieldBox } from './Field'
import { CheckIcon, ChevronDownIcon } from './icons'
import { Popup } from './Popup'
import { TextField } from './TextField'
import { colors, MIN_TOUCH, space } from './theme'

type Option<T extends string> = { value: T; label: string }

type Props<T extends string> = {
  label: string
  placeholder: string
  value?: T
  options: Option<T>[]
  onChange(value: T): void
  searchable?: boolean
  alwaysShown?: T // the option that any search keeps, such as "Other"
}

// Without accents and capitals, so "cote" finds "Côte d'Ivoire"
const simplify = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

export function SelectField<T extends string>({
  label,
  placeholder,
  value,
  options,
  onChange,
  searchable = false,
  alwaysShown,
}: Props<T>) {
  const { t } = useI18n()
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')

  const selected = options.find((option) => option.value === value)
  const shown = search
    ? options.filter(
        ({ value: id, label: name }) =>
          id === alwaysShown || simplify(name).includes(simplify(search)),
      )
    : options

  const close = () => {
    setIsOpen(false)
    setSearch('')
  }

  return (
    <Field label={label}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${selected?.label ?? placeholder}`}
        onPress={() => setIsOpen(true)}
        style={[fieldBox.box, styles.box]}
      >
        <AppText style={[styles.value, !selected && styles.placeholder]}>
          {selected?.label ?? placeholder}
        </AppText>
        <ChevronDownIcon size={18} color={colors.textMuted} />
      </Pressable>

      <Popup visible={isOpen} onClose={close} title={label} atTop={searchable}>
        {searchable && <TextField label={t('search')} value={search} onChangeText={setSearch} />}
        <FlatList
          data={shown}
          keyExtractor={(option) => option.value}
          initialNumToRender={30}
          keyboardShouldPersistTaps="handled"
          style={styles.list}
          ListEmptyComponent={<AppText>{t('noResults')}</AppText>}
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={item.label}
              accessibilityState={{ selected: item.value === value }}
              onPress={() => {
                onChange(item.value)
                close()
              }}
              style={styles.option}
            >
              <AppText style={styles.value}>{item.label}</AppText>
              {item.value === value && <CheckIcon size={18} color={colors.selectedBorder} />}
            </Pressable>
          )}
        />
      </Popup>
    </Field>
  )
}

const styles = StyleSheet.create({
  box: { paddingHorizontal: space.m, paddingVertical: space.s, gap: space.s },
  value: { flex: 1 },
  placeholder: { color: colors.textMuted },
  list: { flexGrow: 0 },
  option: {
    minHeight: MIN_TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s,
    paddingVertical: space.s,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
})
