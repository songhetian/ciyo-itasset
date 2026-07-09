package com.ciyocloud.itam.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.ciyocloud.itam.entity.InventoryTasksEntity;
import com.ciyocloud.itam.enums.InventoryResult;
import com.ciyocloud.itam.vo.InventoryDetailVO;
import com.ciyocloud.itam.vo.InventoryTasksVO;

import com.ciyocloud.itam.entity.InventoryDetailsEntity;

public interface InventoryTasksService extends IService<InventoryTasksEntity> {

    boolean start(Long id);

    boolean check(Long taskId, Long deviceId, InventoryResult result, String remark);

    boolean complete(Long id);

    Page<InventoryTasksVO> queryPageVo(Page<InventoryTasksEntity> page, InventoryTasksEntity query);

    Page<InventoryDetailVO> queryDetailPage(Long taskId, long current, long size);

    Page<InventoryDetailsEntity> queryStocktakePage(Page<InventoryDetailsEntity> page, Long assetId);

    boolean updateDetail(InventoryDetailsEntity detail);
}