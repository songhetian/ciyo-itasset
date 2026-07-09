package com.ciyocloud.itam.util;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.ciyocloud.common.exception.BusinessException;
import com.ciyocloud.itam.entity.CategoriesEntity;
import com.ciyocloud.itam.service.CategoriesService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AssetLookupUtilsTest {

    @Mock
    private CategoriesService categoriesService;

    @InjectMocks
    private AssetLookupUtils assetLookupUtils;

    @Test
    void shouldReturnCategoryIdWhenNameExists() {
        // Given
        String categoryName = "电脑";
        Long expectedId = 42L;
        CategoriesEntity category = new CategoriesEntity();
        category.setId(expectedId);
        category.setName(categoryName);

        when(categoriesService.getOneSafe(any(LambdaQueryWrapper.class))).thenReturn(category);

        // When
        Long result = assetLookupUtils.findCategoryIdByName(categoryName, null);

        // Then
        assertThat(result).isEqualTo(expectedId);
    }

    @Test
    void shouldThrowBusinessExceptionWhenCategoryNotFound() {
        // Given
        String categoryName = "不存在的分类";
        when(categoriesService.getOneSafe(any(LambdaQueryWrapper.class))).thenReturn(null);

        // When / Then
        assertThatThrownBy(() -> assetLookupUtils.findCategoryIdByName(categoryName, 3))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("第3行")
                .hasMessageContaining("分类")
                .hasMessageContaining("不存在的分类");
    }

    @Test
    void shouldReturnNullWhenNameIsBlank() {
        // When
        Long result = assetLookupUtils.findCategoryIdByName("", null);

        // Then
        assertThat(result).isNull();
    }
}
