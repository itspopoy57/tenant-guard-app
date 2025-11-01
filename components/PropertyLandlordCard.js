import { View, Text, ActivityIndicator, TouchableOpacity } from 'react-native';
import { colors, textStyles } from '../theme';

export default function PropertyLandlordCard({
  loading,
  locked,
  landlord,
  onClaimPress,
}) {
  return (
    <View
      style={{
        backgroundColor: colors.card,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colors.border,
        padding: 16,
        shadowColor: '#000',
        shadowOpacity: 0.03,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        elevation: 2,
        gap: 12,
      }}
    >
      <Text
        style={{
          fontWeight: '600',
          fontSize: 16,
          color: colors.textMain,
        }}
      >
        Landlord / Property Manager
      </Text>

      {loading ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <ActivityIndicator color={colors.primary} />
          <Text style={[textStyles.dim, { fontSize: 14 }]}>
            Loading contact…
          </Text>
        </View>
      ) : locked ? (
        <>
          <Text
            style={[
              textStyles.dim,
              { fontSize: 14, lineHeight: 19 },
            ]}
          >
            Only verified tenants can see landlord contact info.
            Mark yourself as living here and get approved to unlock it.
          </Text>

          <TouchableOpacity
            onPress={onClaimPress}
            style={{
              backgroundColor: colors.primary,
              borderRadius: 8,
              paddingVertical: 10,
              alignItems: 'center',
            }}
          >
            <Text
              style={{
                color: '#fff',
                fontWeight: '600',
                fontSize: 15,
              }}
            >
              I live here 🏠
            </Text>
          </TouchableOpacity>

          <Text
            style={[
              textStyles.dim,
              { fontSize: 12, lineHeight: 16, textAlign: 'center' },
            ]}
          >
            We’ll ask for proof (lease, bill, etc.) before we show phone or
            email. Your identity stays private from other tenants.
          </Text>
        </>
      ) : (
        <>
          <View style={{ gap: 4 }}>
            <Text
              style={{
                color: colors.textMain,
                fontSize: 15,
                fontWeight: '500',
              }}
            >
              {landlord?.name || 'Landlord'}
            </Text>

            {landlord?.email ? (
              <Text
                style={{
                  color: colors.textMain,
                  fontSize: 14,
                }}
              >
                Email: {landlord.email}
              </Text>
            ) : null}

            {landlord?.phoneMasked ? (
              <Text
                style={{
                  color: colors.textMain,
                  fontSize: 14,
                }}
              >
                Phone: {landlord.phoneMasked}
              </Text>
            ) : null}
          </View>

          <Text
            style={[
              textStyles.dim,
              { fontSize: 12, lineHeight: 16 },
            ]}
          >
            Phone is partially masked. We keep landlords accountable while
            avoiding abuse.
          </Text>
        </>
      )}
    </View>
  );
}
