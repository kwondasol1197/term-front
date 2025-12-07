import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS, SHADOWS } from '../theme/colors';

const Button = ({ 
  title, 
  onPress, 
  variant = 'primary', 
  size = 'md',
  disabled = false,
  loading = false,
  icon,
  fullWidth = false,
  style,
  textStyle,
}) => {
  const buttonStyles = [
    styles.button,
    styles[variant],
    styles[size],
    fullWidth && styles.fullWidth,
    disabled && styles.disabled,
    style,
  ];

  const textStyles = [
    styles.text,
    styles[`${variant}Text`],
    styles[`${size}Text`],
    disabled && styles.disabledText,
    textStyle,
  ];

  return (
    <TouchableOpacity
      style={buttonStyles}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator 
          color={variant === 'primary' ? COLORS.neutral.white : COLORS.primary.main} 
        />
      ) : (
        <>
          {icon && <>{icon}</>}
          <Text style={textStyles}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.lg,
    ...SHADOWS.sm,
  },
  
  // Variants
  primary: {
    backgroundColor: COLORS.primary.main,
  },
  
  secondary: {
    backgroundColor: COLORS.secondary.main,
  },
  
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: COLORS.primary.main,
  },
  
  ghost: {
    backgroundColor: 'transparent',
  },
  
  danger: {
    backgroundColor: COLORS.error.main,
  },
  
  // Sizes
  sm: {
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    minHeight: 36,
  },
  
  md: {
    paddingVertical: SPACING.sm + 2,
    paddingHorizontal: SPACING.lg,
    minHeight: 44,
  },
  
  lg: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    minHeight: 52,
  },
  
  // States
  disabled: {
    backgroundColor: COLORS.neutral.gray300,
    opacity: 0.6,
  },
  
  fullWidth: {
    width: '100%',
  },
  
  // Text Styles
  text: {
    fontWeight: TYPOGRAPHY.fontWeight.semiBold,
    textAlign: 'center',
  },
  
  primaryText: {
    color: COLORS.neutral.white,
  },
  
  secondaryText: {
    color: COLORS.neutral.white,
  },
  
  outlineText: {
    color: COLORS.primary.main,
  },
  
  ghostText: {
    color: COLORS.primary.main,
  },
  
  dangerText: {
    color: COLORS.neutral.white,
  },
  
  disabledText: {
    color: COLORS.neutral.gray500,
  },
  
  smText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
  },
  
  mdText: {
    fontSize: TYPOGRAPHY.fontSize.base,
  },
  
  lgText: {
    fontSize: TYPOGRAPHY.fontSize.lg,
  },
});

export default Button;
