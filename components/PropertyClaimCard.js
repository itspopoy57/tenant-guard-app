import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import api from '../lib/api';
import { colors, textStyles } from '../theme';

/**
 * Props we expect now:
 * - property: full property object from backend
 * - navigation: react-navigation
 * - isClaimedByMe: boolean (did I already claim/live here?)
 * - claimStatus: string | null ("pending", "approved", "rejected")
 */
export default function PropertyClaimCard({
  property,
  navigation,
  isClaimedByMe,
  claimStatus,
}) {
  const [submittingClaim, setSubmittingClaim] = useState(false);

  const noRatings =
    !property.ratings || property.ratings.length === 0;
  const noReports =
    !property.reports || property.reports.length === 0;

  // ==========
  // helper: human text for claimStatus
  // ==========
  function claimStatusLine() {
    if (!isClaimedByMe) return null;

    if (claimStatus === 'approved') {
      return (
        <Text
          style={{
            fontSize: 13,
            fontWeight: '600',
            color: '#065f46', // green-ish
            textAlign: 'center',
          }}
        >
          You’re verified as a tenant here 🏠
        </Text>
      );
    }

    if (claimStatus === 'pending' || !claimStatus) {
      return (
        <Text
          style={{
            fontSize: 13,
            fontWeight: '600',
            color: '#92400e', // amber-800 vibe
            textAlign: 'center',
          }}
        >
          You said you live here — pending review
        </Text>
      );
    }

    if (claimStatus === 'rejected') {
      return (
        <Text
          style={{
            fontSize: 13,
            fontWeight: '600',
            color: '#991b1b', // red-800
            textAlign: 'center',
          }}
        >
          Your tenant claim was not approved
        </Text>
      );
    }

    return null;
  }

  // ==========
  // onPress "I live here"
  // ==========
  async function handleClaimPress() {
    try {
      setSubmittingClaim(true);

      // need auth
      const token = await SecureStore.getItemAsync('token');
      if (!token) {
        Alert.alert(
          'Sign in required',
          'Please log in to claim you live here.'
        );
        return;
      }

      // call backend
      const res = await api.post(
        `/properties/${property.id}/claim`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // try to pull status from response
      const data = res.data?.data || res.data;
      const statusFromApi = data?.status || 'pending';

      Alert.alert(
        'Thanks!',
        statusFromApi === 'approved'
          ? "You're now marked as a tenant in this building."
          : 'Your claim was sent. We’ll mark you as a tenant here once approved.'
      );

      // NOTE:
      // We’re *not* forcing navigation to Profile here,
      // and we’re *not* reloading parent state here.
      // Parent (Property screen) can choose to refetch after this.
    } catch (err) {
      console.log(
        'claim building error',
        err?.response?.data || err.message
      );
      Alert.alert(
        'Error',
        'Could not submit your claim right now.'
      );
    } finally {
      setSubmittingClaim(false);
    }
  }

  // ==========
  // UI rules:
  // 1. If building is "empty" (no ratings, no reports) → show "Be the first to report..."
  // 2. ALWAYS show tenant claim section:
  //    - if already claimed -> show claimStatusLine()
  //    - else show "I live here"
  // ==========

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
        gap: 16,
      }}
    >
      {/* SECTION A: Early warning / first report CTA if the building is empty */}
      {(noRatings || noReports) && (
        <View style={{ gap: 8 }}>
          <Text
            style={{
              fontWeight: '600',
              fontSize: 16,
              color: colors.textMain,
            }}
          >
            Be the first to report this place
          </Text>

          <Text
            style={[
              textStyles.dim,
              { fontSize: 14, lineHeight: 19 },
            ]}
          >
            Nobody has shared issues or ratings for{' '}
            <Text
              style={{
                color: colors.textMain,
                fontWeight: '500',
              }}
            >
              {property.address || 'this building'}
            </Text>{' '}
            yet. If you've lived here, you can warn the next renter.
          </Text>

          {/* Button: Add first report */}
          <TouchableOpacity
            onPress={() =>
              navigation.navigate('ReportNew', {
                propertyId: property.id,
              })
            }
            style={{
              backgroundColor: colors.primary,
              borderRadius: 8,
              paddingVertical: 12,
              paddingHorizontal: 16,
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
              Add first report
            </Text>
          </TouchableOpacity>

          {/* Button: Leave first rating */}
          <TouchableOpacity
            onPress={() =>
              navigation.navigate('RatingNew', {
                propertyId: property.id,
              })
            }
            style={{
              backgroundColor: '#fff',
              borderColor: colors.primary,
              borderWidth: 2,
              borderRadius: 8,
              paddingVertical: 12,
              paddingHorizontal: 16,
              alignItems: 'center',
            }}
          >
            <Text
              style={{
                color: colors.primary,
                fontWeight: '600',
                fontSize: 15,
              }}
            >
              Leave first rating
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* SECTION B: Tenant claim / residency proof */}
      <View
        style={{
          borderTopWidth: 1,
          borderTopColor: colors.border,
          paddingTop: 8,
          gap: 8,
        }}
      >
        <Text
          style={{
            fontWeight: '600',
            fontSize: 16,
            color: colors.textMain,
            textAlign: 'center',
          }}
        >
          Do you live here?
        </Text>

        {!isClaimedByMe ? (
          <>
            <Text
              style={[
                textStyles.dim,
                {
                  fontSize: 13,
                  lineHeight: 18,
                  textAlign: 'center',
                },
              ]}
            >
              Tap below to say you’re a current tenant. This helps unlock
              tenant-only tools later (like landlord contact info).
            </Text>

            <TouchableOpacity
              disabled={submittingClaim}
              onPress={handleClaimPress}
              style={{
                backgroundColor: colors.primary,
                opacity: submittingClaim ? 0.6 : 1,
                borderRadius: 8,
                paddingVertical: 12,
                paddingHorizontal: 16,
                alignItems: 'center',
              }}
            >
              {submittingClaim ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text
                  style={{
                    color: '#fff',
                    fontWeight: '600',
                    fontSize: 15,
                  }}
                >
                  I live here 🏠
                </Text>
              )}
            </TouchableOpacity>

            <Text
              style={[
                textStyles.dim,
                {
                  fontSize: 12,
                  lineHeight: 16,
                  textAlign: 'center',
                },
              ]}
            >
              We won't show your name. This just builds tenant proof.
            </Text>
          </>
        ) : (
          // already claimed
          <>
            {claimStatusLine()}
            <Text
              style={[
                textStyles.dim,
                {
                  fontSize: 12,
                  lineHeight: 16,
                  textAlign: 'center',
                },
              ]}
            >
              Thanks for helping other renters stay safe.
            </Text>
          </>
        )}
      </View>
    </View>
  );
}
