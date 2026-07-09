package com.ciyocloud.itam.service.impl;

import com.ciyocloud.itam.entity.FaultsEntity;
import com.ciyocloud.itam.enums.FaultStatus;
import com.ciyocloud.itam.mapper.FaultsMapper;
import com.ciyocloud.itam.util.AssetCodeUtils;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class FaultsServiceImplTest {

    @Mock
    private FaultsMapper faultsMapper;

    @Mock
    private AssetCodeUtils assetCodeUtils;

    private FaultsServiceImpl faultsService;

    @BeforeEach
    void setUp() {
        faultsService = new FaultsServiceImpl(assetCodeUtils);
        ReflectionTestUtils.setField(faultsService, "baseMapper", faultsMapper);
    }

    @Test
    void shouldGenerateFaultNoAndSaveFaultWhenFaultNoIsBlank() {
        // Given
        FaultsEntity fault = new FaultsEntity();
        fault.setDeviceId(100L);
        fault.setReporterId(1L);
        fault.setDescription("设备无法开机");

        when(assetCodeUtils.generateWithFormat("FLT")).thenReturn("FLT-20260707-ABC-0001");
        when(faultsMapper.insert(any(FaultsEntity.class))).thenAnswer(invocation -> {
            FaultsEntity entity = invocation.getArgument(0);
            entity.setId(400L);
            return 1;
        });

        // When
        boolean result = faultsService.save(fault);

        // Then
        assertThat(result).isTrue();
        assertThat(fault.getFaultNo()).isEqualTo("FLT-20260707-ABC-0001");
        assertThat(fault.getStatus()).isEqualTo(FaultStatus.REPORTED);
    }

    @Test
    void shouldHandleFault() {
        // Given
        FaultsEntity fault = new FaultsEntity();
        fault.setId(400L);
        fault.setStatus(FaultStatus.REPORTED);

        when(faultsMapper.selectById(400L)).thenReturn(fault);
        when(faultsMapper.updateById(any(FaultsEntity.class))).thenReturn(1);

        // When
        boolean result = faultsService.handle(400L, 2L, "已修复电源问题");

        // Then
        assertThat(result).isTrue();
        ArgumentCaptor<FaultsEntity> captor = ArgumentCaptor.forClass(FaultsEntity.class);
        verify(faultsMapper).updateById(captor.capture());
        FaultsEntity captured = captor.getValue();
        assertThat(captured.getStatus()).isEqualTo(FaultStatus.RESOLVED);
        assertThat(captured.getHandlerId()).isEqualTo(2L);
    }
}