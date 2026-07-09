package com.ciyocloud.itam.service.impl;

import com.ciyocloud.itam.entity.DeviceEntity;
import com.ciyocloud.itam.enums.DeviceStatus;
import com.ciyocloud.itam.service.DeviceService;
import com.ciyocloud.itam.service.ModelsService;
import com.ciyocloud.itam.vo.AccessoriesVO;
import com.ciyocloud.itam.vo.DeviceDetailVO;
import com.ciyocloud.itam.vo.ModelsVO;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DeviceDetailServiceImplTest {

    @Mock
    private DeviceService deviceService;

    @Mock
    private ModelsService modelsService;

    private DeviceDetailServiceImpl deviceDetailService;

    @BeforeEach
    void setUp() {
        deviceDetailService = new DeviceDetailServiceImpl(deviceService, modelsService);
    }

    @Test
    @DisplayName("getDeviceDetail - 设备不存在时返回 null")
    void shouldReturnNullWhenDeviceNotFound() {
        when(deviceService.getDeviceDetail(999L)).thenReturn(null);

        DeviceDetailVO result = deviceDetailService.getDeviceDetail(999L);

        assertThat(result).isNull();
        verify(deviceService).getDeviceDetail(999L);
        verifyNoInteractions(modelsService);
    }

    @Test
    @DisplayName("getDeviceDetail - 返回完整设备详情（含型号、配件）")
    void shouldReturnCompleteDeviceDetailWhenDeviceExists() {
        Long deviceId = 1L;
        Long modelId = 10L;
        Long accessoryId = 100L;

        DeviceDetailVO detailVO = new DeviceDetailVO();
        detailVO.setId(deviceId);
        detailVO.setModelId(modelId);
        detailVO.setDeviceNo("DEV001");
        detailVO.setName("测试设备");
        detailVO.setAssetsStatus(DeviceStatus.IN_STOCK);

        ModelsVO modelVO = new ModelsVO();
        modelVO.setId(modelId);
        modelVO.setName("测试型号");
        detailVO.setModel(modelVO);

        AccessoriesVO accessoryVO = new AccessoriesVO();
        accessoryVO.setId(accessoryId);
        accessoryVO.setName("测试配件");
        detailVO.setAccessories(List.of(accessoryVO));

        when(deviceService.getDeviceDetail(deviceId)).thenReturn(detailVO);

        DeviceDetailVO result = deviceDetailService.getDeviceDetail(deviceId);

        assertThat(result).isNotNull();
        assertThat(result.getId()).isEqualTo(deviceId);
        assertThat(result.getDeviceNo()).isEqualTo("DEV001");
        assertThat(result.getModel()).isNotNull();
        assertThat(result.getModel().getId()).isEqualTo(modelId);
        assertThat(result.getModel().getName()).isEqualTo("测试型号");
        assertThat(result.getAccessories()).hasSize(1);
        assertThat(result.getAccessories().get(0).getId()).isEqualTo(accessoryId);

        verify(deviceService).getDeviceDetail(deviceId);
        verifyNoInteractions(modelsService);
    }

    @Test
    @DisplayName("getDeviceDetail - 无型号时 model 为 null")
    void shouldReturnNullModelWhenModelIdIsNull() {
        DeviceDetailVO detailVO = new DeviceDetailVO();
        detailVO.setId(1L);
        detailVO.setModel(null);
        detailVO.setAccessories(java.util.Collections.emptyList());
        when(deviceService.getDeviceDetail(1L)).thenReturn(detailVO);

        DeviceDetailVO result = deviceDetailService.getDeviceDetail(1L);

        assertThat(result).isNotNull();
        assertThat(result.getModel()).isNull();
        assertThat(result.getAccessories()).isEmpty();
        verifyNoInteractions(modelsService);
    }

    @Test
    @DisplayName("getDeviceDetail - 无配件时 accessories 为空列表")
    void shouldReturnEmptyAccessoriesWhenNoAllocations() {
        Long modelId = 10L;
        DeviceDetailVO detailVO = new DeviceDetailVO();
        detailVO.setId(1L);
        detailVO.setModelId(modelId);

        ModelsVO modelVO = new ModelsVO();
        modelVO.setId(modelId);
        detailVO.setModel(modelVO);
        detailVO.setAccessories(java.util.Collections.emptyList());

        when(deviceService.getDeviceDetail(1L)).thenReturn(detailVO);

        DeviceDetailVO result = deviceDetailService.getDeviceDetail(1L);

        assertThat(result).isNotNull();
        assertThat(result.getAccessories()).isEmpty();
        verifyNoInteractions(modelsService);
    }

    @Test
    @DisplayName("getDeviceDetailByNo - 设备编号不存在时返回 null")
    void shouldReturnNullWhenDeviceNoNotFound() {
        when(deviceService.getByDeviceNo("NOT_EXIST")).thenReturn(null);

        var result = deviceDetailService.getDeviceDetailByNo("NOT_EXIST");

        assertThat(result).isNull();
        verify(deviceService).getByDeviceNo("NOT_EXIST");
        verifyNoMoreInteractions(deviceService);
        verifyNoInteractions(modelsService);
    }

    @Test
    @DisplayName("getDeviceDetailByNo - 设备编号存在时返回扫码详情")
    void shouldReturnScanDetailWhenDeviceNoExists() {
        Long deviceId = 1L;
        DeviceEntity deviceEntity = new DeviceEntity();
        deviceEntity.setId(deviceId);
        deviceEntity.setDeviceNo("DEV001");
        when(deviceService.getByDeviceNo("DEV001")).thenReturn(deviceEntity);

        DeviceDetailVO detailVO = new DeviceDetailVO();
        detailVO.setId(deviceId);
        detailVO.setDeviceNo("DEV001");
        detailVO.setName("测试设备");
        when(deviceService.getDeviceDetail(deviceId)).thenReturn(detailVO);

        var result = deviceDetailService.getDeviceDetailByNo("DEV001");

        assertThat(result).isNotNull();
        assertThat(result.getId()).isEqualTo(deviceId);
        assertThat(result.getDeviceNo()).isEqualTo("DEV001");
        verify(deviceService).getDeviceDetail(deviceId);
    }
}
