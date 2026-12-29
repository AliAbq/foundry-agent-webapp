
import {
  type BrandVariants,
  createDarkTheme,
  createLightTheme,
  type Theme,
} from "@fluentui/react-components";

// PDC Corporate Brand Colors
const brandColors: BrandVariants = {
  10: "#080D03",
  20: "#152006",
  30: "#22330C",
  40: "#304512",
  50: "#3C5317",
  60: "#455F1B",
  70: "#4C661D",
  80: "#526D20",
  90: "#648329",
  100: "#759A30",
  110: "#86AE35",
  120: "#98C13D",
  130: "#ACCF62",
  140: "#C2DE89",
  150: "#D9EAB5",
  160: "#EFF6DF",
};

// PDC Light Mode
export const lightTheme: Theme = {
  ...createLightTheme(brandColors),

  colorBrandForeground1: "#526D20",
  colorBrandForeground2: "#455F1B",
  colorBrandForegroundLink: "#526D20",

  colorBrandBackground: "#526D20",
  colorBrandBackgroundHover: "#455F1B",
  colorBrandBackgroundPressed: "#304512",
  colorBrandBackgroundSelected: "#3C5317",

  colorBrandStroke1: "#759A30",
  colorBrandStroke2: "#98C13D",

  colorCompoundBrandBackground: "#526D20",
  colorCompoundBrandBackgroundHover: "#455F1B",
  colorCompoundBrandBackgroundPressed: "#304512",

  colorCompoundBrandForeground1: "#526D20",
  colorCompoundBrandForeground1Hover: "#455F1B",
  colorCompoundBrandForeground1Pressed: "#304512",

  colorCompoundBrandStroke: "#759A30",
  colorCompoundBrandStrokeHover: "#F7941D",
  colorCompoundBrandStrokePressed: "#526D20",
};

// PDC Dark Mode
export const darkTheme: Theme = {
  ...createDarkTheme(brandColors),

  colorBrandForeground1: "#98C13D",
  colorBrandForeground2: "#ACCF62",
  colorBrandForegroundLink: "#C2DE89",

  colorBrandBackground: "#526D20",
  colorBrandBackgroundHover: "#455F1B",
  colorBrandBackgroundPressed: "#304512",
  colorBrandBackgroundSelected: "#3C5317",

  colorBrandStroke1: "#98C13D",
  colorBrandStroke2: "#ACCF62",

  colorCompoundBrandBackground: "#526D20",
  colorCompoundBrandBackgroundHover: "#455F1B",
  colorCompoundBrandBackgroundPressed: "#304512",

  colorCompoundBrandForeground1: "#98C13D",
  colorCompoundBrandForeground1Hover: "#ACCF62",
  colorCompoundBrandForeground1Pressed: "#C2DE89",

  colorCompoundBrandStroke: "#98C13D",
  colorCompoundBrandStrokeHover: "#F7941D",
  colorCompoundBrandStrokePressed: "#ACCF62",
};
