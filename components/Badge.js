import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS } from '../theme/colors';

const Badge = ({ 
  label, 
  variant = 'default',
  size = 'md',
  style 
}) => {
  return (
    <View style={[
      styles.badge,
      styles[variant],
      styles[size],
      style,
    ]}>
      <Text style={[
        styles.text,
        styles[`${variant}Text`],
        styles[`${size}Text`],
      ]}>
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs / 2,
    borderRadius: RADIUS.full,
    alignSelf: 'flex-start',
  },
  
  // Variants
  default: {
    backgroundColor: COLORS.neutral.gray200,
  },
  
  primary: {
    backgroundColor: COLORS.primary.light,
  },
  
  success: {
    backgroundColor: COLORS.success.light,
  },
  
  warning: {
    backgroundColor: COLORS.warning.light,
  },
  
  error: {
    backgroundColor: COLORS.error.light,
  },
  
  info: {
    backgroundColor: COLORS.info.light,
  },
  
  // Sizes
  sm: {
    paddingHorizontal: SPACING.xs + 2,
    paddingVertical: 2,
  },
  
  md: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs / 2,
  },
  
  lg: {
    paddingHorizontal: SPACING.sm + 4,
    paddingVertical: SPACING.xs,
  },
  
  // Text
  text: {
    fontWeight: TYPOGRAPHY.fontWeight.medium,
  },
  
  defaultText: {
    color: COLORS.neutral.gray700,
  },
  
  primaryText: {
    color: COLORS.primary.dark,
  },
  
  successText: {
    color: COLORS.success.dark,
  },
  
  warningText: {
    color: COLORS.warning.dark,
  },
  
  errorText: {
    color: COLORS.error.dark,
  },
  
  infoText: {
    color: COLORS.info.dark,
  },
  
  smText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
  },
  
  mdText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
  },
  
  lgText: {
    fontSize: TYPOGRAPHY.fontSize.base,
  },
});

export default Badge;
