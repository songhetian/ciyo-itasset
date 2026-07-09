package com.ciyocloud.itam.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.ciyocloud.common.entity.request.PageRequest;
import com.ciyocloud.common.entity.vo.PageResultVO;
import com.ciyocloud.common.mybatis.service.BaseService;
import com.ciyocloud.common.util.Result;
import com.ciyocloud.itam.entity.DeviceEntity;
import com.ciyocloud.itam.vo.DeviceVO;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.MockedStatic;
import org.mockito.junit.jupiter.MockitoExtension;
import cn.dev33.satoken.stp.StpUtil;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

/**
 * BaseCrudController 单元测试
 * 
 * Slice 1-6: page/list/getInfo/add/update/delete 端点
 */
@ExtendWith(MockitoExtension.class)
class BaseCrudControllerTest {

    @Mock
    private BaseService<DeviceEntity> service;

    private TestCrudController controller;

    private MockedStatic<StpUtil> stpUtilMocked;

    @BeforeEach
    void setUp() {
        stpUtilMocked = mockStatic(StpUtil.class);
        stpUtilMocked.when(() -> StpUtil.checkPermission(anyString())).thenAnswer(invocation -> null);
    }

    @AfterEach
    void tearDown() {
        stpUtilMocked.close();
    }

    @Test
    @DisplayName("page - 正常分页查询返回结果")
    void shouldReturnPageResultWhenQueryPage() {
        // Given: 准备分页参数和 mock 返回值
        controller = new TestCrudController();
        controller.setService(service);

        PageRequest pageRequest = new PageRequest();
        pageRequest.setCurrent(1);
        pageRequest.setSize(10);

        Page<DeviceEntity> mockPage = new Page<>(1, 10);
        mockPage.setTotal(100);
        mockPage.setRecords(java.util.List.of(new DeviceEntity()));

        when(service.page(any(Page.class), any())).thenReturn(mockPage);

        // When: 调用 page 方法
        Result<PageResultVO<DeviceEntity>> result = controller.queryPage(pageRequest, new DeviceEntity());

        // Then: 验证返回值
        assertNotNull(result);
        assertTrue(result.isSuccess());
        assertNotNull(result.getData());
        assertEquals(100, result.getData().getTotal());
        assertEquals(1, result.getData().getRecords().size());

        verify(service).page(any(Page.class), any());
    }

    @Test
    @DisplayName("list - 正常列表查询返回结果")
    void shouldReturnListWhenQueryList() {
        // Given: 准备 mock 返回值
        controller = new TestCrudController();
        controller.setService(service);

        DeviceEntity entity1 = new DeviceEntity();
        DeviceEntity entity2 = new DeviceEntity();
        when(service.list(any(QueryWrapper.class))).thenReturn(java.util.List.of(entity1, entity2));

        // When: 调用 list 方法
        Result<java.util.List<DeviceEntity>> result = controller.list(new DeviceEntity());

        // Then: 验证返回值
        assertNotNull(result);
        assertTrue(result.isSuccess());
        assertNotNull(result.getData());
        assertEquals(2, result.getData().size());

        verify(service).list(any(QueryWrapper.class));
    }

    @Test
    @DisplayName("getInfo - 根据ID获取详情")
    void shouldReturnEntityWhenGetInfo() {
        // Given
        controller = new TestCrudController();
        controller.setService(service);

        DeviceEntity entity = new DeviceEntity();
        entity.setId(1L);
        when(service.getById(1L)).thenReturn(entity);

        // When
        Result<DeviceEntity> result = controller.getInfo(1L);

        // Then
        assertNotNull(result);
        assertTrue(result.isSuccess());
        assertNotNull(result.getData());
        assertEquals(1L, result.getData().getId());

        verify(service).getById(1L);
    }

    @Test
    @DisplayName("add - 新增实体成功")
    void shouldReturnTrueWhenAdd() {
        // Given
        controller = new TestCrudController();
        controller.setService(service);

        DeviceEntity entity = new DeviceEntity();
        when(service.save(entity)).thenReturn(true);

        // When
        Result<Boolean> result = controller.add(entity);

        // Then
        assertNotNull(result);
        assertTrue(result.isSuccess());
        assertTrue(result.getData());

        verify(service).save(entity);
    }

    @Test
    @DisplayName("update - 更新实体成功")
    void shouldReturnTrueWhenUpdate() {
        // Given
        controller = new TestCrudController();
        controller.setService(service);

        DeviceEntity entity = new DeviceEntity();
        entity.setId(1L);
        when(service.updateById(entity)).thenReturn(true);

        // When
        Result<Boolean> result = controller.update(entity);

        // Then
        assertNotNull(result);
        assertTrue(result.isSuccess());
        assertTrue(result.getData());

        verify(service).updateById(entity);
    }

    @Test
    @DisplayName("delete - 批量删除成功")
    void shouldReturnTrueWhenDelete() {
        // Given
        controller = new TestCrudController();
        controller.setService(service);

        java.util.List<Long> ids = java.util.List.of(1L, 2L, 3L);
        when(service.removeByIds(ids)).thenReturn(true);

        // When
        Result<Boolean> result = controller.delete(ids);

        // Then
        assertNotNull(result);
        assertTrue(result.isSuccess());
        assertTrue(result.getData());

        verify(service).removeByIds(ids);
    }

    /**
     * 测试用的 Controller，继承 BaseCrudController
     */
    static class TestCrudController extends BaseCrudController<DeviceEntity, BaseService<DeviceEntity>, DeviceEntity> {
        
        private BaseService<DeviceEntity> service;

        @Override
        protected String getPermissionPrefix() {
            return "itam:test";
        }

        @Override
        protected BaseService<DeviceEntity> getService() {
            return service;
        }

        // 用于测试注入
        void setService(BaseService<DeviceEntity> service) {
            this.service = service;
        }
    }
}