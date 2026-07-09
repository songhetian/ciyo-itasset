package com.ciyocloud.itam.cache;

import com.ciyocloud.common.util.RedisUtils;
import com.ciyocloud.itam.entity.BrandsEntity;
import com.ciyocloud.itam.entity.CategoriesEntity;
import com.ciyocloud.itam.entity.ModelsEntity;
import com.ciyocloud.itam.enums.AssetType;
import com.ciyocloud.itam.service.BrandsService;
import com.ciyocloud.itam.service.CategoriesService;
import com.ciyocloud.itam.service.ModelsService;
import com.ciyocloud.itam.vo.AssetsSummaryVO;
import com.ciyocloud.itam.vo.ModelsVO;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class AssetCacheManager {

    private final RedisUtils redisUtils;
    private final CategoriesService categoriesService;
    private final BrandsService brandsService;
    private final ModelsService modelsService;

    private static final String CACHE_KEY_CATEGORIES = "itam:categories";
    private static final String CACHE_KEY_BRANDS = "itam:brands";
    private static final String CACHE_KEY_MODELS_BY_CATEGORY = "itam:models:category:%d";
    private static final String CACHE_KEY_ASSETS_SUMMARY = "itam:summary:assets";

    private static final long CACHE_TTL_CATEGORIES = 24 * 60 * 60;
    private static final long CACHE_TTL_BRANDS = 24 * 60 * 60;
    private static final long CACHE_TTL_MODELS = 12 * 60 * 60;
    private static final long CACHE_TTL_SUMMARY = 5 * 60;

    public List<CategoriesEntity> getCategories() {
        return getCategories(null);
    }

    @SuppressWarnings("unchecked")
    public List<CategoriesEntity> getCategories(AssetType assetType) {
        String cacheKey = CACHE_KEY_CATEGORIES;
        if (assetType != null) {
            cacheKey += ":" + assetType.getCode();
        }

        Object cached = redisUtils.get(cacheKey);
        if (cached != null) {
            return (List<CategoriesEntity>) cached;
        }

        List<CategoriesEntity> categories = categoriesService.list();
        if (assetType != null) {
            categories = categories.stream()
                    .filter(c -> assetType.getCode().equals(c.getCategoryType()))
                    .toList();
        }

        redisUtils.set(cacheKey, categories, CACHE_TTL_CATEGORIES);
        return categories;
    }

    @SuppressWarnings("unchecked")
    public List<BrandsEntity> getBrands() {
        Object cached = redisUtils.get(CACHE_KEY_BRANDS);
        if (cached != null) {
            return (List<BrandsEntity>) cached;
        }

        List<BrandsEntity> brands = brandsService.list();
        redisUtils.set(CACHE_KEY_BRANDS, brands, CACHE_TTL_BRANDS);
        return brands;
    }

    @SuppressWarnings("unchecked")
    public List<ModelsVO> getModelsByCategory(Long categoryId) {
        String cacheKey = String.format(CACHE_KEY_MODELS_BY_CATEGORY, categoryId);
        Object cached = redisUtils.get(cacheKey);
        if (cached != null) {
            return (List<ModelsVO>) cached;
        }

        List<ModelsVO> models = modelsService.listByCategory(categoryId);
        if (models != null && !models.isEmpty()) {
            redisUtils.set(cacheKey, models, CACHE_TTL_MODELS);
        }
        return models;
    }

    @SuppressWarnings("unchecked")
    public AssetsSummaryVO getAssetsSummary() {
        Object cached = redisUtils.get(CACHE_KEY_ASSETS_SUMMARY);
        if (cached != null) {
            return (AssetsSummaryVO) cached;
        }
        return null;
    }

    public void setAssetsSummary(AssetsSummaryVO summary) {
        redisUtils.set(CACHE_KEY_ASSETS_SUMMARY, summary, CACHE_TTL_SUMMARY);
    }

    public void invalidateCategories() {
        redisUtils.remove(CACHE_KEY_CATEGORIES);
        redisUtils.remove(CACHE_KEY_CATEGORIES + ":" + AssetType.DEVICE.getCode());
        redisUtils.remove(CACHE_KEY_CATEGORIES + ":" + AssetType.ACCESSORY.getCode());
        log.info("Invalidated categories cache");
    }

    public void invalidateBrands() {
        redisUtils.remove(CACHE_KEY_BRANDS);
        log.info("Invalidated brands cache");
    }

    public void invalidateModels() {
        redisUtils.removePattern(CACHE_KEY_MODELS_BY_CATEGORY.replace("%d", "*"));
        log.info("Invalidated models cache");
    }

    public void invalidateModelsByCategory(Long categoryId) {
        String cacheKey = String.format(CACHE_KEY_MODELS_BY_CATEGORY, categoryId);
        redisUtils.remove(cacheKey);
        log.info("Invalidated models cache for category: {}", categoryId);
    }

    public void invalidateAssetsSummary() {
        redisUtils.remove(CACHE_KEY_ASSETS_SUMMARY);
        log.info("Invalidated assets summary cache");
    }

    public void invalidateAll() {
        invalidateCategories();
        invalidateBrands();
        invalidateModels();
        invalidateAssetsSummary();
    }
}
