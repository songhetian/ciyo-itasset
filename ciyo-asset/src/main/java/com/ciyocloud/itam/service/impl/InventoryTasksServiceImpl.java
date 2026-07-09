package com.ciyocloud.itam.service.impl;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.ciyocloud.common.exception.BusinessException;
import com.ciyocloud.common.mybatis.service.BaseServiceImpl;
import com.ciyocloud.itam.entity.InventoryDetailsEntity;
import com.ciyocloud.itam.entity.InventoryTasksEntity;
import com.ciyocloud.itam.enums.InventoryResult;
import com.ciyocloud.itam.enums.InventoryStatus;
import com.ciyocloud.itam.mapper.InventoryDetailsMapper;
import com.ciyocloud.itam.mapper.InventoryTasksMapper;
import com.ciyocloud.itam.service.InventoryTasksService;
import com.ciyocloud.itam.util.AssetCodeUtils;
import com.ciyocloud.itam.vo.InventoryDetailVO;
import com.ciyocloud.itam.vo.InventoryTasksVO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class InventoryTasksServiceImpl extends BaseServiceImpl<InventoryTasksMapper, InventoryTasksEntity> implements InventoryTasksService {

    private final AssetCodeUtils assetCodeUtils;
    private final InventoryDetailsMapper inventoryDetailsMapper;

    @Override
    public boolean save(InventoryTasksEntity entity) {
        if (StrUtil.isBlank(entity.getTaskNo())) {
            entity.setTaskNo(assetCodeUtils.generateWithFormat(AssetCodeUtils.PREFIX_INVENTORY));
        }
        if (entity.getStatus() == null) {
            entity.setStatus(InventoryStatus.PENDING);
        }
        return super.save(entity);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean start(Long id) {
        InventoryTasksEntity task = baseMapper.selectById(id);
        if (task == null) {
            throw new BusinessException("盘点任务不存在");
        }
        if (task.getStatus() != InventoryStatus.PENDING) {
            throw new BusinessException("只有待盘点状态可以开始");
        }
        InventoryTasksEntity update = new InventoryTasksEntity();
        update.setId(id);
        update.setStatus(InventoryStatus.IN_PROGRESS);
        update.setInventoryDate(LocalDateTime.now());
        return updateById(update);
    }

    @Override
    public boolean check(Long taskId, Long deviceId, InventoryResult result, String remark) {
        InventoryDetailsEntity detail = new InventoryDetailsEntity();
        detail.setTaskId(taskId);
        detail.setDeviceId(deviceId);
        detail.setResult(result);
        detail.setCheckTime(LocalDateTime.now());
        detail.setRemark(remark);
        return inventoryDetailsMapper.insert(detail) > 0;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean complete(Long id) {
        InventoryTasksEntity task = getById(id);
        if (task == null) {
            throw new BusinessException("盘点任务不存在");
        }
        if (task.getStatus() != InventoryStatus.IN_PROGRESS) {
            throw new BusinessException("只有盘点中的任务可以完成");
        }
        InventoryTasksEntity update = new InventoryTasksEntity();
        update.setId(id);
        update.setStatus(InventoryStatus.COMPLETED);
        update.setCompleteTime(LocalDateTime.now());
        return updateById(update);
    }

    @Override
    public Page<InventoryTasksVO> queryPageVo(Page<InventoryTasksEntity> page, InventoryTasksEntity query) {
        QueryWrapper<InventoryTasksEntity> wrapper = buildQueryWrapper(query);
        Page<InventoryTasksVO> voPage = new Page<>(page.getCurrent(), page.getSize());
        return baseMapper.selectPageVo(voPage, wrapper);
    }

    @Override
    public Page<InventoryDetailVO> queryDetailPage(Long taskId, long current, long size) {
        Page<InventoryDetailVO> page = new Page<>(current, size);
        QueryWrapper<InventoryDetailsEntity> wrapper = new QueryWrapper<>();
        wrapper.eq("t1.inventory_id", taskId);
        wrapper.eq("t1.deleted", 0);
        return inventoryDetailsMapper.selectDetailPage(page, wrapper);
    }

    private QueryWrapper<InventoryTasksEntity> buildQueryWrapper(InventoryTasksEntity query) {
        QueryWrapper<InventoryTasksEntity> wrapper = new QueryWrapper<>();
        wrapper.eq("t1.deleted", 0);
        if (query != null) {
            if (query.getStatus() != null) {
                wrapper.eq("t1.status", query.getStatus());
            }
            if (StrUtil.isNotBlank(query.getTaskNo())) {
                wrapper.like("t1.task_no", query.getTaskNo());
            }
            if (query.getDeptId() != null) {
                wrapper.eq("t1.dept_id", query.getDeptId());
            }
        }
        wrapper.orderByDesc("t1.create_time");
        return wrapper;
    }

    @Override
    public Page<InventoryDetailsEntity> queryStocktakePage(Page<InventoryDetailsEntity> page, Long assetId) {
        QueryWrapper<InventoryDetailsEntity> wrapper = new QueryWrapper<>();
        wrapper.eq("deleted", 0);
        if (assetId != null) {
            wrapper.eq("device_id", assetId);
        }
        wrapper.orderByDesc("create_time");
        return inventoryDetailsMapper.selectPage(page, wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateDetail(InventoryDetailsEntity detail) {
        InventoryDetailsEntity existing = inventoryDetailsMapper.selectById(detail.getId());
        if (existing == null) {
            throw new BusinessException("盘点明细不存在");
        }
        if (existing.getResult() != InventoryResult.PENDING) {
            throw new BusinessException("该盘点记录已处理");
        }
        return inventoryDetailsMapper.updateById(detail) > 0;
    }
}