import { View, Text } from 'react-native';
import PrimaryButton from './PrimaryButton';
import { colors, textStyles } from '../theme';

export default function PropertyActionsCard({ propertyId, navigation }) {
  return (
    <View
      style={{
        backgroundColor: colors.card,
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: colors.border,
        shadowColor: '#000',
        shadowOpacity: 0.03,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        elevation: 2,
        gap: 8,
      }}
    >
      <Text style={[textStyles.sectionTitle, { marginBottom: 4 }]}>
        Actions
      </Text>

      <PrimaryButton
        title="Report an Issue"
        onPress={() =>
          navigation.navigate('ReportNew', {
            propertyId,
          })
        }
      />

      <PrimaryButton
        title="Rate this Place"
        onPress={() =>
          navigation.navigate('RatingNew', {
            propertyId,
          })
        }
      />

      <PrimaryButton
        title="Run Rent Check"
        onPress={() => navigation.navigate('RentCheck')}
      />
    </View>
  );
}
