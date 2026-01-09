import React from 'react';
import { View, StyleSheet, ScrollView, Pressable, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  WithSpringConfig,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

import { ThemedText } from '@/components/ThemedText';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/types';
import { Spacing, BorderRadius, Colors } from '@/constants/theme';

const springConfig: WithSpringConfig = {
  damping: 15,
  mass: 0.3,
  stiffness: 150,
  overshootClamping: true,
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface RoleCardProps {
  role: UserRole;
  label: string;
  icon: keyof typeof Feather.glyphMap;
  color: string;
  onPress: () => void;
}

function RoleCard({ role, label, icon, color, onPress }: RoleCardProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => { scale.value = withSpring(0.95, springConfig); }}
      onPressOut={() => { scale.value = withSpring(1, springConfig); }}
      style={[styles.roleCard, animatedStyle]}
    >
      <View style={[styles.iconContainer, { backgroundColor: color }]}>
        <Feather name={icon} size={32} color="#FFFFFF" />
      </View>
      <ThemedText type="body" style={styles.roleLabel} lightColor="#FFFFFF" darkColor="#FFFFFF">
        {label}
      </ThemedText>
    </AnimatedPressable>
  );
}

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { loginWithCredentials } = useAuth();

  const [username, setUsername] = React.useState('admin');
  const [password, setPassword] = React.useState('admin123');
  const [error, setError] = React.useState<string | null>(null);

  return (
    <LinearGradient
      colors={['#1E3A5F', '#2D4A6F', '#3D5A80']}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + Spacing.xl, paddingBottom: insets.bottom + Spacing.xl }
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Feather name="hexagon" size={48} color="#FFFFFF" />
          </View>
          <ThemedText type="h2" style={styles.title} lightColor="#FFFFFF" darkColor="#FFFFFF">
            Construction ERP
          </ThemedText>
          <ThemedText type="body" style={styles.subtitle} lightColor="rgba(255,255,255,0.7)" darkColor="rgba(255,255,255,0.7)">
            Sign in to continue
          </ThemedText>
        </View>

        <View style={styles.form}>
          <ThemedText type="small" style={styles.label} lightColor="#FFFFFF" darkColor="#FFFFFF">Username</ThemedText>
          <TextInput
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="admin"
            placeholderTextColor="rgba(255,255,255,0.5)"
            style={styles.input}
          />

          <ThemedText type="small" style={styles.label} lightColor="#FFFFFF" darkColor="#FFFFFF">Password</ThemedText>
          <TextInput
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="password"
            placeholderTextColor="rgba(255,255,255,0.5)"
            style={styles.input}
          />

          {error ? (
            <ThemedText type="body" style={styles.error} lightColor="#FFCCCC" darkColor="#FFCCCC">{error}</ThemedText>
          ) : null}

          <Pressable
            style={styles.loginButton}
            onPress={async () => {
              setError(null);
              try {
                await loginWithCredentials(username.trim(), password);
              } catch (err: any) {
                setError(err?.message || 'Login failed');
              }
            }}
          >
            <ThemedText type="body" style={styles.loginButtonText} lightColor="#1E3A5F" darkColor="#1E3A5F">Login</ThemedText>
          </Pressable>

          <ThemedText type="small" style={styles.hint} lightColor="rgba(255,255,255,0.7)" darkColor="rgba(255,255,255,0.7)">
            Default credentials (dev): admin/admin123, engineer/engineer123, client/client123, vendor/vendor123
          </ThemedText>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: Spacing.xl,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing['3xl'],
  },
  logoContainer: {
    width: 96,
    height: 96,
    borderRadius: BorderRadius['2xl'],
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  title: {
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  subtitle: {
    textAlign: 'center',
  },
  rolesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: Spacing.lg,
  },
  roleCard: {
    width: '47%',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  roleLabel: {
    textAlign: 'center',
    fontWeight: '600',
  },
  form: {
    marginTop: Spacing.lg,
  },
  label: {
    marginBottom: Spacing.xs,
    fontWeight: '600',
  },
  input: {
    height: 48,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    color: '#FFFFFF',
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)'
  },
  loginButton: {
    marginTop: Spacing.md,
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  loginButtonText: {
    fontWeight: '700',
  },
  hint: {
    marginTop: Spacing.sm,
    fontSize: 12,
    textAlign: 'center'
  },
  error: {
    marginTop: Spacing.sm,
    color: '#FFCCCC',
    textAlign: 'center'
  },
});
