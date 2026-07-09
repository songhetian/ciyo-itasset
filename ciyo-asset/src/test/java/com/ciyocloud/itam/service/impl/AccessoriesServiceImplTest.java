package com.ciyocloud.itam.service.impl;

import com.ciyocloud.itam.entity.AccessoriesEntity;
import com.ciyocloud.itam.enums.AssetType;
import com.ciyocloud.itam.event.AssetChangedEvent;
import com.ciyocloud.itam.mapper.AccessoriesMapper;
import com.ciyocloud.itam.util.AssetCodeUtils;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AccessoriesServiceImplTest {

    @Mock
    private AccessoriesMapper accessoriesMapper;

    @Mock
    private ApplicationEventPublisher eventPublisher;

    @Mock
    private AssetCodeUtils assetCodeUtils;

    private AccessoriesServiceImpl accessoriesService;

    @BeforeEach
    void setUp() {
        accessoriesService = new AccessoriesServiceImpl();
        ReflectionTestUtils.setField(accessoriesService, "baseMapper", accessoriesMapper);
        ReflectionTestUtils.setField(accessoriesService, "eventPublisher", eventPublisher);
        ReflectionTestUtils.setField(accessoriesService, "assetCodeUtils", assetCodeUtils);
    }

    @Test
    void shouldGenerateAssetNumberAndSaveAccessoryWhenAssetNumberIsBlank() {
        // Given
        AccessoriesEntity accessory = new AccessoriesEntity();
        accessory.setCategoryId(10L);

        when(assetCodeUtils.generateFormatted(10L)).thenReturn("ACC-2026001001");
        when(accessoriesMapper.insert(any(AccessoriesEntity.class))).thenAnswer(invocation -> {
            AccessoriesEntity entity = invocation.getArgument(0);
            entity.setId(200L);
            return 1;
        });

        // When
        boolean result = accessoriesService.save(accessory);

        // Then
        assertThat(result).isTrue();
        assertThat(accessory.getAssetNumber()).isEqualTo("ACC-2026001001");

        ArgumentCaptor<AssetChangedEvent> captor = ArgumentCaptor.forClass(AssetChangedEvent.class);
        verify(eventPublisher).publishEvent(captor.capture());
        AssetChangedEvent event = captor.getValue();
        assertThat(event.getAssetType()).isEqualTo(AssetType.ACCESSORY);
        assertThat(event.getAssetId()).isEqualTo(200L);
        assertThat(event.getChangeType()).isEqualTo(AssetChangedEvent.ChangeType.SAVE);
    }

    @Test
    void shouldSumQuantityOfAllAccessories() {
        // Given
        Map<String, Object> resultMap = new HashMap<>();
        resultMap.put("total", 500L);
        when(accessoriesMapper.selectMaps(any())).thenReturn(List.of(resultMap));

        // When
        Long total = accessoriesService.sumQuantity();

        // Then
        assertThat(total).isEqualTo(500L);
    }

    @Test
    void shouldReturnZeroWhenNoAccessoriesExist() {
        // Given
        Map<String, Object> resultMap = new HashMap<>();
        resultMap.put("total", 0L);
        when(accessoriesMapper.selectMaps(any())).thenReturn(List.of(resultMap));

        // When
        Long total = accessoriesService.sumQuantity();

        // Then
        assertThat(total).isEqualTo(0L);
    }

    @Test
    void shouldReturnZeroWhenResultIsNull() {
        // Given
        when(accessoriesMapper.selectMaps(any())).thenReturn(List.of());

        // When
        Long total = accessoriesService.sumQuantity();

        // Then
        assertThat(total).isEqualTo(0L);
    }
}
