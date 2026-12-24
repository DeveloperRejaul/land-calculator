import React, {useState} from 'react';
import {Pressable, StyleSheet, TextInput, View} from 'react-native';
import type {TabScreenProps} from '@src/core/navigation/types';
import {useApp, useI18n} from '@src/core/store/use-app';
import type {Lang, SavedItem} from '@src/core/types';
import {fontFor, LIME} from '@src/core/theme/theme';
import {SHAPE_BY_ID} from '@src/core/utils/shapes';
import {fmt, localizeDigits} from '@src/core/utils/format';
import {convert, unitLabel} from '@src/core/utils/units';
import {FREE_SAVE_LIMIT} from '@src/core/config';
import {useShareReport} from '@src/core/utils/hooks';
import Screen from '@src/core/components/screen';
import Txt from '@src/core/components/txt';
import Icon from '@src/core/components/icon';
import {Size} from '@src/core/utils/size';
import Glyph from '@src/core/components/glyph';
import {Btn, Card, Sheet} from '@src/core/components/ui';
import {useOpenPro} from '@src/core/utils/hooks';
import {Reveal} from '@src/core/components/anim';

const formatDate = (ts: number, lang: Lang): string => {
  const d = new Date(ts);
  return localizeDigits(
    `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`,
    lang,
  );
};

export default function SavedScreen(_props: TabScreenProps<'Saved'>) {
  const {c, pro, saved, updateSaved, removeSaved} = useApp();
  const openPro = useOpenPro();
  const {t, lang} = useI18n();
  const shareReport = useShareReport();
  const [editing, setEditing] = useState<SavedItem | null>(null);
  const [name, setName] = useState('');

  const open = (item: SavedItem) => {
    setEditing(item);
    setName(item.name);
  };
  const close = () => setEditing(null);
  const commit = () => {
    const trimmed = name.trim();
    if (editing && trimmed) {
      updateSaved(editing.id, {name: trimmed});
    }
    close();
  };

  return (
    <Screen tabBarSpace>
      <Txt bold size={28} style={styles.h1}>
        {t('savedT')}
      </Txt>
      <Txt mute style={styles.sub}>
        {t('savedSub')}
      </Txt>

      {!pro ? (
        <Pressable
          accessibilityRole="button"
          onPress={openPro}
          style={styles.limit}>
          <Icon name="crown" size={22} color={LIME} />
          <Txt bold size={13.5} style={styles.limitText}>
            {t('freeLimit')} ({fmt(saved.length, lang)}/{fmt(FREE_SAVE_LIMIT, lang)})
          </Txt>
          <Icon name="chev" size={20} color={c.ink} />
        </Pressable>
      ) : null}

      {saved.length === 0 ? (
        <View style={[styles.empty, {borderColor: c.line}]}>
          <Icon name="bookmark" size={28} color={c.mute} />
          <Txt mute style={styles.center}>
            {t('noSaved')}
          </Txt>
        </View>
      ) : (
        <View style={styles.list}>
          {saved.map((item, index) => {
            const shape = SHAPE_BY_ID[item.shape];
            return (
              <Reveal key={item.id} index={index}>
              <Card onPress={() => open(item)} style={styles.item}>
                <View style={[styles.glyph, {backgroundColor: `${(shape || {color: c.pt}).color}26`}]}>
                  {shape ? <Glyph shape={shape} size={32} /> : <Icon name="pin" size={26} color={c.pt} />}
                </View>
                <View style={styles.itemBody}>
                  <Txt bold size={16} numberOfLines={1}>
                    {item.name}
                  </Txt>
                  <Txt mute size={13}>
                    {`${shape ? shape.name[lang] : t('mapT')} · ${formatDate(item.createdAt, lang)}`}
                  </Txt>
                </View>
                <View style={styles.itemValue}>
                  <Txt bold size={16}>
                    {fmt(convert(item.area, 'sqft', 'shotok'), lang)}
                  </Txt>
                  <Txt mute size={12.5}>
                    {unitLabel('shotok', lang)}
                  </Txt>
                </View>
              </Card>
              </Reveal>
            );
          })}
        </View>
      )}

      <Sheet visible={!!editing} onClose={close}>
        <Txt bold mute size={12.5}>
          {t('name').toUpperCase()}
        </Txt>
        <TextInput
          value={name}
          onChangeText={setName}
          autoFocus
          maxLength={40}
          accessibilityLabel={t('name')}
          style={[
            styles.nameInput,
            {color: c.ink, borderColor: c.line, backgroundColor: c.surface, fontFamily: fontFor(lang, true)},
          ]}
        />
        {editing ? (
          <Txt mute size={13.5} style={styles.editInfo}>
            {`${fmt(convert(editing.area, 'sqft', 'shotok'), lang)} ${unitLabel('shotok', lang)} · ${fmt(
              convert(editing.area, 'sqft', 'katha'),
              lang,
            )} ${unitLabel('katha', lang)}`}
          </Txt>
        ) : null}
        <View style={styles.sheetBtns}>
          <Btn
            variant="ghost"
            icon="trash"
            title={t('delete')}
            onPress={() => {
              if (editing) {
                removeSaved(editing.id);
              }
              close();
            }}
            style={styles.flex}
          />
          <Btn
            variant="soft"
            icon="share"
            title={t('share')}
            onPress={() => editing && shareReport(editing.name, editing.area)}
            style={styles.flex}
          />
        </View>
        <Btn title={t('done')} onPress={commit} style={styles.done} />
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  h1: {marginTop: 6},
  sub: {marginTop: 4, marginBottom: 16},
  limit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 20,
    marginBottom: 14,
    backgroundColor: 'rgba(200,240,60,0.16)',
  },
  limitText: {flex: 1},
  empty: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 22,
    padding: 28,
    alignItems: 'center',
    gap: 10,
  },
  center: {textAlign: 'center'},
  list: {gap: 10},
  item: {flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14},
  glyph: {width: 52, height: 52, borderRadius: 18, alignItems: 'center', justifyContent: 'center'},
  itemBody: {flex: 1},
  itemValue: {alignItems: 'flex-end'},
  nameInput: {
    marginTop: 8,
    height: 56,
    borderWidth: 1.5,
    borderRadius: 18,
    paddingHorizontal: 16,
    fontSize: Size.font(18),
  },
  editInfo: {marginTop: 10},
  sheetBtns: {flexDirection: 'row', gap: 10, marginTop: 16},
  flex: {flex: 1},
  done: {marginTop: 12},
});
