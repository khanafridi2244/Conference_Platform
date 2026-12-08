import { prisma } from '../config/prisma.js';
import { ApiResponse } from '../utils/apiResponse.js';

export const getThemeConfig = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const config = await prisma.themeConfig.findUnique({
      where: { tenantId }
    });

    if (!config) {
      return ApiResponse.error(res, 'Theme configuration not found', 404);
    }

    return ApiResponse.success(res, 'Theme configuration retrieved', config);
  } catch (error) {
    next(error);
  }
};

export const updateThemeConfig = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const {
      templateKey,
      primaryColor,
      secondaryColor,
      accentColor,
      backgroundColor,
      textColor,
      fontHeading,
      fontBody,
      logoUrl,
      logoPublicId,
      faviconUrl,
      heroTitle,
      heroSubtitle,
      heroCtaText,
      heroBannerUrl,
      heroBannerPublicId,
      sectionsConfig,
      navigationConfig,
      footerConfig,
      seoTitle,
      seoDescription
    } = req.body;

    const normalizedSectionsConfig = sectionsConfig !== undefined
      ? (typeof sectionsConfig === 'string' ? sectionsConfig : JSON.stringify(sectionsConfig))
      : undefined;
    const normalizedNavigationConfig = navigationConfig !== undefined
      ? (typeof navigationConfig === 'string' ? navigationConfig : JSON.stringify(navigationConfig))
      : undefined;
    const normalizedFooterConfig = footerConfig !== undefined
      ? (typeof footerConfig === 'string' ? footerConfig : JSON.stringify(footerConfig))
      : undefined;

    const updated = await prisma.themeConfig.upsert({
      where: { tenantId },
      update: {
        ...(templateKey && { templateKey }),
        ...(primaryColor && { primaryColor }),
        ...(secondaryColor && { secondaryColor }),
        ...(accentColor && { accentColor }),
        ...(backgroundColor && { backgroundColor }),
        ...(textColor && { textColor }),
        ...(fontHeading && { fontHeading }),
        ...(fontBody && { fontBody }),
        ...(logoUrl !== undefined && { logoUrl }),
        ...(logoPublicId !== undefined && { logoPublicId }),
        ...(faviconUrl !== undefined && { faviconUrl }),
        ...(heroTitle !== undefined && { heroTitle }),
        ...(heroSubtitle !== undefined && { heroSubtitle }),
        ...(heroCtaText !== undefined && { heroCtaText }),
        ...(heroBannerUrl !== undefined && { heroBannerUrl }),
        ...(heroBannerPublicId !== undefined && { heroBannerPublicId }),
        ...(seoTitle !== undefined && { seoTitle }),
        ...(seoDescription !== undefined && { seoDescription }),
        ...(normalizedSectionsConfig !== undefined && { sectionsConfig: normalizedSectionsConfig }),
        ...(normalizedNavigationConfig !== undefined && { navigationConfig: normalizedNavigationConfig }),
        ...(normalizedFooterConfig !== undefined && { footerConfig: normalizedFooterConfig })
      },
      create: {
        tenantId,
        templateKey: templateKey || 'design-conference',
        primaryColor: primaryColor || '#2563eb',
        secondaryColor: secondaryColor || '#0f172a',
        ...(accentColor && { accentColor }),
        ...(backgroundColor && { backgroundColor }),
        ...(textColor && { textColor }),
        ...(fontHeading && { fontHeading }),
        ...(fontBody && { fontBody }),
        ...(logoUrl !== undefined && { logoUrl }),
        ...(logoPublicId !== undefined && { logoPublicId }),
        ...(faviconUrl !== undefined && { faviconUrl }),
        heroTitle,
        heroSubtitle,
        heroCtaText: heroCtaText || 'Register Now',
        ...(heroBannerUrl !== undefined && { heroBannerUrl }),
        ...(heroBannerPublicId !== undefined && { heroBannerPublicId }),
        ...(seoTitle !== undefined && { seoTitle }),
        ...(seoDescription !== undefined && { seoDescription }),
        ...(normalizedSectionsConfig !== undefined && { sectionsConfig: normalizedSectionsConfig }),
        ...(normalizedNavigationConfig !== undefined && { navigationConfig: normalizedNavigationConfig }),
        ...(normalizedFooterConfig !== undefined && { footerConfig: normalizedFooterConfig })
      }
    });

    return ApiResponse.success(res, 'Theme settings updated successfully', updated);
  } catch (error) {
    next(error);
  }
};
