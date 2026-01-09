import React, { useState, useMemo } from 'react';
import { View, StyleSheet, TextInput, FlatList, Pressable, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { useTheme } from '@/hooks/useTheme';
import { useData } from '@/context/DataContext';
import { Employee } from '@/types';
import { Spacing, BorderRadius, Colors } from '@/constants/theme';

export default function ManualAttendanceScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { employees, markAttendance, attendance, isLoading } = useData();

  const [searchQuery, setSearchQuery] = useState('');

  const today = new Date().toISOString().split('T')[0];

  const filteredEmployees = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return employees;
    return employees.filter(e => e.name.toLowerCase().includes(query));
  }, [searchQuery, employees]);

  const getAttendanceStatus = (employeeId: string) => {
    const record = attendance.find(a => a.employeeId === employeeId && a.date === today);
    return record?.status;
  };

  const handleMarkAttendance = async (employee: Employee, status: 'present' | 'absent') => {
    await markAttendance(employee.id, today, status);
    Alert.alert('Success', `${employee.name} marked as ${status} for today.`);
  };

  const roleLabels: Record<string, string> = {
    mason: 'Mason',
    labor: 'Labor',
    engineer: 'Engineer',
    supervisor: 'Supervisor',
  };

  const renderEmployee = ({ item }: { item: Employee }) => {
    const currentStatus = getAttendanceStatus(item.id);

    return (
      <View style={[styles.employeeCard, { backgroundColor: theme.backgroundDefault }]}>
        <View style={styles.employeeInfo}>
          <View style={[styles.avatar, { backgroundColor: theme.backgroundSecondary }]}>
            <Feather name="user" size={20} color={theme.textSecondary} />
          </View>
          <View style={styles.employeeDetails}>
            <ThemedText type="body" style={{ fontWeight: '600' }}>{item.name}</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>{roleLabels[item.role]}</ThemedText>
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable
            onPress={() => handleMarkAttendance(item, 'present')}
            style={[
              styles.actionButton,
              { backgroundColor: currentStatus === 'present' ? Colors.light.success : theme.backgroundSecondary }
            ]}
          >
            <Feather name="check" size={18} color={currentStatus === 'present' ? '#FFFFFF' : theme.text} />
          </Pressable>
          <Pressable
            onPress={() => handleMarkAttendance(item, 'absent')}
            style={[
              styles.actionButton,
              { backgroundColor: currentStatus === 'absent' ? Colors.light.error : theme.backgroundSecondary }
            ]}
          >
            <Feather name="x" size={18} color={currentStatus === 'absent' ? '#FFFFFF' : theme.text} />
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.searchContainer, { paddingTop: Spacing.lg }]}>
        <View style={[styles.searchBox, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
          <Feather name="search" size={20} color={theme.textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search employee by name"
            placeholderTextColor={theme.textSecondary}
          />
          {searchQuery.length > 0 ? (
            <Pressable onPress={() => { setSearchQuery(''); }}>
              <Feather name="x-circle" size={18} color={theme.textSecondary} />
            </Pressable>
          ) : null}
        </View>

        <View style={[styles.dateContainer, { backgroundColor: theme.backgroundDefault }]}>
          <Feather name="calendar" size={16} color={theme.textSecondary} />
          <ThemedText type="small" style={{ marginLeft: Spacing.xs }}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </ThemedText>
        </View>
      </View>

      {isLoading ? (
        <View style={styles.emptyState}>
          <Feather name="loader" size={48} color={theme.textSecondary} />
          <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.md }}>
            Loading employees...
          </ThemedText>
        </View>
      ) : filteredEmployees.length > 0 ? (
        <FlatList
          data={filteredEmployees}
          keyExtractor={(item) => item.id}
          renderItem={renderEmployee}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + Spacing.xl }
          ]}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={{ height: Spacing.sm }} />}
        />
      ) : (
        <View style={styles.emptyState}>
          <Feather name="users" size={48} color={theme.textSecondary} />
          <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.md }}>
            No employees found
          </ThemedText>
        </View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderWidth: 1,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    height: '100%',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
  },
  listContent: {
    padding: Spacing.lg,
  },
  employeeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
  },
  employeeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  employeeDetails: {
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 100,
  },
});
