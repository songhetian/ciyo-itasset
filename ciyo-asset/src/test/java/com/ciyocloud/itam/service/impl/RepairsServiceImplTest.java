package com.ciyocloud.itam.service.impl;

import com.ciyocloud.itam.entity.RepairsEntity;
import com.ciyocloud.itam.enums.RepairStatus;
import com.ciyocloud.itam.mapper.RepairsMapper;
import com.ciyocloud.itam.util.AssetCodeUtils;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class RepairsServiceImplTest {

    @Mock
    private RepairsMapper repairsMapper;

    @Mock
    private AssetCodeUtils assetCodeUtils;

    private RepairsServiceImpl repairsService;

    @BeforeEach
    void setUp() {
        repairsService = new RepairsServiceImpl(assetCodeUtils);
        ReflectionTestUtils.setField(repairsService, "baseMapper", repairsMapper);
    }

    @Test
    void shouldGenerateRepairNoAndSaveRepairWhenRepairNoIsBlank() {
        // Given
        RepairsEntity repair = new RepairsEntity();
        repair.setDeviceId(100L);
        repair.setApplicantId(1L);
        repair.setDescription("设备损坏需要维修");

        when(assetCodeUtils.generateWithFormat("MRP")).thenReturn("MRP-20260707-ABC-0001");
        when(repairsMapper.insert(any(RepairsEntity.class))).thenAnswer(invocation -> {
            RepairsEntity entity = invocation.getArgument(0);
            entity.setId(500L);
            return 1;
        });

        // When
        boolean result = repairsService.save(repair);

        // Then
        assertThat(result).isTrue();
        assertThat(repair.getRepairNo()).isEqualTo("MRP-20260707-ABC-0001");
        assertThat(repair.getStatus()).isEqualTo(RepairStatus.PENDING);
    }

    @Test
    void shouldStartRepair() {
        // Given
        RepairsEntity repair = new RepairsEntity();
        repair.setId(500L);
        repair.setStatus(RepairStatus.PENDING);

        when(repairsMapper.selectById(500L)).thenReturn(repair);
        when(repairsMapper.updateById(any(RepairsEntity.class))).thenReturn(1);

        // When
        boolean result = repairsService.start(500L, 2L);

        // Then
        assertThat(result).isTrue();
        ArgumentCaptor<RepairsEntity> captor = ArgumentCaptor.forClass(RepairsEntity.class);
        verify(repairsMapper).updateById(captor.capture());
        RepairsEntity captured = captor.getValue();
        assertThat(captured.getStatus()).isEqualTo(RepairStatus.IN_PROGRESS);
        assertThat(captured.getRepairmanId()).isEqualTo(2L);
    }

    @Test
    void shouldCompleteRepair() {
        // Given
        RepairsEntity repair = new RepairsEntity();
        repair.setId(500L);
        repair.setStatus(RepairStatus.IN_PROGRESS);

        when(repairsMapper.selectById(500L)).thenReturn(repair);
        when(repairsMapper.updateById(any(RepairsEntity.class))).thenReturn(1);

        // When
        boolean result = repairsService.complete(500L, new BigDecimal("500.00"), "已修复");

        // Then
        assertThat(result).isTrue();
        ArgumentCaptor<RepairsEntity> captor = ArgumentCaptor.forClass(RepairsEntity.class);
        verify(repairsMapper).updateById(captor.capture());
        RepairsEntity captured = captor.getValue();
        assertThat(captured.getStatus()).isEqualTo(RepairStatus.COMPLETED);
        assertThat(captured.getRepairCost()).isEqualByComparingTo("500.00");
    }
}