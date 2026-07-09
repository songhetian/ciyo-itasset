package com.ciyocloud.itam.service.impl;

import com.ciyocloud.itam.entity.AllocationsEntity;
import com.ciyocloud.itam.entity.DeviceEntity;
import com.ciyocloud.itam.entity.ModelsEntity;
import com.ciyocloud.itam.enums.AssetType;
import com.ciyocloud.itam.mapper.DeviceDetailMapper;
import com.ciyocloud.itam.mapper.DeviceMapper;
import com.ciyocloud.itam.event.AssetChangedEvent;
import com.ciyocloud.itam.service.AllocationsService;
import com.ciyocloud.itam.service.ModelsService;
import com.ciyocloud.itam.util.AssetCodeUtils;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.test.util.ReflectionTestUtils;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DeviceServiceImplTest {

    @Mock
    private DeviceMapper deviceMapper;

    @Mock
    private ApplicationEventPublisher eventPublisher;

    @Mock
    private AssetCodeUtils assetCodeUtils;

    @Mock
    private ModelsService modelsService;

    @Mock
    private AllocationsService allocationsService;

    @Mock
    private DeviceDetailMapper deviceDetailMapper;

    private DeviceServiceImpl deviceService;

    @BeforeEach
    void setUp() {
        deviceService = new DeviceServiceImpl(
                modelsService, null, allocationsService, deviceDetailMapper);
        ReflectionTestUtils.setField(deviceService, "baseMapper", deviceMapper);
        ReflectionTestUtils.setField(deviceService, "eventPublisher", eventPublisher);
        ReflectionTestUtils.setField(deviceService, "assetCodeUtils", assetCodeUtils);
    }

    @Test
    void shouldGenerateDeviceNoAndSaveDeviceWhenDeviceNoIsBlank() {
        // Given
        DeviceEntity device = new DeviceEntity();
        device.setModelId(1L);

        ModelsEntity model = new ModelsEntity();
        model.setId(1L);
        model.setCategoryId(10L);

        when(modelsService.getById(1L)).thenReturn(model);
        when(assetCodeUtils.generateFormatted(10L)).thenReturn("DEV-2026001001");
        when(deviceMapper.insert(any(DeviceEntity.class))).thenAnswer(invocation -> {
            DeviceEntity entity = invocation.getArgument(0);
            entity.setId(100L);
            return 1;
        });

        // When
        boolean result = deviceService.save(device);

        // Then
        assertThat(result).isTrue();
        assertThat(device.getDeviceNo()).isEqualTo("DEV-2026001001");

        ArgumentCaptor<AssetChangedEvent> captor = ArgumentCaptor.forClass(AssetChangedEvent.class);
        verify(eventPublisher).publishEvent(captor.capture());
        AssetChangedEvent event = captor.getValue();
        assertThat(event.getAssetType()).isEqualTo(AssetType.DEVICE);
        assertThat(event.getAssetId()).isEqualTo(100L);
        assertThat(event.getChangeType()).isEqualTo(AssetChangedEvent.ChangeType.SAVE);
    }

    @Test
    void shouldAllocateDeviceThroughDeviceService() {
        // Given
        Long deviceId = 100L;
        Long userId = 200L;
        AllocationsEntity allocation = new AllocationsEntity();
        allocation.setItemId(deviceId);
        allocation.setOwnerId(userId);
        allocation.setQuantity(1);

        when(allocationsService.allocate(any(AllocationsEntity.class))).thenReturn(true);

        // When
        boolean result = deviceService.allocate(allocation);

        // Then
        assertThat(result).isTrue();
        ArgumentCaptor<AllocationsEntity> captor = ArgumentCaptor.forClass(AllocationsEntity.class);
        verify(allocationsService).allocate(captor.capture());
        AllocationsEntity captured = captor.getValue();
        assertThat(captured.getItemType()).isEqualTo(AssetType.DEVICE);
        assertThat(captured.getItemId()).isEqualTo(deviceId);
        assertThat(captured.getOwnerId()).isEqualTo(userId);
    }

    @Test
    void shouldDeallocateDeviceThroughDeviceService() {
        // Given
        Long allocationId = 500L;
        when(allocationsService.deallocate(allocationId)).thenReturn(true);

        // When
        boolean result = deviceService.deallocate(allocationId);

        // Then
        assertThat(result).isTrue();
        verify(allocationsService).deallocate(allocationId);
    }

    @Test
    void shouldCountDevicesExcludingDeleted() {
        // Given
        when(deviceMapper.selectCount(any())).thenReturn(100L);

        // When
        Long count = deviceService.countDevices();

        // Then
        assertThat(count).isEqualTo(100L);
    }

    @Test
    void shouldReturnZeroWhenNoDevicesExist() {
        // Given
        when(deviceMapper.selectCount(any())).thenReturn(0L);

        // When
        Long count = deviceService.countDevices();

        // Then
        assertThat(count).isEqualTo(0L);
    }
}
