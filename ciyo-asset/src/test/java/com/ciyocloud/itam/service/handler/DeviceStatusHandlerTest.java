package com.ciyocloud.itam.service.handler;

import com.ciyocloud.itam.entity.DeviceEntity;
import com.ciyocloud.itam.enums.AllocationOwnerType;
import com.ciyocloud.itam.enums.DeviceStatus;
import com.ciyocloud.itam.service.DeviceService;
import org.junit.jupiter.api.BeforeEach;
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
class DeviceStatusHandlerTest {

    @Mock
    private DeviceService deviceService;

    @InjectMocks
    private DeviceStatusHandler handler;

    @Test
    void shouldSetDeviceStatusToDeployedAndAssignToUserWhenAllocatingToUser() {
        // Given
        Long deviceId = 100L;
        Long userId = 200L;
        DeviceEntity device = new DeviceEntity();
        device.setId(deviceId);
        device.setAssetsStatus(DeviceStatus.IN_STOCK);

        when(deviceService.getById(deviceId)).thenReturn(device);
        when(deviceService.updateById(any(DeviceEntity.class))).thenReturn(true);

        // When
        boolean result = handler.onAllocate(deviceId, userId, AllocationOwnerType.USER, 1);

        // Then
        assertThat(result).isTrue();
        assertThat(device.getAssetsStatus()).isEqualTo(DeviceStatus.USING);
        assertThat(device.getAssignedTo()).isEqualTo(userId);
        verify(deviceService).updateById(device);
    }

    @Test
    void shouldThrowExceptionWhenDeviceNotFound() {
        // Given
        Long deviceId = 999L;
        when(deviceService.getById(deviceId)).thenReturn(null);

        // When & Then
        assertThatThrownBy(() -> handler.onAllocate(deviceId, 200L, AllocationOwnerType.USER, 1))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("设备不存在");
    }

    @Test
    void shouldThrowExceptionWhenAllocatingScrappedDevice() {
        // Given
        Long deviceId = 100L;
        DeviceEntity device = new DeviceEntity();
        device.setId(deviceId);
        device.setAssetsStatus(DeviceStatus.SCRAPPED);

        when(deviceService.getById(deviceId)).thenReturn(device);

        // When & Then
        assertThatThrownBy(() -> handler.onAllocate(deviceId, 200L, AllocationOwnerType.USER, 1))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("已报废");
    }

    @Test
    void shouldThrowExceptionWhenAllocatingMaintenanceDevice() {
        // Given
        Long deviceId = 100L;
        DeviceEntity device = new DeviceEntity();
        device.setId(deviceId);
        device.setAssetsStatus(DeviceStatus.MAINTENANCE);

        when(deviceService.getById(deviceId)).thenReturn(device);

        // When & Then
        assertThatThrownBy(() -> handler.onAllocate(deviceId, 200L, AllocationOwnerType.USER, 1))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("维修中");
    }

    @Test
    void shouldSetDeviceStatusToInStockAndClearAssignmentWhenDeallocating() {
        // Given
        Long deviceId = 100L;
        DeviceEntity device = new DeviceEntity();
        device.setId(deviceId);
        device.setAssetsStatus(DeviceStatus.USING);
        device.setAssignedTo(200L);

        when(deviceService.getById(deviceId)).thenReturn(device);
        when(deviceService.updateById(any(DeviceEntity.class))).thenReturn(true);

        // When
        boolean result = handler.onDeallocate(deviceId, 1);

        // Then
        assertThat(result).isTrue();
        assertThat(device.getAssetsStatus()).isEqualTo(DeviceStatus.IN_STOCK);
        assertThat(device.getAssignedTo()).isNull();
        verify(deviceService).updateById(device);
    }

    @Test
    void shouldThrowExceptionWhenDeallocatingDeviceNotFound() {
        // Given
        Long deviceId = 999L;
        when(deviceService.getById(deviceId)).thenReturn(null);

        // When & Then
        assertThatThrownBy(() -> handler.onDeallocate(deviceId, 1))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("设备不存在");
    }

    @Test
    void shouldThrowExceptionWhenDeallocatingDeviceNotInUse() {
        // Given
        Long deviceId = 100L;
        DeviceEntity device = new DeviceEntity();
        device.setId(deviceId);
        device.setAssetsStatus(DeviceStatus.IN_STOCK);

        when(deviceService.getById(deviceId)).thenReturn(device);

        // When & Then
        assertThatThrownBy(() -> handler.onDeallocate(deviceId, 1))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("未在使用中");
    }
}
