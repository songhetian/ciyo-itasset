package com.ciyocloud.itam.cache;

import com.ciyocloud.common.util.RedisUtils;
import com.ciyocloud.itam.entity.BrandsEntity;
import com.ciyocloud.itam.entity.CategoriesEntity;
import com.ciyocloud.itam.enums.AssetType;
import com.ciyocloud.itam.service.BrandsService;
import com.ciyocloud.itam.service.CategoriesService;
import com.ciyocloud.itam.service.ModelsService;
import com.ciyocloud.itam.vo.AssetsSummaryVO;
import com.ciyocloud.itam.vo.ModelsVO;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AssetCacheManagerTest {

    @Mock
    private RedisUtils redisUtils;

    @Mock
    private CategoriesService categoriesService;

    @Mock
    private BrandsService brandsService;

    @Mock
    private ModelsService modelsService;

    private AssetCacheManager assetCacheManager;

    @BeforeEach
    void setUp() {
        assetCacheManager = new AssetCacheManager(redisUtils, categoriesService, brandsService, modelsService);
    }

    @Test
    void shouldReturnCachedCategories() {
        CategoriesEntity category = new CategoriesEntity();
        category.setId(1L);
        category.setName("办公设备");
        category.setCategoryType(AssetType.DEVICE);

        when(redisUtils.get("itam:categories"))
                .thenReturn(List.of(category));

        List<CategoriesEntity> result = assetCacheManager.getCategories();

        assertEquals(1, result.size());
        assertEquals("办公设备", result.get(0).getName());
        verify(categoriesService, never()).list();
    }

    @Test
    void shouldFetchCategoriesFromDatabaseWhenCacheEmpty() {
        CategoriesEntity category = new CategoriesEntity();
        category.setId(1L);
        category.setName("办公设备");
        category.setCategoryType(AssetType.DEVICE);

        when(redisUtils.get("itam:categories"))
                .thenReturn(null);
        when(categoriesService.list())
                .thenReturn(List.of(category));
        when(redisUtils.set(eq("itam:categories"), anyList(), anyLong()))
                .thenReturn(true);

        List<CategoriesEntity> result = assetCacheManager.getCategories();

        assertEquals(1, result.size());
        assertEquals("办公设备", result.get(0).getName());
        verify(redisUtils).set(eq("itam:categories"), anyList(), anyLong());
    }

    @Test
    void shouldReturnCachedBrands() {
        BrandsEntity brand = new BrandsEntity();
        brand.setId(1L);
        brand.setName("戴尔");

        when(redisUtils.get("itam:brands"))
                .thenReturn(List.of(brand));

        List<BrandsEntity> result = assetCacheManager.getBrands();

        assertEquals(1, result.size());
        assertEquals("戴尔", result.get(0).getName());
        verify(brandsService, never()).list();
    }

    @Test
    void shouldFetchBrandsFromDatabaseWhenCacheEmpty() {
        BrandsEntity brand = new BrandsEntity();
        brand.setId(1L);
        brand.setName("戴尔");

        when(redisUtils.get("itam:brands"))
                .thenReturn(null);
        when(brandsService.list())
                .thenReturn(List.of(brand));
        when(redisUtils.set(eq("itam:brands"), anyList(), anyLong()))
                .thenReturn(true);

        List<BrandsEntity> result = assetCacheManager.getBrands();

        assertEquals(1, result.size());
        assertEquals("戴尔", result.get(0).getName());
        verify(redisUtils).set(eq("itam:brands"), anyList(), anyLong());
    }

    @Test
    void shouldReturnCachedModelsByCategory() {
        ModelsVO model = new ModelsVO();
        model.setId(1L);
        model.setName("办公电脑标准版");

        when(redisUtils.get("itam:models:category:1"))
                .thenReturn(List.of(model));

        List<ModelsVO> result = assetCacheManager.getModelsByCategory(1L);

        assertEquals(1, result.size());
        assertEquals("办公电脑标准版", result.get(0).getName());
        verify(modelsService, never()).listByCategory(anyLong());
    }

    @Test
    void shouldFetchModelsFromDatabaseWhenCacheEmpty() {
        ModelsVO model = new ModelsVO();
        model.setId(1L);
        model.setName("办公电脑标准版");

        when(redisUtils.get("itam:models:category:1"))
                .thenReturn(null);
        when(modelsService.listByCategory(1L))
                .thenReturn(List.of(model));
        when(redisUtils.set(eq("itam:models:category:1"), anyList(), anyLong()))
                .thenReturn(true);

        List<ModelsVO> result = assetCacheManager.getModelsByCategory(1L);

        assertEquals(1, result.size());
        assertEquals("办公电脑标准版", result.get(0).getName());
        verify(redisUtils).set(eq("itam:models:category:1"), anyList(), anyLong());
    }

    @Test
    void shouldReturnCachedAssetsSummary() {
        AssetsSummaryVO summary = new AssetsSummaryVO();
        summary.setTotalDevices(100L);
        summary.setTotalAccessories(500L);

        when(redisUtils.get("itam:summary:assets"))
                .thenReturn(summary);

        AssetsSummaryVO result = assetCacheManager.getAssetsSummary();

        assertEquals(100L, result.getTotalDevices());
        assertEquals(500L, result.getTotalAccessories());
    }

    @Test
    void shouldReturnNullWhenSummaryNotCached() {
        when(redisUtils.get("itam:summary:assets"))
                .thenReturn(null);

        AssetsSummaryVO result = assetCacheManager.getAssetsSummary();

        assertNull(result);
    }

    @Test
    void shouldSetAssetsSummaryToCache() {
        AssetsSummaryVO summary = new AssetsSummaryVO();
        summary.setTotalDevices(100L);
        when(redisUtils.set(eq("itam:summary:assets"), eq(summary), anyLong()))
                .thenReturn(true);

        assetCacheManager.setAssetsSummary(summary);

        verify(redisUtils).set(eq("itam:summary:assets"), eq(summary), anyLong());
    }

    @Test
    void shouldInvalidateCategoriesCache() {
        assetCacheManager.invalidateCategories();

        verify(redisUtils).remove("itam:categories");
        verify(redisUtils).remove("itam:categories:device");
        verify(redisUtils).remove("itam:categories:accessory");
    }

    @Test
    void shouldInvalidateBrandsCache() {
        assetCacheManager.invalidateBrands();

        verify(redisUtils).remove("itam:brands");
    }

    @Test
    void shouldInvalidateModelsByCategoryCache() {
        assetCacheManager.invalidateModelsByCategory(1L);

        verify(redisUtils).remove("itam:models:category:1");
    }

    @Test
    void shouldInvalidateAllCaches() {
        assetCacheManager.invalidateAll();

        verify(redisUtils).remove("itam:categories");
        verify(redisUtils).remove("itam:brands");
        verify(redisUtils).remove("itam:summary:assets");
    }
}