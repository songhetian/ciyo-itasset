package com.ciyocloud.itam.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.ciyocloud.common.exception.BusinessException;
import com.ciyocloud.common.mybatis.service.BaseServiceImpl;
import com.ciyocloud.common.util.SecurityUtils;
import com.ciyocloud.itam.entity.AllocationsEntity;
import com.ciyocloud.itam.enums.AllocationOwnerType;
import com.ciyocloud.itam.enums.AllocationStatus;
import com.ciyocloud.itam.enums.AssetType;
import com.ciyocloud.itam.mapper.AllocationsMapper;
import com.ciyocloud.itam.req.AllocationsPageReq;
import com.ciyocloud.itam.service.AllocationsService;
import com.ciyocloud.itam.service.handler.ResourceStatusHandler;
import com.ciyocloud.itam.vo.AllocationsVO;
import org.springframework.context.ApplicationContext;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 资源分配/领用明细表 服务实现类
 *
 * @author codeck
 * @since 2025-12-30
 */
@Service
public class AllocationsServiceImpl extends BaseServiceImpl<AllocationsMapper, AllocationsEntity> implements AllocationsService {

    private final ApplicationContext applicationContext;
    private volatile Map<AssetType, ResourceStatusHandler> handlers;

    public AllocationsServiceImpl(ApplicationContext applicationContext) {
        this.applicationContext = applicationContext;
        this.handlers = null;
    }

    private Map<AssetType, ResourceStatusHandler> getHandlers() {
        if (handlers == null) {
            synchronized (this) {
                if (handlers == null) {
                    handlers = new ConcurrentHashMap<>();
                    List<ResourceStatusHandler> handlerList = applicationContext.getBeansOfType(ResourceStatusHandler.class).values().stream().toList();
                    for (ResourceStatusHandler handler : handlerList) {
                        handlers.put(handler.getAssetType(), handler);
                    }
                }
            }
        }
        return handlers;
    }

    @Override
    public boolean createAllocation(AssetType itemType, Long itemId, AllocationOwnerType ownerType, Long ownerId, Integer quantity, String note) {
        AllocationsEntity allocation = new AllocationsEntity();
        allocation.setItemType(itemType);
        allocation.setItemId(itemId);
        allocation.setOwnerType(ownerType);
        allocation.setOwnerId(ownerId);
        allocation.setQuantity(quantity != null ? quantity : 1);
        allocation.setStatus(AllocationStatus.ACTIVE);
        allocation.setAssignDate(LocalDateTime.now());
        allocation.setNote(note);
        return this.save(allocation);
    }

    @Override
    public boolean closeAllocation(AssetType itemType, Long itemId) {
        LambdaQueryWrapper<AllocationsEntity> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(AllocationsEntity::getItemType, itemType)
                .eq(AllocationsEntity::getItemId, itemId)
                .eq(AllocationsEntity::getStatus, AllocationStatus.ACTIVE);
        Page<AllocationsEntity> page = this.page(new Page<>(1, 1, false), queryWrapper);
        if (!page.getRecords().isEmpty()) {
            AllocationsEntity allocation = page.getRecords().get(0);
            allocation.setStatus(AllocationStatus.RETURNED);
            allocation.setReturnDate(LocalDateTime.now());
            return this.updateById(allocation);
        }
        return false;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean closeAllocation(Long id) {
        return deallocate(id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean allocate(AllocationsEntity allocation) {
        // 1. 保存分配记录
        if (allocation.getQuantity() == null) {
            allocation.setQuantity(1);
        }
        allocation.setStatus(AllocationStatus.ACTIVE);
        allocation.setAssignDate(LocalDateTime.now());
        boolean saved = this.save(allocation);
        if (!saved) {
            return false;
        }

        // 2. 通过 handler 更新资源状态
        return dispatchToHandler(allocation, true);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean batchAllocate(AssetType itemType, Long itemId, AllocationOwnerType ownerType, List<Long> ownerIds, String note) {
        if (ownerIds == null || ownerIds.isEmpty()) {
            return false;
        }

        for (Long ownerId : ownerIds) {
            AllocationsEntity allocation = new AllocationsEntity();
            allocation.setItemType(itemType);
            allocation.setItemId(itemId);
            allocation.setOwnerType(ownerType);
            allocation.setOwnerId(ownerId);
            allocation.setQuantity(1);
            allocation.setNote(note);
            if (!this.allocate(allocation)) {
                throw new BusinessException("分配失败: " + ownerId);
            }
        }
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean deallocate(Long id) {
        AllocationsEntity allocation = this.getById(id);
        if (allocation == null || !AllocationStatus.ACTIVE.equals(allocation.getStatus())) {
            return false;
        }

        // 校验权限：只有分配所有者或管理员可归还
        Long currentUserId = SecurityUtils.getUserId();
        if (currentUserId != null && AllocationOwnerType.USER.equals(allocation.getOwnerType())
                && !currentUserId.equals(allocation.getOwnerId())) {
            throw new BusinessException("无权归还他人分配的设备");
        }

        // 1. 更新分配记录
        allocation.setStatus(AllocationStatus.RETURNED);
        allocation.setReturnDate(LocalDateTime.now());
        boolean updated = this.updateById(allocation);
        if (!updated) {
            return false;
        }

        // 2. 通过 handler 还原资源状态
        return dispatchToHandler(allocation, false);
    }

    private boolean dispatchToHandler(AllocationsEntity allocation, boolean isAllocating) {
        ResourceStatusHandler handler = getHandlers().get(allocation.getItemType());
        if (handler == null) {
            return true;
        }
        int quantity = allocation.getQuantity() != null ? allocation.getQuantity() : 1;
        if (isAllocating) {
            return handler.onAllocate(allocation.getItemId(), allocation.getOwnerId(), allocation.getOwnerType(), quantity);
        } else {
            return handler.onDeallocate(allocation.getItemId(), quantity);
        }
    }

    @Override
    public Page<AllocationsVO> queryPageVo(Page<AllocationsVO> page, AllocationsPageReq req) {
        return baseMapper.selectPageVo(page, getQueryWrapper(req));
    }

    @Override
    public List<AllocationsVO> queryListVo(AllocationsPageReq req) {
        return baseMapper.selectListVo(getQueryWrapper(req));
    }

    private QueryWrapper<AllocationsEntity> getQueryWrapper(AllocationsPageReq req) {
        QueryWrapper<AllocationsEntity> queryWrapper = new QueryWrapper<>();
        if (req != null) {
            queryWrapper.eq(req.getItemType() != null, "asset_type", req.getItemType())
                    .eq(req.getItemId() != null, "asset_id", req.getItemId())
                    .eq(req.getOwnerType() != null, "owner_type", req.getOwnerType())
                    .eq(req.getOwnerId() != null, "owner_id", req.getOwnerId())
                    .eq(req.getStatus() != null, "status", req.getStatus())
                    .like(req.getItemName() != null, "item_name", req.getItemName())
                    .like(req.getOwnerName() != null, "owner_name", req.getOwnerName())
                    .like(req.getNote() != null, "note", req.getNote());
        }
        queryWrapper.orderByDesc("create_time");
        return queryWrapper;
    }
}
