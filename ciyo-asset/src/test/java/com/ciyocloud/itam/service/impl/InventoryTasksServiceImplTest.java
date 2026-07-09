package com.ciyocloud.itam.service.impl;

import com.baomidou.mybatisplus.core.conditions.Wrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.ciyocloud.itam.entity.InventoryDetailsEntity;
import com.ciyocloud.itam.entity.InventoryTasksEntity;
import com.ciyocloud.itam.enums.InventoryResult;
import com.ciyocloud.itam.enums.InventoryStatus;
import com.ciyocloud.itam.mapper.InventoryDetailsMapper;
import com.ciyocloud.itam.mapper.InventoryTasksMapper;
import com.ciyocloud.itam.util.AssetCodeUtils;
import com.ciyocloud.itam.vo.InventoryDetailVO;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class InventoryTasksServiceImplTest {

    @Mock
    private InventoryTasksMapper inventoryTasksMapper;

    @Mock
    private InventoryDetailsMapper inventoryDetailsMapper;

    @Mock
    private AssetCodeUtils assetCodeUtils;

    private InventoryTasksServiceImpl inventoryTasksService;

    @BeforeEach
    void setUp() {
        inventoryTasksService = new InventoryTasksServiceImpl(assetCodeUtils, inventoryDetailsMapper);
        ReflectionTestUtils.setField(inventoryTasksService, "baseMapper", inventoryTasksMapper);
    }

    @Test
    void shouldGenerateTaskNoAndSaveTaskWhenTaskNoIsBlank() {
        // Given
        InventoryTasksEntity task = new InventoryTasksEntity();
        task.setName("Q3 盘点");
        task.setDeptId(1L);

        when(assetCodeUtils.generateWithFormat("STK")).thenReturn("STK-20260707-ABC-0001");
        when(inventoryTasksMapper.insert(any(InventoryTasksEntity.class))).thenAnswer(invocation -> {
            InventoryTasksEntity entity = invocation.getArgument(0);
            entity.setId(600L);
            return 1;
        });

        // When
        boolean result = inventoryTasksService.save(task);

        // Then
        assertThat(result).isTrue();
        assertThat(task.getTaskNo()).isEqualTo("STK-20260707-ABC-0001");
        assertThat(task.getStatus()).isEqualTo(InventoryStatus.PENDING);
    }

    @Test
    void shouldStartInventoryTask() {
        // Given
        InventoryTasksEntity task = new InventoryTasksEntity();
        task.setId(600L);
        task.setStatus(InventoryStatus.PENDING);

        when(inventoryTasksMapper.selectById(600L)).thenReturn(task);
        when(inventoryTasksMapper.updateById(any(InventoryTasksEntity.class))).thenReturn(1);

        // When
        boolean result = inventoryTasksService.start(600L);

        // Then
        assertThat(result).isTrue();
        ArgumentCaptor<InventoryTasksEntity> captor = ArgumentCaptor.forClass(InventoryTasksEntity.class);
        verify(inventoryTasksMapper).updateById(captor.capture());
        InventoryTasksEntity captured = captor.getValue();
        assertThat(captured.getStatus()).isEqualTo(InventoryStatus.IN_PROGRESS);
    }

    @Test
    void shouldCheckDevice() {
        // Given
        when(inventoryDetailsMapper.insert(any(InventoryDetailsEntity.class))).thenReturn(1);

        // When
        boolean result = inventoryTasksService.check(600L, 100L, InventoryResult.NORMAL, "ok");

        // Then
        assertThat(result).isTrue();
        ArgumentCaptor<InventoryDetailsEntity> captor = ArgumentCaptor.forClass(InventoryDetailsEntity.class);
        verify(inventoryDetailsMapper).insert(captor.capture());
        InventoryDetailsEntity captured = captor.getValue();
        assertThat(captured.getTaskId()).isEqualTo(600L);
        assertThat(captured.getDeviceId()).isEqualTo(100L);
        assertThat(captured.getResult()).isEqualTo(InventoryResult.NORMAL);
    }

    @Test
    void shouldQueryDetailPageWithDeviceInfo() {
        // Given
        Page<InventoryDetailVO> expectedPage = new Page<>(1, 10);
        when(inventoryDetailsMapper.selectDetailPage(any(Page.class), any(Wrapper.class))).thenReturn(expectedPage);

        // When
        Page<InventoryDetailVO> result = inventoryTasksService.queryDetailPage(600L, 1, 10);

        // Then
        assertThat(result).isNotNull();
        ArgumentCaptor<Wrapper<InventoryDetailsEntity>> captor = ArgumentCaptor.forClass(Wrapper.class);
        verify(inventoryDetailsMapper).selectDetailPage(any(Page.class), captor.capture());
    }
}