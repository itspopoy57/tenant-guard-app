import { View, Text, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { colors, textStyles } from '../theme';

// tiny pill button component for the right side
function HeaderActionButton({ label, onPress }) {
  if (!onPress) return null;

  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 999,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      <Text
        style={{
          fontSize: 14,
          fontWeight: '600',
          color: colors.textMain,
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

export default function AppHeader({
  title,
  subtitle,
  showBack = false,
  onBack,
  compact = false,

  // NEW:
  rightLabel,     // string, e.g. "Account"
  onRightPress,   // function
}) {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  const handleBack = () => {
    if (onBack) onBack();
    else navigation.goBack();
  };

  // Default Tenant Guard header text when no explicit title passed
  const renderDefaultBrand = () => (
    <View>
      <Text
        style={{
          fontWeight: '700',
          fontSize: 20,
          color: colors.textMain,
        }}
      >
        Tenant{' '}
        <Text style={{ color: colors.primary }}>
          Guard
        </Text>
      </Text>

      {subtitle ? (
        <Text
          style={[
            textStyles.dim,
            { fontSize: 14, marginTop: 2 },
          ]}
        >
          {subtitle}
        </Text>
      ) : null}
    </View>
  );

  const renderTitleBlock = () => {
    // If caller passed explicit title, render that
    if (title) {
      return (
        <View>
          <Text
            style={{
              fontWeight: '700',
              fontSize: 18,
              color: colors.textMain,
            }}
            numberOfLines={1}
          >
            {title}
          </Text>

          {subtitle ? (
            <Text
              style={[
                textStyles.dim,
                { fontSize: 14, marginTop: 2 },
              ]}
              numberOfLines={1}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
      );
    }

    // else render the Tenant Guard brand
    return renderDefaultBrand();
  };

  return (
    <View
      style={{
        backgroundColor: colors.bg,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        paddingTop: insets.top + (compact ? 6 : 12),
        paddingBottom: compact ? 8 : 12,
        paddingHorizontal: 16,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* LEFT SIDE (Back + title stack) */}
        <View style={{ flexDirection: 'row', flex: 1, alignItems: 'center' }}>
          {showBack && (
            <TouchableOpacity
              onPress={handleBack}
              style={{
                marginRight: 12,
                paddingVertical: 8,
                paddingHorizontal: 4,
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  color: colors.primary,
                  fontWeight: '600',
                }}
              >
                ‹ Back
              </Text>
            </TouchableOpacity>
          )}

          <View style={{ flexShrink: 1 }}>
            {renderTitleBlock()}
          </View>
        </View>

        {/* RIGHT SIDE (optional action button) */}
        <HeaderActionButton
          label={rightLabel}
          onPress={onRightPress}
        />
      </View>
    </View>
  );
}
