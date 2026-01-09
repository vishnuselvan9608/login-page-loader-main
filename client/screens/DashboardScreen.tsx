import React from 'react';
import { View, StyleSheet, ScrollView, Pressable, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useHeaderHeight } from '@react-navigation/elements';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Feather } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  WithSpringConfig,
} from 'react-native-reanimated';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/context/AuthContext';
import { DASHBOARD_CARDS, UserRole } from '@/types';
import { Spacing, BorderRadius, Colors, Shadows } from '@/constants/theme';
import { RootStackParamList } from '@/navigation/RootStackNavigator';

const springConfig: WithSpringConfig = {
  damping: 15,
  mass: 0.3,
  stiffness: 150,
  overshootClamping: true,
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type DashboardNavProp = NativeStackNavigationProp<RootStackParamList>;

const cardIcons: Record<string, keyof typeof Feather.glyphMap> = {
  'Attendance': 'user-check',
  'Material': 'layers',
  'Client': 'home',
  'Vendor': 'truck',
  'Sub Contractor': 'tool',
  'Photo': 'image',
  'Simple Test': 'check-square',

  'Look Ahead': 'trending-up',
  'App Integration': 'share-2',
  'Management': 'sliders',
  'Plan': 'layout',
  'Agreement': 'file-text',
  'Payment': 'dollar-sign',
  'Appointment': 'calendar',
};

const cardColors: Record<string, string> = {
  'Attendance': '#F59E0B',
  'Material': '#10B981',
  'Client': '#3B82F6',
  'Vendor': '#EF4444',
  'Sub Contractor': '#8B5CF6',
  'Photo': '#EC4899',
  'Simple Test': '#DC2626',

  'Look Ahead': '#06B6D4',
  'App Integration': '#6366F1',
  'Management': '#64748B',
  'Plan': '#3B82F6',
  'Agreement': '#10B981',
  'Payment': '#F59E0B',
  'Appointment': '#8B5CF6',
};

interface DashboardCardProps {
  title: string;
  onPress: () => void;
}

function DashboardCard({ title, onPress }: DashboardCardProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const icon = cardIcons[title] || 'grid';
  const color = cardColors[title] || Colors.light.primary;

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => { scale.value = withSpring(0.97, springConfig); }}
      onPressOut={() => { scale.value = withSpring(1, springConfig); }}
      style={[
        styles.card,
        { backgroundColor: theme.backgroundDefault },
        Shadows.sm,
        animatedStyle,
      ]}
    >
      <View style={[styles.cardIcon, { backgroundColor: color + '20' }]}>
        <Feather name={icon} size={28} color={color} />
      </View>
      <ThemedText type="body" style={styles.cardTitle}>
        {title}
      </ThemedText>
    </AnimatedPressable>
  );
}

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const navigation = useNavigation<DashboardNavProp>();
  const { user } = useAuth();
  const { theme } = useTheme();

  const cards = user ? DASHBOARD_CARDS[user.role] : [];

  const handleCardPress = (card: string) => {
    switch (card) {
      case 'Attendance':
        navigation.navigate('AttendanceMenu');
        break;
      case 'Client':
        navigation.navigate('ClientList');
        break;
      case 'Photo':
        navigation.navigate('Photo');
        break;
      case 'Material':
        navigation.navigate('MaterialInventory');
        break;
      case 'Vendor':
        navigation.navigate('VendorList');
        break;
      case 'Simple Test':
        navigation.navigate('SimpleTest');
        break;
      case 'Plan':
      case 'Agreement':
      case 'Payment':
      case 'Appointment':
        navigation.navigate('ClientList');
        break;
      default:
        Alert.alert('Coming Soon', `${card} module is under development.`);
    }
  };

  const getRoleBadgeColor = (role: UserRole) => {
    const colors = {
      admin: Colors.light.roleAdmin,
      engineer: Colors.light.roleEngineer,
      supervisor: Colors.light.roleEngineer,
      client: Colors.light.roleClient,
      vendor: Colors.light.roleVendor,
    } as const;
    return colors[role];
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: headerHeight + Spacing.lg, paddingBottom: insets.bottom + Spacing.xl }
        ]}
        showsVerticalScrollIndicator={false}
      >
        {user ? (
          <View style={[styles.welcomeBadge, { backgroundColor: getRoleBadgeColor(user.role) + '15' }]}>
            <View style={[styles.badgeDot, { backgroundColor: getRoleBadgeColor(user.role) }]} />
            <ThemedText type="small" style={{ color: getRoleBadgeColor(user.role), fontWeight: '600' }}>
              Logged in as {user.name}
            </ThemedText>
          </View>
        ) : null}

        <View style={styles.grid}>
          {cards.map((card) => (
            <DashboardCard
              key={card}
              title={card}
              onPress={() => handleCardPress(card)}
            />
          ))}
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
  },
  welcomeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.xl,
  },
  badgeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: Spacing.sm,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: Spacing.lg,
  },
  card: {
    width: '47%',
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  cardIcon: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  cardTitle: {
    fontWeight: '600',
    textAlign: 'center',
  },
});
