import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS, SHADOWS } from '../theme/colors';

const Card = ({
  children,
  onPress,
  variant = 'elevated',
  padding = 'md',
  style,
}) => {
  const Container = onPress ? TouchableOpacity : View;
  
  const cardStyles = [
    styles.card,
    styles[variant],
    styles[`padding${padding.charAt(0).toUpperCase() + padding.slice(1)}`],
    style,
  ];

  return (
    <Container
      style={cardStyles}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      {children}
    </Container>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.neutral.white,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
  },
  
  // Variants
  elevated: {
    ...SHADOWS.md,
  },
  
  outlined: {
    borderWidth: 1,
    borderColor: COLORS.neutral.gray200,
  },
  
  filled: {
    backgroundColor: COLORS.background.secondary,
  },
  
  // Padding sizes
  paddingSm: {
    padding: SPACING.sm,
  },
  
  paddingMd: {
    padding: SPACING.md,
  },
  
  paddingLg: {
    padding: SPACING.lg,
  },
  
  paddingNone: {
    padding: 0,
  },
});

export const CardHeader = ({ title, subtitle, action, style }) => (
  <View style={[styles.header, style]}>
    <View style={styles.headerContent}>
      {title && <Text style={styles.headerTitle}>{title}</Text>}
      {subtitle && <Text style={styles.headerSubtitle}>{subtitle}</Text>}
    </View>
    {action && <View>{action}</View>}
  </View>
);

export const CardContent = ({ children, style }) => (
  <View style={[styles.content, style]}>
    {children}
  </View>
);

export const CardFooter = ({ children, style }) => (
  <View style={[styles.footer, style]}>
    {children}
  </View>
);

const headerStyles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  
  headerContent: {
    flex: 1,
  },
  
  headerTitle: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.semiBold,
    color: COLORS.neutral.gray900,
    marginBottom: SPACING.xs / 2,
  },
  
  headerSubtitle: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.neutral.gray600,
  },
  
  content: {
    marginBottom: SPACING.sm,
  },
  
  footer: {
    marginTop: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.neutral.gray200,
  },
});

Object.assign(styles, headerStyles);

export default Card;
