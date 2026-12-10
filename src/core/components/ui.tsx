import React, {useMemo, useState} from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import type {
  PressableProps,
  StyleProp,
  TextInputProps,
  ViewProps,
  ViewStyle,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useApp, useI18n} from '@src/core/store/use-app';
import {fontFor, LIME, ON_LIME} from '@src/core/theme/theme';
import {UNITS, unitLabel} from '@src/core/utils/units';
import type {Unit} from '@src/core/utils/units';
import Icon from '@src/core/components/icon';
import {Size} from '@src/core/utils/size';
import Txt from '@src/core/components/txt';
import {PressableScale} from '@src/core/components/anim';

export const RADIUS = 18;

/** StyleSheet.absoluteFillObject was removed in React Native 0.8x. */
export const FILL = {position: 'absolute', left: 0, right: 0, top: 0, bottom: 0} as const;

type CardProps = ViewProps & {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: PressableProps['onPress'];
};

/** Translucent "glass" card. */
export function Card({children, style, onPress, ...rest}: CardProps) {
  const {c} = useApp();
  const cardStyle = [
    styles.card,
    {backgroundColor: c.surface, borderColor: c.line},
    style,
  ];
  if (onPress) {
    return (
      <PressableScale accessibilityRole="button" onPress={onPress} style={cardStyle}>
        {children}
      </PressableScale>
    );
  }
  return (
    <View {...rest} style={cardStyle}>
      {children}
    </View>
  );
}

export function SectionLabel({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Txt
      bold
      mute
      size={12.5}
      style={[styles.sectionLabel, style]}>
      {String(children).toUpperCase()}
    </Txt>
  );
}

/** Round icon button, used for back/menu/close. */
export function IconButton({
  name,
  onPress,
  label,
  color,
  style,
  size = 22,
}: {
  name: string;
  onPress: () => void;
  label?: string;
  color?: string;
  style?: StyleProp<ViewStyle>;
  size?: number;
}) {
  const {c} = useApp();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={6}
      style={[
        styles.iconBtn,
        {backgroundColor: c.surface, borderColor: c.line},
        style,
      ]}>
      <Icon name={name} size={size} color={color || c.ink} />
    </PressableScale>
  );
}

export function Header({
  title,
  onBack,
  right,
  backLabel,
}: {
  title: string;
  onBack: () => void;
  right?: React.ReactNode;
  backLabel?: string;
}) {
  return (
    <View style={styles.header}>
      <IconButton name="back" onPress={onBack} label={backLabel} />
      <Txt bold size={19} numberOfLines={1} style={styles.headerTitle}>
        {title}
      </Txt>
      <View style={styles.headerRight}>{right}</View>
    </View>
  );
}

type BtnVariant = 'lime' | 'soft' | 'ghost' | 'hero';

/** variant: lime (primary) | soft | ghost | hero */
export function Btn({
  title,
  icon,
  onPress,
  variant = 'lime',
  style,
  disabled,
}: {
  title: string;
  icon?: string;
  onPress: () => void;
  variant?: BtnVariant;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
}) {
  const {c} = useApp();
  const palette: Record<BtnVariant, {bg: string; fg: string; border: string}> = {
    lime: {bg: LIME, fg: ON_LIME, border: LIME},
    soft: {bg: c.soft, fg: c.pt, border: 'transparent'},
    ghost: {bg: 'transparent', fg: c.ink, border: c.line},
    hero: {bg: 'rgba(255,255,255,0.16)', fg: '#FFFFFF', border: 'transparent'},
  };
  const p = palette[variant];
  return (
    <PressableScale
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.btn,
        {
          backgroundColor: p.bg,
          borderColor: p.border,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}>
      {icon ? <Icon name={icon} size={20} color={p.fg} /> : null}
      <Txt bold size={15} color={p.fg}>
        {title}
      </Txt>
    </PressableScale>
  );
}

export function Chip({
  label,
  active,
  onPress,
  onDark,
}: {
  label: string;
  active?: boolean;
  onPress: () => void;
  onDark?: boolean;
}) {
  const {c} = useApp();
  const bg = active ? LIME : onDark ? 'rgba(255,255,255,0.16)' : c.surface;
  const fg = active ? ON_LIME : onDark ? '#FFFFFF' : c.ink;
  return (
    <PressableScale
      accessibilityRole="button"
      onPress={onPress}
      style={[
        styles.chip,
        {backgroundColor: bg, borderColor: active || onDark ? 'transparent' : c.line},
      ]}>
      <Txt bold size={13.5} color={fg}>
        {label}
      </Txt>
    </PressableScale>
  );
}

/** Labelled numeric/text input with a bordered, focus-aware frame. */
type FieldProps = Omit<TextInputProps, 'style'> & {
  label: string;
  style?: StyleProp<ViewStyle>;
};

export function Field({
  label,
  value,
  onChangeText,
  keyboardType = 'decimal-pad',
  placeholder = '0',
  style,
  ...rest
}: FieldProps) {
  const {c} = useApp();
  const {lang} = useI18n();
  const [focus, setFocus] = useState(false);
  return (
    <View
      style={[
        styles.field,
        {
          backgroundColor: c.surface,
          borderColor: focus ? c.pt : c.line,
        },
        style,
      ]}>
      <Txt mute size={12}>
        {label}
      </Txt>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        placeholder={placeholder}
        placeholderTextColor={c.mute}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        accessibilityLabel={label}
        style={[styles.input, {color: c.ink, fontFamily: fontFor(lang, true)}]}
        {...rest}
      />
    </View>
  );
}

/** Bottom sheet. */
export function Sheet({
  visible,
  onClose,
  children,
  full,
}: {
  visible: boolean;
  onClose: () => void;
  children?: React.ReactNode;
  full?: boolean;
}) {
  const {c} = useApp();
  const {t} = useI18n();
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent>
      <View style={styles.sheetRoot}>
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel={t('close')} />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: c.solid,
              borderColor: c.line,
              paddingBottom: 24 + insets.bottom,
              maxHeight: full ? '85%' : '90%',
            },
          ]}>
          <View style={[styles.grabber, {backgroundColor: c.line}]} />
          {children}
        </View>
      </View>
    </Modal>
  );
}

/** Selector for a unit with a searchable list in a sheet. */
export function UnitPicker({
  label,
  value,
  onChange,
}: {
  label?: string;
  value: string;
  onChange: (id: string) => void;
}) {
  const {c} = useApp();
  const {t, lang} = useI18n();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return UNITS.filter(
      u =>
        !needle ||
        `${u.en} ${u.bn} ${u.hi} ${u.id}`.toLowerCase().includes(needle),
    );
  }, [q]);

  return (
    <View>
      {label ? (
        <Txt bold mute size={12.5} style={styles.pickerLabel}>
          {String(label).toUpperCase()}
        </Txt>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={() => {
          setQ('');
          setOpen(true);
        }}
        style={[styles.picker, {backgroundColor: c.surface, borderColor: c.line}]}>
        <Txt bold size={17}>
          {unitLabel(value, lang)}
        </Txt>
        <Icon name="chevDown" size={20} color={c.mute} />
      </Pressable>
      <Sheet visible={open} onClose={() => setOpen(false)} full>
        <View
          style={[styles.searchBox, {backgroundColor: c.surface, borderColor: c.line}]}>
          <Icon name="search" size={20} color={c.mute} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder={t('search')}
            placeholderTextColor={c.mute}
            style={[styles.searchInput, {color: c.ink, fontFamily: fontFor(lang, false)}]}
          />
        </View>
        <FlatList
          data={list}
          keyExtractor={u => u.id}
          keyboardShouldPersistTaps="handled"
          style={styles.pickerList}
          renderItem={({item}: {item: Unit}) => {
            const active = item.id === value;
            return (
              <Pressable
                onPress={() => {
                  onChange(item.id);
                  setOpen(false);
                }}
                style={[
                  styles.pickerRow,
                  {backgroundColor: active ? LIME : 'transparent'},
                ]}>
                <Txt bold size={16} color={active ? ON_LIME : c.ink}>
                  {item[lang] || item.en}
                </Txt>
                {active ? <Icon name="check" size={20} color={ON_LIME} /> : null}
              </Pressable>
            );
          }}
        />
      </Sheet>
    </View>
  );
}

export const styles = StyleSheet.create({
  card: {borderWidth: 1, borderRadius: RADIUS + 6, padding: 16},
  sectionLabel: {marginTop: 22, marginBottom: 10, marginHorizontal: 2, letterSpacing: 1},
  iconBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {flexDirection: 'row', alignItems: 'center', marginBottom: 16},
  headerTitle: {flex: 1, textAlign: 'center', marginHorizontal: 8},
  headerRight: {minWidth: 46, alignItems: 'flex-end'},
  btn: {
    minHeight: 52,
    borderRadius: 26,
    borderWidth: 1,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  chip: {
    height: 38,
    paddingHorizontal: 16,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  field: {
    borderWidth: 1.5,
    borderRadius: RADIUS,
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 2,
    minHeight: 70,
  },
  input: {fontSize: Size.font(20), paddingVertical: 4, paddingHorizontal: 0},
  sheetRoot: {flex: 1, justifyContent: 'flex-end'},
  backdrop: {...FILL, backgroundColor: 'rgba(0,0,0,0.66)'},
  sheet: {
    borderTopWidth: 1,
    paddingHorizontal: 22,
    paddingTop: 12,
  },
  grabber: {width: 44, height: 4, alignSelf: 'center', marginBottom: 16, borderRadius: 2},
  pickerLabel: {marginBottom: 8, letterSpacing: 1},
  picker: {
    minHeight: 54,
    borderRadius: RADIUS,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1.5,
    borderRadius: 26,
    paddingHorizontal: 16,
    height: 52,
    marginBottom: 12,
  },
  searchInput: {flex: 1, fontSize: Size.font(16), padding: 0},
  pickerList: {flexGrow: 0},
  pickerRow: {
    minHeight: 52,
    borderRadius: RADIUS,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
