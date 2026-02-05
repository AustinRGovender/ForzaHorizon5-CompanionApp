import {
    GAUGE_LABELS,
    GaugeVisibility,
} from '@/hooks/useGaugeVisibility';
import React from 'react';
import {
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    View,
} from 'react-native';

interface SettingsModalProps {
  visible: boolean;
  onClose: () => void;
  visibility: GaugeVisibility;
  onToggle: (key: keyof GaugeVisibility) => void;
  onShowAll: () => void;
  onHideAll: () => void;
}

const GAUGE_KEYS = Object.keys(GAUGE_LABELS) as (keyof GaugeVisibility)[];

// Group gauges into sections for visual hierarchy
const SECTIONS: { title: string; keys: (keyof GaugeVisibility)[] }[] = [
  { title: 'MAIN GAUGES', keys: ['shiftLight', 'revGauge', 'absEsp'] },
  { title: 'SECONDARY GAUGES', keys: ['powerTorque', 'boost', 'fuel'] },
  { title: 'DATA PANELS', keys: ['drivingInputs', 'tireStats', 'suspensionWheels', 'raceInfo'] },
];

export default function SettingsModal({
  visible, onClose, visibility, onToggle, onShowAll, onHideAll,
}: SettingsModalProps) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.sheet}>
          {/* Drag handle */}
          <View style={styles.handleWrap}>
            <View style={styles.handle} />
          </View>

          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Dashboard</Text>
              <Text style={styles.subtitle}>Configure visible gauges</Text>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeTxt}>✕</Text>
            </Pressable>
          </View>

          {/* Bulk actions */}
          <View style={styles.bulkRow}>
            <Pressable onPress={onShowAll} style={[styles.bulkBtn, styles.showAllBtn]}>
              <Text style={[styles.bulkTxt, { color: '#00E676' }]}>Show All</Text>
            </Pressable>
            <Pressable onPress={onHideAll} style={[styles.bulkBtn, styles.hideAllBtn]}>
              <Text style={[styles.bulkTxt, { color: '#FF3D71' }]}>Hide All</Text>
            </Pressable>
          </View>

          <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
            {SECTIONS.map((section, si) => (
              <View key={si}>
                <View style={styles.sectionHeader}>
                  <View style={styles.sectionLine} />
                  <Text style={styles.sectionTitle}>{section.title}</Text>
                  <View style={styles.sectionLine} />
                </View>
                {section.keys.map((key) => (
                  <View key={key} style={styles.row}>
                    <View style={styles.rowLeft}>
                      <View style={[styles.rowDot, {
                        backgroundColor: visibility[key] ? '#00F0FF' : '#2a2d55',
                      }]} />
                      <Text style={[styles.label, {
                        color: visibility[key] ? '#C8CAE8' : '#4a4d77',
                      }]}>
                        {GAUGE_LABELS[key]}
                      </Text>
                    </View>
                    <Switch
                      value={visibility[key]}
                      onValueChange={() => onToggle(key)}
                      trackColor={{ false: '#151830', true: '#00F0FF33' }}
                      thumbColor={visibility[key] ? '#00F0FF' : '#3D3D66'}
                    />
                  </View>
                ))}
              </View>
            ))}
            <View style={{ height: 20 }} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.75)',
  },
  sheet: {
    backgroundColor: '#08091a',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderColor: '#151830',
    borderBottomWidth: 0,
    maxHeight: '75%',
    paddingBottom: 30,
  },
  handleWrap: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 4,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#2a2d55',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#151830',
  },
  title: {
    color: '#E8EAFF',
    fontSize: 18,
    fontWeight: '800',
  },
  subtitle: {
    color: '#4a4d77',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#0d0e22',
    borderWidth: 1,
    borderColor: '#151830',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeTxt: {
    color: '#6B6B99',
    fontSize: 16,
    fontWeight: '800',
  },
  bulkRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  bulkBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  showAllBtn: {
    backgroundColor: '#00E67608',
    borderColor: '#00E67622',
  },
  hideAllBtn: {
    backgroundColor: '#FF3D7108',
    borderColor: '#FF3D7122',
  },
  bulkTxt: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
  },
  list: {
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 16,
    marginBottom: 8,
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#151830',
  },
  sectionTitle: {
    color: '#3D3D66',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 3,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#0d0e22',
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  rowDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
  },
});
