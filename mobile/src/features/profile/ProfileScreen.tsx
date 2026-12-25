import { Ionicons } from '@react-native-vector-icons/ionicons';
import { StatusBar } from 'expo-status-bar';
import { type ComponentProps, type ReactNode, useCallback, useEffect, useState } from 'react';
import { Alert, BackHandler, Image, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, Share, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { type HomeProfile } from '../home/homePreview';
import { EditProfileForm } from './EditProfileForm';
import { ExitProfileSheet, InviteFriendsList, PrivacyDetails } from './ProfileExtras';
import { pickProfilePhoto } from './profileFields';
import { defaultProfileSettings, languages, type NotificationPreference, profileCopy } from './profileSettings';
import { darkProfileColors, lightProfileColors, type ProfileColors, profileStyles as styles } from './profileStyles';

type Icon = ComponentProps<typeof Ionicons>['name'];
type Page = 'profile' | 'edit' | 'notifications' | 'security' | 'language' | 'privacy' | 'invite';
type Settings = typeof defaultProfileSettings;

const notificationKeys = Object.keys(defaultProfileSettings.notifications) as NotificationPreference[];
const securityKeys = ['remember', 'face', 'biometric'] as const;
const languageOptions = ['vi', 'en'] as const;

export function ProfileScreen({
  profile, settings, onSettingsChange, onSave, onBackToHome, onWallet, onHelp, onExit, tabBar,
}: {
  profile: HomeProfile;
  settings: Settings;
  onSettingsChange: (update: (previous: Settings) => Settings) => void;
  onSave: (profile: HomeProfile) => void;
  onBackToHome: () => void;
  onWallet: () => void;
  onHelp: () => void;
  onExit: () => void;
  tabBar: (colors: ProfileColors) => ReactNode;
}) {
  const [page, setPage] = useState<Page>('profile');
  const [pickingPhoto, setPickingPhoto] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const colors = settings.dark ? darkProfileColors : lightProfileColors;
  const copy = profileCopy[settings.language];
  const root = page === 'profile';

  const goBack = useCallback(() => {
    Keyboard.dismiss();
    if (root) onBackToHome();
    else setPage('profile');
  }, [root, onBackToHome]);

  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      goBack();
      return true;
    });
    return () => back.remove();
  }, [goBack]);

  function showInfo(title: string, message: string) {
    Alert.alert(title, message, [{ text: copy.close }]);
  }

  async function changePhoto() {
    if (pickingPhoto) return;
    setPickingPhoto(true);
    try {
      const avatar = await pickProfilePhoto();
      if (avatar) onSave({ ...profile, avatar });
    } catch {
      showInfo(copy.avatar, copy.photoError);
    } finally {
      setPickingPhoto(false);
    }
  }

  async function shareInvite() {
    try {
      await Share.share({ message: copy.inviteMessage });
    } catch {
      showInfo(copy.invite, copy.shareError);
    }
  }

  function inviteFriend(id: string) {
    onSettingsChange((previous) => {
      if (previous.invitedFriendIds.includes(id)) return previous;
      return { ...previous, invitedFriendIds: [...previous.invitedFriendIds, id] };
    });
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <StatusBar style={settings.dark ? 'light' : 'dark'} />
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          {root ? (
            <View style={[styles.brandBadge, { backgroundColor: colors.primary }]}>
              <Ionicons name="person-outline" size={18} color="#FFFFFF" />
            </View>
          ) : (
            <Pressable accessibilityRole="button" accessibilityLabel={copy.back} onPress={goBack} style={styles.iconButton}>
              <Ionicons name="arrow-back" size={23} color={colors.ink} />
            </Pressable>
          )}
          <Text accessibilityRole="header" style={[styles.title, { color: colors.ink }]}>{copy[page]}</Text>
          {root && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={copy.options}
              onPress={() => Alert.alert(copy.options, undefined, [
                { text: copy.cancel, style: 'cancel' },
                { text: copy.privacy, onPress: () => setPage('privacy') },
                { text: copy.help, onPress: onHelp },
              ], { cancelable: true })}
              style={styles.iconButton}
            >
              <Ionicons name="ellipsis-horizontal-circle-outline" size={23} color={colors.ink} />
            </Pressable>
          )}
          {page === 'invite' && (
            <Pressable accessibilityRole="button" accessibilityLabel={copy.shareInvite} onPress={shareInvite} style={styles.iconButton}>
              <Ionicons name="share-social-outline" size={22} color={colors.accent} />
            </Pressable>
          )}
        </View>

        <ScrollView key={page} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {root && (
            <>
              <View style={[styles.identity, { borderColor: colors.line }]}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={copy.avatar}
                  disabled={pickingPhoto}
                  onPress={changePhoto}
                  style={({ pressed }) => [styles.avatar, { backgroundColor: colors.mint }, pressed && styles.pressed]}
                >
                  {profile.avatar
                    ? <Image source={{ uri: profile.avatar }} style={styles.avatarImage} />
                    : <Ionicons name="person" size={42} color={colors.accent} />}
                  <View style={[styles.pencil, { borderColor: colors.background, backgroundColor: colors.primary }]}>
                    <Ionicons name="pencil" size={14} color="#FFFFFF" />
                  </View>
                </Pressable>
                <Text style={[styles.name, { color: colors.ink }]}>{profile.name || copy.staff}</Text>
                {!!profile.email && <Text style={[styles.email, { color: colors.muted }]}>{profile.email}</Text>}
              </View>
              <LinkRow label={copy.edit} icon="person-outline" colors={colors} onPress={() => setPage('edit')} />
              <LinkRow label={copy.notifications} icon="notifications-outline" colors={colors} onPress={() => setPage('notifications')} />
              <LinkRow label={copy.wallet} icon="wallet-outline" colors={colors} onPress={onWallet} />
              <LinkRow label={copy.security} icon="shield-checkmark-outline" colors={colors} onPress={() => setPage('security')} />
              <LinkRow label={copy.language} icon="language-outline" colors={colors} value={languages[settings.language]} onPress={() => setPage('language')} />
              <ToggleRow label={copy.dark} icon="moon-outline" colors={colors} value={settings.dark}
                onChange={(dark) => onSettingsChange((previous) => ({ ...previous, dark }))} />
              <LinkRow label={copy.privacy} icon="lock-closed-outline" colors={colors} onPress={() => setPage('privacy')} />
              <LinkRow label={copy.invite} icon="people-outline" colors={colors} onPress={() => setPage('invite')} />
              <LinkRow label={copy.help} icon="help-circle-outline" colors={colors} onPress={onHelp} />
              <LinkRow label={copy.exit} icon="log-out-outline" colors={colors} destructive onPress={() => setExitOpen(true)} />
            </>
          )}

          {page === 'edit' && (
            <EditProfileForm profile={profile} copy={copy} colors={colors} onSave={(updated) => {
              onSave(updated);
              setPage('profile');
            }} />
          )}

          {page === 'notifications' && (
            <>
              {notificationKeys.map((key) => (
                <ToggleRow key={key} label={copy[key]} colors={colors} value={settings.notifications[key]}
                  disabled={key !== 'general' && !settings.notifications.general}
                  onChange={(value) => onSettingsChange((previous) => ({
                    ...previous,
                    notifications: { ...previous.notifications, [key]: value },
                  }))} />
              ))}
              <Text style={[styles.note, { color: colors.muted }]}>{copy.notificationsNote}</Text>
            </>
          )}

          {page === 'security' && (
            <>
              {securityKeys.map((key) => (
                <ToggleRow key={key} label={copy[key]} colors={colors} value={settings.security[key]}
                  onChange={(value) => onSettingsChange((previous) => ({
                    ...previous,
                    security: { ...previous.security, [key]: value },
                  }))} />
              ))}
              <LinkRow label={copy.authenticator} colors={colors} onPress={() => showInfo(copy.authenticator, copy.securityMessage)} />
              <View style={styles.actions}>
                {[copy.pin, copy.password].map((label) => (
                  <Pressable key={label} accessibilityRole="button" onPress={() => showInfo(label, copy.securityMessage)}
                    style={({ pressed }) => [styles.button, { backgroundColor: colors.mint }, pressed && styles.pressed]}>
                    <Text style={[styles.buttonText, { color: colors.accent }]}>{label}</Text>
                  </Pressable>
                ))}
              </View>
              <Text style={[styles.note, { color: colors.muted }]}>{copy.securityNote}</Text>
            </>
          )}

          {page === 'language' && (
            <>
              {languageOptions.map((language) => {
                const checked = settings.language === language;
                return (
                  <Pressable key={language} accessibilityRole="radio" accessibilityState={{ checked }}
                    onPress={() => onSettingsChange((previous) => ({ ...previous, language }))}
                    style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.field }]}>
                    <Text style={[styles.rowText, { color: colors.ink }]}>{languages[language]}</Text>
                    <Ionicons name={checked ? 'radio-button-on' : 'radio-button-off'} size={22} color={colors.accent} />
                  </Pressable>
                );
              })}
              <Text style={[styles.note, { color: colors.muted }]}>{copy.languageNote}</Text>
            </>
          )}
          {page === 'privacy' && <PrivacyDetails copy={copy} colors={colors} />}
          {page === 'invite' && (
            <InviteFriendsList copy={copy} colors={colors} invitedIds={settings.invitedFriendIds} onInvite={inviteFriend} />
          )}
        </ScrollView>
        {root && tabBar(colors)}
      </KeyboardAvoidingView>
      {exitOpen && (
        <ExitProfileSheet copy={copy} colors={colors} onCancel={() => setExitOpen(false)} onConfirm={onExit} />
      )}
    </SafeAreaView>
  );
}

function LinkRow({ label, icon, value, colors, destructive, onPress }: {
  label: string;
  icon?: Icon;
  value?: string;
  colors: ProfileColors;
  destructive?: boolean;
  onPress: () => void;
}) {
  const color = destructive ? colors.danger : colors.ink;
  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.field }]}>
      {icon && <Ionicons name={icon} size={21} color={color} />}
      <Text style={[styles.rowText, { color }]}>{label}</Text>
      {value && <Text style={[styles.rowValue, { color: colors.muted }]}>{value}</Text>}
      {!destructive && <Ionicons name="chevron-forward" size={16} color={colors.muted} />}
    </Pressable>
  );
}

function ToggleRow({ label, icon, colors, value, disabled, onChange }: {
  label: string;
  icon?: Icon;
  colors: ProfileColors;
  value: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <Pressable accessibilityRole="switch" accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled: Boolean(disabled) }} disabled={disabled}
      onPress={() => onChange(!value)}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.field }]}>
      {icon && <Ionicons name={icon} size={21} color={colors.ink} />}
      <Text style={[styles.rowText, { color: disabled ? colors.muted : colors.ink }]}>{label}</Text>
      <View pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <Switch accessible={false} value={value} disabled={disabled}
          thumbColor="#FFFFFF" ios_backgroundColor={colors.switchOff}
          trackColor={{ true: colors.primary, false: colors.switchOff }} />
      </View>
    </Pressable>
  );
}
