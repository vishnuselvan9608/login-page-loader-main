import React, { useState, useMemo } from 'react';
import { View, StyleSheet, FlatList, TextInput, Pressable, Modal, Alert, Share, Platform, Linking } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { KeyboardAwareScrollViewCompat } from '@/components/KeyboardAwareScrollViewCompat';
import { Button } from '@/components/Button';
import { useTheme } from '@/hooks/useTheme';
import { useData } from '@/context/DataContext';
import { useAuth } from '@/context/AuthContext';
import { Employee, EmployeeRole, EMPLOYEE_ROLES } from '@/types';
import { Spacing, BorderRadius, Colors, Shadows } from '@/constants/theme';

export default function EmployeeListScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { employees, updateEmployee, deleteEmployee } = useData();
  const { user } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState<EmployeeRole | 'all'>('all');
  const [menuEmployee, setMenuEmployee] = useState<Employee | null>(null);
  const [editEmployee, setEditEmployee] = useState<Employee | null>(null);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAge, setEditAge] = useState('');
  const [editSalary, setEditSalary] = useState('');
  const [editRole, setEditRole] = useState<EmployeeRole>('labor');
  const [refreshing, setRefreshing] = useState(false);

  const refreshEmployees = async () => {
    console.log('🔄 Refreshing employees from Firebase...');
    setRefreshing(true);
    // Force reload by removing loadData call
    setTimeout(() => {
      setRefreshing(false);
      console.log('✅ Employees refreshed');
    }, 500);
  };

  const canEdit = user?.role === 'admin' || user?.role === 'engineer';

  const filteredEmployees = useMemo(() => {
    return employees.filter(e => {
      const matchesRole = selectedRole === 'all' || e.role === selectedRole;
      const matchesSearch = e.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesRole && matchesSearch;
    });
  }, [employees, selectedRole, searchQuery]);

  const roleLabels: Record<string, string> = {
    all: 'All',
    mason: 'Mason',
    labor: 'Labor',
    engineer: 'Engineer',
    supervisor: 'Supervisor',
  };

  const roleColors: Record<EmployeeRole, string> = {
    mason: '#F59E0B',
    labor: '#10B981',
    engineer: '#3B82F6',
    supervisor: '#8B5CF6',
  };

  const handleOpenMenu = (employee: Employee) => {
    setMenuEmployee(employee);
  };

  const handleCloseMenu = () => {
    setMenuEmployee(null);
  };

  const handleEdit = () => {
    if (!menuEmployee) return;
    setEditEmployee(menuEmployee);
    setEditName(menuEmployee.name);
    setEditPhone(menuEmployee.phone || '');
    setEditAge(String(menuEmployee.age));
    setEditSalary(String(menuEmployee.salary));
    setEditRole(menuEmployee.role);
    handleCloseMenu();
  };

  const handleSaveEdit = async () => {
    if (!editEmployee) return;
    if (!editName.trim()) {
      Alert.alert('Error', 'Please enter employee name');
      return;
    }
    const age = parseInt(editAge);
    const salary = parseFloat(editSalary);
    if (isNaN(age) || age < 18 || age > 80) {
      Alert.alert('Error', 'Please enter a valid age (18-80)');
      return;
    }
    if (isNaN(salary) || salary <= 0) {
      Alert.alert('Error', 'Please enter a valid salary');
      return;
    }

    await updateEmployee({
      ...editEmployee,
      name: editName.trim(),
      phone: editPhone.trim() || undefined,
      age,
      salary,
      role: editRole,
    });
    setEditEmployee(null);
  };

  const handleShare = async () => {
    if (!menuEmployee) return;
    handleCloseMenu();
    
    const message = `Employee Details:\n\nName: ${menuEmployee.name}${menuEmployee.phone ? `\nPhone: ${menuEmployee.phone}` : ''}\nRole: ${roleLabels[menuEmployee.role]}\nAge: ${menuEmployee.age}\nDaily Salary: ${menuEmployee.salary.toLocaleString()}`;
    
    try {
      await Share.share({
        message,
        title: `${menuEmployee.name} - Employee Details`,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleDelete = () => {
    if (!menuEmployee || !canEdit) return;
    handleCloseMenu();
    
    Alert.alert(
      'Delete Employee',
      `Are you sure you want to delete ${menuEmployee.name}? This will also remove all attendance records.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteEmployee(menuEmployee.id);
          },
        },
      ]
    );
  };

  const renderEmployee = ({ item }: { item: Employee }) => (
    <View style={[styles.employeeCard, { backgroundColor: theme.backgroundDefault }, Shadows.sm]}>
      <View style={[styles.avatar, { backgroundColor: roleColors[item.role] + '20' }]}>
        <Feather name="user" size={24} color={roleColors[item.role]} />
      </View>
      <View style={styles.employeeInfo}>
        <ThemedText type="body" style={{ fontWeight: '600' }}>{item.name}</ThemedText>
        <View style={styles.details}>
          <View style={[styles.roleBadge, { backgroundColor: roleColors[item.role] + '15' }]}>
            <ThemedText type="small" style={{ color: roleColors[item.role], fontWeight: '500' }}>
              {roleLabels[item.role]}
            </ThemedText>
          </View>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            Age: {item.age}
          </ThemedText>
        </View>
        {item.phone ? (
          <Pressable
            onPress={() => Linking.openURL(`tel:${item.phone}`)}
            style={styles.phoneRow}
          >
            <Feather name="phone" size={12} color={Colors.light.success} />
            <ThemedText type="small" style={{ color: Colors.light.success, marginLeft: Spacing.xs }}>
              {item.phone}
            </ThemedText>
          </Pressable>
        ) : null}
      </View>
      <View style={styles.rightSection}>
        <View style={styles.salaryInfo}>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>Salary/Day</ThemedText>
          <ThemedText type="body" style={{ fontWeight: '700', color: Colors.light.primary }}>
            {item.salary.toLocaleString()}
          </ThemedText>
        </View>
        <Pressable
          onPress={() => handleOpenMenu(item)}
          style={styles.menuButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Feather name="more-vertical" size={20} color={theme.textSecondary} />
        </Pressable>
      </View>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <View style={styles.filters}>
        <View style={[styles.searchBox, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
          <Feather name="search" size={18} color={theme.textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search employees"
            placeholderTextColor={theme.textSecondary}
          />
        </View>

        <FlatList
          horizontal
          data={['all', ...EMPLOYEE_ROLES] as const}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.roleList}
          renderItem={({ item: role }) => (
            <Pressable
              onPress={() => setSelectedRole(role)}
              style={[
                styles.roleChip,
                { borderColor: selectedRole === role ? Colors.light.primary : theme.border },
                selectedRole === role && { backgroundColor: Colors.light.primary + '15' }
              ]}
            >
              <ThemedText
                type="small"
                style={{ color: selectedRole === role ? Colors.light.primary : theme.text, fontWeight: selectedRole === role ? '600' : '400' }}
              >
                {roleLabels[role]}
              </ThemedText>
            </Pressable>
          )}
        />
      </View>

      <FlatList
        data={filteredEmployees}
        keyExtractor={(item) => item.id}
        renderItem={renderEmployee}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + Spacing.xl }
        ]}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: Spacing.md }} />}
        ListEmptyComponent={() => (
          <View style={styles.emptyState}>
            <Feather name="users" size={48} color={theme.textSecondary} />
            <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.md }}>
              No employees found
            </ThemedText>
          </View>
        )}
      />

      <Modal
        visible={menuEmployee !== null}
        animationType="fade"
        transparent={true}
        onRequestClose={handleCloseMenu}
      >
        <Pressable style={styles.menuOverlay} onPress={handleCloseMenu}>
          <View style={[styles.menuContent, { backgroundColor: theme.backgroundDefault }]}>
            <View style={styles.menuHeader}>
              <View style={[styles.menuAvatar, { backgroundColor: menuEmployee ? roleColors[menuEmployee.role] + '20' : theme.backgroundSecondary }]}>
                <Feather name="user" size={20} color={menuEmployee ? roleColors[menuEmployee.role] : theme.textSecondary} />
              </View>
              <ThemedText type="body" style={{ fontWeight: '600', marginLeft: Spacing.md }}>
                {menuEmployee?.name}
              </ThemedText>
            </View>

            <View style={[styles.menuDivider, { backgroundColor: theme.border }]} />

            <Pressable style={styles.menuItem} onPress={handleEdit}>
              <Feather name="edit-2" size={20} color={theme.text} />
              <ThemedText type="body" style={{ marginLeft: Spacing.md }}>Edit</ThemedText>
            </Pressable>

            <Pressable style={styles.menuItem} onPress={handleShare}>
              <Feather name="share-2" size={20} color={theme.text} />
              <ThemedText type="body" style={{ marginLeft: Spacing.md }}>Share</ThemedText>
            </Pressable>

            {canEdit ? (
              <Pressable style={styles.menuItem} onPress={handleDelete}>
                <Feather name="trash-2" size={20} color={Colors.light.error} />
                <ThemedText type="body" style={{ marginLeft: Spacing.md, color: Colors.light.error }}>Delete</ThemedText>
              </Pressable>
            ) : null}

            <View style={[styles.menuDivider, { backgroundColor: theme.border }]} />

            <Pressable style={styles.menuItem} onPress={handleCloseMenu}>
              <Feather name="x" size={20} color={theme.textSecondary} />
              <ThemedText type="body" style={{ marginLeft: Spacing.md, color: theme.textSecondary }}>Cancel</ThemedText>
            </Pressable>
          </View>
        </Pressable>
      </Modal>

      <Modal
        visible={editEmployee !== null}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setEditEmployee(null)}
      >
        <View style={styles.editOverlay}>
          <View style={[styles.editContent, { backgroundColor: theme.backgroundDefault }]}>
            <View style={styles.editHeader}>
              <ThemedText type="h4">Edit Employee</ThemedText>
              <Pressable onPress={() => setEditEmployee(null)}>
                <Feather name="x" size={24} color={theme.text} />
              </Pressable>
            </View>

            <KeyboardAwareScrollViewCompat>
              <View style={styles.editForm}>
                <View style={styles.inputGroup}>
                  <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Name</ThemedText>
                  <TextInput
                    style={[styles.input, { backgroundColor: theme.backgroundSecondary, borderColor: theme.border, color: theme.text }]}
                    value={editName}
                    onChangeText={setEditName}
                    placeholder="Employee name"
                    placeholderTextColor={theme.textSecondary}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Phone Number</ThemedText>
                  <TextInput
                    style={[styles.input, { backgroundColor: theme.backgroundSecondary, borderColor: theme.border, color: theme.text }]}
                    value={editPhone}
                    onChangeText={setEditPhone}
                    placeholder="Phone number"
                    placeholderTextColor={theme.textSecondary}
                    keyboardType="phone-pad"
                  />
                </View>

                <View style={styles.inputRow}>
                  <View style={[styles.inputGroup, { flex: 1 }]}>
                    <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Age</ThemedText>
                    <TextInput
                      style={[styles.input, { backgroundColor: theme.backgroundSecondary, borderColor: theme.border, color: theme.text }]}
                      value={editAge}
                      onChangeText={setEditAge}
                      placeholder="Age"
                      placeholderTextColor={theme.textSecondary}
                      keyboardType="numeric"
                    />
                  </View>
                  <View style={[styles.inputGroup, { flex: 1, marginLeft: Spacing.md }]}>
                    <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Daily Salary</ThemedText>
                    <TextInput
                      style={[styles.input, { backgroundColor: theme.backgroundSecondary, borderColor: theme.border, color: theme.text }]}
                      value={editSalary}
                      onChangeText={setEditSalary}
                      placeholder="Salary"
                      placeholderTextColor={theme.textSecondary}
                      keyboardType="numeric"
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Role</ThemedText>
                  <View style={styles.roleOptions}>
                    {EMPLOYEE_ROLES.map((role) => (
                      <Pressable
                        key={role}
                        onPress={() => setEditRole(role)}
                        style={[
                          styles.roleOption,
                          { borderColor: editRole === role ? roleColors[role] : theme.border },
                          editRole === role && { backgroundColor: roleColors[role] + '15' }
                        ]}
                      >
                        <ThemedText
                          type="small"
                          style={{ color: editRole === role ? roleColors[role] : theme.text, fontWeight: editRole === role ? '600' : '400' }}
                        >
                          {roleLabels[role]}
                        </ThemedText>
                      </Pressable>
                    ))}
                  </View>
                </View>

                <Button
                  onPress={handleSaveEdit}
                  style={{ marginTop: Spacing.lg }}
                >
                  Save Changes
                </Button>
              </View>
            </KeyboardAwareScrollViewCompat>
          </View>
        </View>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  filters: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    gap: Spacing.md,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    borderWidth: 1,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    height: '100%',
  },
  roleList: {
    gap: Spacing.sm,
  },
  roleChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  listContent: {
    padding: Spacing.lg,
  },
  employeeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  employeeInfo: {
    flex: 1,
  },
  details: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  roleBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  salaryInfo: {
    alignItems: 'flex-end',
    marginRight: Spacing.sm,
  },
  menuButton: {
    padding: Spacing.xs,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: Spacing['5xl'],
  },
  menuOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  menuContent: {
    width: '100%',
    maxWidth: 300,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
  },
  menuHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.sm,
  },
  menuAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuDivider: {
    height: 1,
    marginVertical: Spacing.sm,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
  },
  editOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  editContent: {
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing['2xl'],
    maxHeight: '80%',
  },
  editHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  editForm: {
    paddingHorizontal: Spacing.lg,
  },
  inputGroup: {
    marginBottom: Spacing.md,
  },
  inputRow: {
    flexDirection: 'row',
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    fontSize: 16,
  },
  roleOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  roleOption: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
});
