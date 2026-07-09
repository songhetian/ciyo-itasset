package com.ciyocloud.itam.service.handler;

import com.ciyocloud.itam.entity.AccessoriesEntity;
import com.ciyocloud.itam.enums.AllocationOwnerType;
import com.ciyocloud.itam.service.AccessoriesService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.ciyocloud.common.exception.BusinessException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AccessoryStatusHandlerTest {

    @Mock
    private AccessoriesService accessoriesService;

    @InjectMocks
    private AccessoryStatusHandler handler;

    @Test
    void shouldDecreaseQuantityWhenAllocating() {
        // Given
        Long accessoryId = 100L;
        AccessoriesEntity accessory = new AccessoriesEntity();
        accessory.setId(accessoryId);
        accessory.setQuantity(10);

        when(accessoriesService.getById(accessoryId)).thenReturn(accessory);
        when(accessoriesService.updateById(any(AccessoriesEntity.class))).thenReturn(true);

        // When
        boolean result = handler.onAllocate(accessoryId, null, null, 3);

        // Then
        assertThat(result).isTrue();
        assertThat(accessory.getQuantity()).isEqualTo(7L);
        verify(accessoriesService).updateById(accessory);
    }

    @Test
    void shouldIncreaseQuantityWhenDeallocating() {
        // Given
        Long accessoryId = 100L;
        AccessoriesEntity accessory = new AccessoriesEntity();
        accessory.setId(accessoryId);
        accessory.setQuantity(7);

        when(accessoriesService.getById(accessoryId)).thenReturn(accessory);
        when(accessoriesService.updateById(any(AccessoriesEntity.class))).thenReturn(true);

        // When
        boolean result = handler.onDeallocate(accessoryId, 3);

        // Then
        assertThat(result).isTrue();
        assertThat(accessory.getQuantity()).isEqualTo(10);
    }

    @Test
    void shouldThrowExceptionWhenAccessoryNotFound() {
        // Given
        Long accessoryId = 999L;
        when(accessoriesService.getById(accessoryId)).thenReturn(null);

        // When & Then
        assertThatThrownBy(() -> handler.onAllocate(accessoryId, null, null, 1))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("配件不存在");
    }

    @Test
    void shouldThrowExceptionWhenInsufficientStock() {
        // Given
        Long accessoryId = 100L;
        AccessoriesEntity accessory = new AccessoriesEntity();
        accessory.setId(accessoryId);
        accessory.setQuantity(2);

        when(accessoriesService.getById(accessoryId)).thenReturn(accessory);

        // When & Then
        assertThatThrownBy(() -> handler.onAllocate(accessoryId, null, null, 5))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("库存不足");
    }
}
