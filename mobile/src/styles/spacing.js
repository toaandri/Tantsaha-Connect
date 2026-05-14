export const SPACING = {
  // Padding/Margin
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,

  // Padding shortcuts
  p: (value) => ({ padding: value }),
  px: (value) => ({ paddingHorizontal: value }),
  py: (value) => ({ paddingVertical: value }),
  pt: (value) => ({ paddingTop: value }),
  pb: (value) => ({ paddingBottom: value }),
  pl: (value) => ({ paddingLeft: value }),
  pr: (value) => ({ paddingRight: value }),

  // Margin shortcuts
  m: (value) => ({ margin: value }),
  mx: (value) => ({ marginHorizontal: value }),
  my: (value) => ({ marginVertical: value }),
  mt: (value) => ({ marginTop: value }),
  mb: (value) => ({ marginBottom: value }),
  ml: (value) => ({ marginLeft: value }),
  mr: (value) => ({ marginRight: value }),
};

export default SPACING;