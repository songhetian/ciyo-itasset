package com.ciyocloud.itam.service.base;

import com.ciyocloud.itam.entity.DeviceEntity;
import com.ciyocloud.itam.entity.ModelsEntity;
import com.ciyocloud.itam.enums.AssetType;
import com.ciyocloud.itam.event.AssetChangedEvent;
import com.ciyocloud.itam.mapper.DeviceDetailMapper;
import com.ciyocloud.itam.mapper.DeviceMapper;
import com.ciyocloud.itam.service.AllocationsService;
import com.ciyocloud.itam.service.ModelsService;
import com.ciyocloud.itam.service.impl.DeviceServiceImpl;
import com.ciyocloud.itam.util.AssetCodeUtils;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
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

/**
 * BaseAssetService 事件发布单元测试
 *
 * Slice: 验证 save/updateById/removeById 时发布 AssetChangedEvent
 */
@ExtendWith(MockitoExtension.class)
class BaseAssetServiceEventTest {

    @Mock
    private DeviceMapper deviceMapper;

    @Mock
    private AssetCodeUtils assetCodeUtils;

    @Mock
    private ModelsService modelsService;

    @Mock
    private AllocationsService allocationsService;

    @Mock
    private DeviceDetailMapper deviceDetailMapper;

    @Mock
    private ApplicationEventPublisher eventPublisher;

    private DeviceServiceImpl deviceService;

    @BeforeEach
    void setUp() {
        deviceService = new DeviceServiceImpl(
                modelsService, null, allocationsService, deviceDetailMapper);
        ReflectionTestUtils.setField(deviceService, "baseMapper", deviceMapper);
        ReflectionTestUtils.setField(deviceService, "assetCodeUtils", assetCodeUtils);
        ReflectionTestUtils.setField(deviceService, "eventPublisher", eventPublisher);
    }

    @Test
    @DisplayName("save 成功后应发布 SAVE 事件")
    void shouldPublishSaveEventWhenSaveSuccess() {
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
        deviceService.save(device);

        // Then: 验证发布了 AssetChangedEvent
        ArgumentCaptor<AssetChangedEvent> captor = ArgumentCaptor.forClass(AssetChangedEvent.class);
        verify(eventPublisher).publishEvent(captor.capture());

        AssetChangedEvent event = captor.getValue();
        assertThat(event.getAssetType()).isEqualTo(AssetType.DEVICE);
        assertThat(event.getAssetId()).isEqualTo(100L);
        assertThat(event.getChangeType()).isEqualTo(AssetChangedEvent.ChangeType.SAVE);
    }

    @Test
    @DisplayName("updateById 成功后应发布 UPDATE 事件")
    void shouldPublishUpdateEventWhenUpdateSuccess() {
        // Given
        DeviceEntity device = new DeviceEntity();
        device.setId(100L);
        device.setDeviceNo("DEV-001");

        when(deviceMapper.updateById(any(DeviceEntity.class))).thenReturn(1);

        // When
        deviceService.updateById(device);

        // Then
        ArgumentCaptor<AssetChangedEvent> captor = ArgumentCaptor.forClass(AssetChangedEvent.class);
        verify(eventPublisher).publishEvent(captor.capture());

        AssetChangedEvent event = captor.getValue();
        assertThat(event.getAssetType()).isEqualTo(AssetType.DEVICE);
        assertThat(event.getAssetId()).isEqualTo(100L);
        assertThat(event.getChangeType()).isEqualTo(AssetChangedEvent.ChangeType.UPDATE);
    }

    @Test
    @DisplayName("removeById 成功后应发布 DELETE 事件")
    void shouldPublishDeleteEventWhenRemoveSuccess() {
        // Given
        when(deviceMapper.deleteById(100L)).thenReturn(1);

        // When
        deviceService.removeById(100L);

        // Then
        ArgumentCaptor<AssetChangedEvent> captor = ArgumentCaptor.forClass(AssetChangedEvent.class);
        verify(eventPublisher).publishEvent(captor.capture());

        AssetChangedEvent event = captor.getValue();
        assertThat(event.getAssetType()).isEqualTo(AssetType.DEVICE);
        assertThat(event.getAssetId()).isEqualTo(100L);
        assertThat(event.getChangeType()).isEqualTo(AssetChangedEvent.ChangeType.DELETE);
    }
}